# Stick-in-Mind

![Stick-in-Mind](extension/stickInMind.png)

![GitHub Created At](https://img.shields.io/github/created-at/kyra-yang/stick-in-mind?color=bright-green&style=flat-square)
![GitHub License](https://img.shields.io/github/license/kyra-yang/stick-in-mind?style=flat-square)

Stick-in-Mind is a context-aware reminder application that helps users remember their thoughts, plans, and unfinished tasks by matching their notes with the websites they visit.

**Live Demo:** https://stick-in-mind-fe-orcin.vercel.app

## Table of Contents

- [Background](#background)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Security and Privacy](#security-and-privacy)
- [Installation](#installation)
- [Usage](#usage)
- [API](#api)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Background

Traditional reminder applications typically rely on predefined times or manual notifications. However, users may not always know when they will need to revisit a particular thought or task.

Stick-in-Mind introduces a context-aware approach to reminders. Instead of relying solely on scheduled notifications, it analyzes the semantic similarity between webpage titles and user-created notes to deliver reminders when they become relevant.

## Features

- Google OAuth 2.0 authentication.
- Create, edit, complete, and delete personal notes.
- Semantic similarity matching using sentence embeddings.
- Automatic webpage title detection through a Chrome extension.
- Context-aware, in-page reminders.
- Configurable reminder settings.
- Request debouncing and cooldown mechanisms.
- Cloud-based data persistence.
- Docker-based local development.

## Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Vercel Reverse Proxy]
    C[Chrome Extension] --> B
    B --> D[Spring Boot Backend]
    D --> E[(PostgreSQL Database)]
    D --> F[FastAPI Model Service]
    F --> G[FastEmbed / ONNX Runtime]
    D <-->|OAuth 2.0 / OIDC| H[Google Identity]
```

The application consists of five main components:

- **Backend:** Handles authentication, business logic, database operations, and communication with the model service.
- **Model Service:** Generates sentence embeddings and ranks notes according to their semantic relevance to webpage titles.
- **Database:** Stores user profiles, identities, notes, and embeddings.
- **Frontend:** Provides the user interface for authentication and note management.
- **Chrome Extension:** Monitors webpage visits and displays relevant reminders.

## Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA |
| Model Service | Python, FastAPI |
| Embedding Model | all-MiniLM-L6-v2 |
| Database | PostgreSQL |
| Browser Extension | JavaScript, Chrome Extension APIs |
| Containerization | Docker |
| Authentication | Google OAuth 2.0, OpenID Connect |

## Security and Privacy

Stick-in-Mind implements the following security and privacy measures:

- Authentication through Google OAuth 2.0 and OpenID Connect.
- No collection or storage of users' Google passwords.
- Session-based authentication through Spring Security.
- CSRF protection for authenticated operations.
- API key authentication for protected model service endpoints.
- User-specific access control for personal notes.

When reminders are enabled, the Chrome extension monitors webpage titles for semantic matching. It does not read the contents of webpages or transmit browsing URLs as part of matching requests.

Only the webpage title is transmitted by the extension for semantic matching. User notes and their embeddings are stored to provide the reminder functionality.

## Installation

### Option 1: Use the deployed application

Visit:

https://stick-in-mind-fe-orcin.vercel.app

The Chrome extension is currently not published on the Chrome Web Store. It can be installed manually using Chrome's Developer mode.

1. Clone or download this repository.
2. Open Google Chrome.
3. Navigate to `chrome://extensions/`.
4. Enable Developer mode.
5. Click **Load unpacked**.
6. Select the `extension` directory.
7. Sign in to Stick-in-Mind using your Google account.

No local backend, database, or Docker installation is required when using the deployed application.

### Option 2: Run locally with Docker

Prerequisites:

- Docker Desktop
- Docker Compose
- Google OAuth client credentials

Clone the repository:

```bash
git clone https://github.com/kyra-yang/stick-in-mind.git
cd stick-in-mind
```

Configure the required environment variables, initialize the PostgreSQL database, and configure the local OAuth callback.

Build and start the application:

```bash
docker compose up --build -d
```

Local services:

| Service | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8080 |
| Model Service | http://localhost:8000 |

To stop the application:

```bash
docker compose down
```

For local extension development, configure the extension to use the local application URL.

## Usage

1. Sign in using your Google account.
2. Create a note describing a thought, plan, or unfinished task.
3. Install the Chrome extension and enable reminders.
4. Browse websites normally.
5. Receive contextual reminders when relevant webpages are detected.
6. Complete, dismiss, or manage your notes as needed.

For example, a user creates the following note:

> Watch Hunger Games.

When the user visits a semantically related webpage, Stick-in-Mind can identify the relevant note and display a reminder.

## API

### Spring Boot Backend

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Retrieve the authenticated user |
| GET | `/api/notes` | Retrieve user notes |
| POST | `/api/notes` | Create a note |
| POST | `/api/match` | Retrieve relevant notes |
| POST | `/api/auth/logout` | End the authenticated session |

### Python Model Service

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health check |
| POST | `/encode` | Generate note embeddings |
| POST | `/match` | Rank notes by semantic similarity |

The encoding and matching endpoints require API key authentication.

## Deployment

Stick-in-Mind uses a distributed cloud deployment architecture.

| Component | Hosting Platform |
|---|---|
| React Frontend | Vercel |
| Spring Boot Backend | Railway |
| Python Model Service | Render |
| PostgreSQL Database | Neon |

The deployed application operates independently of the local development environment.

Cloud services may experience cold-start delays due to free-tier hosting limitations.

## License

This project is licensed under the MIT License.

See [LICENSE](LICENSE) for details.
