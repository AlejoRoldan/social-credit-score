# Piloto de Entrevecinos en Amazon ECS Express Mode

ECS sirve la interfaz y la API desde la misma URL HTTPS. Supabase conserva PostgreSQL y Auth, incluido el envío del código de acceso.

## Imagen y servicio

Construir la imagen desde el commit que se va a desplegar. La imagen solo contiene los archivos necesarios para el servidor, incluida la CA pública de Supabase.

```powershell
$revision = git rev-parse HEAD
docker build --platform linux/amd64 --build-arg "REVISION=$revision" --tag "entrevecinos-piloto:$revision" .
```

Publicar la imagen en un repositorio privado de ECR en `us-east-2`. Crear el servicio `entrevecinos-piloto` en ECS Express Mode con esa imagen, arquitectura `X86_64`, puerto `8000` y comprobación `/healthz`. El rol de infraestructura permite administrar los recursos de Express Mode. El rol de ejecución lee la imagen, escribe los registros y necesita `secretsmanager:GetSecretValue` sobre los dos secretos de PostgreSQL. Las tareas necesitan salida al pooler de Supabase por TCP `5432` y a Auth por HTTPS.

Si se usa la URL generada por ECS, iniciar el servicio sin las variables del piloto para obtener su URL. En ese primer arranque, `/healthz` solo verifica el servidor y `/piloto` devuelve `404`. Configurar el entorno de pruebas y el piloto en la siguiente revisión del servicio.

## Configuración de la revisión del piloto

| Variable | Origen o valor |
| --- | --- |
| `ENTREVECINOS_ENV` | `staging` |
| `ENTREVECINOS_REVISION` | SHA completo incorporado en la imagen al compilar |
| `STAGING_DATABASE_URL` | Secret de Secrets Manager con la conexión del rol `entrevecinos_staging_reader` |
| `PILOT_DATABASE_URL` | Secret de Secrets Manager con la conexión del rol `entrevecinos_pilot_app` |
| `SUPABASE_AUTH_URL` | URL HTTPS del proyecto de pruebas de Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Clave pública `sb_publishable_` del mismo proyecto |
| `PILOT_URL` | Origen HTTPS final de ECS, sin `/piloto` |
| `PILOT_PRIVACY_NAME`, `PILOT_PRIVACY_EMAIL` | Responsable y correo de contacto del aviso del piloto |

Usar el pooler de Supabase en modo sesión y la opción `?sslmode=verify-full&sslrootcert=backend/staging/supabase-ca.crt` en las dos conexiones. Si las conexiones ya tienen parámetros, conservarlos y agregar los dos usos de TLS con `&`. Guardar cada URL como un valor de texto completo en Secrets Manager. ECS debe inyectarlas como secretos del contenedor.

## Prueba de aceptación

1. Confirmar que `/healthz` devuelve `200` y `/version` informa `staging`, datos `synthetic` y el SHA desplegado. Confirmar que `/piloto` y `/api/pilot/config` responden por el mismo origen HTTPS.
2. Verificar que el registro requiere invitación. Con una cohorte de prueba controlada, comprobar que dos correos externos reciben códigos de Supabase, pueden iniciar sesión en dispositivos o sesiones independientes y completan una invitación entre cuentas y una solicitud ficticia.
3. Revisar el aviso de privacidad y el recorrido de limpieza antes de compartir el acceso con la cohorte. El [procedimiento de Supabase](piloto-web.md) documenta los esquemas, las plantillas y el manejo de las cohortes.
