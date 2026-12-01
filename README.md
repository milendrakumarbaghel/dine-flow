# DineFlow

DineFlow is a local-first restaurant QR ordering application. Owners can register, create a restaurant, manage categories, dishes and tables, download stable QR codes, and process orders. Guests can browse without an account, place an order, and follow its status.

## Requirements

- Java 25 and Maven 3.9+
- Node.js 20+
- PostgreSQL 15+
- Optional Cloudinary account for image uploads

## Local setup

1. The backend defaults to the configured Neon PostgreSQL database. For another database, set `DATABASE_URL` and `DATABASE_USER`.
2. Copy `backend/src/main/resources/application.properties.example` to `backend/src/main/resources/application.properties` for a new local checkout. Set `DATABASE_PASSWORD` in your environment or enter it only in that ignored local file. For a stable JWT signing key, set `JWT_SECRET`; local startup generates a temporary key when it is absent. Set `FRONTEND_URL` to the browser-accessible URL. For phone testing on a LAN, use your computer's LAN IP for both `FRONTEND_URL` and the Vite URLs below.
3. In `backend`, run `./mvnw spring-boot:run` or use an installed Maven. Flyway creates the schema at startup.
4. In `frontend`, run `npm install`, copy `.env.example` to `.env.local`, adjust the URLs, then run `npm run dev -- --host 0.0.0.0`.
5. Open the frontend URL, register an owner, create a restaurant, add a category and dish, add a table, then download its QR code from the owner workspace. Scan it to place a dine-in order.

If using a phone, the backend and frontend must both be reachable from the phone. A QR code generated with `localhost` works only on the same computer.

If using IntelliJ, run `DineFlowApplication` directly. If the log says `password authentication failed for user 'neondb_owner'`, check for any `SPRING_DATASOURCE_PASSWORD`, `DATABASE_URL`, or `DATABASE_USER` overrides in its run configuration.

Cloudinary upload is enabled when `CLOUDINARY_API_SECRET` is set for the cloud name and API key in `application.properties`, or when a complete `CLOUDINARY_URL` is set. Keep the secret in the environment; do not commit it. Image URLs can be entered directly when Cloudinary is not configured. `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) create the first admin account on startup. Admin access is at `/admin`.

## Demo data

The configured Neon database has a demo owner (`demo@dineflow.local`), a restaurant (`demo-bistro`), three categories, seven dishes, four tables, and three sample orders. Open `/m/demo-bistro` in the frontend to view the public menu.

To seed another database, set `DINEFLOW_DEMO_SEED=true` and `DINEFLOW_DEMO_PASSWORD` to a password of at least 12 characters in the backend process environment, then start the backend. The seed runs only when enabled and adds missing demo records without duplicating them. If the demo owner already exists, rerunning the seed does not change its password.

## Deploy the backend on Render

The root [render.yaml](render.yaml) defines a Docker web service for the `backend` folder. Connect this repository through Render's **New → Blueprint** flow. Render prompts for the database values; the frontend URL is already configured:

If you create a Docker web service manually, set **Root Directory** to `backend`, **Dockerfile Path** to `./Dockerfile`, and leave **Docker Build Context Directory** empty. The Docker image defaults to the `render` Spring profile. Manually created services do not receive the Blueprint's generated `JWT_SECRET`, so set a long random `JWT_SECRET` in Render's Environment page.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | A JDBC URL such as `jdbc:postgresql://<host>/<database>?sslmode=require` (without credentials) |
| `DATABASE_USER` | Your Neon database user |
| `DATABASE_PASSWORD` | Your Neon database password |
| `FRONTEND_URL` | Set by the Blueprint to `https://dine-flow-mauve.vercel.app` |

Render generates `JWT_SECRET`. Add `CLOUDINARY_API_SECRET` or `CLOUDINARY_URL` in Render's Environment page if image uploads are needed. Leave `DINEFLOW_DEMO_SEED` unset on the deployed service. The Docker build uses `application-render.properties`, which reads secrets from the environment, and excludes the local `application.properties` from its build context. Check `/api/public/health` on the deployed backend after the service becomes live.

