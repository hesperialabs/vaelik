import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/platform.dart';
import '../core/settings.dart';
import '../src/rust/api/account.dart' as native;
import 'account_api.dart';
import 'account_manager.dart';

// Public desktop client identifiers only. Rebuilding with this flag disabled
// keeps all local functionality without account entry fields.
const _url = 'https://oxtxfnzvkryudiivviui.supabase.co';
const _publicKey = 'sb_publishable_LnKrVZTx_4qvvg50c6hr2w_Nq3bOL6l';

bool get accountsEnabled =>
    !Device.mobile &&
    const bool.fromEnvironment('VAELIK_ACCOUNT', defaultValue: true) &&
    SupabaseAccount.validConfiguration(_url, _publicKey);

/// Set only after a sender that accepts external addresses has been tested.
const limitedAccountMail = !bool.fromEnvironment('VAELIK_ACCOUNT_PUBLIC_MAIL');

final accountProvider = Provider<AccountManager>((ref) {
  final available = accountsEnabled;
  final manager = AccountManager(
    available ? () => SupabaseAccount.hosted(_url, _publicKey) : null,
    _NativeStore(ref),
  );
  ref.onDispose(manager.dispose);
  if (available && manager.saved) {
    unawaited(manager.restore());
  }
  return manager;
});

/// Settings contain only a random slot identifier, useless without the OS
/// credential and the same local profile. No query until explicit opt-in.
final class _NativeStore implements AccountStore {
  _NativeStore(this.ref);
  final Ref ref;

  String get _id => ref.read(settingsProvider).accountSlot;
  @override
  bool get optedIn => _id.isNotEmpty;

  String _slot(String id) {
    final path = ref.read(settingsFileProvider).absolute.path;
    return sha256.convert(utf8.encode('$_url\u0000$path\u0000$id')).toString();
  }

  void _setId(String id) {
    ref
        .read(settingsProvider.notifier)
        .update((s) => s.copyWith(accountSlot: id));
    if (readSettings(ref.read(settingsFileProvider)).accountSlot != id) {
      throw AccountIssue.storage;
    }
  }

  @override
  Future<void> save(String refreshToken) async {
    final random = Random.secure();
    final create = !optedIn;
    final id = create
        ? base64Url.encode(List.generate(24, (_) => random.nextInt(256)))
        : _id;
    final slot = _slot(id);
    if (!await native.rememberSession(slot: slot, token: refreshToken)) {
      throw AccountIssue.storage;
    }
    if (create) {
      try {
        _setId(id);
      } on Object {
        await native.forgetSession(slot: slot);
        throw AccountIssue.storage;
      }
    }
  }

  @override
  Future<String?> read() async =>
      optedIn ? native.rememberedSession(slot: _slot(_id)) : null;

  @override
  Future<void> forget() async {
    if (!optedIn) return;
    final slot = _slot(_id);
    try {
      if (!await native.forgetSession(slot: slot)) throw AccountIssue.storage;
    } finally {
      _setId('');
    }
  }
}
