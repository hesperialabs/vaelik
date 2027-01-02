import 'dart:async';

import 'package:flutter/foundation.dart';

import 'account_api.dart';

abstract interface class AccountStore {
  bool get optedIn;
  Future<void> save(String refreshToken);
  Future<String?> read();
  Future<void> forget();
}

/// Owns a confirmed identity for the lifetime of this profile. It does not
/// infer anything about the vault or a subscription from a signed-in user.
final class AccountManager extends ChangeNotifier {
  AccountManager(this.connect, this._store);

  final AccountApi Function()? connect;
  final AccountStore _store;
  AccountApi? _client;
  AccountSession? _session;
  Timer? _timer;
  bool _disposed = false;
  bool _busy = false;
  AccountIssue? _issue;

  bool get available => connect != null;
  String? get email => _session?.email;
  bool get saved => _store.optedIn;
  bool get busy => _busy;
  AccountIssue? get issue => _issue;

  void _working(bool value) {
    _busy = value;
    if (!_disposed) notifyListeners();
  }

  /// Only the user choosing to remember this profile allows this call to
  /// read a system credential or contact Auth on subsequent launches.
  Future<void> restore() async {
    if (_disposed || busy || !available || !saved || _session != null) return;
    _working(true);
    _issue = null;
    AccountApi? client;
    try {
      final token = await _store.read();
      if (_disposed) return;
      if (token == null) throw AccountIssue.expired;
      client = connect!();
      final session = await client.renew(token);
      if (_disposed) return;
      _session = session;
      _client = client;
      client = null;
      await _remember(session);
      _schedule();
    } on AccountIssue catch (issue) {
      _issue = issue;
      if (_invalid(issue)) await _forget();
    } on Object {
      _issue = AccountIssue.storage;
    } finally {
      client?.close();
      _working(false);
    }
  }

  /// Takes ownership synchronously. Once a login is confirmed, the only
  /// asynchronous part left is the optional write to the credential store.
  Future<void> accept(
    AccountApi client,
    AccountSession session, {
    required bool remember,
  }) async {
    if (_disposed || busy || _client != null) {
      client.close();
      throw AccountIssue.unavailable;
    }
    _client = client;
    _session = session;
    _issue = null;
    _working(true);
    if (remember) {
      await _remember(session);
    } else if (saved) {
      await _forget();
    }
    _schedule();
    _working(false);
  }

  Future<void> _remember(AccountSession session) async {
    try {
      await _store.save(session.refreshToken);
    } on Object {
      _issue = AccountIssue.storage;
      // A superseded token should not restore the wrong identity later.
      if (saved) await _forget();
    }
  }

  Future<void> _forget() async {
    try {
      await _store.forget();
    } on Object {
      _issue = AccountIssue.storage;
    }
  }

  void _schedule({bool retry = false}) {
    _timer?.cancel();
    if (_disposed || _session == null) return;
    final remaining = _session!.expires.difference(DateTime.now());
    final delay = retry
        ? const Duration(seconds: 30)
        : remaining - const Duration(minutes: 1);
    _timer = Timer(
      delay.isNegative ? const Duration(seconds: 10) : delay,
      () => unawaited(refresh()),
    );
  }

  static bool _invalid(AccountIssue issue) => switch (issue) {
    AccountIssue.expired ||
    AccountIssue.credentials ||
    AccountIssue.unconfirmed => true,
    _ => false,
  };

  /// Rotation is serialized with sign-out. A network failure never destroys
  /// a remembered session. An expired access token never stays signed in.
  Future<void> refresh() async {
    final session = _session;
    final client = _client;
    if (_disposed || busy || client == null || session == null) return;
    _working(true);
    try {
      final next = await client.renew(session.refreshToken);
      if (_disposed) return;
      if (next.email.toLowerCase() != session.email.toLowerCase()) {
        throw AccountIssue.expired;
      }
      _session = next;
      _issue = null;
      if (saved) await _remember(next);
      _schedule();
    } on AccountIssue catch (issue) {
      if (_disposed) return;
      _issue = issue;
      if (_invalid(issue)) {
        _dropSession();
        await _forget();
      } else if (session.expires.isAfter(DateTime.now())) {
        _schedule(retry: true);
      } else {
        _dropSession();
      }
    } finally {
      _working(false);
    }
  }

  Future<void> signOut() async {
    if (_disposed || busy) return;
    _working(true);
    _timer?.cancel();
    _issue = null;
    if (saved) await _forget();
    try {
      await _client?.signOut();
    } on Object {
      _issue ??= AccountIssue.localSignOut;
    } finally {
      _dropSession();
      _working(false);
    }
  }

  void _dropSession() {
    _timer?.cancel();
    _client?.close();
    _client = null;
    _session = null;
  }

  @override
  void dispose() {
    _disposed = true;
    _dropSession();
    super.dispose();
  }
}
