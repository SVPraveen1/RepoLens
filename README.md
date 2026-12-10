# RepoLens

RepoLens is an AI-assisted GitHub repository explorer. Connect a GitHub account, sync repositories, index a repository's source code, and ask questions about the indexed code through a streaming chat interface.

The application is currently under active development.

## Features

- Sign in with GitHub OAuth.
- Sync and browse accessible GitHub repositories.
- Filter repositories by visibility and indexing status.
- Index repository source code and store searchable embeddings.
- Chat with indexed repositories and receive file citations.
- Store application data and vector embeddings in PostgreSQL with pgvector.

## Architecture

| Area | Technologies |
| --- | --- |
| Web client | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend API | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |
| AI and retrieval | Spring AI, Google Gemini, PostgreSQL/pgvector |
| Database | PostgreSQL; Neon is configured for the hosted database |

The client runs on `http://localhost:3000` and the backend API on `http://localhost:8080` by default.

## Prerequisites

- Node.js 20.19+, 22.13+, or 24+ and npm.
- JDK 21.
- A PostgreSQL database with pgvector support (for example, Neon).
- A GitHub OAuth App.
- A Google Gemini API key.
- Docker Desktop, if you want to run the backend through Docker Compose.

## Configuration

Create `backend/.env` from the safe template:

```powershell
Copy-Item backend/.env.example backend/.env
```

If `backend/.env` already exists, do not overwrite it. Edit it locally and fill in the required values. The client’s public API origin is configured separately:

```powershell
Copy-Item client/.env.example client/.env.local
```

Set `NEXT_PUBLIC_API_BASE_URL` in `client/.env.local` for local development if the backend is not at `http://localhost:8080`. For production, this public URL must be set when building the client image; Next.js embeds `NEXT_PUBLIC_*` values into the browser bundle at build time.

| Variable | Purpose |
| --- | --- |
| `DB_URL` | JDBC URL for PostgreSQL, for example `jdbc:postgresql://HOST/DATABASE?sslmode=require&channel_binding=require` |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GITHUB_CLIENT_ID` | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret |
| `TOKEN_ENCRYPTOR_PASSWORD` | Secret used to encrypt stored GitHub access tokens |
| `TOKEN_ENCRYPTOR_SALT` | Salt used by the token encryptor |
| `FRONTEND_URL` | Frontend origin used after OAuth sign-in |
| `CORS_ALLOWED_ORIGINS` | Comma-separated, exact browser origins allowed to call the API |
| `SERVER_PORT` | Backend listen port; defaults to `8080` |

The backend imports this file as Java properties. Use `KEY=value` lines without `export`; do not commit the real `.env` file. The token-encryption password and salt must remain stable for data encrypted with them to remain decryptable.

For local GitHub OAuth, configure the OAuth App callback URL as:

```text
http://localhost:8080/login/oauth2/code/github
```

Set the OAuth App homepage to `http://localhost:3000`. The client defaults to the local API URL; to use a different backend, set `NEXT_PUBLIC_API_BASE_URL` in the client's local environment.

## Run locally

### 1. Start the backend

From the repository root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Spring Boot connects to the database configured by `backend/.env`. On startup, Hibernate updates the entity schema and Spring AI initializes the vector-store schema. Use a development database while developing; this project does not yet use a versioned migration tool such as Flyway.

### 2. Start the web client

In a second terminal:

```powershell
cd client
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with GitHub.

## Run the backend with Docker Compose

Ensure `backend/.env` is configured, then run this command from the repository root:

```powershell
docker compose up --build backend
```

View backend logs with:

```powershell
docker compose logs -f backend
```

Docker Compose runs the backend and passes it the values in `backend/.env`. Run the web client separately using the steps above. Stop the backend with `Ctrl+C`, or run `docker compose down` from another terminal.

An optional local pgvector container is available for development:

```powershell
docker compose --profile local-db up -d postgres
```

It listens on host port `5433` and uses the local development defaults in `docker-compose.yml`. To use it instead of Neon, point `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` at that local database. From the host, use `jdbc:postgresql://localhost:5433/devpilot`; from another Compose container, use `jdbc:postgresql://postgres:5432/devpilot`.

## API overview

