# AX Property HRMS Frontend


This workspace contains the Next.js 16 and React 19 user interface only. Its
API calls go to the standalone Express backend in the sibling `backend`
directory at the `hrms-axproperty` project level.

## Run locally

Requirements: Node.js 20+ and pnpm.

1. Start the API from the backend directory in one terminal:

   ```powershell
   cd ..\..\backend
   pnpm install
   Copy-Item .env.example .env
   # Set CRM_JWT_SECRET in .env to the CRM's shared JWT signing secret.
   pnpm dev
   ```

2. Start the frontend from this directory in another terminal:

   ```powershell
   pnpm install
   Copy-Item .env.example .env.local
   pnpm dev
   ```

The frontend runs at `http://localhost:3000`; the API runs at
`http://localhost:4000`. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed
backend's absolute `/api/v1` URL for other environments.

## Checks

```powershell
pnpm typecheck
pnpm lint
```



