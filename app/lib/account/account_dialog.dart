import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../l10n/formats.dart';
import '../l10n/l10n.dart';
import '../core/suspend.dart' show suspendProvider;
import '../ui/tokens.dart';
import '../ui/vigia_controls.dart';
import '../ui/vigia_dialog.dart';
import 'account_api.dart';
import 'account_flow.dart';
import 'account_manager.dart';
import 'account_provider.dart';

part 'account_fields.dart';

class AccountDialog extends ConsumerStatefulWidget {
  const AccountDialog({
    super.key,
    this.start = AccountStep.login,
    this.onboarding = false,
  });

  final AccountStep start;
  final bool onboarding;

  @override
  ConsumerState<AccountDialog> createState() => _AccountDialogState();
}

class _AccountDialogState extends ConsumerState<AccountDialog> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _confirmation = TextEditingController();
  final _form = GlobalKey<FormState>();
  final _focus = {
    for (final name in ['email', 'password', 'repeat'])
      ValueKey('account.$name'): FocusNode(),
  };
  final _scroll = ScrollController();
  late final AccountManager manager;
  late final AccountFlow flow;
  late final Listenable _changes;

  @override
  void initState() {
    super.initState();
    manager = ref.read(accountProvider);
    flow = AccountFlow(manager, widget.start);
    _changes = Listenable.merge([manager, flow]);
    ref.listenManual(suspendProvider, (_, _) {
      final route = ModalRoute.of(context);
      _email.clear();
      _password.clear();
      _confirmation.clear();
      flow.go(AccountStep.login);
      if (route != null && route.isActive) route.navigator?.removeRoute(route);
    });
  }

  @override
  void dispose() {
    flow.dispose();
    _email.dispose();
    _password.dispose();
    _confirmation.dispose();
    for (final node in _focus.values) {
      node.dispose();
    }
    _scroll.dispose();
    super.dispose();
  }

  bool get busy => manager.busy || flow.busy;
  bool get member => manager.email != null;

  void _go(AccountStep target) {
    _password.clear();
    _confirmation.clear();
    _form.currentState?.reset();
    _email.text = flow.email;
    flow.go(target);
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  void _submit() {
    final form = _form.currentState;
    if (busy || form == null) return;
    final invalid = form.validateGranularly();
    if (invalid.isNotEmpty) {
      final first = invalid.first;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted ||
            !first.mounted ||
            ModalRoute.of(context)?.isCurrent != true) {
          return;
        }
        _focus[first.widget.key]?.requestFocus();
        unawaited(Scrollable.ensureVisible(first.context));
      });
      return;
    }
    final email = _email.text.trim();
    final password = _password.text;
    _password.clear();
    _confirmation.clear();
    FocusManager.instance.primaryFocus?.unfocus();
    switch (flow.step) {
      case AccountStep.login:
        unawaited(flow.login(email, password));
      case AccountStep.register:
        unawaited(flow.send(EmailAction.register, email, password: password));
      case AccountStep.recover:
        unawaited(flow.send(EmailAction.recover, email));
      case AccountStep.newPassword:
        unawaited(flow.changePassword(password));
      case AccountStep.checkEmail || AccountStep.changed:
        return;
    }
  }

  void _resend() => unawaited(
    flow.send(
      flow.recovery ? EmailAction.recover : EmailAction.resend,
      flow.email,
    ),
  );

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: _changes,
    builder: (context, _) {
      final l = context.l10n;
      final c = context.ow.colors;
      final (heading, detail) = switch (flow.step) {
        AccountStep.login => (l.accountLogin, l.accountLoginHint),
        AccountStep.register => (l.accountCreate, l.accountRegisterHint),
        AccountStep.recover => (l.accountRecover, l.accountRecoveryHint),
        AccountStep.checkEmail => (
          l.accountMailTitle,
          l.accountMailHint(flow.email),
        ),
        AccountStep.newPassword => (l.accountChange, l.accountMin),
        AccountStep.changed => (l.accountChanged, l.accountChangedHint),
      };
      final problem = member || manager.saved
          ? manager.issue
          : flow.issue ??
                (flow.step == AccountStep.login && !busy
                    ? manager.issue
                    : null);
      final saved = manager.saved && !member;
      final text = TextStyle(
        color: c.textMuted,
        fontSize: OwText.body,
        height: 1.45,
      );
      final compact =
          MediaQuery.sizeOf(context).height <
          MediaQuery.textScalerOf(context).scale(540);
      final useHeading = compact && manager.available && !member && !saved;
      final body = <Widget>[
        if (!manager.available)
          _Notice(l.accountUnavailable, icon: Glyph.cloudOff)
        else if (member) ...[
          _Notice(
            manager.email!,
            icon: Glyph.badgeCheck,
            title: l.accountSigned,
          ),
          Text(l.accountPrivate, style: text),
          Text(
            manager.saved ? l.accountSaved : l.accountTemporary,
            style: text,
          ),
        ] else if (saved) ...[
          if (manager.busy)
            Semantics(liveRegion: true, child: Text(l.accountRestoring))
          else ...[
            VigiaButton(
              l.retry,
              key: const ValueKey('account.retry'),
              onPressed: manager.restore,
              icon: Glyph.refreshCw,
            ),
            VigiaButton(
              l.accountForgetLocal,
              tone: VigiaTone.link,
              key: const ValueKey('account.forget'),
              onPressed: manager.signOut,
            ),
          ],
        ] else ...[
          if (!useHeading)
            Semantics(
              liveRegion: true,
              child: VigiaHeading(heading, section: true),
            ),
          if (!compact ||
              flow.step != AccountStep.login &&
                  flow.step != AccountStep.register)
            Text(detail, style: text),
          if (limitedAccountMail &&
              (flow.step == AccountStep.register ||
                  flow.step == AccountStep.recover))
            _Notice(l.accountBeta, icon: Glyph.info),
          if (flow.step == AccountStep.checkEmail)
            _Notice(l.accountPrivate, icon: Glyph.shieldCheck),
          if (flow.step != AccountStep.checkEmail &&
              flow.step != AccountStep.changed)
            _AccountFields(
              key: ValueKey(flow.step),
              flow: flow,
              form: _form,
              focus: _focus,
              email: _email,
              password: _password,
              confirmation: _confirmation,
              submit: _submit,
            ),
        ],
        if (problem != null)
          Semantics(
            liveRegion: true,
            child: _Notice(_error(l, problem), warning: true),
          ),
        if (manager.available && !member && !saved) ..._links(l),
        if (!member &&
            manager.available &&
            !saved &&
            (flow.step == AccountStep.login ||
                flow.step == AccountStep.register))
          Text(
            l.accountAuthNotice,
            style: text.copyWith(fontSize: OwText.small),
          ),
      ];
      return PopScope<Object?>(
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) return;
          flow.dismiss();
          _password.clear();
          _confirmation.clear();
        },
        child: VigiaDialog(
          key: const ValueKey('account.dialog'),
          title: useHeading ? heading : l.accountTitle,
          icon: Glyph.userRound,
          width: MediaQuery.textScalerOf(context).scale(502).clamp(502, 680),
          body: SingleChildScrollView(
            controller: _scroll,
            padding: const EdgeInsets.symmetric(vertical: OwSpace.s10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OwSpace.s6,
              children: body,
            ),
          ),
          actions: _actions(l),
        ),
      );
    },
  );

  List<Widget> _links(AppLocalizations l) {
    Widget link(String label, String key, AccountStep target) => VigiaButton(
      label,
      key: ValueKey('account.$key'),
      tone: VigiaTone.link,
      small: true,
      wrap: true,
      onPressed: busy
          ? null
          : () {
              if (_email.text.isNotEmpty) flow.email = _email.text.trim();
              _go(target);
            },
    );
    return [
      if (flow.step == AccountStep.login) ...[
        if (flow.issue == AccountIssue.unconfirmed)
          VigiaButton(
            l.accountSentAgain,
            key: const ValueKey('account.confirm'),
            onPressed: busy ? null : _resend,
            wrap: true,
          ),
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          children: [
            link(l.accountForget, 'forgot', AccountStep.recover),
            link(l.accountCreate, 'create', AccountStep.register),
          ],
        ),
      ],
      if (flow.step == AccountStep.checkEmail) ...[
        VigiaButton(
          flow.resendIn == 0
              ? l.accountSentAgain
              : l.accountResendTime(
                  formatDecimal(l, flow.resendIn.toDouble(), 0),
                ),
          key: const ValueKey('account.resend'),
          icon: Glyph.refreshCw,
          wrap: true,
          onPressed: busy || flow.resendIn != 0 ? null : _resend,
        ),
        link(
          l.accountOtherEmail,
          'other',
          flow.recovery ? AccountStep.recover : AccountStep.register,
        ),
      ],
    ];
  }

  List<Widget> _actions(AppLocalizations l) {
    final close = VigiaButton(
      l.close,
      key: const ValueKey('account.close'),
      tone: VigiaTone.quiet,
      onPressed: () => Navigator.of(context).pop(false),
    );
    if (!manager.available || (!member && manager.saved)) return [close];
    if (member) {
      return [
        VigiaButton(
          l.accountLogout,
          icon: Glyph.logOut,
          wrap: true,
          key: const ValueKey('account.signOut'),
          onPressed: busy
              ? null
              : () async {
                  await manager.signOut();
                  if (mounted) {
                    _email.clear();
                    flow.email = '';
                    _go(AccountStep.login);
                  }
                },
        ),
        if (widget.onboarding)
          VigiaButton(
            l.continueLabel,
            tone: VigiaTone.primary,
            key: const ValueKey('account.continue'),
            after: Glyph.arrowRight,
            onPressed: busy ? null : () => Navigator.of(context).pop(true),
          )
        else
          close,
      ];
    }
    final title = switch (flow.step) {
      AccountStep.login || AccountStep.changed => l.accountLogin,
      AccountStep.register => l.accountCreate,
      AccountStep.recover => l.accountSendRecovery,
      AccountStep.newPassword => l.accountSavePassword,
      AccountStep.checkEmail => l.accountAlreadyConfirmed,
    };
    final toLogin =
        flow.step == AccountStep.changed || flow.step == AccountStep.checkEmail;
    return [
      if (flow.step == AccountStep.login || flow.step == AccountStep.changed)
        close
      else
        VigiaButton(
          l.back,
          key: const ValueKey('account.back'),
          icon: Glyph.arrowLeft,
          tone: VigiaTone.quiet,
          onPressed: () => _go(AccountStep.login),
        ),
      if (flow.step != AccountStep.checkEmail || !flow.recovery)
        VigiaButton(
          busy ? l.accountWorking : title,
          tone: VigiaTone.primary,
          wrap: true,
          key: const ValueKey('account.submit'),
          after: Glyph.arrowRight,
          onPressed: busy
              ? null
              : toLogin
              ? () => _go(AccountStep.login)
              : _submit,
        ),
    ];
  }
}

