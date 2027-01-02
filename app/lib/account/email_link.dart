import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

/// One loopback listener per explicit email request. Only the app holding
/// the in-memory PKCE verifier can turn the returned code into a session.
final class EmailLink {
  EmailLink._(this._server, this.url, Duration lifetime) {
    _timer = Timer(lifetime, () => _finish(const LinkReply.expired()));
    _requests = _server.listen(
      (request) => unawaited(_reply(request)),
      onError: (Object _) => _finish(const LinkReply.expired()),
    );
  }

  static Future<EmailLink> open({
    Duration lifetime = const Duration(minutes: 15),
  }) async {
    final nonce = Random.secure();
    final path = base64Url.encode(List.generate(24, (_) => nonce.nextInt(256)));
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    // The redirect allow-list permits only ephemeral five-digit ports.
    if (server.port < 10000) {
      await server.close(force: true);
      throw const SocketException('Loopback port unavailable');
    }
    server.idleTimeout = const Duration(seconds: 5);
    server.serverHeader = null;
    return EmailLink._(
      server,
      Uri.http('127.0.0.1:${server.port}', '/vaelik/auth/$path'),
      lifetime,
    );
  }

  final HttpServer _server;
  final Uri url;
  final _result = Completer<LinkReply>();
  late final Timer _timer;
  late final StreamSubscription<HttpRequest> _requests;
  bool _accepted = false;

  Future<LinkReply> get reply => _result.future;

  void cancel() => _finish(const LinkReply.cancelled());

  void _finish(LinkReply value) {
    if (_result.isCompleted) return;
    _result.complete(value);
    _timer.cancel();
    unawaited(_requests.cancel());
    unawaited(_server.close(force: true));
  }

  Future<void> _reply(HttpRequest request) async {
    final res = request.response;
    LinkReply? accepted;
    try {
      res.headers
        ..set('Cache-Control', 'no-store')
        ..set(
          'Content-Security-Policy',
          "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
        )
        ..set('Referrer-Policy', 'no-referrer')
        ..set('X-Content-Type-Options', 'nosniff');
      if (request.method != 'GET' ||
          request.headers.value('host') != url.authority ||
          request.uri.hasAuthority ||
          request.uri.path != url.path ||
          _accepted ||
          _result.isCompleted) {
        res.statusCode = HttpStatus.notFound;
      } else {
        final codes = request.uri.queryParametersAll['code'];
        if (request.uri.queryParameters.containsKey('error')) {
          accepted = const LinkReply.expired();
        } else if (codes?.length == 1 &&
            RegExp(r'^[A-Za-z0-9_-]{16,256}$').hasMatch(codes!.single)) {
          accepted = LinkReply.code(codes.single);
        }
        if (accepted == null) {
          res.statusCode = HttpStatus.badRequest;
        } else {
          _accepted = true;
          res.headers.contentType = ContentType.html;
          final spanish =
              request.headers
                  .value('accept-language')
                  ?.toLowerCase()
                  .startsWith('es') ??
              true;
          res.write(_page(spanish));
        }
      }
      await res.close().timeout(const Duration(seconds: 2));
    } on Object {
      // A browser may close the connection as soon as the link is opened.
      // Never log its URL or let an unrelated request end this challenge.
      try {
        await res.close();
      } on Object {
        // The connection has gone away.
      }
    } finally {
      if (accepted != null) _finish(accepted);
    }
  }

  static String _page(bool es) {
    final title = es ? 'Vuelve a Vaelik' : 'Return to Vaelik';
    final body = es
        ? 'Continúa en la aplicación para comprobar el enlace. Ya puedes cerrar esta pestaña.'
        : 'Continue in the app to check your link. You can close this tab.';
    return '''<!doctype html><html lang="${es ? 'es' : 'en'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>$title</title><style>
body{margin:0;display:grid;place-content:center;min-height:100vh;background:#0e161e;color:#eff6fa;font:17px/1.55 system-ui,sans-serif}
main{padding:32px;max-width:27em}strong{color:#85e4d4;letter-spacing:3px;font-size:13px}
h1{line-height:1.2;margin:18px 0 8px}p{color:#b8cbd9;margin:0}
</style></head><body><main><strong>VAELIK</strong><h1>$title</h1><p>$body</p></main></body></html>''';
  }
}

final class LinkReply {
  const LinkReply.code(String this.code) : cancelled = false;
  const LinkReply.expired() : code = null, cancelled = false;
  const LinkReply.cancelled() : code = null, cancelled = true;

  final String? code;
  final bool cancelled;
}
