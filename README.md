# KodeCollab

**A browser-based collaborative IDE with Monaco Editor, real-time rooms, and Docker-powered terminals.**

KodeCollab brings a desktop-style coding workspace into the browser: project files, multi-tab editing, live terminal access, authentication, cloud-backed project storage, and real-time collaborative editing powered by Yjs and WebSockets.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript" />
  <img src="https://img.shields.io/badge/Monaco%20Editor-Web%20IDE-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/WebSocket-Realtime-purple?style=flat-square" />
  <img src="https://img.shields.io/badge/Docker-Sandboxed%20Terminal-blue?style=flat-square&logo=docker" />
  <img src="https://img.shields.io/badge/Prisma-PostgreSQL-green?style=flat-square&logo=prisma" />
</p>

> Add a demo GIF or screenshot here.
>
> Example:
>
> `![KodeCollab Demo](./docs/demo.gif)`

---

## Description

KodeCollab is a full-stack web IDE for writing, managing, running, and collaboratively editing code directly from the browser.

It combines a Monaco-powered editor, project file system, authenticated dashboard, WebSocket terminal sessions, Docker-based execution environments, and Yjs-powered real-time collaboration rooms.

---

## Motivation

Most browser-based editors either stop at “text editing” or require a heavy cloud platform before they feel useful. I wanted to build something closer to a real coding workspace: a place where a user can create a project, edit files, open a terminal, run commands inside an isolated environment, and invite another person into the same room to collaborate in real time.

KodeCollab started from that idea: **what if the browser could feel like a lightweight VS Code-style workspace, but with collaboration and sandboxed execution built in from the start?**

This project helped me explore several real production-level problems at once:

- Building a complex React + TypeScript application
- Managing project files and editor state
- Streaming terminal input/output over WebSockets
- Running user code inside Docker containers
- Designing authenticated project dashboards
- Syncing collaborative edits with CRDTs using Yjs
- Connecting frontend, backend, database, storage, and realtime systems into one working product

---

## Quick Start

### Prerequisites

Make sure you have:

- Node.js 18+
- npm or yarn
- PostgreSQL
- Docker
- Docker Compose

---

### 1. Clone the repository

```bash
git clone https://github.com/MudassarSH/KodeCollab.git
cd KodeCollab
````

---

### 2. Install frontend dependencies

```bash
npm install
```

---

### 3. Configure frontend environment

Create a `.env` file in the root directory:

```env
AUTH_API_URL=http://localhost:3001/api/auth
PROJECT_URL=http://localhost:3001/api/projects
FILE_URL=http://localhost:3001/api/files
TERMINAL_SOCKET_URL=ws://localhost:3001/terminal
BACKEND_HOST=localhost:3001
```

---

### 4. Install backend dependencies

```bash
cd backend
npm install
```

---

### 5. Configure backend environment

Create a `.env` file inside the `backend` directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/kodecollabdb"

JWT_SECRET="your-jwt-secret"
COOKIE_SECRET="your-cookie-secret"
SYSTEM_ID="system-user-id"

EMAIL_USER="your-email@example.com"
EMAIL_PASS="your-email-password"
EMAIL_HOST="smtp.example.com"
EMAIL_PORT=587

FRONTEND_URL="http://localhost:8080"
```

---

### 6. Run database migrations

```bash
npx prisma migrate dev
```

---

### 7. Build Docker execution environments

```bash
docker-compose build
```

---

### 8. Start the backend

```bash
npm run dev
```

---

### 9. Start the frontend

Open a second terminal from the project root:

```bash
npm run dev
```

Then visit:

```txt
http://localhost:8080
```

---

## Usage

KodeCollab is organized around projects, files, terminals, and collaboration rooms.

---

### Create and manage projects

After signing in, users can create projects from the dashboard. Each project has its own file tree, editor workspace, and terminal context.

Typical flow:

