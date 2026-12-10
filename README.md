# RepoLens

RepoLens is an AI-assisted GitHub repository explorer. Connect a GitHub account, sync repositories, index a repository's source code, and ask questions about the indexed code through a streaming chat interface.

The application is currently under active development. The web interface is branded as **DevPilot**.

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

- Node.js 20.9 or newer and npm.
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

If `backend/.env` already exists, do not overwrite it. Edit it locally and fill in the required values:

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
npm install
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
<<<<<<< HEAD

## Security notes

- Never commit `.env`, API keys, OAuth secrets, database credentials, or real access tokens.
- Rotate credentials if they have been exposed, and update the local environment file.
- Keep the token-encryption settings safe and backed up; changing them can make previously encrypted tokens unreadable.
- Do not use a production database for development or tests that initialize or update the schema.
=======
>>>>>>> 1794cb49e2e56526f3f852ef1162b80dd6500caf
