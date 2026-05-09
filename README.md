# CODEX — AI-Powered Code Judge Platform

> Solve coding challenges with an AI assistant by your side. Get hints, debug your code, and level up your skills.

![Platform](https://img.shields.io/badge/Platform-Web-blue)
![Stack](https://img.shields.io/badge/Stack-React%20%2B%20TypeScript-61DAFB)
![AI](https://img.shields.io/badge/AI-Claude%20(Anthropic)-blueviolet)
![Backend](https://img.shields.io/badge/Backend-Supabase-3ECF8E)

---

## 🖥️ Overview

**CODEX** is a full-stack AI-powered competitive programming judge platform. It combines a rich code editor, real-time code execution, and an integrated Claude AI assistant to help developers practice DSA (Data Structures & Algorithms) problems with intelligent feedback.

Think of it as LeetCode — but with an AI mentor built right in.

---

## ✨ Features

- **Problem Set** — Curated coding challenges across Easy, Medium, and Hard difficulties
  - Arrays, Stack, Sliding Window, Linked List, Dynamic Programming, and more
- **Code Editor** — Multi-language editor with syntax highlighting
- **Run & Judge** — Execute code against test cases instantly
- **AI Analyze** — One-click Claude AI analysis: get hints, explanations, and debug help in real-time
- **Submit** — Submit your solution and get a pass/fail verdict
- **Authentication** — User login and signup with session management via Supabase
- **Dashboard** — Track your progress and solved problems
- **Filtering & Search** — Filter problems by difficulty (All / Easy / Medium / Hard) or search by name

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Build Tool | Vite |
| Backend / Auth / DB | Supabase (PostgreSQL + Edge Functions) |
| AI Integration | Anthropic Claude API |
| Unit Testing | Vitest |
| E2E Testing | Playwright |
| Package Manager | Bun / npm |

---

## 📁 Project Structure

```
cyber-coder-assist/
├── dist/                        # Production build output
│   └── assets/
├── public/                      # Static assets
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/              # Reusable UI components
│   │   └── AuthContext.tsx      # Global auth state provider
│   ├── data/                    # Static problem data / seed files
│   ├── hooks/
│   │   ├── use-mobile.tsx       # Responsive/mobile detection hook
│   │   └── use-toast.ts         # Toast notification hook
│   ├── integrations/
│   │   └── supabase/            # Supabase client & generated types
│   ├── pages/                   # Route-level page components
│   ├── test/                    # Unit test files (Vitest)
│   ├── App.css
│   ├── App.tsx                  # Root component & router setup
│   ├── index.css                # Global styles
│   ├── main.tsx                 # App entry point
│   └── vite-env.d.ts
├── supabase/
│   ├── functions/               # Supabase Edge Functions
│   └── config.toml              # Supabase project config
├── .env                         # Environment variables (do not commit)
├── .gitignore
├── bun.lock / bun.lockb         # Bun lockfiles
├── components.json              # shadcn/ui config
├── eslint.config.js
├── index.html                   # HTML entry point
├── package.json
├── package-lock.json
├── playwright-fixture.ts        # Playwright custom fixtures
├── playwright.config.ts         # Playwright E2E config
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── vitest.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ or **Bun**
- A [Supabase](https://supabase.com) project
- An [Anthropic](https://console.anthropic.com) API key

---

### 1. Clone the repository

```bash
git clone https://github.com/kusum11-rgb/cyber-coder-assist.git
cd cyber-coder-assist
```

### 2. Install dependencies

```bash
# Using npm
npm install

# Or using Bun (recommended — matches bun.lock)
bun install
```

### 3. Configure environment variables

The `.env` file is already present in the project. Fill in your credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key
```

> ⚠️ Never commit your `.env` file. It is listed in `.gitignore`.

### 4. Set up Supabase

Make sure you have the [Supabase CLI](https://supabase.com/docs/guides/cli) installed, then:

```bash
supabase login
supabase link --project-ref your_project_ref
supabase db push
```

To deploy Edge Functions:

```bash
supabase functions deploy
```

### 5. Run the development server

```bash
npm run dev
# or
bun dev
```

The app will be available at `http://localhost:5173`.

### 6. Build for production

```bash
npm run build
# Output goes to /dist
```

---

## 🧪 Testing

### Unit Tests (Vitest)

```bash
npm run test
```

### End-to-End Tests (Playwright)

```bash
# Run all E2E tests
npx playwright test

# Run with UI mode
npx playwright test --ui
```

---

## 📸 Screenshots

### 🏠 Landing Page
The home page showcases the CODEX branding with Login / Sign Up options and a feature overview: **Code Editor**, **AI Assistant**, and **Instant Judge**.

### 📋 Problem Set
Browse and filter problems by difficulty. Each row shows the problem number, title, topic category, and a color-coded difficulty badge.

### 💻 Problem Editor
A split-pane view — problem description on the left, code editor on the right. Three action buttons:
- ▶ **Run** — Test your code
- ✔ **Submit** — Judge against all test cases
- 🤖 **AI Analyze** — Get instant Claude AI feedback

---

## 🧠 AI Integration

The **AI Analyze** feature sends your current code and the problem statement to the **Anthropic Claude API** (via a Supabase Edge Function for security). The AI returns:

- ✅ **Correctness analysis** — Is the logic sound?
- ⏱️ **Time & Space complexity** — Big-O breakdown
- 💡 **Hints & suggestions** — Without spoiling the solution
- 🐛 **Bug detection** — Highlights potential issues

---

## 🗺️ Roadmap

- [ ] Add more problems (Graphs, Trees, Backtracking, Bit Manipulation)
- [ ] Submission history per user
- [ ] Leaderboard & rankings
- [ ] Multi-language support (Python, Java, C++)
- [ ] AI hint mode (partial hints without full analysis)
- [ ] Dark / Light theme toggle
- [ ] Mobile-responsive editor

---

## 🤝 Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

```bash
# 1. Fork the repo and clone it
git clone https://github.com/your-username/cyber-coder-assist.git

# 2. Create a feature branch
git checkout -b feature/my-feature

# 3. Make your changes and commit
git commit -m "feat: add my feature"

# 4. Push and open a Pull Request
git push origin feature/my-feature
```

Please follow the existing code style (ESLint config is included).

---

## 📄 License

This project is open source. Feel free to use and modify it.

---

## 👩‍💻 Author

Made with ❤️ by [Priya-rgb](https://github.com/Priya-Diwakar)
