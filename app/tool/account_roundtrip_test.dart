// Run through supabase/test/roundtrip.py with its disposable Auth service.
// No hosted project, user mailbox, SSH files or OS credential store.
import 'dart:io';
import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:vaelik/account/account_api.dart';
import 'package:vaelik/account/account_flow.dart';
import 'package:vaelik/account/account_manager.dart';

final class _TemporaryStore implements AccountStore {
  String? _value;
  @override
  bool get optedIn => _value != null;
  @override
  Future<String?> read() async => _value;
  @override
  Future<void> save(String refreshToken) async => _value = refreshToken;
  @override
  Future<void> forget() async => _value = null;
}

Uri _endpoint(String variable) {
  final port = int.parse(Platform.environment[variable]!);
  if (port < 1024 || port > 65535) throw StateError('Invalid test port');
  return Uri(scheme: 'http', host: '127.0.0.1', port: port);
}

String _random() {
  final random = Random.secure();
  return List.generate(
    5,
    (_) => random.nextInt(1 << 30).toRadixString(36),
  ).join();
}

Future<void> _follow(Uri auth, Uri inbox, {bool discard = false}) async {
  final browser = http.Client();
  Future<http.Response> get(Uri uri) async {
    final request = http.Request('GET', uri)..followRedirects = false;
    final response = await browser
        .send(request)
        .timeout(const Duration(seconds: 6));
    return http.Response.fromStream(response);
  }

  try {
    final message = await get(inbox.resolve('/next'));
    expect(message.statusCode, 200);
    final url = Uri.parse(message.body);
    if (url.origin != auth.origin || url.path != '/verify') {
      fail('Only local Auth links are permitted');
    }
    if (discard) return;
    final redirect = await get(url);
    final callback = Uri.parse(redirect.headers['location'] ?? '');
    if (callback.scheme != 'http' ||
        callback.host != '127.0.0.1' ||
        callback.userInfo.isNotEmpty ||
        callback.port < 10000 ||
        !RegExp(r'^/vaelik/auth/[a-zA-Z0-9_-]{32}$').hasMatch(callback.path) ||
        !callback.queryParameters.containsKey('code') ||
        callback.hasFragment) {
      fail('Expected the desktop PKCE callback');
    }
    expect((await get(callback)).statusCode, 200);
  } on TestFailure {
    rethrow;
  } on Object {
    // Never include the verification link in a test failure.
    fail('Local account callback failed');
  } finally {
    browser.close();
  }
}

Future<void> _settle(AccountFlow flow) async {
  for (var i = 0; i < 120; i++) {
    expect(flow.issue, isNull);
    if (!flow.busy &&
        (flow.manager.email != null || flow.step == AccountStep.newPassword)) {
      return;
    }
    await Future<void>.delayed(const Duration(milliseconds: 50));
  }
  fail('No account confirmation');
}

void main() {
  final auth = _endpoint('VAELIK_TEST_AUTH_PORT');
  final inbox = _endpoint('VAELIK_TEST_MAIL_PORT');
  SupabaseAccount connect() => SupabaseAccount.loopback(auth);
  for (final resend in [false, true]) {
    test(
      'desktop registration, resend=$resend, rotation, reset and logout',
      () async {
        final email = 'vaelik-${_random()}@example.test';
        final password = _random();
        final updated = _random();
        final store = _TemporaryStore();
        final initial = AccountManager(connect, store);
        final create = AccountFlow(initial, AccountStep.register)
          ..remember = true;
        try {
          await create.send(EmailAction.register, email, password: password);
          expect(create.issue, isNull);
          expect(create.step, AccountStep.checkEmail);
          expect(initial.email, isNull);
          expect(initial.saved, isFalse);
          if (resend) {
            await _follow(auth, inbox, discard: true);
            await Future<void>.delayed(const Duration(milliseconds: 1500));
            await create.send(EmailAction.resend, email);
            expect(create.issue, isNull);
          }
          await _follow(auth, inbox);
          await _settle(create);
          expect(initial.email, email);
          expect(initial.saved, isTrue);
        } finally {
          create.dispose();
          initial.dispose();
        }

        final restored = AccountManager(connect, store);
        addTearDown(restored.dispose);
        await restored.restore();
        expect(restored.email, email);
        await restored.refresh();
        expect(restored.issue, isNull);
        await restored.signOut();
        expect(restored.issue, isNull);
        expect(store.optedIn, isFalse);
        final reset = AccountFlow(restored, AccountStep.recover);
        addTearDown(reset.dispose);
        await Future<void>.delayed(const Duration(milliseconds: 1500));
        await reset.send(EmailAction.recover, email);
        expect(reset.issue, isNull);
        await _follow(auth, inbox);
        await _settle(reset);
        expect(reset.step, AccountStep.newPassword);
        expect(restored.email, isNull);
        await reset.changePassword(updated);
        expect(reset.step, AccountStep.changed);
        expect(restored.email, isNull);
        reset.go(AccountStep.login);
        await reset.login(email, password);
        expect(reset.issue, AccountIssue.credentials);
        await reset.login(email, updated);
        expect(restored.email, email);
        expect(restored.saved, isFalse);
        await restored.signOut();
        expect(restored.issue, isNull);
      },
    );
  }
}
