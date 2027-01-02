import 'dart:async';
import 'dart:io';

import 'package:gotrue/gotrue.dart';
import 'package:http/http.dart' as http;

/// Account credentials belong only to Supabase Auth. There is no dependency
/// here on the SSH core, the vault, a billing service or a sync server.
enum AccountIssue implements Exception {
  credentials,
  unconfirmed,
  password,
  rate,
  link,
  browser,
  offline,
  expired,
  email,
  unavailable,
  storage,
  localSignOut,
}

enum EmailAction { register, resend, recover }

/// Identity and expiry may be shown. The refresh token is only for the
/// credential store, never settings, widget state, analytics or diagnostics.
final class AccountSession {
  const AccountSession(this.email, this.expires, this.refreshToken);
  final String email;
  final DateTime expires;
  final String refreshToken;
}

abstract interface class AccountApi {
  Future<AccountSession> login(String email, String password);
  Future<void> sendLink(
    EmailAction action,
    String email,
    String? password,
    Uri returnTo,
  );
  Future<AccountSession> exchange(String code, {required bool recovery});
  Future<void> changePassword(String password);
  Future<AccountSession> renew(String refreshToken);
  Future<void> signOut();
  void close();
}

/// One client per sign-in, with its own volatile verifier. A recovery client
/// is discarded after the password change, without publishing its session.
final class SupabaseAccount implements AccountApi {
  SupabaseAccount._(Uri base, String publicKey, http.Client client)
    : _http = _AuthHttp(base, client) {
    _auth = GoTrueClient(
      url: base.toString(),
      headers: {'apikey': publicKey},
      httpClient: _http,
      asyncStorage: _verifier,
      // Session rotation and keychain writes are serialized by the owner.
      autoRefreshToken: false,
    );
  }

  static bool validConfiguration(String url, String key) =>
      RegExp(r'^https://[a-z]{20}\.supabase\.co$').hasMatch(url) &&
      RegExp(r'^sb_publishable_[a-zA-Z0-9_-]{20,160}$').hasMatch(key);

  factory SupabaseAccount.hosted(
    String url,
    String publicKey, {
    http.Client? httpClient,
  }) {
    if (!validConfiguration(url, publicKey)) throw AccountIssue.unavailable;
    return SupabaseAccount._(
      Uri.parse('$url/auth/v1'),
      publicKey,
      httpClient ?? http.Client(),
    );
  }

  /// Own-process integration tests. Production configuration can never
  /// select an HTTP endpoint or a value read from a settings file.
  factory SupabaseAccount.loopback(Uri base) {
    if (base.scheme != 'http' ||
        base.host != '127.0.0.1' ||
        !base.hasPort ||
        base.userInfo.isNotEmpty ||
        base.path.isNotEmpty ||
        base.hasQuery ||
        base.hasFragment) {
      throw AccountIssue.unavailable;
    }
    return SupabaseAccount._(base, '', http.Client());
  }

  final _verifier = _Verifier();
  final _AuthHttp _http;
  late final GoTrueClient _auth;

  Future<T> _call<T>(
    Future<T> Function() operation, {
    AccountIssue fallback = AccountIssue.unavailable,
  }) async {
    try {
      return await operation().timeout(const Duration(seconds: 20));
    } on AccountIssue {
      rethrow;
    } on AuthRetryableFetchException {
      throw AccountIssue.offline;
    } on AuthException catch (failure) {
      if (failure.statusCode == '429') throw AccountIssue.rate;
      throw switch (failure.code) {
        'invalid_credentials' ||
        'user_not_found' ||
        'user_banned' => AccountIssue.credentials,
        'email_not_confirmed' => AccountIssue.unconfirmed,
        'weak_password' || 'same_password' => AccountIssue.password,
        'email_address_invalid' => AccountIssue.email,
        'over_email_send_rate_limit' ||
        'over_request_rate_limit' => AccountIssue.rate,
        'flow_state_not_found' ||
        'flow_state_expired' ||
        'bad_code_verifier' ||
        'otp_expired' => AccountIssue.link,
        'session_not_found' ||
        'refresh_token_not_found' ||
        'refresh_token_already_used' ||
        'session_expired' => AccountIssue.expired,
        _ =>
          failure.statusCode?.startsWith('5') == true
              ? AccountIssue.unavailable
              : fallback,
      };
    } on TimeoutException {
      throw AccountIssue.offline;
    } on IOException {
      throw AccountIssue.offline;
    } on http.ClientException {
      throw AccountIssue.offline;
    } on Object {
      // Raw error bodies can contain addresses, credentials or URLs.
      throw AccountIssue.unavailable;
    }
  }

