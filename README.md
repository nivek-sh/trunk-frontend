# Trunk Frontend

Interfaz web de Trunk con Nuxt 4, TypeScript, Node.js 26 LTS y pnpm. La página principal se renderiza en el servidor y `GET /health` devuelve `{"status":"ok"}` para verificar que el servicio responde.

## Desarrollo

Con Nix y las flakes habilitadas, ejecuta en la raíz del repositorio:

```sh
nix develop
pnpm install --frozen-lockfile
pnpm dev
```

La app queda disponible en `http://localhost:3000`. Ejecuta `pnpm typecheck` para verificar los tipos.

## Producción y Railway

```sh
pnpm install --frozen-lockfile
pnpm build
NODE_ENV=production pnpm start
```

Crea un servicio en Railway desde `nivek-sh/trunk-frontend`, rama `main`. Railpack instala las dependencias con la versión de pnpm que declara `package.json`. El archivo `railway.json` configura `pnpm build`, el arranque con `node .output/server/index.mjs` y la comprobación en `/health`. Nitro escucha en todas las interfaces y usa el `PORT` de Railway. En local, el puerto por defecto es `3000`.

La API se desarrolla y despliega por separado en [trunk-backend](https://github.com/nivek-sh/trunk-backend).
