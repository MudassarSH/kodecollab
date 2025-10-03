# KodeCollab - Ultimate Web-Based IDE

<div align="center">

![KodeCollab Logo](https://img.shields.io/badge/KodeCollab-Ultimate%20Web%20IDE-purple?style=for-the-badge&logo=code&logoColor=white)

**Code Anywhere, Anytime - The Future of Web-Based Development**

[![React](https://img.shields.io/badge/React-18.3.1-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.1-purple?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-0.52.2-blue?style=flat-square)](https://microsoft.github.io/monaco-editor/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.11-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## 🚀 Overview

KodeCollab is a modern, feature-rich web-based Integrated Development Environment (IDE) that brings the power of desktop IDEs to your browser. Built with React, TypeScript, and Monaco Editor, it provides a seamless coding experience with real-time collaboration, cloud storage, and support for multiple programming languages.

### ✨ Key Features

- **🌐 Web-Based**: No downloads or installations required
- **💻 Monaco Editor**: Industry-standard code editor with IntelliSense
- **🔧 Multi-Language Support**: JavaScript, Python, Java, C/C++, Rust, Go, PHP, TypeScript, and more
- **⚡ Real-Time Terminal**: Integrated terminal with WebSocket support
- **☁️ Cloud Storage**: Automatic project saving and synchronization
- **👥 User Authentication**: Secure login/register system with email verification
- **📁 File Management**: Create, edit, and organize files and folders
- **🎨 Modern UI**: Beautiful dark theme with responsive design
- **🔄 Live Preview**: Real-time code execution and preview
- **📱 Responsive**: Works on desktop, tablet, and mobile devices

---

## 🏗️ Architecture

### Frontend Stack

- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.1
- **Code Editor**: Monaco Editor (VS Code's editor)
- **UI Components**: Radix UI + Shadcn/ui
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Terminal**: XTerm.js with WebSocket integration
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation

### Project Structure

```
src/
├── components/
│   ├── Editor/                 # Monaco Editor integration
│   │   ├── code-editor.tsx    # Main code editor component
│   │   ├── MainEditor.tsx     # Editor layout and controls
│   │   └── file-and-folder-system/  # File management
│   ├── EditorComponents/       # Editor UI components
│   │   ├── Layout.tsx         # Main editor layout
│   │   ├── Editor.tsx         # Editor panel
│   │   ├── Preview.tsx        # Preview panel
│   │   └── Sidebar.tsx        # File explorer sidebar
│   ├── Terminal/              # Terminal integration
│   │   └── components/
│   │       └── Terminal.tsx   # XTerm.js terminal
│   └── ui/                    # Reusable UI components
├── pages/
│   ├── landing-page/          # Landing page components
│   ├── auth-pages/           # Authentication pages
│   └── after-login/          # Dashboard and editor pages
├── endpoints/                 # API integration
├── hooks/                     # Custom React hooks
├── lib/                       # Utility functions
└── types/                     # TypeScript type definitions
```

---

## 🎯 Core Features

### 1. **Advanced Code Editor**
- **Monaco Editor Integration**: Full-featured code editor with syntax highlighting
- **IntelliSense**: Auto-completion, error detection, and code suggestions
- **Multi-language Support**: JavaScript, Python, Java, C/C++, Rust, Go, PHP, TypeScript, Swift, Kotlin, and more
- **File Management**: Create, edit, delete files and folders
- **Tab System**: Multiple file tabs with close functionality
- **Cursor Position Tracking**: Real-time line and column tracking

### 2. **Integrated Terminal**
- **XTerm.js Integration**: Full-featured terminal emulator
- **WebSocket Connection**: Real-time communication with backend
- **Command Execution**: Run scripts, install packages, execute commands
- **Project-Specific**: Terminal sessions tied to specific projects
- **Responsive Design**: Adapts to different screen sizes

### 3. **User Authentication System**
- **Secure Registration**: Email-based user registration
- **Email Verification**: Two-step verification process
- **Password Recovery**: Forgot password with email reset
- **Session Management**: Persistent login sessions
- **Protected Routes**: Route protection for authenticated users

### 4. **Project Management**
- **Project Creation**: Create new projects with language templates
- **Project Dashboard**: Overview of all user projects
- **Project Organization**: Categorize and manage projects
- **Cloud Storage**: Automatic project saving and synchronization
- **Project Templates**: Pre-configured templates for different languages

### 5. **File System**
- **Virtual File System**: Browser-based file management
- **Tree Structure**: Hierarchical file and folder organization
- **File Operations**: Create, rename, delete files and folders
- **File Content Loading**: Dynamic content loading from cloud storage
- **Auto-save**: Automatic file content saving

### 6. **Real-Time Features**
- **Live Preview**: Real-time code execution and preview
- **WebSocket Integration**: Real-time terminal communication
- **Auto-save**: Automatic project and file saving
- **State Synchronization**: Real-time state updates across components

---

## 🛠️ Technology Stack

### Frontend Technologies
- **React 18.3.1**: Modern React with hooks and concurrent features
- **TypeScript 5.5.3**: Type-safe JavaScript development
- **Vite 5.4.1**: Fast build tool and development server
- **Monaco Editor 0.52.2**: VS Code's editor for the web
- **XTerm.js 5.5.0**: Terminal emulator for web applications

### UI & Styling
- **Tailwind CSS 3.4.11**: Utility-first CSS framework
- **Radix UI**: Accessible UI primitives
- **Shadcn/ui**: Beautiful, accessible components
- **Lucide React**: Beautiful & consistent icon toolkit
- **Framer Motion**: Animation library

### State Management & Data
- **Zustand 5.0.5**: Lightweight state management
- **React Query**: Server state management
- **Axios**: HTTP client for API calls
- **React Hook Form**: Performant forms with validation

### Development Tools
- **ESLint**: Code linting and formatting
- **TypeScript ESLint**: TypeScript-specific linting rules
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS vendor prefixing

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/KodeCollab.git
   cd KodeCollab
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   VITE_AUTH_API_URL=http://localhost:3001/api/auth
   VITE_PROJECT_URL=http://localhost:3001/api/projects
   VITE_FILE_URL=http://localhost:3001/api/files
   VITE_TERMINAL_SOCKET_URL=ws://localhost:3001/terminal
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:8080`

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run build:dev    # Build for development
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

---

## 🤝 Real-time Collaboration (Yjs + WebSocket)

This project ships with live collaboration powered by Yjs and a custom WebSocket server. Users can create rooms, link projects, chat, and collaboratively edit files in the Monaco editor.

### Overview
- Transport: WebSocket at `/ws/collab` (same host as API)
- CRDT: Yjs documents per file (persisted to disk on the server)
- Editor: Monaco; one Yjs document is bound to one Monaco model
- Presence: Remote cursor/selection broadcast per active file
- Roles: `owner | collaborator | viewer` (viewers cannot push updates)

### Required Frontend Environment
Add these variables to your `.env` (values shown for local dev):

```env
# API base URLs
VITE_AUTH_API_URL=http://localhost:3001/api/auth
VITE_PROJECT_URL=http://localhost:3001/api/projects
VITE_FILE_URL=http://localhost:3001/api/files

# Collaboration WebSocket host (domain:port of backend that serves /ws/collab)
VITE_BACKEND_HOST=localhost:3001
```

Notes:
- The client connects to `ws(s)://{VITE_BACKEND_HOST}/ws/collab` and relies on an HTTP-only cookie named `token` (JWT) to authenticate the socket upgrade.
- Project files are fetched from `GET {VITE_PROJECT_URL}/:projectId/files`.
- File content is fetched from `GET {VITE_PROJECT_URL}/:projectId/file-content?filePath=...` or the configured file endpoint (see `src/endpoints/fileReading.endpoints.ts`).

### Required Backend Environment (for reference)
Ensure the backend serving `/ws/collab` is configured with:
- `JWT_SECRET` (to verify `token` cookie)
- `COOKIE_SECRET` (if used)
- `SYSTEM_ID` (for system messages)
- Files root at `./files/{ownerId}/{projectId}/...` as expected by the Yjs doc manager

### How it Works (Flow)
1. User logs in; server sets `token` cookie.
2. On `/session/:roomId`, client opens WebSocket to `/ws/collab` and sends `{ type: 'room_joined', roomId }`.
3. Server confirms join, returns participants and recent messages.
4. File tree loads for the linked project.
5. When a user selects a file:
   - Client ensures a Monaco model exists for that file.
   - A Yjs provider binds Monaco <-> Yjs document.
   - Client sends `{ type:'yjs', subType:'open_file', roomId, filePath, stateVector }`.
   - Server broadcasts `open_file` and returns an initial Yjs state (`init`) so the editor syncs.
6. Edits generate Yjs updates which are batched and sent via WebSocket; server applies and re-broadcasts to other clients.
7. Presence (`cursor`, `selection`, `color`) is sent with `{ subType:'presence' }` and applied to remote editors.
8. Closing a tab sends `{ subType:'close_file' }` and the other clients close that file if open.

### Usage (Step-by-step)
1. Create or select a Project.
2. Create a Room and link the Project (Dashboard > Create/Join Room).
3. Share the Room Code or Room URL with collaborators.
4. Open `/session/:roomId` while logged in.
5. In the Files sidebar, click a file to open it; others will auto-open/switch to the same file.
6. Start typing to sync changes in real-time; viewers will see changes but cannot edit.
7. Use the chat panel to communicate.

### Troubleshooting
- Socket connects but file does not open on others:
  - Ensure the editor is mounted (a file is active) so `onEditorMount` provides an `editorInstance` to the collab provider.
  - Verify `open_file` is sent after the editor is mounted; check devtools logs for `open file collab triggered` and `Websocket message is: ... subType: 'open_file'`.
  - Confirm backend logs show `handleYjsMessages → open_file` and a subsequent `init` broadcast.
- You see `close_file` on the receiver but the tab stays open:
  - The client must handle `onFileClosedByOthers` by removing the tab and clearing `activeFile` if it matches.
- Viewer cannot edit:
  - Intended: server ignores `update` from `viewer` role.
- Auth fails on socket upgrade:
  - Ensure the `token` cookie (JWT) is present for the backend domain and not blocked by CORS.
- File tree empty:
  - Check `GET {VITE_PROJECT_URL}/:projectId/files` and that your project was linked to the room.

### Key Files
- `src/pages/after-login/collab/CollabWorkspace.tsx`: Session UI, file selection, presence visuals
- `src/pages/after-login/collab/hooks/useProjectCollab.ts`: Yjs–Monaco binding lifecycle and open/close flow
- `src/pages/after-login/collab/providers/YjsMonacoProvider.tsx`: CRDT bridge between Monaco and Yjs
- `src/endpoints/useWebsocket.tsx`: WebSocket client; dispatches room and yjs messages
- `src/components/Editor/code-editor.tsx`: Monaco editor mount; provides `onEditorMount`

---

## 📱 Features in Detail

### Landing Page
- **Hero Section**: Compelling introduction with call-to-action
- **Feature Showcase**: Interactive code editor demo
- **Language Support**: Visual representation of supported languages
- **Testimonials**: User testimonials and reviews
- **Responsive Design**: Mobile-first approach

### Dashboard
- **Project Overview**: Grid view of all user projects
- **Quick Actions**: Import from GitHub, explore templates, join collaborations
- **Statistics**: Project counts, starred projects, collaborators
- **Search & Filter**: Find projects by name, description, or language
- **Create Project**: Modal dialog for new project creation

### Code Editor
- **Monaco Editor**: Full-featured code editor with IntelliSense
- **Syntax Highlighting**: Language-specific syntax highlighting
- **Auto-completion**: Intelligent code suggestions
- **Error Detection**: Real-time error highlighting
- **Multi-tab Support**: Open and manage multiple files
- **File Explorer**: Sidebar with file tree navigation

### Terminal Integration
- **XTerm.js**: Full terminal emulator
- **WebSocket Connection**: Real-time communication
- **Command Execution**: Run any terminal commands
- **Project Context**: Terminal tied to specific projects
- **Responsive**: Adapts to different screen sizes

### Authentication
- **User Registration**: Email-based registration
- **Email Verification**: Secure email verification
- **Login System**: Secure authentication
- **Password Recovery**: Forgot password functionality
- **Session Management**: Persistent login sessions

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_AUTH_API_URL` | Authentication API endpoint | `http://localhost:3001/api/auth` |
| `VITE_PROJECT_URL` | Project management API endpoint | `http://localhost:3001/api/projects` |
| `VITE_FILE_URL` | File management API endpoint | `http://localhost:3001/api/files` |
| `VITE_TERMINAL_SOCKET_URL` | Terminal WebSocket URL | `ws://localhost:3001/terminal` |

### Build Configuration

The project uses Vite for building and development:

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
```

---

## 🎨 UI/UX Features

### Design System
- **Dark Theme**: Modern dark theme optimized for coding
- **Responsive Design**: Mobile-first responsive approach
- **Accessibility**: WCAG compliant components
- **Consistent Spacing**: Tailwind CSS utility classes
- **Typography**: Optimized font stack for code readability

### Component Library
- **Shadcn/ui**: Beautiful, accessible components
- **Radix UI**: Unstyled, accessible UI primitives
- **Custom Components**: Project-specific components
- **Icon System**: Lucide React icons throughout

### User Experience
- **Loading States**: Smooth loading indicators
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Success/error feedback
- **Keyboard Shortcuts**: Power user features
- **Drag & Drop**: Intuitive file management

---

## 🔒 Security Features

### Authentication Security
- **JWT Tokens**: Secure token-based authentication
- **Email Verification**: Two-step registration process
- **Password Hashing**: Secure password storage
- **Session Management**: Secure session handling
- **CSRF Protection**: Cross-site request forgery protection

### Data Security
- **HTTPS**: Secure data transmission
- **Input Validation**: Client and server-side validation
- **XSS Protection**: Cross-site scripting prevention
- **CORS Configuration**: Proper cross-origin resource sharing

---

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Deployment Options
- **Vercel**: Zero-config deployment
- **Netlify**: Static site hosting
- **AWS S3**: Static website hosting
- **Docker**: Containerized deployment

### Environment Setup
Ensure all environment variables are properly configured for production:
- API endpoints
- WebSocket URLs
- Authentication URLs

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Code Style
- Follow TypeScript best practices
- Use ESLint for code linting
- Follow React hooks guidelines
- Write meaningful commit messages

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Monaco Editor**: Microsoft's VS Code editor for the web
- **XTerm.js**: Terminal emulator for web applications
- **Shadcn/ui**: Beautiful component library
- **Tailwind CSS**: Utility-first CSS framework
- **React Team**: Amazing React framework
- **Vite Team**: Fast build tool

---

## 📞 Support

- **Documentation**: [docs.KodeCollab.dev](https://docs.KodeCollab.dev)
- **Issues**: [GitHub Issues](https://github.com/your-username/KodeCollab/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/KodeCollab/discussions)
- **Email**: support@KodeCollab.dev

---

<div align="center">

**Made with ❤️ by the KodeCollab Team**

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MudassarSH)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/your-profile)

</div>
