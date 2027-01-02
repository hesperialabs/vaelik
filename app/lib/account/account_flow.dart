import 'dart:async';

import 'package:flutter/foundation.dart';

import 'account_api.dart';
import 'account_manager.dart';
import 'email_link.dart';

enum AccountStep { login, register, recover, checkEmail, newPassword, changed }

/// Short-lived state of a single dialog. Never keeps a password. In
/// particular a recovery grant is never a login, even if the dialog closes.
final class AccountFlow extends ChangeNotifier {
  AccountFlow(this.manager, this.step, {this.openLink = EmailLink.open});

  final AccountManager manager;
  final Future<EmailLink> Function() openLink;
  AccountStep step;
  String email = '';
  bool remember = false;
  bool busy = false;
  bool recovery = false;
  AccountIssue? issue;
  int resendIn = 0;
  Timer? _cooldown;
  AccountApi? _attempt;
  AccountApi? _waiting;
  EmailLink? _link;
  bool _disposed = false;
  int _operation = 0;

  /// Revokes pending callbacks as soon as the route pops. Flutter may keep
  /// this state mounted for the whole exit animation.
  void dismiss() {
    _cancel();
  }

  void go(AccountStep target) {
    _cancel();
    step = target;
    issue = null;
    busy = false;
    notifyListeners();
  }

  Future<void> login(String address, String password) async {
    if (busy || _disposed || !manager.available) return;
    email = address.trim();
    final api = manager.connect!();
    _attempt = api;
    final operation = _setBusy();
    try {
      final session = await api.login(email, password);
      if (_attempt != api) return;
      _attempt = null;
      await manager.accept(api, session, remember: remember);
    } on AccountIssue catch (problem) {
      if (_operation != operation) return;
      if (_attempt == api) api.close();
      _attempt = null;
      issue = problem;
    } finally {
      _done(operation);
    }
  }

  Future<void> send(
    EmailAction action,
    String address, {
    String? password,
  }) async {
    if (busy || _disposed || !manager.available) return;
    final api = manager.connect!();
    _attempt = api;
    final operation = _setBusy();
    EmailLink? link;
    try {
      link = await openLink();
      if (_attempt != api) return;
      await api.sendLink(action, address.trim(), password, link.url);
      if (_attempt != api) return;
      // Until a resend succeeds the old callback can still complete.
      _link?.cancel();
      _waiting?.close();
      _attempt = null;
      _waiting = api;
      _link = link;
      email = address.trim();
      recovery = action == EmailAction.recover;
      step = AccountStep.checkEmail;
      _startCooldown();
      unawaited(_waitForLink(api, link));
    } on Object catch (error) {
      if (_attempt != api) return;
      _attempt = null;
      api.close();
      issue = error is AccountIssue ? error : AccountIssue.browser;
      if (issue == AccountIssue.rate && step == AccountStep.checkEmail) {
        _startCooldown();
      }
    } finally {
      if (link != _link) link?.cancel();
      _done(operation);
    }
  }

  Future<void> _waitForLink(AccountApi api, EmailLink link) async {
    final reply = await link.reply;
    if (_waiting != api || reply.cancelled) return;
    _link = null;
    _attempt?.close();
    _attempt = null;
    final operation = _setBusy();
    try {
      final code = reply.code;
      if (code == null) throw AccountIssue.link;
      final session = await api.exchange(code, recovery: recovery);
      if (_waiting != api) return;
      if (session.email.toLowerCase() != email.toLowerCase()) {
        throw AccountIssue.link;
      }
      _cooldown?.cancel();
      if (recovery) {
        step = AccountStep.newPassword;
      } else {
        _waiting = null;
        await manager.accept(api, session, remember: remember);
      }
    } on AccountIssue catch (problem) {
      if (_operation != operation) return;
      if (_waiting == api) api.close();
      _waiting = null;
      issue = problem;
    } finally {
      _done(operation);
    }
  }

  Future<void> changePassword(String password) async {
    final api = _waiting;
    if (_disposed || busy || step != AccountStep.newPassword || api == null) {
      return;
    }
    final operation = _setBusy();
    try {
      await api.changePassword(password);
      if (_waiting != api) return;
      _waiting = null;
      step = AccountStep.changed;
      await _discardRecovery(api);
    } on AccountIssue catch (problem) {
      if (_waiting == api) issue = problem;
    } finally {
      _done(operation);
    }
  }

  Future<void> _discardRecovery(AccountApi api) async {
    try {
      await api.signOut();
    } on Object {
      // This short-lived grant has never been persisted.
    } finally {
      api.close();
    }
  }

  int _setBusy() {
    final operation = ++_operation;
    issue = null;
    busy = true;
    notifyListeners();
    return operation;
  }

  void _done(int operation) {
    // A cancelled request may complete while a retry is in flight.
    if (_disposed || operation != _operation) return;
    busy = false;
    notifyListeners();
  }

  void _startCooldown() {
    _cooldown?.cancel();
    resendIn = 60;
    _cooldown = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (--resendIn <= 0) timer.cancel();
      notifyListeners();
    });
  }

  void _cancel() {
    _operation++;
    _cooldown?.cancel();
    resendIn = 0;
    _link?.cancel();
    _link = null;
    _attempt?.close();
    _attempt = null;
    final pending = _waiting;
    _waiting = null;
    if (pending != null) {
      if (step == AccountStep.newPassword) {
        unawaited(_discardRecovery(pending));
      } else {
        pending.close();
      }
    }
  }

  @override
  void dispose() {
    _disposed = true;
    _cancel();
    super.dispose();
  }
}
