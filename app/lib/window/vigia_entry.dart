import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'chrome.dart';
import '../l10n/l10n.dart';
import '../ui/tokens.dart';
import '../ui/vigia_controls.dart';
import '../ui/vaelik_signature.dart';
import '../ui/vigia_art.dart';

/// A quiet background for the first run and the closed vault. When the
/// available width changes the form stays in the same subtree, including
/// its focus, validation and scroll position. Nothing is drawn behind it.
class VigiaEntry extends StatelessWidget {
  const VigiaEntry({
    super.key,
    required this.body,
    required this.topBar,
    this.pose = VigiaPose.watch,
    this.width = 540,
    this.scrollKey,
  });
  final Widget body;
  final VigiaPose? pose;
  final double width;
  final bool topBar;
  final Key? scrollKey;

  @override
  Widget build(BuildContext context) {
    final scale = MediaQuery.textScalerOf(context);
    return VigiaEntryFrame(
      pose: pose,
      width: width,
      child: LayoutBuilder(
        builder: (context, box) {
          final tall = box.maxHeight > 605;
          final margin = box.maxWidth > 640 ? OwSpace.s16 : OwSpace.s10;
          return SafeArea(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (topBar)
                  const SizedBox(height: topBarHeight, child: WindowDragArea()),
                Expanded(
                  child: Center(
                    child: SingleChildScrollView(
                      key: scrollKey,
                      primary: false,
                      padding: EdgeInsets.fromLTRB(
                        margin,
                        topBar ? OwSpace.s4 : margin,
                        margin,
                        tall ? OwSpace.s16 : OwSpace.s6,
                      ),
                      child: SizedBox(
                        width: scale.scale(width).clamp(width, 740.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Align(
                              alignment: Alignment.centerLeft,
                              child: VaelikSignature(),
                            ),
                            SizedBox(height: tall ? OwSpace.s14 : OwSpace.s8),
                            body,
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

/// Keep the cover in one place from the opening frame to the first form.
/// On a narrow window or with large text all the room goes to the form.
class VigiaEntryFrame extends StatelessWidget {
  const VigiaEntryFrame({
    super.key,
    this.pose = VigiaPose.watch,
    this.width = 540,
    required this.child,
  });

  final VigiaPose? pose;
  final double width;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final scale = MediaQuery.textScalerOf(context);
    return Material(
      color: context.ow.colors.surface,
      child: LayoutBuilder(
        builder: (context, box) {
          final split = box.maxWidth > scale.scale(790);
          final left = !split
              ? 0.0
              : math.min(
                  box.maxWidth * .46,
                  box.maxWidth - math.min(650.0, scale.scale(width + 40)),
                );
          return Stack(
            children: [
              const Positioned.fill(child: WindowDragArea()),
              if (split)
                Positioned(
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: left,
                  child: _Cover(pose: pose),
                ),
              Positioned.fill(left: left, child: child),
            ],
          );
        },
      ),
    );
  }
}

class _Cover extends StatelessWidget {
  const _Cover({required this.pose});

  final VigiaPose? pose;

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: LayoutBuilder(
        builder: (context, box) {
          final height = math.min(
            225.0,
            math.min(box.maxHeight * .26, box.maxWidth * .39),
          );
          return Stack(
            fit: StackFit.expand,
            children: [
              const ColoredBox(color: VigiaArt.night),
              Image.asset(
                VigiaArt.aurora,
                fit: BoxFit.cover,
                excludeFromSemantics: true,
              ),
              if (pose case final pose?)
                Align(
                  alignment: const Alignment(0, -.14),
                  child: VigiaPortrait(
                    height: height,
                    pose: pose,
                    compass: true,
                    blinkOnMount: false,
                  ),
                ),
              const WindowDragArea(),
            ],
          );
        },
      ),
    );
  }
}

/// The same three landmarks from the first screen to a ready workspace.
class VigiaEntryProgress extends StatelessWidget {
  const VigiaEntryProgress(this.step, {super.key, this.back})
    : assert(step >= 1 && step <= 3);
  final int step;
  final VoidCallback? back;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final c = context.ow.colors;
    return Row(
      children: [
        if (back != null) ...[
          VigiaAction(
            Glyph.arrowLeft,
            l.back,
            key: const ValueKey('entry.back'),
            onPressed: back,
            outlined: true,
          ),
          const SizedBox(width: OwSpace.s6),
        ],
        Expanded(
          child: Semantics(
            liveRegion: true,
            child: Text(
              switch (step) {
                1 => l.entryWelcomeLabel,
                2 => l.entryVaultLabel,
                _ => l.entryFinishLabel,
              },
              style: TextStyle(
                color: c.accentText,
                fontSize: OwText.body,
                fontWeight: OwWeight.medium,
              ),
            ),
          ),
        ),
        const SizedBox(width: OwSpace.s4),
        for (var i = 0; i < 3; i++)
          Padding(
            padding: const EdgeInsets.only(left: OwSpace.s2),
            child: Container(
              width: OwSpace.s10,
              height: OwSpace.s2,
              decoration: BoxDecoration(
                color: i < step ? c.accent : c.outline,
                borderRadius: BorderRadius.circular(OwSpace.s2),
              ),
            ),
          ),
      ],
    );
  }
}
