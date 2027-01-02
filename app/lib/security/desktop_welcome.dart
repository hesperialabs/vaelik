part of 'onboarding.dart';

/// The first choice is independent of the encryption decision. Opening the
/// local workspace needs neither a credential store nor a network connection.
class _DesktopWelcome extends ConsumerWidget {
  const _DesktopWelcome({required this.topBar, required this.next});

  final bool topBar;
  final VoidCallback next;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final manager = ref.watch(accountProvider);
    final ow = context.ow;
    final c = ow.colors;
    final l = context.l10n;

    Future<void> account(AccountStep step) async {
      final confirmed = await showDialog<bool>(
        context: context,
        useRootNavigator: false,
        builder: (_) => AccountDialog(start: step, onboarding: true),
      );
      if (context.mounted && confirmed == true) next();
    }

    Widget secondary(String title) => Text(
      title,
      style: TextStyle(color: c.textMuted, fontSize: OwText.body, height: 1.5),
    );

    return VigiaEntry(
      topBar: topBar,
      width: 540,
      scrollKey: const ValueKey('entry.welcome'),
      body: ListenableBuilder(
        listenable: manager,
        builder: (context, _) {
          final signed = manager.email != null;
          final returning = signed || manager.saved;
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const VigiaEntryProgress(1),
              const SizedBox(height: OwSpace.s8),
              VigiaHeading(l.entryWelcome),
              const SizedBox(height: OwSpace.s5),
              Text(
                l.entryPitch,
                style: TextStyle(
                  color: c.textMuted,
                  fontSize: OwText.lead,
                  height: 1.48,
                ),
              ),
              const SizedBox(height: OwSpace.s14),
              VigiaButton(
                signed
                    ? l.entryUseAccount
                    : returning
                    ? l.continueLabel
                    : l.entryLocal,
                key: const ValueKey('entry.local'),
                tone: VigiaTone.primary,
                after: Glyph.arrowRight,
                wrap: true,
                onPressed: next,
              ),
              const SizedBox(height: OwSpace.s6),
              secondary(returning ? l.accountPrivate : l.entryLocalInfo),
              if (manager.available && Vigia.accountOf(context) == null) ...[
                const SizedBox(height: OwSpace.s14),
                Text(
                  l.entryChoice,
                  style: TextStyle(
                    color: c.text,
                    fontSize: OwText.body,
                    fontWeight: OwWeight.strong,
                  ),
                ),
                const SizedBox(height: OwSpace.s8),
                if (returning)
                  VigiaButton(
                    l.accountTitle,
                    icon: Glyph.userRound,
                    key: const ValueKey('entry.account'),
                    wrap: true,
                    onPressed: () => account(AccountStep.login),
                  )
                else ...[
                  LayoutBuilder(
                    builder: (context, bounds) {
                      final create = VigiaButton(
                        l.accountCreate,
                        key: const ValueKey('entry.register'),
                        icon: Glyph.userRound,
                        onPressed: () => account(AccountStep.register),
                        wrap: true,
                      );
                      final login = VigiaButton(
                        l.accountLogin,
                        key: const ValueKey('entry.login'),
                        onPressed: () => account(AccountStep.login),
                        wrap: true,
                      );
                      if (bounds.maxWidth <
                          MediaQuery.textScalerOf(context).scale(340)) {
                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          spacing: OwSpace.s5,
                          children: [create, login],
                        );
                      }
                      return Row(
                        children: [
                          Expanded(child: create),
                          const SizedBox(width: OwSpace.s6),
                          Expanded(child: login),
                        ],
                      );
                    },
                  ),
                  if (limitedAccountMail) ...[
                    const SizedBox(height: OwSpace.s7),
                    secondary(l.accountBeta),
                  ],
                ],
              ],
            ],
          );
        },
      ),
    );
  }
}
