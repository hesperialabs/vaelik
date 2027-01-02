# Vaelik.com · Web de lanzamiento

La versión para probar se sirve en [español](http://127.0.0.1:4173/es) e [inglés](http://127.0.0.1:4173/en). Es una aplicación Next.js con React, TypeScript, Tailwind y Motion. Se ejecuta separada del cliente Flutter y del núcleo Rust. El servidor se limita a la interfaz local del equipo.

## Arrancar desde la raíz del repositorio

Se ha probado con Node.js 24. Si las dependencias de `web` ya están instaladas, basta con el comando de desarrollo.

```sh
npm --prefix web ci
npm --prefix web run dev -- -p 4173
```

En una segunda terminal se puede comprobar el resultado optimizado. Las pruebas de Playwright inician y cierran su servidor auxiliar en el puerto 4174. En un equipo nuevo se instalan los navegadores de prueba una vez.

```sh
cd web
npm run typecheck
npm run lint
npm run build
npx playwright install chromium webkit
npm test
```

Para servir la compilación en lugar del servidor de desarrollo, usa `npm --prefix web run start -- -p 4173` con el puerto libre.

## Vista previa en Cloudflare Pages

La rama `staging` tiene enlaces estables en [español](https://staging.vaelik-preview.pages.dev/es) e [inglés](https://staging.vaelik-preview.pages.dev/en). Cualquiera puede abrirlos sin código y compartirlos. Las actualizaciones de esta rama también quedan visibles en esas direcciones. Los avisos `noindex` y `robots.txt` piden a los buscadores que omitan la web. No protegen contenido privado.

Cloudflare Access protege las URL individuales de los despliegues en `*.vaelik-preview.pages.dev`. Solo `staging.vaelik-preview.pages.dev` tiene la excepción pública `/*`. Para volver a exigir el código, elimina ese patrón de la aplicación de Vaelik en **Manage public paths** y guarda el cambio.

Desde `web/`, genera la exportación y compruébala en el emulador local de Pages. Con el emulador abierto, `npm test` en otra terminal reutiliza el puerto 4174.

```sh
npm run build:preview
npx wrangler@4 pages dev out --ip 127.0.0.1 --port 4174
```

Al integrar cambios de `web/` en `main`, [Web staging](../.github/workflows/web-staging.yml) compila la web y envía los archivos de `web/out/` a la rama `staging` del proyecto `vaelik-preview`. Las solicitudes de cambio comprueban la compilación sin desplegar. Los cambios que solo afectan a la aplicación de Vaelik no actualizan la web.

Para repetir una subida, abre [Web staging en GitHub Actions](https://github.com/hesperialabs/vaelik/actions/workflows/web-staging.yml), elige **Run workflow** y selecciona `main`. La última comprobación compara las portadas en español e inglés con los archivos generados. Si el proyecto tiene un dominio propio o cambia su rama de producción, el flujo se detiene antes de subir los archivos.

El entorno de GitHub `web-staging` admite únicamente la rama `main`. Sus secretos son `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN`. El permiso de escritura de Pages abarca los proyectos de la cuenta. Mantén la credencial en ese entorno, fuera de la compilación y de las variables `NEXT_PUBLIC_*`.

La exportación incorpora las [cabeceras](cloudflare/_headers), la [redirección de la raíz a español](cloudflare/_redirects) y [robots.txt](cloudflare/robots.txt). Para volver a usar `npm run start`, genera antes una compilación de servidor con `npm run build`.

## Qué probar

| Ruta en español | Ruta en inglés | Recorrido |
| --- | --- | --- |
| [/es](http://127.0.0.1:4173/es) | [/en](http://127.0.0.1:4173/en) | Ver demo recorre siete capítulos en 39 segundos. Añade `prod-eu-01`, cifra y sincroniza sus datos, desbloquea la bóveda, verifica el intercambio híbrido y abre la terminal en el móvil. Pulsa Agente para saltar a la solicitud de Codex. |
| [/es#mcp](http://127.0.0.1:4173/es#mcp) | [/en#mcp](http://127.0.0.1:4173/en#mcp) | «Diagnóstico» empieza una vez al quedar visible la mitad de la consola. Elige «Túnel a staging» para abrir el panel privado o vuelve a pulsar la opción activa para repetirla. Cada demo dura 18 segundos y se reproduce independientemente del desplazamiento. |
| [/es/seguridad#agent-security](http://127.0.0.1:4173/es/seguridad#agent-security) | [/en/security#agent-security](http://127.0.0.1:4173/en/security#agent-security) | Revisa permisos, resultados de herramientas, políticas de organización y modelos propios o locales. |
| [/es#logs](http://127.0.0.1:4173/es#logs) | [/en#logs](http://127.0.0.1:4173/en#logs) | Busca el 502, pulsa reproducir y revisa el proceso que ocupa el puerto 8080. Cambia de pestaña para explorar el resto del cliente. |
| [/es/seguridad](http://127.0.0.1:4173/es/seguridad) | [/en/security](http://127.0.0.1:4173/en/security) | La comprobación de huellas se reproduce al entrar. Pulsa «Simular coincidencia» o «Simular cambio» para ver el otro desenlace. Más abajo puedes comparar la negociación SSH con varios servidores. |
| [/es#sync](http://127.0.0.1:4173/es#sync) | [/en#sync](http://127.0.0.1:4173/en#sync) | Sigue el host desde macOS hasta los cinco dispositivos. Elige cualquier icono en la órbita para cambiar el origen. Los enlaces junto al texto abren las descargas. |
| [/es#enterprise](http://127.0.0.1:4173/es#enterprise) | [/en#enterprise](http://127.0.0.1:4173/en#enterprise) | Ajusta el equipo entre 1 y 250 personas. El presupuesto completo conserva la selección inicial y admite hasta 10.000 personas. |
| [/es#pricing](http://127.0.0.1:4173/es#pricing) | [/en#pricing](http://127.0.0.1:4173/en#pricing) | Cambia de mensual a anual. La línea de doce meses destaca los dos incluidos y las tarjetas comparan el total de doce cuotas con el pago anticipado. Abre el resumen de Sync o Team. |
| [/es/enterprise](http://127.0.0.1:4173/es/enterprise) | [/en/enterprise](http://127.0.0.1:4173/en/enterprise) | El relevo de Leo a Inés empieza al entrar. Pulsa «Ver registro» para consultar los cuatro eventos y vuelve al resultado con «Volver al relevo» o Escape. «Calcular precio» salta al presupuesto y conserva los usuarios y el periodo. |
| [/es/enterprise#agent-policies](http://127.0.0.1:4173/es/enterprise#agent-policies) | [/en/enterprise#agent-policies](http://127.0.0.1:4173/en/enterprise#agent-policies) | Elige «Permitir uptime», cambia a `free -h` y prueba a rechazarlo. Vuelve a pedir permiso y concédelo una sola vez. |
| [/es#download-vaelik](http://127.0.0.1:4173/es#download-vaelik) | [/en#download-vaelik](http://127.0.0.1:4173/en#download-vaelik) | El emblema da paso al lobo. Tras el salto, pulsa el lobo para repetirlo y saludar. La descarga está disponible durante toda la secuencia. |
| [/es/desde-termius](http://127.0.0.1:4173/es/desde-termius) | [/en/from-termius](http://127.0.0.1:4173/en/from-termius) | Al entrar se reproduce una vez la importación de `web-1` y su túnel en 16 segundos. Pulsa `bastion` para ver los saltos o `lab-mosh` para ver el aviso de Mosh. Cada clic reinicia el ejemplo elegido hasta que responde a `hostname`. |
| [/es/descargar](http://127.0.0.1:4173/es/descargar) | [/en/download](http://127.0.0.1:4173/en/download) | Al entrar se reproduce una vez la secuencia de 10 segundos del sistema detectado. Pulsa otra plataforma para cambiar de animación o la misma para repetirla. La descarga está disponible desde el principio. En Linux prueba las dos arquitecturas. En iOS y Android sigue la autorización del móvil. |
| [Ahorro anual](http://127.0.0.1:4173/es/desde-termius#compare) | [Annual savings](http://127.0.0.1:4173/en/from-termius#compare) | Compara Starter, Pro, Team y Business con Vaelik. Ajusta los usuarios, cambia el periodo y abre la tabla de precios. La comparación con una oferta Enterprise conserva tamaño y periodo. |
| [Guía de migración](http://127.0.0.1:4173/es/desde-termius#import) | [Migration guide](http://127.0.0.1:4173/en/from-termius#import) | Selecciona varios hosts, revisa los avisos, edita la selección y continúa a Descargas. |

Con movimiento reducido, las demos de Agentes, Seguridad, Enterprise, Descargas y Migración muestran directamente el resultado de la opción elegida. El hero permite avanzar por pasos y también aplica este modo por debajo de 520 píxeles de alto. Si la pantalla tiene además al menos 560 píxeles de ancho, el reproductor y el teléfono se muestran lado a lado. En el cierre, la preferencia de movimiento reducido deja al lobo sentado y evita descargar las poses del salto.

## Animación y agentes

La [portada](components/Hero.tsx) usa un [reproductor de Motion](components/story/useScrollPlayer.ts) vinculado al desplazamiento. La rueda, el gesto táctil, la navegación a otra sección, el teclado o un clic fuera de los controles interrumpen la reproducción. Los botones de capítulo saltan a instantes concretos de la secuencia. No hay ningún vídeo que descargar para recorrer la página.

Agentes comparte la [reproducción automática](components/detail/arrival.ts) de Seguridad, Enterprise, Descargas y Migración. La consola debe permanecer al menos un 50 % visible durante 160 ms para que un salto rápido a Precios no inicie la demo al pasar. Una elección manual arranca al instante y tiene prioridad sobre el inicio automático. Las [pruebas de MCP](tests/mcp.spec.ts) cubren ambos recorridos y la navegación por teclado.

Los [tiempos del hero](components/story/timeline.ts) sincronizan la escritura, el cifrado, la trayectoria del paquete, el [lector biométrico ilustrado](components/story/BiometricUnlock.tsx) y el [intercambio híbrido](components/story/Handshake.tsx) antes de abrir la terminal. La demo supone un móvil autorizado, un servidor compatible y una huella de servidor de confianza guardada previamente. No se accede a ningún sensor biométrico. La cámara y los controles del teléfono están en [story.css](app/story.css) y [verification.css](app/verification.css).

En el último capítulo, [Codex pide autorización desde el escritorio](components/story/PhoneApproval.tsx) para consultar el espacio libre con `df -h /` en `ops@prod-eu-01`. La reproducción y el scroll ilustran un toque en «Permitir una vez». El botón «Agente» deja la escena en pausa para elegir en la pantalla del teléfono. Rechazar bloquea el ejemplo aunque sigas bajando. «Volver a probar» abre otra solicitud. Los controles funcionan con teclado y movimiento reducido. La aprobación remota forma parte de la maqueta de lanzamiento. Los datos de la escena son ficticios y la decisión solo afecta al reproductor de portada.

[AgentDemo.tsx](components/AgentDemo.tsx) ilustra las decisiones del [diseño de MCP de Vaelik](../docs/adr/ADR-008-ia-mcp-y-byok.md) y la [arquitectura de IA](../docs/ARCHITECTURE.md#9-ia). En [Diagnóstico](components/story/Diagnosis.tsx), Codex consulta los registros de tres hosts bajo una regla de lectura preautorizada. Las nueve respuestas se agrupan por servidor. Codex compara las versiones en el repositorio local y detecta que `prod-eu-03` quedó en v2.8.3. «Ver pruebas» muestra el registro de muestra y la ruta añadida. En [Túnel a staging](components/story/StagingTunnel.tsx), Claude Code solicita un reenvío de puerto para visualizar un panel privado. Cerrar el túnel interrumpe la simulación, incluso al mover la página. El visitante puede volver a abrirlo o reiniciar el recorrido. La web no inicia servidores MCP, llama a modelos, lee credenciales ni ejecuta comandos. Los permisos y el tratamiento de los datos son decisiones del cliente Vaelik. El [protocolo MCP](https://modelcontextprotocol.io/specification/latest/server/tools) permite distintas formas de interacción. Las referencias de integración son [Codex](https://developers.openai.com/codex/mcp/) y [Claude Code](https://code.claude.com/docs/en/mcp).

Las [animaciones de Seguridad y Enterprise](components/detail/DetailStory.tsx) empiezan al entrar en cada página, duran 18 segundos y mantienen el resultado al terminar. Desplazarse o seguir un enlace interno deja que la animación continúe a su ritmo. Los [tiempos](components/detail/timing.ts) mantienen sincronizados el dibujo y los [rótulos](components/detail/chapters.ts). En Seguridad, cambiar la huella repite solo la comparación final. En Enterprise, abrir el registro adelanta el relevo hasta su resultado. La nueva clave protege las siguientes actualizaciones de la bóveda y Leo conserva sus copias anteriores.

[Descargas](components/Install.tsx) y [Migración](components/detail/MigrationStory.tsx) comparten la [reproducción automática y los tiempos de sus rótulos](components/detail/arrival.ts). Al seleccionar una plataforma o un host, la nueva secuencia sustituye a la anterior. Si vuelves a pulsar la misma opción, se repite. En Descargas los enlaces directos con `#mac`, `#win`, `#linux`, `#ios` y `#android` tienen prioridad sobre la detección del navegador. Desplazarse por la página no altera la reproducción. La comparación de sumas es ilustrativa y usa el SHA-256 publicado para el paquete elegido. «Versión y verificación» permite copiarlo completo. La web no lee el archivo descargado, el llavero ni los datos de Termius. Las [pruebas](tests/arrival.spec.ts) cubren la reproducción automática, el cambio de paquete, la llegada del prompt, la copia de campos, la verificación, el ahorro y el modo sin movimiento.

La [demo de políticas](components/detail/PolicyDemo.tsx) continúa con Inés y `prod-eu-04`. Cada combinación de política y comando inicia una solicitud independiente. Todos los resultados están preparados en el navegador. La demo funciona sin conexión después de cargar la página. Las [pruebas del recorrido](tests/detail.spec.ts) cubren las dos huellas, el registro, el ámbito de los permisos y la navegación con teclado.

La [órbita](components/VaultOrbit.tsx) se activa una vez al entrar en pantalla. Las siguientes reproducciones son manuales. Con movimiento reducido se muestra directamente la confirmación de los cinco dispositivos. Las señales del [circuito de seguridad](components/VaultCircuit.tsx) y los efectos de entrada en [motion.css](app/motion.css) acompañan el desplazamiento normal.

El [selector de precios](components/Pricing.tsx), la [calculadora de ahorro](components/MigrationSavings.tsx) y el presupuesto comparten [las tarifas y la duración del prepago](lib/pricing.ts). El [cierre](components/Wolf.tsx) espera a que estén disponibles el retrato y la secuencia de movimiento. El fondo, el salto y la altura de las patas se ajustan en [closing.css](app/closing.css). El [registro de recursos](ARTE.md#salto-del-lobo) incluye la procedencia de las poses.

Antes de publicar, comprobar en la aplicación candidata las solicitudes, los permisos por host o comando, los registros, las políticas de organización y el filtrado de secretos del asistente. La maqueta comercial describe el alcance de lanzamiento.

## Datos y alcance

- Los textos de producto corresponden al lanzamiento previsto con la hoja de ruta inicial completada. Las interfaces de ejemplo usan datos ficticios. La demo representa una nueva conexión desde el móvil tras sincronizar un host. No ejecuta órdenes, accede a archivos, abre túneles ni transfiere una sesión activa.
- La sección de seguridad se apoya en la [matriz de interoperabilidad de Vaelik](https://github.com/hesperialabs/vaelik/blob/v0.5.0-beta.1/docs/spikes/S2-ssh.md#5-matriz-de-interoperabilidad) y el [modelo de OpenSSH](https://www.openssh.org/pq.html). El intercambio híbrido requiere un servidor compatible.
- [lib/pricing.ts](lib/pricing.ts) contiene el precio por usuario. Las tarifas de 5, 10 y 15 USD mensuales corresponden a la mitad de la referencia mensual publicada por [Termius para Pro, Team y Business](https://termius.com/pricing) con facturación anual, consultada el 1 de enero de 2027. En Vaelik se cobran diez meses por el año anticipado. Termius Enterprise tiene presupuesto personalizado. La calculadora permite comparar una cifra anual introducida por el visitante. El cálculo y el archivo se producen en el navegador.
- [lib/platforms.ts](lib/platforms.ts) y [lib/site.ts](lib/site.ts) apuntan a la [distribución pública de escritorio](https://github.com/hesperialabs/vaelik/releases/tag/v0.5.0-beta.1). Antes de publicar, sustituir juntos la versión, los paquetes, las firmas y las sumas por los de la candidata comercial. Las fichas de iOS y Android muestran una guía. Para activar el enlace a cada tienda, configurar `NEXT_PUBLIC_IOS_URL` y `NEXT_PUBLIC_ANDROID_URL` con sus URL oficiales y recompilar.
- Los planes apuntan a la instalación y explican la activación en la aplicación. Esta web no procesa pagos ni altas. Las tarifas utilizadas aquí no cambian las suscripciones de la aplicación. Validar las condiciones de la oferta, las funciones de equipo y el recorrido de instalación con la versión de lanzamiento.
- Cada página incluye sus alternativas de idioma y URL canónica. La vista local tiene `noindex,nofollow` en [app/[lang]/layout.tsx](app/%5Blang%5D/layout.tsx). Se puede revisar la indexación al preparar el dominio. La web no utiliza analítica externa. El despliegue automático se limita a la vista previa.

Los [recursos visuales y sus instrucciones](ARTE.md) se incluyen junto al código.
