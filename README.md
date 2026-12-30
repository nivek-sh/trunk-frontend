# Trunk Frontend

Interfaz web de Trunk con Nuxt 4, Vue, TypeScript, Node.js 26 LTS y pnpm.

## Endpoints de estado y puente privado

- `GET /health`: comprueba que el proceso Nitro de Nuxt responde (`200 {"status":"ok"}`).
- `GET /api/ready`: puente específico solo de servidor en Nitro que consulta `GET /ready` en `trunk-backend` a través de la red privada (`NUXT_BACKEND_URL`) con tiempo de espera acotado (`NUXT_BACKEND_TIMEOUT_MS`). No expone rutas arbitrarias del backend ni envía la URL privada al navegador.

## Variables de entorno

Copia `.env.example` a `.env` si ejecutas este repositorio de forma aislada:

```sh
cp .env.example .env
```

- `NUXT_BACKEND_URL`: URL privada de `trunk-backend` (por defecto `http://127.0.0.1:4000` en local). Configurada en `runtimeConfig` solo de servidor.
- `NUXT_BACKEND_TIMEOUT_MS`: tiempo límite en milisegundos para consultar el backend desde Nitro (por defecto `5000`).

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

Crea un servicio en Railway desde `nivek-sh/trunk-frontend`, rama `main`, con **dominio público HTTPS**. Railpack instala las dependencias con la versión de pnpm que declara `package.json`. El archivo [`railway.json`](./railway.json) configura `pnpm build`, el arranque con `node .output/server/index.mjs` y la comprobación en `/health`.

En Railway, configura:

- `NUXT_BACKEND_URL`: dirección interna de Hono en la red privada, por ejemplo `http://${{trunk-backend.RAILWAY_PRIVATE_DOMAIN}}:4000` con `PORT=4000` configurado en el backend.
- `NUXT_BACKEND_TIMEOUT_MS`: `5000` (opcional).

Tras desplegar ambos servicios, verifica `GET https://<dominio-frontend>/health` y `GET https://<dominio-frontend>/api/ready`.

La API se desarrolla y despliega por separado en [trunk-backend](https://github.com/nivek-sh/trunk-backend).

## Licencia

[MIT](./LICENSE).
