import { ArrowRight, KeyRound, ListChecks, Power } from 'lucide-react';
import { siModelcontextprotocol } from 'simple-icons';
import { type Localized, translate, url } from '@/lib/site';
import { AgentDemo } from './AgentDemo';

function McpLabel({ lang }: Localized) {
  const t = translate(lang);
  return (
    <div className="tagline mcp-label">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={siModelcontextprotocol.path}/></svg>
      {t('Servidor MCP local', 'Local MCP server')}
    </div>
  );
}

export function AgentSection({ lang }: Localized) {
  return <AgentDemo lang={lang}><McpLabel lang={lang}/></AgentDemo>;
}

export function AgentSecurity({ lang }: Localized) {
  const t = translate(lang);
  return (
    <section id="agent-security" className="agent-policies" aria-labelledby="agent-security-title">
      <div className="wrap">
        <McpLabel lang={lang}/>
        <h2 className="title" id="agent-security-title">{t('Qué puede hacer un agente.', 'What an agent can do.')}</h2>
        <p className="intro">{t(
          'A través de Model Context Protocol (MCP), un agente puede pedirle a Vaelik que consulte un host, abra una sesión, ejecute un comando, transfiera un archivo por SFTP o abra un túnel.',
          'Through Model Context Protocol (MCP), an agent can ask Vaelik to look up a host, open a session, run a command, transfer a file over SFTP or open a tunnel.')}</p>
        <div className="feature-grid">
          <article>
            <KeyRound/><h3>{t('La identidad se queda en Vaelik', 'Vaelik holds your credentials')}</h3>
            <p>{t(
              'El servidor MCP se ejecuta en tu equipo. Vaelik usa tu identidad SSH y devuelve el resultado al agente. Revisa cada petición, ya que la salida de un comando también puede contener datos sensibles.',
              'The MCP server runs on your device. Vaelik uses your SSH identity and sends the result to the agent. Review each request carefully as command output can also contain sensitive data.')}</p>
          </article>
          <article>
            <ListChecks/><h3>{t('Cada permiso tiene un alcance', 'You choose the scope')}</h3>
            <p>{t(
              'Por defecto, Vaelik te pide permiso para cada acción. Puedes autorizar excepciones explícitas por host o patrón de comando. Cada solicitud queda registrada en tu equipo.',
              'Vaelik asks for permission for each action by default. Allow specific exceptions by host or command pattern. Vaelik logs each request on your device.')}</p>
          </article>
          <article>
            <Power/><h3>{t('Políticas de IA', 'AI policies for your team')}</h3>
            <p>{t(
              'Las funciones de IA vienen desactivadas y no incluyen telemetría. Tu organización puede desactivarlas por política o limitar los proveedores disponibles en el asistente de Vaelik.',
              'AI features are off by default and include no telemetry. Organization policies can disable these features or restrict which providers are available in the Vaelik assistant.')}</p>
            <a className="policy-preview-link" href={url(lang, 'enterprise') + '#agent-policies'}>
              {t('Probar políticas MCP', 'Try MCP policies')}<ArrowRight size={16}/>
            </a>
          </article>
        </div>
        <div className="assistant-note">
          <h3>{t('Elige el modelo del asistente', 'Choose your assistant’s model')}</h3>
          <p>{t(
            'Usa un modelo local con Ollama o LM Studio, o conecta a tu proveedor con tu propia clave de API. El asistente integrado oculta los secretos detectados antes de enviar el contexto que seleccionas.',
            'Run a local model with Ollama or LM Studio, or connect a provider using your own API key. The built-in assistant masks detected secrets before sending the context you select.')}</p>
        </div>
        <a className="link" href={url(lang) + '#mcp'}>{t('Ver las demos MCP', 'Watch the MCP demos')}<ArrowRight size={17}/></a>
      </div>
    </section>
  );
}
