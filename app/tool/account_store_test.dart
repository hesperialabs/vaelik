// Opt-in, runs only when called explicitly with the local desktop library.
// Uses one random, previously empty slot in Vaelik's account namespace.
// No network, profile, user sign-in or production credentials.
import 'dart:io';
import 'dart:math';

import 'package:flutter_rust_bridge/flutter_rust_bridge_for_generated.dart'
    show ExternalLibrary;
import 'package:flutter_test/flutter_test.dart';
import 'package:vaelik/src/rust/api/account.dart';
import 'package:vaelik/src/rust/frb_generated.dart';

void main() {
  final library = Platform.environment['VAELIK_TEST_ACCOUNT_LIB'];
  test(
    'the OS store rotates and removes only the synthetic credential',
    () async {
      await RustLib.init(externalLibrary: ExternalLibrary.open(library!));
      final random = Random.secure();
      final slot = List.generate(
        32,
        (_) => random.nextInt(256).toRadixString(16).padLeft(2, '0'),
      ).join();
      // Never overwrite a pre-existing entry, even on a collision.
      expect(await rememberedSession(slot: slot) == null, isTrue);
      try {
        for (final token in ['vaelik-test-first', 'vaelik-test-rotated']) {
          expect(await rememberSession(slot: slot, token: token), isTrue);
          expect(await rememberedSession(slot: slot) == token, isTrue);
        }
      } finally {
        expect(await forgetSession(slot: slot), isTrue);
      }
      expect(await rememberedSession(slot: slot) == null, isTrue);
      expect(await forgetSession(slot: slot), isTrue);
    },
    skip: library == null || library.isEmpty
        ? 'Pass VAELIK_TEST_ACCOUNT_LIB to opt in'
        : false,
  );
}
