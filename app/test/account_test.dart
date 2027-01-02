import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:vaelik/account/account_api.dart';
import 'package:vaelik/account/account_flow.dart';
import 'package:vaelik/account/account_manager.dart';
import 'package:vaelik/account/email_link.dart';
import 'package:vaelik/core/settings.dart';

const _address = 'demo@example.test';
const _key = 'sb_publishable_abcdefghijklmnopqrstuvwx';
const _url = 'https://abcdefghijklmnopqrst.supabase.co';

AccountSession _session(String tag) =>
    AccountSession(_address, DateTime.now().add(const Duration(hours: 1)), tag);

class _Store implements AccountStore {
  String? value;
  int reads = 0;
  int writes = 0;
  bool denied = false;

  @override
  bool get optedIn => value != null;
  @override
  Future<String?> read() async {
    reads++;
    return value;
  }

  @override
  Future<void> save(String refreshToken) async {
    writes++;
    if (denied) throw const FileSystemException();
    value = refreshToken;
  }

  @override
  Future<void> forget() async => value = null;
}

class _Api implements AccountApi {
  AccountIssue? failure;
  bool signedOut = false;
  bool closed = false;
  bool changed = false;
  Uri? redirect;
  Completer<AccountSession>? inFlight;

  @override
  Future<AccountSession> login(String email, String password) async {
    if (failure case final reason?) throw reason;
    if (inFlight case final waiting?) return waiting.future;
    return _session('confirmed');
  }

  @override
  Future<void> sendLink(
    EmailAction action,
    String email,
    String? password,
    Uri returnTo,
  ) async {
    if (failure case final reason?) throw reason;
    redirect = returnTo;
  }

  @override
  Future<AccountSession> renew(String refreshToken) async {
    if (failure case final reason?) throw reason;
    return _session('rotated');
  }

  @override
  Future<AccountSession> exchange(
    String code, {
    required bool recovery,
  }) async => _session(recovery ? 'reset-only' : 'verified');

  @override
  Future<void> changePassword(String password) async => changed = true;

  @override
  Future<void> signOut() async {
    signedOut = true;
    if (failure case final reason?) throw reason;
  }

  @override
  void close() => closed = true;
}

