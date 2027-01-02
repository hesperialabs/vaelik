part of 'first_run.dart';

extension _DesktopGuide on _FirstRunState {
  /// Keep the header, progress and navigation keys in place. Only the
  /// middle scrolls, or gets a fresh scroll position when a step changes.
  Widget _guide(BuildContext context, ThemeData theme) {
    final l = context.l10n;
    final c = context.ow.colors;
    final steps = [l.entryFinishLabel, l.stepAppearance, l.stepReady];
    final scale = MediaQuery.textScalerOf(context);
    final topBar = customTitleBar && !ref.watch(fullScreenProvider);

    return Scaffold(
      body: VigiaEntryFrame(
        width: 560,
        child: SafeArea(
          child: Padding(
            padding: EdgeInsets.only(top: topBar ? topBarHeight : 0),
            child: LayoutBuilder(
              builder: (context, box) {
                final short = box.maxHeight < scale.scale(530);
                final small = box.maxWidth < scale.scale(440);
                final pad = short ? OwSpace.s6 : OwSpace.s12;
                return Center(
                  child: SizedBox(
                    width: scale.scale(608).clamp(608, 790),
                    height: scale.scale(658),
                    child: Padding(
                      padding: EdgeInsets.all(pad),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Row(
                            children: [
                              if (short || small)
                                Expanded(
                                  child: Semantics(
                                    liveRegion: true,
                                    child: Text(
                                      steps[_step],
                                      style: TextStyle(
                                        color: c.accentText,
                                        fontSize: OwText.small,
                                        fontWeight: OwWeight.strong,
                                      ),
                                    ),
                                  ),
                                )
                              else
                                const Expanded(
                                  child: Align(
                                    alignment: Alignment.centerLeft,
                                    child: VaelikSignature(),
                                  ),
                                ),
                              const SizedBox(width: OwSpace.s5),
                              VigiaButton(
                                l.vigiaGuideGo,
                                tone: VigiaTone.quiet,
                                key: const ValueKey('vigia.guide.skip'),
                                onPressed: _done,
                                after: Glyph.arrowUpRight,
                                small: true,
                              ),
                            ],
                          ),
                          if (!short && !small) ...[
                            const SizedBox(height: OwSpace.s12),
                            if (_step == 0)
                              const VigiaEntryProgress(3)
                            else
                              Semantics(
                                liveRegion: true,
                                child: Text(
                                  steps[_step],
                                  style: TextStyle(
                                    color: c.accentText,
                                    fontSize: OwText.body,
                                    fontWeight: OwWeight.medium,
                                  ),
                                ),
                              ),
                          ],
                          Expanded(
                            child: SingleChildScrollView(
                              key: ValueKey('vigia.guide.$_step'),
                              primary: false,
                              padding: EdgeInsets.symmetric(
                                vertical: short ? OwSpace.s6 : OwSpace.s10,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: switch (_step) {
                                  0 => _destinations(context),
                                  1 => _appearanceStep(context, theme),
                                  _ => _readyStep(context, theme),
                                },
                              ),
                            ),
                          ),
                          Divider(height: OwSpace.hair, color: c.border),
                          SizedBox(height: short ? OwSpace.s4 : OwSpace.s8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              if (_step > 0) ...[
                                Flexible(
                                  child: VigiaButton(
                                    l.back,
                                    icon: Glyph.arrowLeft,
                                    key: const ValueKey('vigia.guide.prev'),
                                    onPressed: () => _guideStep(_step - 1),
                                  ),
                                ),
                                const SizedBox(width: OwSpace.s5),
                              ],
                              Flexible(
                                key: const ValueKey('nextAction'),
                                child: VigiaButton(
                                  switch (_step) {
                                    0 => l.vigiaGuidePersonalize,
                                    1 => l.next,
                                    _ => l.start,
                                  },
                                  after: Glyph.arrowRight,
                                  key: const ValueKey('vigia.guide.next'),
                                  tone: _step == 0
                                      ? VigiaTone.outline
                                      : VigiaTone.primary,
                                  onPressed: _step == 2
                                      ? _done
                                      : () => _guideStep(_step + 1),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  List<Widget> _destinations(BuildContext context) {
    final l = context.l10n;
    final ow = context.ow;
    final c = ow.colors;

    Widget choice(
      String key,
      Glyph icon,
      String title,
      String help,
      VoidCallback run, {
      bool main = false,
    }) => VigiaTile(
      key: ValueKey(key),
      color: main ? c.accentSoft : c.raised,
      border: main ? c.accent : c.outline,
      onTap: run,
      padding: const EdgeInsets.symmetric(
        horizontal: OwSpace.s8,
        vertical: OwSpace.s7,
      ),
      radius: ow.shape.radiusLarge,
      child: Row(
        children: [
          VigiaIcon(
            icon,
            color: main ? c.accentText : c.textMuted,
            size: OwSpace.s10,
          ),
          const SizedBox(width: OwSpace.s7),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  title,
                  style: TextStyle(
                    fontSize: OwText.title,
                    fontWeight: OwWeight.strong,
                    color: main ? c.accentText : c.text,
                  ),
                ),
                const SizedBox(height: OwSpace.s2),
                Text(
                  help,
                  style: TextStyle(
                    fontSize: OwText.body,
                    height: 1.4,
                    color: main ? c.text : c.textMuted,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: OwSpace.s6),
          VigiaIcon(
            main ? Glyph.arrowRight : Glyph.chevronRight,
            color: main ? c.accentText : c.textMuted,
          ),
        ],
      ),
    );

    // Each pair shares its tallest tile, including multiline translations.
    // On a compact desktop or with larger text the order stays linear.
    Widget pair(Widget first, Widget second) => LayoutBuilder(
      builder: (context, box) {
        if (box.maxWidth < MediaQuery.textScalerOf(context).scale(522)) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: OwSpace.s5,
            children: [first, second],
          );
        }
        return IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: OwSpace.s5,
            children: [
              Expanded(child: first),
              Expanded(child: second),
            ],
          ),
        );
      },
    );

    final quick = choice(
      'vigia.guide.quick',
      Glyph.squareTerminal,
      l.vigiaQuickAction,
      l.vigiaGuideConnect,
      () {
        _done();
        widget.onQuick?.call();
      },
    );
    return [
      VigiaHeading(l.entryStart),
      const SizedBox(height: OwSpace.s10),
      choice(
        'vigia.guide.new',
        Glyph.plus,
        l.newHost,
        l.entryNewHost,
        () async {
          final saved = await showHostEditor(context, ref);
          if (context.mounted && saved) _done();
        },
        main: true,
      ),
      const SizedBox(height: OwSpace.s5),
      if (widget.onLocal case final local?)
        pair(
          choice(
            'vigia.guide.local',
            Glyph.laptop,
            l.localTerminal,
            l.entryLocalShell,
            () {
              _done();
              local();
            },
          ),
          quick,
        )
      else
        quick,
      const SizedBox(height: OwSpace.s5),
      pair(
        choice(
          'vigia.guide.import',
          Glyph.fileUp,
          l.vigiaGuideImport,
          l.vigiaGuideImportHint,
          () async {
            await showImport(context, ref);
            if (!context.mounted) return;
            final library = ref.read(libraryProvider);
            if (library.hosts.isNotEmpty || library.groups.isNotEmpty) _done();
          },
        ),
        choice(
          'firstRun.restore',
          Glyph.rotateCcw,
          l.vigiaGuideRestore,
          l.vigiaGuideRestoreHint,
          () => restoreCopy(context, ref),
        ),
      ),
    ];
  }
}
