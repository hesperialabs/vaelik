part of 'account_dialog.dart';

class _AccountFields extends StatefulWidget {
  const _AccountFields({
    required super.key,
    required this.flow,
    required this.form,
    required this.focus,
    required this.email,
    required this.password,
    required this.confirmation,
    required this.submit,
  });

  final AccountFlow flow;
  final GlobalKey<FormState> form;
  final Map<ValueKey<String>, FocusNode> focus;
  final TextEditingController email;
  final TextEditingController password;
  final TextEditingController confirmation;
  final VoidCallback submit;

  @override
  State<_AccountFields> createState() => _AccountFieldsState();
}

class _AccountFieldsState extends State<_AccountFields> {
  bool _hidden = true;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final c = context.ow.colors;
    final flow = widget.flow;
    final reset = flow.step == AccountStep.newPassword;
    final recover = flow.step == AccountStep.recover;
    final create = flow.step == AccountStep.register;
    final confirm = reset || create;

    Widget password({bool again = false}) {
      final last = again || !confirm;
      final key = ValueKey(again ? 'account.repeat' : 'account.password');
      return TextFormField(
        key: key,
        focusNode: widget.focus[key],
        controller: again ? widget.confirmation : widget.password,
        autofocus: reset && !again,
        enabled: !flow.busy,
        obscureText: _hidden,
        enableSuggestions: false,
        enableIMEPersonalizedLearning: false,
        autocorrect: false,
        smartDashesType: SmartDashesType.disabled,
        smartQuotesType: SmartQuotesType.disabled,
        keyboardType: TextInputType.visiblePassword,
        textInputAction: last ? TextInputAction.done : TextInputAction.next,
        onFieldSubmitted: last ? (_) => widget.submit() : null,
        decoration: InputDecoration(
          labelText: again
              ? l.accountRepeat
              : reset
              ? l.accountNewPassword
              : l.accountPassword,
          errorMaxLines: 4,
          prefixIcon: const Center(
            widthFactor: 1,
            child: VigiaIcon(Glyph.lockKeyhole),
          ),
          suffixIcon: again
              ? null
              : VigiaAction(
                  _hidden ? Glyph.eye : Glyph.eyeOff,
                  _hidden ? l.vaultShowPassword : l.vaultHidePassword,
                  key: const ValueKey('account.reveal'),
                  onPressed: () => setState(() => _hidden = !_hidden),
                ),
        ),
        validator: (raw) {
          final value = raw ?? '';
          if (value.isEmpty) return l.accountRequiredPassword;
          if (again && value != widget.password.text) return l.accountMismatch;
          if (confirm && value.runes.length < 12) return l.accountPasswordError;
          return null;
        },
      );
    }

    return Form(
      key: widget.form,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OwSpace.s7,
        children: [
          if (!reset)
            TextFormField(
              key: const ValueKey('account.email'),
              focusNode: widget.focus[const ValueKey('account.email')],
              controller: widget.email,
              autofocus:
                  MediaQuery.sizeOf(context).height >=
                  MediaQuery.textScalerOf(context).scale(540),
              autocorrect: false,
              enableSuggestions: false,
              enabled: !flow.busy,
              keyboardType: TextInputType.emailAddress,
              textInputAction: recover
                  ? TextInputAction.done
                  : TextInputAction.next,
              onFieldSubmitted: recover ? (_) => widget.submit() : null,
              decoration: InputDecoration(
                labelText: l.accountEmail,
                errorMaxLines: 4,
                prefixIcon: const Center(
                  widthFactor: 1,
                  child: VigiaIcon(Glyph.userRound),
                ),
              ),
              validator: (raw) {
                final value = raw?.trim() ?? '';
                return value.length <= 254 &&
                        RegExp(r'^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$')
                            .hasMatch(value)
                    ? null
                    : l.accountInvalidEmail;
              },
            ),
          if (!recover) password(),
          if (create)
            Text(
              l.accountMin,
              style: TextStyle(color: c.textMuted, fontSize: OwText.small),
            ),
          if (confirm) password(again: true),
          if (!reset && !recover)
            CheckboxListTile(
              key: const ValueKey('account.remember'),
              value: flow.remember,
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
              title: Text(
                l.accountRemember,
                style: const TextStyle(fontSize: OwText.body),
              ),
              subtitle: Text(
                l.accountRememberInfo,
                style: TextStyle(color: c.textMuted, fontSize: OwText.small),
              ),
              onChanged: flow.busy
                  ? null
                  : (value) => setState(() => flow.remember = value ?? false),
            ),
        ],
      ),
    );
  }
}