void main() {
  test(
    'popping the dialog blocks a late reply during the exit animation',
    () async {
      final api = _Api()..inFlight = Completer<AccountSession>();
      final store = _Store();
      final manager = AccountManager(() => api, store);
      addTearDown(manager.dispose);
      final flow = AccountFlow(manager, AccountStep.login)..remember = true;
      addTearDown(flow.dispose);
      final attempt = flow.login(_address, 'sample');
      flow.dismiss();
      expect(api.closed, isTrue);
      api.inFlight!.complete(_session('too late'));
      await attempt;
      expect(manager.email, isNull);
      expect(store.writes, 0);
    },
  );

  test('a cancelled attempt cannot enable submit during a new login', () async {
    final old = _Api()..inFlight = Completer<AccountSession>();
    final retry = _Api()..inFlight = Completer<AccountSession>();
    final clients = [old, retry];
    final store = _Store();
    final manager = AccountManager(() => clients.removeAt(0), store);
    addTearDown(manager.dispose);
    final flow = AccountFlow(manager, AccountStep.login);
    addTearDown(flow.dispose);
    final cancelled = flow.login(_address, 'first');
    flow.go(AccountStep.login);
    final second = flow.login(_address, 'second');
    old.inFlight!.complete(_session('obsolete'));
    await cancelled;
    expect(old.closed, isTrue);
    expect(flow.busy, isTrue);
    expect(manager.email, isNull);
    retry.inFlight!.complete(_session('accepted'));
    await second;
    expect(flow.busy, isFalse);
    expect(manager.email, _address);
    expect(store.writes, 0);
  });

  test(
    'only an HTTPS Supabase project and a publishable key enable sign-in',
    () {
      expect(SupabaseAccount.validConfiguration(_url, _key), isTrue);
      for (final url in [
        'http://abcdefghijklmnopqrst.supabase.co',
        '$_url/',
        '$_url.example.test',
        '$_url?x=1',
        '$_url@other.test',
        'http://localhost',
      ]) {
        expect(
          () => SupabaseAccount.hosted(url, _key),
          throwsA(AccountIssue.unavailable),
        );
      }
      for (final key in [
        '',
        'invalid',
        'legacy.jwt.value',
        'private_credential',
      ]) {
        expect(SupabaseAccount.validConfiguration(_url, key), isFalse);
      }
      expect(
        () => SupabaseAccount.loopback(Uri.parse('http://example.test:9999')),
        throwsA(AccountIssue.unavailable),
      );
    },
  );

  test('only the optional opaque slot survives settings serialization', () {
    final settings = Settings.fromJson({
      'welcomed': true,
      'email': _address,
      'password': 'example password',
      'refresh_token': 'refresh',
      'account_slot': _address,
    });
    final text = jsonEncode(settings.toJson());
    expect(settings.accountSlot, isEmpty);
    expect(text, isNot(contains(_address)));
    expect(text, isNot(contains('example password')));
    expect(text, isNot(contains('refresh_token')));
    final id = 'a' * 32;
    final chosen = const Settings().copyWith(
      entryChosen: true,
      accountSlot: id,
    );
    final restored = Settings.fromJson(chosen.toJson());
    expect(restored.entryChosen, isTrue);
    expect(restored.accountSlot, id);
    expect(
      chosen.copyWith(welcomed: true).toJson(),
      isNot(contains('entry_chosen')),
    );
  });

  test(
    'no opt-in means no store read, API creation or password persistence',
    () async {
      final store = _Store();
      var calls = 0;
      final manager = AccountManager(() {
        calls++;
        return _Api();
      }, store);
      addTearDown(manager.dispose);
      await manager.restore();
      expect(calls, 0);
      expect(store.reads, 0);
      final flow = AccountFlow(manager, AccountStep.login);
      addTearDown(flow.dispose);
      await flow.login(_address, 'test-only password');
      expect(manager.email, _address);
      expect(store.writes, 0);
      await manager.signOut();
      expect(manager.email, isNull);
      expect(store.value, isNull);
    },
  );

  test('rotate only an opted-in session, keep it offline and discard an invalid grant', () async {
    final store = _Store()..value = 'initial';
    final api = _Api()..failure = AccountIssue.offline;
    final manager = AccountManager(() => api, store);
    addTearDown(manager.dispose);
    await manager.restore();
    expect(store.value, 'initial');
    expect(manager.email, isNull);
    expect(manager.issue, AccountIssue.offline);
    api.failure = null;
    await manager.restore();
    expect(manager.email, _address);
    expect(store.value, 'rotated');
    api.failure = AccountIssue.offline;
    await manager.refresh();
    expect(store.value, 'rotated');
    expect(manager.email, _address);
    api.failure = AccountIssue.expired;
    await manager.refresh();
    expect(manager.email, isNull);
    expect(store.value, isNull);
    expect(manager.issue, AccountIssue.expired);
  });

  test('a locked credential store degrades to memory, sign out still works offline', () async {
    final store = _Store()..denied = true;
    final api = _Api();
    final manager = AccountManager(() => api, store);
    addTearDown(manager.dispose);
    await manager.accept(api, _session('demo'), remember: true);
    expect(manager.email, _address);
    expect(manager.issue, AccountIssue.storage);
    expect(store.value, isNull);
    api.failure = AccountIssue.offline;
    await manager.signOut();
    expect(manager.email, isNull);
    expect(manager.issue, AccountIssue.localSignOut);
    expect(api.closed, isTrue);
  });

  test(
    'closing during login prevents a late response from signing in',
    () async {
      final api = _Api()..inFlight = Completer<AccountSession>();
      final store = _Store();
      final manager = AccountManager(() => api, store);
      addTearDown(manager.dispose);
      final flow = AccountFlow(manager, AccountStep.login)..remember = true;
      final action = flow.login(_address, 'example');
      flow.dispose();
      api.inFlight!.complete(_session('late'));
      await action;
      expect(api.closed, isTrue);
      expect(manager.email, isNull);
      expect(store.value, isNull);
    },
  );

  test('server errors are mapped without echoing their contents', () async {
    for (final (status, code, expected) in [
      (400, 'invalid_credentials', AccountIssue.credentials),
      (400, 'email_not_confirmed', AccountIssue.unconfirmed),
      (429, 'over_email_send_rate_limit', AccountIssue.rate),
      (400, 'weak_password', AccountIssue.password),
    ]) {
      final api = SupabaseAccount.hosted(
        _url,
        _key,
        httpClient: MockClient((request) async {
          expect(request.url.origin, _url);
          expect(request.url.path, '/auth/v1/token');
          expect(request.followRedirects, isFalse);
          expect(request.headers['apikey'], _key);
          return http.Response(
            jsonEncode({
              'error_code': code,
              'code': status,
              'msg': 'do not expose this message',
            }),
            status,
            headers: {'content-type': 'application/json'},
          );
        }),
      );
      addTearDown(api.close);
      await expectLater(api.login(_address, 'local sample'), throwsA(expected));
    }
  });

  test(
    'one-use callback ignores unrelated requests and returns no credentials',
    () async {
      final link = await EmailLink.open();
      addTearDown(link.cancel);
      final origin = link.url;
      expect(origin.host, '127.0.0.1');
      expect(origin.pathSegments.last.length, 32);
      final invalid = await http.get(origin.replace(path: '/other'));
      expect(invalid.statusCode, 404);
      final malformed = await http.get(origin.replace(query: 'code=too-short'));
      expect(malformed.statusCode, 400);
      const code = '0123456789abcdef01234567';
      final response = await http.get(origin.replace(query: 'code=$code'));
      expect(response.statusCode, 200);
      expect(response.body, isNot(contains(code)));
      expect(response.headers['cache-control'], 'no-store');
      expect(response.headers['referrer-policy'], 'no-referrer');
      expect((await link.reply).code, code);
    },
  );

  test('a cancelled or expired callback cannot complete sign-in', () async {
    final link = await EmailLink.open();
    link.cancel();
    expect((await link.reply).cancelled, isTrue);
    final timed = await EmailLink.open(
      lifetime: const Duration(milliseconds: 10),
    );
    final reply = await timed.reply;
    expect(reply.code, isNull);
    expect(reply.cancelled, isFalse);
  });

  for (final action in [EmailAction.register, EmailAction.recover]) {
    test('a $action grant is used only for its intended operation', () async {
      final store = _Store();
      final api = _Api();
      final manager = AccountManager(() => api, store);
      addTearDown(manager.dispose);
      final flow = AccountFlow(manager, AccountStep.login)..remember = true;
      addTearDown(flow.dispose);
      await flow.send(
        action,
        _address,
        password: action == EmailAction.register ? 'synthetic sample' : null,
      );
      expect(flow.step, AccountStep.checkEmail);
      expect(manager.email, isNull);
      expect(store.value, isNull);
      final ready = Completer<void>();
      flow.addListener(() {
        if (!ready.isCompleted &&
            !flow.busy &&
            (flow.step == AccountStep.newPassword || manager.email != null)) {
          ready.complete();
        }
      });
      await http.get(
        api.redirect!.replace(query: 'code=0123456789abcdef01234567'),
      );
      await ready.future.timeout(const Duration(seconds: 3));
      if (action == EmailAction.register) {
        expect(manager.email, _address);
        expect(store.value, 'verified');
        await manager.signOut();
        expect(store.value, isNull);
      } else {
        expect(manager.email, isNull);
        expect(store.value, isNull);
        await flow.changePassword('synthetic new password');
        expect(api.changed, isTrue);
        expect(api.signedOut, isTrue);
        expect(api.closed, isTrue);
        expect(flow.step, AccountStep.changed);
        expect(manager.email, isNull);
        expect(store.value, isNull);
      }
    });
  }
}
