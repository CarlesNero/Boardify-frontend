# Boardify

Página de inicio con tus marcadores, ordenados por perfiles. React, TypeScript, Vite y Tailwind.

## Desarrollo

```bash
npm install
npm run dev
```

Vite sirve la web en `http://localhost:5173` y reenvía `/auth` y `/api` al backend en `http://localhost:3000`.

| Comando           | Qué hace                            |
| ----------------- | ----------------------------------- |
| `npm run build`   | Comprueba los tipos y genera `dist` |
| `npm run lint`    | ESLint                              |
| `npm run preview` | Sirve `dist`                        |

## Sesión

El acceso es el de Suite Auth. La web enlaza a `/auth/oidc/login` y el backend abre la sesión con una cookie `HttpOnly`: el navegador no guarda ningún token.

La web y la API se publican en el mismo dominio. El proxy tiene que enviar `/auth` y `/api` al backend, y el resto a la web. No hay variables de entorno.

`/?perfil=<id>` abre un perfil concreto. Es el enlace que usa el hub.
