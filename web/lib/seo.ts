import type { Metadata } from 'next';
import { type Lang, type Route, translate, url } from './site';

export function seo(lang: Lang, page: Route): Metadata {
  const t = translate(lang);
  const [title, description] = {
    home: [
      t('Vaelik — SSH para la era de los agentes', 'Vaelik — SSH for the age of AI agents'),
      t('Cliente SSH con intercambio de claves poscuántico. Sincroniza tus hosts con cifrado de extremo a extremo y conecta agentes de IA con un servidor MCP local.', 'SSH client with post-quantum key exchange. Sync hosts with end-to-end encryption and connect AI agents through a local MCP server.'),
    ],
    security: [
      t('Seguridad y cifrado poscuántico · Vaelik', 'Security and post-quantum encryption · Vaelik'),
      t('Comprueba qué claves negocia tu cliente SSH, cómo protege la bóveda local y qué sincroniza entre tus dispositivos.', 'Inspect the key exchange used by your SSH client, how it protects your local vault and what syncs between devices.'),
    ],
    enterprise: [
      t('Vaelik Enterprise — SSH para empresas', 'Vaelik Enterprise — SSH for business'),
      t('Organiza los accesos SSH por grupo, aplica políticas de agentes y MCP y calcula el precio mensual o anual por persona.', 'Manage SSH access by group, set agent and MCP policies, and estimate monthly or annual pricing for your team.'),
    ],
    migration: [
      t('De Termius a Vaelik — Guía de migración', 'From Termius to Vaelik — Migration guide'),
      t('Sigue la importación local de un host desde Termius, revisa los avisos de conexión y calcula cuánto ahorraría tu equipo al año con Vaelik.', 'Follow a local import from Termius, review connection warnings and calculate how much your team could save each year with Vaelik.'),
    ],
    download: [
      t('Descarga Vaelik para tus dispositivos', 'Download Vaelik for your devices'),
      t('Descarga Vaelik para macOS, Windows o Linux, consulta el SHA-256 de tu paquete y aprende a sincronizar tu bóveda en iOS y Android.', 'Download Vaelik for macOS, Windows or Linux, find your package’s SHA-256 checksum and learn how to sync your vault on iOS and Android.'),
    ],
  }[page];
  return {
    title, description,
    alternates: { canonical: url(lang, page), languages: { es: url('es', page), en: url('en', page), 'x-default': url('en', page) } },
    openGraph: { type: 'website', siteName: 'Vaelik', title, description, url: url(lang, page), locale: lang === 'es' ? 'es_ES' : 'en_US' },
  };
}
