# Runn · Publicar la web con registro de usuarios

Esta carpeta es la web de Runn lista para Netlify, con registro e inicio de sesión (Supabase).
Cada persona crea su usuario con email y contraseña (o con Google, si lo activas) y su perfil,
plan y entrenos quedan guardados en su cuenta. Nadie puede ver los datos de otra persona.

Coste: 0 € para empezar (Supabase y Netlify tienen plan gratuito). Tiempo: unos 15–20 minutos.

---

## 1. Supabase (la base de datos y las cuentas)

1. Entra en https://supabase.com y crea una cuenta.
2. **New project**. Ponle de nombre `runn`, elige una contraseña para la base de datos (guárdala) y como región **una de Europa** (por ejemplo Frankfurt o París).
3. Cuando termine de crearse, abre **SQL Editor** (menú de la izquierda) → **New query**, pega todo el contenido del archivo `supabase/schema.sql` y pulsa **Run**. Debe decir «Success».
4. Ve a **Project Settings → API Keys** (o **Data API**) y copia dos cosas:
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - La clave **publishable** o **anon** (la pública; **nunca** la `service_role` / secret).
5. **Muy recomendable antes de compartir el enlace:** Supabase solo manda unos pocos emails por hora con su servidor de prueba. En **Authentication → Sign In / Providers → Email** puedes:
   - desactivar **Confirm email** (la gente entra nada más registrarse), o
   - configurar tu propio servidor de correo en **Authentication → Emails → SMTP** (por ejemplo con Resend o Brevo, gratis para empezar).

## 2. Netlify (la web)

Netlify necesita los archivos desde GitHub para poder ejecutar las funciones del servidor (arrastrar la carpeta no las incluye).

1. En https://github.com crea un repositorio **privado** llamado `runn-web` y sube **todo el contenido** de esta carpeta (botón **Add file → Upload files**, arrastra todo, incluida la carpeta `netlify`, y pulsa **Commit changes**).
   *(Si prefieres, Claude puede crear el repositorio y subir los archivos por ti.)*
2. Entra en https://app.netlify.com con tu cuenta de GitHub → **Add new project → Import an existing project → GitHub** → elige `runn-web` → **Deploy**. No hace falta tocar nada de la configuración.
3. En el proyecto de Netlify ve a **Project configuration → Environment variables** y añade:

| Variable | Valor | ¿Obligatoria? |
|---|---|---|
| `SUPABASE_URL` | la Project URL del paso 1.4 | Sí |
| `SUPABASE_ANON_KEY` | la clave publishable/anon del paso 1.4 | Sí |
| `ANTHROPIC_API_KEY` | tu clave de la API de Anthropic | Para el chat del entrenador, el feedback con IA y leer capturas |
| `ANTHROPIC_MODEL` | por defecto `claude-sonnet-5-5` | No |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | clave y región de Azure AI Speech | Solo para descargar el audio MP3 con voz de locutor |
| `AZURE_VOICE`, `AZURE_RATE` | p. ej. `es-ES-AlvaroNeural`, `0%` | No |
| `RUNN_GOOGLE_LOGIN` | `1` para mostrar «Continuar con Google» | No (ver paso 4) |

4. **Deploys → Trigger deploy → Deploy project** para que coja las variables.
5. Copia la dirección de tu web (algo como `https://runn-xxxx.netlify.app`; puedes cambiar el nombre en **Project configuration → Change project name**).

## 3. Conectar las dos

En Supabase → **Authentication → URL Configuration**:
- **Site URL**: la dirección de tu web de Netlify.
- **Redirect URLs**: añade la misma dirección seguida de `/**` (por ejemplo `https://runn-xxxx.netlify.app/**`).

Sin esto, los emails de confirmar cuenta y de cambiar contraseña llevarían a una dirección equivocada.

## 4. (Opcional) Entrar con Google

En Supabase → **Authentication → Sign In / Providers → Google**, actívalo siguiendo sus pasos (hay que crear un «OAuth client» en Google Cloud). Después pon `RUNN_GOOGLE_LOGIN=1` en Netlify y vuelve a desplegar.

---

## Cómo funciona

- Al abrir la web aparece la pantalla de **Entrar / Crear una cuenta / ¿Olvidaste la contraseña?**.
- Los datos de cada persona se guardan en la tabla `runn_state` (una fila por usuario) con seguridad por filas: cada uno solo puede leer y cambiar la suya.
- Se guarda solo 2 segundos después de cada cambio y también una copia en el navegador.
- Si alguien ya usaba la web en ese navegador, sus datos se suben a su cuenta la primera vez que entra.
- En **Ajustes → 👤 Tu cuenta**: ver con qué cuenta has entrado, cambiar la contraseña y cerrar sesión.
- El chat, el feedback con IA, la lectura de capturas y el audio MP3 solo funcionan con la sesión iniciada, para que nadie de fuera gaste tu clave de la API.
- Para ver cuántos usuarios tienes: Supabase → **Authentication → Users**.
