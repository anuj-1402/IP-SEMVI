# AI Animation Engine

A full-stack web app that converts natural language commands into live 3D animations using Groq AI + Three.js.

## Quick Start

### 1. Get a free Groq API Key
- Visit [console.groq.com](https://console.groq.com)
- Sign up (free) → Create API Key → Copy it

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Paste your Groq API key into .env → GROQ_API_KEY=gsk_...
npm install
npm run dev
# Backend runs on http://localhost:3001
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# .env already points to http://localhost:3001 for local dev
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## Example Commands

- `Create a shiny gold torus that spins fast and floats gently`
- `Make a dramatic red sphere that bounces fast and pulses with fog`
- `Show a glowing cyan wireframe cube rotating slowly`
- `Create a tiny blue icosahedron that wobbles for 5 seconds`
- `Make a giant silver capsule orbit with neon purple lighting`

---

## Deployment

### Frontend → Netlify
1. Push `/frontend` to GitHub
2. Connect repo to Netlify
3. Set environment variable: `VITE_API_URL=http://your-ec2-ip:3001`
4. Build command: `npm run build`, Publish dir: `dist`

### Backend → AWS EC2
```bash
# On your EC2 instance (Node.js installed)
git clone your-repo && cd backend
npm install
cp .env.example .env && nano .env  # fill in GROQ_API_KEY

# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save && pm2 startup
```

---

## Architecture

```
User types → POST /parse → Groq LLM (llama-3.3-70b) → JSON config
                                                             ↓
                                              Three.js renders animation
```

## Supported Objects
cube, sphere, cylinder, torus, cone, plane, octahedron, icosahedron, tetrahedron, dodecahedron, capsule

## Supported Animations
bounce, rotate, spin, move, scale, float, pulse, shake, wobble, orbit, flip, wave, drift, grow, shrink