Authenticated API routes include:

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/auth/me` | Get the signed-in GitHub user |
| `GET` | `/api/repos?refresh=true` | Sync and list GitHub repositories |
| `POST` | `/api/repos/{id}/index` | Start repository indexing |
| `GET` | `/api/repos/{id}/status` | Get repository indexing status |
| `POST` | `/api/chat/sessions` | Create a chat session |
| `GET` | `/api/chat/sessions?repositoryId={id}` | List sessions for a repository |
| `GET` | `/api/chat/sessions/{id}` | Get messages for a session |
| `POST` | `/api/chat/sessions/{id}/messages` | Send a message and receive a server-sent event stream |

## AWS deployment approach

This repository does not provision AWS resources or deploy automatically. The client uses Next.js 16 and requires a Node.js server; its Docker image uses Next.js standalone output. [AWS Amplify's Next.js support documentation](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-amplify-support.html) currently lists versions through Next.js 15, so use a container-based host for this project's current version unless AWS updates that support.

A straightforward AWS path is:

1. Build the backend and frontend images and push them to Amazon ECR.
2. Run each image as an ECS Fargate service behind an HTTPS Application Load Balancer.
3. Keep Neon as the PostgreSQL/pgvector database; the application does not require an AWS database.
4. Configure backend credentials through ECS task secrets backed by AWS Secrets Manager. Do not copy `.env` files into images or task definitions.
5. Use related custom domains such as `app.example.com` and `api.example.com`. Set the backend `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` to the exact frontend origin, and register `https://api.example.com/login/oauth2/code/github` as the GitHub OAuth callback.

Build the images locally (replace the example API host with the deployed backend origin):

```powershell
docker build -t repolens-backend:local ./backend
docker build --build-arg NEXT_PUBLIC_API_BASE_URL=https://api.example.com -t repolens-frontend:local ./client
```

For the backend task, set `SPRING_PROFILES_ACTIVE=prod` and provide `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `GEMINI_API_KEY`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `TOKEN_ENCRYPTOR_PASSWORD`, `TOKEN_ENCRYPTOR_SALT`, `FRONTEND_URL`, and `CORS_ALLOWED_ORIGINS`. `SERVER_PORT` is optional and defaults to `8080`. Keep the token-encryption settings stable across restarts.

The `prod` Spring profile validates the existing JPA schema and disables automatic pgvector schema initialization; it does not create or alter database tables. The current project has no versioned database migration tool, so provision any new database schema separately before using this profile. Local development continues to use the default profile and its schema-update behavior.

## Deployment items to resolve

- There is no application health endpoint or Actuator dependency. Configure an AWS load-balancer health check only after adding and verifying an appropriate health endpoint.
- Spring Security currently disables CSRF protection. Review and add CSRF protection appropriate to the browser session-cookie authentication before exposing the service publicly.
- HTTP sessions are stored in the backend process. Start with one backend task; configure shared sessions or verified load-balancer stickiness before running multiple backend tasks.
- Rotate credentials that have been pasted into chat or otherwise exposed, then store the replacement values in the appropriate local or deployment secret store.
- The backend uses `ddl-auto=update` in the default development profile. Production must explicitly activate `prod` as described above.

## Repository hygiene

- Local backend and client environment files are ignored by Git; the committed `.env.example` files contain placeholders only.
- Do not add credentials to source files, Docker build arguments (except the public API origin), README examples, or container images.

## Vercel frontend with a Render backend (no custom domain)

To keep the session cookie first-party when the frontend and backend use different hosting domains, the Next.js app can proxy API and OAuth traffic through the Vercel origin. The browser then calls the frontend origin, while Vercel forwards the request to Render. The OAuth start and callback paths must both use this proxy so the session cookie used for OAuth state is preserved.

Set these variables for the Vercel production environment, then redeploy:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://repolens-topaz.vercel.app` |
| `BACKEND_PROXY_URL` | `https://repolens-fovm.onrender.com` |

Set these backend variables in Render:

| Variable | Value |
| --- | --- |
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `FRONTEND_URL` | `https://repolens-topaz.vercel.app` |
| `CORS_ALLOWED_ORIGINS` | `https://repolens-topaz.vercel.app` |

Update the GitHub OAuth App callback URL to:

```text
https://repolens-topaz.vercel.app/login/oauth2/code/github
```

The production Spring profile uses `FRONTEND_URL` for that OAuth callback. If you also need local OAuth development, use a separate GitHub OAuth App with the localhost callback URL. Keep the session cookie `SameSite=Lax`; do not set it to `None` for this proxy setup. After redeployment, verify the OAuth redirect, the callback, `/api/auth/me`, and the streaming chat request in the browser network panel. Vercel preview deployments need their own matching frontend URL and OAuth configuration if you want to test sign-in there.

