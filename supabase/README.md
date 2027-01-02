# Cuenta de Vaelik en escritorio

**Estado de la beta** · Acceso previo por correo y contraseña. El proyecto
`vaelik` pertenece a Hesperia Labs y está en París. [config.json](config.json)
declara la política de Supabase Auth. La aplicación incluye la URL del proyecto
y su [clave publicable](https://supabase.com/docs/guides/api/api-keys).
Cualquier operación de administración queda fuera de la aplicación.

Se puede continuar en local desde la primera pantalla. El inicio local sin
sesión recordada funciona sin consultar Auth ni su almacén de credenciales.
La cuenta es independiente de la protección del vault. Permite identificarte
en Vaelik. Sync, la admisión de dispositivos, los planes y los cobros siguen
pendientes. La cuenta de escritorio no aparece en Android ni en iOS.

## Cómo probar la cuenta

1. Abre **Cuenta de Vaelik** en Ajustes o elige **Crear cuenta** en la
   bienvenida. Usa una contraseña de al menos 12 caracteres distinta de la
   del vault. Deja **Recordarme en este equipo** sin marcar para una sesión
   en memoria.
2. Deja Vaelik y el diálogo abiertos. Abre el enlace en el navegador del mismo
   equipo en los 15 minutos siguientes. Vuelve a Vaelik para confirmar el
   resultado. Puedes solicitar un nuevo enlace después de un minuto.
3. En **Ajustes → Cuenta de Vaelik**, cierra sesión. Si activaste el llavero,
   comprueba antes que el perfil recupera la sesión al volver a abrir la app.
   En caso de error del llavero, revisa el aviso antes de cerrar el perfil.
4. Para restablecer tu contraseña, elige **He olvidado la contraseña**.
   Confirma el enlace y establece una nueva. Inicia sesión otra vez. Este
   proceso deja intactos la contraseña maestra, el kit y los datos del vault.

El [correo predeterminado de Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
solo llega a miembros de la organización del proyecto. El límite predeterminado
es de dos mensajes por hora para el conjunto del proyecto. No uses ese servicio
para pruebas automatizadas ni invites a usuarios al panel para eludir el límite.

## Qué se guarda

| Dato | Destino | Duración |
| --- | --- | --- |
| Correo y autenticación | Supabase Auth, por HTTPS | La cuenta persiste después del cierre de sesión |
| Verificador de PKCE | Memoria de un intento | Hasta completar, cancelar o caducar el intento |
| Sesión activa | Memoria del proceso | Hasta el cierre de sesión, la expiración sin renovación o la salida |
| Token de renovación con consentimiento | Llavero de inicio de sesión en macOS, Credential Manager en Windows o Secret Service en Linux | Se sustituye al renovar. Al cerrar sesión se solicita el borrado |
| Referencia opaca del perfil | Ajustes locales | Se quita al olvidar la sesión |

El navegador vuelve a un puerto efímero en IPv4 local. Cada solicitud tiene
una ruta aleatoria y un verificador propio. La aplicación comprueba el tipo de
retorno y el correo antes de admitir la sesión. El permiso de recuperación
solo permite el cambio de contraseña dentro de ese diálogo.

La identidad del almacén depende del proyecto, de la ruta de ajustes y de una
referencia aleatoria. Antes de trasladar o borrar el perfil, cierra sesión.
La falta de red al cerrar sesión puede impedir su revocación remota. El
bloqueo del vault cierra los diálogos sensibles y conserva la sesión de cuenta.
El servicio de identidad nunca recibe el kit, las claves SSH ni el contenido
del vault a través de este flujo. Consulta la [política de seguridad](../SECURITY.md).

## Prueba opcional del almacén del sistema

Después de compilar la app de escritorio, desde `app/`, puedes indicar la
ruta absoluta de tu biblioteca local de Vaelik y ejecutar esta prueba.

```sh
VAELIK_TEST_ACCOUNT_LIB=/ruta/a/libvaelik_ffi.dylib flutter test --no-pub tool/account_store_test.dart
```

En Linux usa `libvaelik_ffi.so` y en Windows, `vaelik_ffi.dll`. Se prueba
la lectura, la rotación y el borrado de un valor de prueba en una entrada
aleatoria del almacén real de la sesión de escritorio. Se exige que la
entrada esté vacía antes de escribir y se borra al terminar. La prueba puede
requerir que desbloquees tu llavero. No conecta con Supabase ni abre el vault.

## Prueba desechable

Con Python 3, Podman en ejecución y Flutter configurado, desde la raíz del
repositorio se puede repetir el alta con y sin reenvío.

```sh
(cd app && ../.fvm/flutter_sdk/bin/flutter pub get --enforce-lockfile)
python3 supabase/test/roundtrip.py
```

El [ejecutor](test/roundtrip.py) descarga las imágenes que falten por su
digest. El pod usa PostgreSQL en memoria, un [buzón sin reenvío](test/inbox.py)
y GoTrue. Solo publica Auth y la lectura del buzón en puertos aleatorios
de `127.0.0.1`. La contraseña y la clave de firma se generan para ese ensayo.
Se acortan los tiempos de reenvío. La [prueba del cliente](../app/tool/account_roundtrip_test.dart)
comprueba la confirmación, renovación, cierre, recuperación y rechazo de la
contraseña anterior con direcciones generadas de `example.test`. No requiere
vincular la CLI ni acceder al proyecto alojado.

## Antes de abrir el registro al público

- Configurar un remitente SMTP de Hesperia Labs, con el dominio verificado y
  sin seguimiento de enlaces. Revisar cuotas, entrega y protección frente a
  abusos. Las plantillas de [confirmación](templates/confirmation.html) y
  [recuperación](templates/recovery.html) son propuestas para ese remitente.
  La beta usa las plantillas predeterminadas con enlace.
- Verificar en el servicio alojado con cuentas autorizadas el alta, el
  reenvío, la recuperación, el cierre y la revocación. Probar el llavero
  también en equipos Windows y Linux, los errores y la retirada de permisos.
- Definir el proceso de borrado de cuenta, retención y atención de incidencias.
  Validar la información de privacidad antes de abrir el alta a terceros.
- Compilar con `--dart-define=VAELIK_ACCOUNT_PUBLIC_MAIL=true` solo cuando se
  haya verificado la entrega externa. Esa opción retira el aviso, sin cambiar
  cuotas ni activar SMTP. Para una compilación exclusivamente local usa
  `--dart-define=VAELIK_ACCOUNT=false`. Cierra antes las sesiones guardadas
  si necesitas quitarlas del llavero.

No hay contraseñas de infraestructura, claves de servicio ni datos de cuenta
en esta carpeta. Las referencias locales de la CLI quedan fuera de Git.