  AccountSession _session(Session? session) {
    final email = session?.user.email;
    final token = session?.refreshToken;
    final expiry = session?.expiresAt;
    if (email == null ||
        email.isEmpty ||
        token == null ||
        token.isEmpty ||
        expiry == null ||
        session?.user.emailConfirmedAt == null) {
      throw AccountIssue.unconfirmed;
    }
    return AccountSession(
      email,
      DateTime.fromMillisecondsSinceEpoch(expiry * 1000),
      token,
    );
  }

  @override
  Future<AccountSession> login(String email, String password) =>
      _call(() async {
        final result = await _auth.signInWithPassword(
          email: email,
          password: password,
        );
        return _session(result.session);
      }, fallback: AccountIssue.credentials);

  @override
  Future<void> sendLink(
    EmailAction action,
    String email,
    String? password,
    Uri returnTo,
  ) => _call(() async {
    final redirect = returnTo.toString();
    switch (action) {
      case EmailAction.register:
        final response = await _auth.signUp(
          email: email,
          password: password!,
          emailRedirectTo: redirect,
        );
        // Keep confirmation mandatory even after a server misconfiguration.
        if (response.session != null) {
          await _auth.signOut(scope: SignOutScope.local);
          throw AccountIssue.unavailable;
        }
      case EmailAction.resend:
        await _auth.resend(
          type: OtpType.signup,
          email: email,
          emailRedirectTo: redirect,
        );
      case EmailAction.recover:
        await _auth.resetPasswordForEmail(email, redirectTo: redirect);
    }
  });

  @override
  Future<AccountSession> exchange(String code, {required bool recovery}) =>
      _call(() async {
        final result = await _auth.exchangeCodeForSession(code);
        if ((result.redirectType == AuthChangeEvent.passwordRecovery.name) !=
            recovery) {
          throw AccountIssue.link;
        }
        return _session(result.session);
      }, fallback: AccountIssue.link);

  @override
  Future<void> changePassword(String password) => _call(() async {
    await _auth.updateUser(UserAttributes(password: password));
  });

  @override
  Future<AccountSession> renew(String refreshToken) => _call(() async {
    return _session((await _auth.setSession(refreshToken)).session);
  });

  @override
  Future<void> signOut() =>
      _call(() => _auth.signOut(scope: SignOutScope.local));

  @override
  void close() {
    _verifier.clear();
    _auth.dispose();
    _http.close();
  }
}

final class _Verifier extends GotrueAsyncStorage {
  String? _value;
  void clear() => _value = null;

  @override
  Future<String?> getItem({required String key}) async => _value;

  @override
  Future<void> removeItem({required String key}) async => clear();

  @override
  Future<void> setItem({required String key, required String value}) async {
    _value = value;
  }
}

final class _AuthHttp extends http.BaseClient {
  _AuthHttp(this.base, this.inner);
  final Uri base;
  final http.Client inner;

  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) async {
    final url = request.url;
    if (url.origin != base.origin ||
        url.userInfo.isNotEmpty ||
        !url.path.startsWith('${base.path}/')) {
      throw AccountIssue.unavailable;
    }
    request.followRedirects = false;
    final response = await inner
        .send(request)
        .timeout(const Duration(seconds: 14));
    if (response.isRedirect ||
        (response.statusCode >= 300 && response.statusCode < 400)) {
      await response.stream.listen(null).cancel();
      throw AccountIssue.unavailable;
    }
    return response;
  }

  @override
  void close() => inner.close();
}