1. Create a new project
2. Select a language or template
3. Open the project workspace
4. Create files and folders
5. Edit code in the Monaco editor
6. Run commands from the integrated terminal

---

### Edit code with Monaco Editor

KodeCollab uses Monaco Editor, the same editor engine that powers VS Code.

Editor features include:

* Syntax highlighting
* Multi-file tabs
* File tree navigation
* Cursor position tracking
* Language-aware editing
* Project-based file loading
* Auto-save-ready architecture

---

### Run commands in the browser terminal

The integrated terminal uses XTerm.js on the frontend and WebSockets on the backend.

The backend connects terminal sessions to Docker containers, allowing commands to run inside isolated environments.

Supported execution environments include:

* Node.js
* Python
* Java
* C/C++

Example workflow:

```bash
npm install
npm run dev
```

or inside a Python project:

```bash
python main.py
```

---

### Collaborate in real time

KodeCollab includes real-time coding rooms powered by Yjs and WebSockets.

Collaboration flow:

1. Create a room
2. Link the room to a project
3. Share the room code or URL
4. Collaborators join the session
5. Open a file
6. Edit together in real time

Collaboration features include:

* Shared file editing
* Remote cursor and selection presence
* Room-based sessions
* Chat messages
* Owner, collaborator, and viewer roles
* CRDT-based conflict-free synchronization

---

### Docker-powered execution

KodeCollab uses Docker to isolate code execution environments.

The backend can create language-specific containers for terminal sessions, stream input/output through WebSockets, and clean up containers after use.

Docker environment files live in:

```txt
backend/docker-files/
├── node-envronment-Dockerfile
├── python-envronment-Dockerfile
├── java-envronment-Dockerfile
└── c-envronment-Dockerfile
```

---

### Project structure

```txt
KodeCollab/
├── src/                    # Frontend React application
│   ├── components/          # Editor, terminal, UI components
│   ├── pages/               # Landing, auth, dashboard, editor pages
│   ├── endpoints/           # API client logic
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities
│   └── types/               # TypeScript types
│
├── backend/
│   ├── src/
│   │   ├── controller/       # API controllers
│   │   ├── routes/           # Express routes
│   │   ├── security/         # Auth middleware and cookies
│   │   ├── terminal/         # Terminal + Docker WebSocket logic
│   │   ├── websocket/        # Collaboration WebSocket server
│   │   ├── lib/              # Prisma client and shared libs
│   │   └── index.ts          # Backend entry point
│   │
│   ├── prisma/              # Prisma schema and migrations
│   ├── docker-files/         # Docker execution environments
│   └── files/               # Local project file storage
```

---

### Tech stack

Frontend:

* React
* TypeScript
* Vite
* Monaco Editor
* XTerm.js
* Tailwind CSS
* Shadcn/ui
* Zustand
* Axios
* React Router

Backend:

* Node.js
* Express
* TypeScript
* PostgreSQL
* Prisma
* WebSockets
* Yjs
* Docker
* JWT authentication
* Nodemailer
* R2-compatible storage support

---

## Contributing

Contributions, improvements, and suggestions are welcome.

### Clone the repo

```bash
git clone https://github.com/MudassarSH/KodeCollab.git
cd KodeCollab
```

---

### Install dependencies

Frontend:

```bash
npm install
```

Backend:

```bash
cd backend
npm install
```

---

### Run the project locally

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend:

```bash
npm run dev
```

---

### Run Prisma migrations

```bash
cd backend
npx prisma migrate dev
```

---

### Build for production

Frontend:

```bash
npm run build
```

Backend:

```bash
cd backend
npm run build
```

---

### Submit a pull request

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes
4. Commit your work

```bash
git commit -m "Add your feature"
```

5. Push the branch

```bash
git push origin feature/your-feature-name
```

6. Open a pull request to the `main` branch

---

## Author

Built by [Mudassar Hussain](https://github.com/MudassarSH)

---

## License

This project is open-source. Add your license details here.

```