The local `application.properties` is now ignored by Git, but its previous committed versions remain in Git history. Rotate the Neon password before making the repository public or deploying it, then update the ignored local file and Render's `DATABASE_PASSWORD` value.

For a deployed frontend, set `VITE_API_URL=https://<backend-host>/api` and `VITE_WS_URL=wss://<backend-host>/ws` in its build environment, then rebuild it. The backend's `FRONTEND_URL` must match that frontend origin.

For Vercel, set the project's root directory to `frontend`. The `frontend/vercel.json` rewrite serves `index.html` for direct visits and refreshes on React Router paths such as `/owner` and `/m/demo-bistro`.

## Backend packages

The Spring Boot application starts in `com.dineflow`, so it scans the packages below it:

| Package | Contents |
| --- | --- |
| `controller` | REST endpoints and request handling |
| `dto` | Request records and validation |
| `service` | Authentication and image upload logic |
| `entity` | JPA entities, one class per file |
| `repository` | Spring Data repositories, one interface per file |
| `security` | JWT tokens, request filter, rate limiting, and HTTP security |
| `config` | WebSocket setup, admin bootstrap, and opt-in demo seed |
| `exception` | Application exceptions |
| `advices` | Global REST exception handler |

## API and security

The REST base URL is `/api`. Public menu and order routes are under `/api/public`; owner routes under `/api/owner`; admin routes under `/api/admin`. Owners authenticate with a 15-minute signed JWT and rotating, persisted refresh token. Passwords use BCrypt. The guest tracking token is a random UUID. Checkout requires an `Idempotency-Key` UUID header and calculates all prices from the database. QR PNGs are generated by ZXing. STOMP subscriptions use `/ws`, `/topic/restaurants/{id}/orders`, and `/topic/orders/{trackingToken}/status`; the client also polls REST to recover from disconnects. Public requests have a basic in-process rate limit.

## Verification

- `cd frontend && npm test && npm run build && npm run lint`
- `cd backend && ./mvnw test`

The tests cover cart isolation, token tampering, rejection of closed restaurants or dishes outside the restaurant, an HTTP owner-to-guest ordering flow, and idempotent demo seeding using a test-only H2 database. Flyway V1, Spring Boot startup, and the demo seed were also verified against the configured Neon database; the HTTP integration tests still use test-only H2.

## Design and component sources

- The visual system uses Tailwind CSS design tokens, a persistent dark theme, and original CSS with the coral, forest and ivory palette; the hero's static art is original CSS geometry.
- Hero entrance uses [Motion for React](https://motion.dev/docs/react) (`framer-motion` package). Feature graphic scroll reveals use [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) with context cleanup.
- Desktop hero 3D uses procedural geometry with [Three.js](https://threejs.org/docs/), [React Three Fiber](https://r3f.docs.pmnd.rs/api/canvas), and Drei. It loads separately and falls back to CSS art on mobile, reduced-motion devices, or without WebGL.
- Lucide icons are used across the UI; the dashboard chart uses Recharts. Authentication forms use React Hook Form and Zod validation.
- The cart island, form states, and buttons are original components. No source from Animmaster Lib, Skiper UI, Vengeance UI, Thinking Orbs, Animate UI, AnimateVerse, Uiverse, Uilora, or Forge UI was copied or installed. Their source, compatibility, and licensing were not sufficiently verified for integration. The original interactions avoid claiming those libraries as dependencies.

## Current limits

The current build covers the primary ordering workflow but does not include password reset email, full onboarding wizard, printable QR labels, order history screens, or the requested third-party animation kit components. The dashboard supports category and dish edits as well as creation and removal. There is no payment integration. The app now starts against Neon after Flyway V1; the complete owner-to-guest browser flow has not been exercised on Neon.
