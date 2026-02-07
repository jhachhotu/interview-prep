# 🎯 Real-Time Interview Platform

A complete real-time interview platform with video calling, live code collaboration, and code execution. Built for technical interviews and coding practice sessions.

## ✨ Features

### 🔐 Authentication
- Email/Password authentication
- Google OAuth integration
- Secure session management
- Protected routes

### 🎥 Video Calling
- Peer-to-peer WebRTC video/audio
- Camera and microphone controls
- Screen sharing capability
- Real-time connection status

### 💻 Live Code Editor
- Monaco Editor integration
- Real-time code synchronization
- Multi-language support (JavaScript, Python, Java, C++, C)
- Syntax highlighting and IntelliSense

### ⚡ Code Execution
- Sandboxed Docker execution
- Security constraints (memory limits, CPU limits, timeouts)
- Support for multiple programming languages
- Real-time output display

### 📊 Interview Management
- Create and schedule interviews
- Generate unique invite links
- Share interviews with anyone
- Delete interviews
- Track interview statistics

### 📱 Responsive Design
- Mobile-friendly interface
- Tablet and desktop optimized
- Hamburger menu for mobile
- Touch-friendly controls

## 🛠️ Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Socket.IO
- **Database:** PostgreSQL (Supabase), Prisma ORM
- **Authentication:** NextAuth v5
- **Real-time:** Socket.IO, WebRTC
- **Code Editor:** Monaco Editor
- **Code Execution:** Docker
- **Deployment:** Vercel

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (Supabase recommended)
- Docker (for code execution)
- Google OAuth credentials (optional)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd interview-prep
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 4. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Open Prisma Studio
npx prisma studio
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🌐 Deployment on Vercel

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repository
4. Configure environment variables:
   - `DATABASE_URL`
   - `NEXTAUTH_URL` (your Vercel domain)
   - `NEXTAUTH_SECRET`
   - `GOOGLE_CLIENT_ID` (optional)
   - `GOOGLE_CLIENT_SECRET` (optional)
5. Click "Deploy"

### Step 3: Run Database Migrations

After deployment, run migrations using Vercel CLI:

```bash
npm i -g vercel
vercel login
vercel env pull .env.local
npx prisma migrate deploy
```

### Important Notes for Vercel:
- ✅ `node_modules` in `.gitignore` is correct - Vercel installs dependencies automatically
- ✅ `.env` in `.gitignore` is correct - Use Vercel environment variables
- ✅ Socket.IO requires WebSocket support (works on Vercel)
- ⚠️ Docker code execution won't work on Vercel (serverless limitation) - consider using external API like Judge0 or Piston API

## 📁 Project Structure

```
interview-prep/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Login page
│   │   └── signup/         # Signup page
│   ├── (dashboard)/
│   │   ├── dashboard/      # Main dashboard
│   │   └── profile/        # User profile
│   ├── interview/
│   │   └── [token]/        # Interview room
│   ├── api/
│   │   ├── auth/           # NextAuth endpoints
│   │   ├── register/       # User registration
│   │   ├── interviews/     # Interview CRUD
│   │   ├── socket/         # Socket.IO server
│   │   └── execute/        # Code execution
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AuthProvider.tsx
│   ├── InterviewerDashboard.tsx
│   ├── InterviewRoom.tsx
│   ├── ProfileView.tsx
│   └── Sidebar.tsx
├── lib/
│   ├── docker/
│   │   └── executor.ts     # Docker execution service
│   ├── auth.ts
│   ├── prisma.ts
│   ├── session.ts
│   ├── useCodeEditor.ts
│   └── useWebRTC.ts
├── prisma/
│   └── schema.prisma       # Database schema
├── .env                    # Environment variables
├── .gitignore
├── package.json
├── proxy.ts                # Route protection middleware
└── tsconfig.json
```

## 🎮 Usage Guide

### For Interview Creators:

1. **Sign Up/Login**
   - Create account or login with Google

2. **Create Interview**
   - Click "+ Create Interview"
   - Fill in title, description, and schedule
   - Click "Create"

3. **Share Invite Link**
   - Click "📋 Copy Invite Link"
   - Share with participants

4. **Start Interview**
   - Click "🚀 Join Interview"
   - Allow camera/microphone permissions
   - Wait for participant to join

### For Participants:

1. **Receive Invite Link**
   - Get link from interview creator

2. **Sign Up/Login**
   - Create account or login

3. **Join Interview**
   - Paste invite link in browser
   - Click "🚀 Join Interview"
   - Allow camera/microphone permissions

### During Interview:

- **Video Controls:** Toggle camera, mute/unmute, share screen
- **Code Editor:** Write code in real-time (synced with participant)
- **Language Selection:** Choose from JavaScript, Python, Java, C++, C
- **Run Code:** Execute code and see output
- **Leave:** Click "Leave Interview" when done

## 🔧 Configuration

### Database Schema

```prisma
model User {
  id                      String      @id @default(cuid())
  name                    String?
  email                   String      @unique
  password                String?
  role                    Role        @default(INTERVIEWER)
  interviewsAsInterviewer Interview[] @relation("InterviewerRelation")
  interviewsAsCandidate   Interview[] @relation("CandidateRelation")
}

model Interview {
  id            String    @id @default(cuid())
  title         String
  description   String?
  interviewerId String
  candidateId   String?
  status        Status    @default(SCHEDULED)
  inviteToken   String    @unique
  inviteLink    String
  scheduledAt   DateTime?
  startedAt     DateTime?
  endedAt       DateTime?
  interviewer   User      @relation("InterviewerRelation", fields: [interviewerId], references: [id])
  candidate     User?     @relation("CandidateRelation", fields: [candidateId], references: [id])
}
```

### Supported Languages

| Language   | Docker Image           | Extension |
|------------|------------------------|-----------|
| JavaScript | node:18-alpine         | .js       |
| Python     | python:3.11-alpine     | .py       |
| Java       | eclipse-temurin:17     | .java     |
| C++        | gcc:latest             | .cpp      |
| C          | gcc:latest             | .c        |

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based session management
- Protected API routes
- Docker sandboxing for code execution
- Memory limits (128MB per execution)
- CPU limits (0.5 cores)
- Execution timeout (10 seconds)
- No network access in containers
- Read-only filesystem

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Test connection
npx prisma db pull

# Reset database
npx prisma migrate reset
```

### Socket.IO Connection Issues
- Check CORS configuration
- Verify WebSocket support
- Check firewall settings

### Docker Execution Issues
- Ensure Docker is running
- Check Docker permissions
- Verify Docker images are pulled

### Build Errors
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npx prisma studio    # Open Prisma Studio
npx prisma generate  # Generate Prisma Client
npx prisma migrate   # Run database migrations
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma for the excellent ORM
- Socket.IO for real-time communication
- Monaco Editor for the code editor
- WebRTC for peer-to-peer connections

## 📧 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

---

**Built with ❤️ for better technical interviews**
