# Geometry Visualization

An interactive laboratory for mathematical geometry. Define a geometric object implicitly
as `f(x, y, z) = 0`, or construct it by hand — the engine prunes, meshes, and streams the
result in real time inside an infinite 2D/3D plotting workspace.

## Features

- **Interactive plotting workspace** — pan, zoom, and explore 2D/3D graphs with a canvas
  built on [Three.js](https://threejs.org) / [React Three Fiber](https://docs.pmnd.rs/react-three-fiber).
- **Expression-driven objects** — enter math expressions through a LaTeX-aware math field
  (powered by [MathLive](https://cortexjs.io/mathlive/) and [math.js](https://mathjs.org)),
  with a custom on-screen math keyboard.
- **Project library** — save, organize, and revisit plotting projects.
- **Authentication** — user accounts and sessions via [Clerk](https://clerk.com).
- **High-performance geometry engine** — a Rust core compiled to WebAssembly handles meshing
  and pruning for real-time rendering.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| 3D rendering | Three.js, @react-three/fiber, @react-three/drei |
| Math engine | mathjs, mathlive, Rust + WebAssembly (`wasm-bindgen`) |
| State management | Zustand |
| Styling / UI | Tailwind CSS 4, Radix UI, shadcn, lucide-react |
| Animation | Framer Motion |
| Auth | Clerk |
| Tooling | ESLint, Prettier, pnpm |

## Project Structure

```
Geometry_Visualization/
└── frontend/              # Next.js application (the only app in this repo)
    ├── src/
    │   ├── app/            # App Router routes (landing, workspace, library, [dimension])
    │   ├── features/       # Feature modules (plotting-tool, library, landing-page, workspace, ...)
    │   ├── components/     # Shared/reusable UI and canvas components
    │   ├── core/           # Core plotting/geometry logic
    │   ├── stores/         # Zustand stores
    │   ├── hooks/, lib/, util/, providers/, interface/, constants/
    │   └── middleware.ts   # Clerk auth middleware
    ├── wasms/engine/       # Rust source for the WebAssembly geometry engine
    └── public/wasm/engine/ # Compiled WASM output consumed by the app
```

## Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) (the project is developed and locked against pnpm)
- A [Clerk](https://clerk.com) account (for authentication keys)
- Optional, only if you need to rebuild the WASM engine:
  - [Rust](https://www.rust-lang.org/tools/install) with the `wasm32-unknown-unknown` target
    (`rustup target add wasm32-unknown-unknown`)
  - [`wasm-bindgen-cli`](https://rustwasm.github.io/wasm-bindgen/reference/cli.html)

## Getting Started

```bash
# 1. Enter the app directory
cd frontend

# 2. Install dependencies
pnpm install

# 3. Configure environment variables
# create a .env file in frontend/ (see "Environment Variables" below)

# 4. Run the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Environment Variables

Create `frontend/.env` with:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_API_URL=your_backend_api_url
```

Get Clerk keys from your [Clerk dashboard](https://dashboard.clerk.com/).

## Available Scripts

Run these from the `frontend/` directory:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Build the app for production |
| `pnpm build:wasm` | Compile the Rust geometry engine to WebAssembly |
| `pnpm start` | Run the production build |
| `pnpm lint` | Lint the codebase |
| `pnpm lint:fix` | Lint and auto-fix issues |
| `pnpm format` | Check formatting with Prettier |
| `pnpm format:fix` | Format the codebase with Prettier |

## Contributing

1. Create a feature branch off `main`.
2. Make your changes, keeping `pnpm lint` and `pnpm format` clean.
3. Open a pull request describing the change and its motivation.
