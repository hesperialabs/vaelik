import 'package:flutter_riverpod/flutter_riverpod.dart';

/// System sleep applies before a vault exists and in local plaintext mode too.
/// A transient form in a nested navigator cannot rely on the vault locking.
final suspendProvider = NotifierProvider<SystemSuspend, int>(SystemSuspend.new);

class SystemSuspend extends Notifier<int> {
  @override
  int build() => 0;
  void signal() => state++;
}