class _Notice extends StatelessWidget {
  const _Notice(
    this.message, {
    this.title,
    this.icon = Glyph.circleAlert,
    this.warning = false,
  });
  final String message;
  final String? title;
  final Glyph icon;
  final bool warning;

  @override
  Widget build(BuildContext context) {
    final ow = context.ow;
    final c = ow.colors;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: warning ? c.warnSoft : c.accentSoft,
        borderRadius: BorderRadius.circular(ow.shape.control),
      ),
      child: Padding(
        padding: const EdgeInsets.all(OwSpace.s7),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            VigiaIcon(
              icon,
              color: warning ? c.warn : c.accentText,
              size: OwIcon.large,
            ),
            const SizedBox(width: OwSpace.s5),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (title != null)
                    Text(
                      title!,
                      style: TextStyle(
                        color: c.accentText,
                        fontWeight: OwWeight.strong,
                      ),
                    ),
                  Text(
                    message,
                    style: TextStyle(
                      color: c.text,
                      fontSize: OwText.body,
                      height: 1.45,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

String _error(AppLocalizations l, AccountIssue problem) => switch (problem) {
  AccountIssue.credentials => l.accountBadCredentials,
  AccountIssue.password => l.accountPasswordError,
  AccountIssue.unconfirmed => l.accountUnconfirmed,
  AccountIssue.rate => l.accountLimit,
  AccountIssue.email => l.accountInvalidEmail,
  AccountIssue.link => l.accountInvalidLink,
  AccountIssue.browser => l.accountBrowser,
  AccountIssue.offline => l.accountOffline,
  AccountIssue.unavailable => l.accountUnavailable,
  AccountIssue.storage => l.accountStorage,
  AccountIssue.localSignOut => l.accountLocalSignOut,
  AccountIssue.expired => l.accountExpired,
};
