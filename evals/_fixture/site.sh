#!/bin/sh
# Writes a small Laudro site into the empty eval workspace: a Next.js App Router project with the
# server client in src/lib/laudro.ts, like a site that `laudro init` made, but without the
# template pages. No install: the agent writes code; the graders read it.
set -eu

# The @laudrohq packages come from this repo's node_modules (the versions in pnpm-lock.yaml), so the
# agent can read their types like in a real site after `pnpm install`. Run `pnpm install` first.
repo="$(cd "$(dirname "$(readlink -f "$0")")/../.." && pwd)"
if [ ! -d "$repo/node_modules/@laudrohq/sdk" ]; then
  echo "fixture: run pnpm install in $repo first" >&2
  exit 1
fi
mkdir -p node_modules/@laudrohq src/lib src/app
for pkg in sdk site-kit contracts; do
  cp -RL "$repo/node_modules/@laudrohq/$pkg" "node_modules/@laudrohq/$pkg"
done
rm -rf node_modules/@laudrohq/*/node_modules

cat > package.json <<'JSON'
{
  "name": "demo-bistro-site",
  "private": true,
  "type": "module",
  "scripts": { "dev": "next dev --port 3210", "build": "next build", "typecheck": "tsc --noEmit" },
  "dependencies": {
    "@laudrohq/sdk": "^0.10.2",
    "@laudrohq/site-kit": "^0.12.2",
    "next": "^16.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "server-only": "^0.0.1"
  },
  "devDependencies": { "@types/react": "^19.0.0", "typescript": "^5.9.0" }
}
JSON

cat > .env.local <<'ENV'
LAUDRO_API_URL=https://api.example.com
LAUDRO_SITE_SECRET=REPLACE_ME
LAUDRO_SITE_ID=00000000-0000-4000-8000-000000000000
LAUDRO_WEBHOOK_SECRET=local-test
SITE_URL=http://localhost:3210
ENV

cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "strict": true,
    "noEmit": true,
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
JSON

cat > src/lib/laudro.ts <<'TS'
import "server-only";
import { createClient } from "@laudrohq/sdk/next";

/** The server client of this site. Never import it in a client component. */
export const laudro = createClient({
  apiUrl: process.env.LAUDRO_API_URL!,
  secret: process.env.LAUDRO_SITE_SECRET!,
});
TS

cat > src/app/layout.tsx <<'TSX'
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
TSX

cat > src/app/page.tsx <<'TSX'
import { laudro } from "@/lib/laudro";

export const revalidate = 600;

export default async function Home() {
  const site = await laudro.site({ lang: "en" });
  return (
    <main>
      <header>
        <h1>{site.name}</h1>
      </header>
    </main>
  );
}
TSX
