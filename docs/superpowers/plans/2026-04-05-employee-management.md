# Employee Management System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** TypeScript/Next.js/Hono/SQLite スキーマファーストな従業員管理システムをゼロから構築する

**Architecture:** Zod v4 スキーマを唯一の信頼できる情報源とし、OpenAPI YAML → React Query hooks の自動生成チェーンを構築。Turborepo でモノレポ管理。

**Tech Stack:** TypeScript, Next.js 15, Hono, SQLite (better-sqlite3), Kysely, kysely-codegen, zod v4, @asteasolutions/zod-to-openapi, Orval, React Query v5, react-hook-form, shadcn/ui, Tailwind CSS, Biome, Vitest, pnpm workspaces, Turborepo

---

## ファイル構成マップ

```
monorepo_tutorial/
├── package.json                          # ワークスペースルート
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── biome.json
│
├── infra/db_migration/
│   ├── package.json
│   ├── kysely.config.ts                  # kysely-ctl 設定（SQLite接続）
│   ├── dev.db                            # SQLiteファイル（生成物）
│   └── migrations/
│       ├── 001_create_company.ts
│       ├── 002_create_department.ts
│       └── 003_create_member.ts
│
├── packages/isomorphic/schema/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── entity/
│       │   ├── company.ts               # CompanySchema (Zod)
│       │   ├── department.ts            # DepartmentSchema (Zod)
│       │   └── member.ts                # MemberSchema (Zod)
│       └── api/
│           ├── company/list.ts, create.ts, update.ts, delete.ts
│           ├── department/list.ts, create.ts, update.ts, delete.ts
│           └── member/list.ts, create.ts, update.ts, delete.ts
│
├── packages/isomorphic/openapi/
│   ├── package.json
│   ├── tsconfig.json
│   ├── generator.ts                     # zod-to-openapi で openapi.yaml 生成
│   └── openapi.yaml                     # 生成物
│
├── packages/frontend/api-client/
│   ├── package.json
│   ├── tsconfig.json
│   ├── orval.config.ts
│   └── src/
│       ├── axios-instance.ts            # withCredentials axios
│       └── client.ts                    # Orval 生成物（React Query hooks）
│
├── packages/backend/db/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   └── src/
│       ├── types.ts                     # kysely-codegen 生成物
│       ├── db.ts                        # Kysely インスタンスファクトリ
│       ├── test-utils.ts                # テスト用インメモリDB作成
│       ├── company.ts + company.test.ts
│       ├── department.ts + department.test.ts
│       ├── member.ts + member.test.ts
│       └── index.ts
│
├── apps/backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                             # MOCK_EMAIL, MOCK_PASSWORD, DB_PATH
│   └── src/
│       ├── index.ts                     # @hono/node-server エントリ
│       ├── app.ts                       # Hono アプリ組み立て
│       ├── middleware/auth.ts           # Cookie 認証ミドルウェア
│       └── routes/
│           ├── auth.ts                  # POST /auth/login, /auth/logout
│           ├── company.ts               # POST /companies/*
│           ├── department.ts            # POST /departments/*
│           └── member.ts                # POST /members/*
│
└── apps/frontend/
    ├── package.json
    ├── tsconfig.json
    ├── next.config.ts
    ├── tailwind.config.ts
    └── src/
        ├── middleware.ts                # Cookie チェック → /login リダイレクト
        ├── app/
        │   ├── layout.tsx               # ルートレイアウト（QueryClientProvider）
        │   ├── login/page.tsx
        │   └── (protected)/
        │       ├── layout.tsx           # TopBar + SideBar
        │       ├── companies/page.tsx
        │       ├── departments/page.tsx
        │       └── members/page.tsx
        ├── components/
        │   ├── TopBar.tsx
        │   └── SideBar.tsx
        └── features/
            ├── company/
            │   ├── List/index.tsx
            │   ├── AddForm/index.tsx
            │   ├── UpdateForm/index.tsx
            │   └── DeleteDialog/index.tsx
            ├── department/  （同上）
            └── member/      （同上）
```

---

## Phase 1: モノレポ基盤

- [ ] **Task 1: ルート設定ファイル群**
  - `package.json`（workspaceルート、scripts: db:migrate, db:codegen, openapi:generate, api-client:generate, generate, dev, build, test, lint）
  - `pnpm-workspace.yaml`（packages: apps/*, packages/backend/*, packages/frontend/*, packages/isomorphic/*, infra/*）
  - `turbo.json`（tasks: dev/build/test/lint + generate系）
  - `tsconfig.base.json`（strict, moduleResolution: bundler）
  - `biome.json`（formatter + linter 設定）
  - commit: `chore: monorepo root config`

---

## Phase 2: DBマイグレーション

- [ ] **Task 2: infra/db_migration パッケージ**
  - `package.json`（name: "db-migration", scripts: db:migrate / db:codegen）
  - deps: kysely, better-sqlite3, kysely-ctl, kysely-codegen
  - `kysely.config.ts`（SQLiteDialect, DB_PATH env）
  - commit: `chore: db-migration package setup`

- [ ] **Task 3: マイグレーションファイル**
  - `001_create_company.ts`（up/down）
  - `002_create_department.ts`（up/down, FK → company）
  - `003_create_member.ts`（up/down, FK → department）
  - `pnpm run db:migrate` 実行確認
  - commit: `feat: add db migrations for company/department/member`

- [ ] **Task 4: DB型定義生成**
  - `pnpm run db:codegen` 実行 → `packages/backend/db/src/types.ts` 生成確認
  - commit: `feat: add kysely-codegen generated types`

---

## Phase 3: Zod スキーマ

- [ ] **Task 5: schema パッケージ + entity スキーマ**
  - `package.json`（name: "@repo/schema"）
  - `extendZodWithOpenApi(z)` を1箇所で呼ぶ init.ts
  - `entity/company.ts`, `entity/department.ts`, `entity/member.ts`
  - commit: `feat: add entity zod schemas`

- [ ] **Task 6: API リクエスト/レスポンス スキーマ**
  - `api/company/list.ts`, `create.ts`, `update.ts`, `delete.ts`
  - `api/department/` × 4, `api/member/` × 4
  - ページネーションレスポンス共通スキーマ（PaginatedResponse）
  - `src/index.ts` で全エクスポート
  - commit: `feat: add API request/response zod schemas`

---

## Phase 4: OpenAPI 生成

- [ ] **Task 7: openapi パッケージ + ジェネレーター**
  - `package.json`（name: "@repo/openapi"）
  - `generator.ts`（OpenAPIRegistry, paths登録, openapi.yaml出力）
  - `pnpm run openapi:generate` 実行 → `openapi.yaml` 生成確認
  - commit: `feat: add openapi generator and generated yaml`

---

## Phase 5: バックエンド DB パッケージ

- [ ] **Task 8: db パッケージ setup + test utils**
  - `package.json`（name: "@repo/db"）
  - `vitest.config.ts`
  - `src/db.ts`（createDb(path) → Kysely インスタンス）
  - `src/test-utils.ts`（createTestDb() → インメモリSQLite + マイグレーション適用）
  - commit: `chore: backend db package setup`

- [ ] **Task 9: company CRUD + テスト（TDD）**
  - `src/company.test.ts`（listCompanies/createCompany/updateCompany/deleteCompany）
  - `src/company.ts`（実装）
  - `pnpm run test` 通過確認
  - commit: `feat: company CRUD with tests`

- [ ] **Task 10: department CRUD + テスト（TDD）**
  - `src/department.test.ts`（CRUD + 従業員存在時の削除エラー）
  - `src/department.ts`（実装）
  - commit: `feat: department CRUD with tests`

- [ ] **Task 11: member CRUD + テスト（TDD）**
  - `src/member.test.ts`（CRUD）
  - `src/member.ts`（実装）
  - `src/index.ts` で全エクスポート
  - commit: `feat: member CRUD with tests`

---

## Phase 6: バックエンド Hono アプリ

- [ ] **Task 12: backend app 基盤**
  - `package.json`（name: "backend", hono, @hono/node-server, dotenv）
  - `.env`（MOCK_EMAIL, MOCK_PASSWORD, DB_PATH=../../infra/db_migration/dev.db）
  - `src/app.ts`（Hono + CORS設定 origin:localhost:3000, credentials:true）
  - `src/index.ts`（serve port 3001）
  - commit: `chore: backend app setup`

- [ ] **Task 13: 認証ミドルウェア + ルート**
  - `src/middleware/auth.ts`（Cookie "auth" 存在チェック）
  - `src/routes/auth.ts`（POST /auth/login → setCookie, POST /auth/logout → deleteCookie）
  - commit: `feat: mock auth middleware and routes`

- [ ] **Task 14: company/department/member ルート**
  - `src/routes/company.ts`（list/create/update/delete、Zodバリデーション付き）
  - `src/routes/department.ts`（同上）
  - `src/routes/member.ts`（同上）
  - `curl` で動作確認（login → list）
  - commit: `feat: company/department/member API routes`

---

## Phase 7: フロントエンド API クライアント

- [ ] **Task 15: api-client パッケージ + Orval 設定**
  - `package.json`（name: "@repo/api-client"）
  - `src/axios-instance.ts`（baseURL env, withCredentials: true）
  - `orval.config.ts`（input: openapi.yaml, output: react-query, mutator: axios-instance）
  - `pnpm run api-client:generate` 実行 → `src/client.ts` 生成確認
  - commit: `feat: api-client package with orval config and generated hooks`

---

## Phase 8: フロントエンド Next.js アプリ

- [ ] **Task 16: Next.js + shadcn セットアップ**
  - `package.json`（name: "frontend", next, react, @tanstack/react-query, sonner, axios）
  - `next.config.ts`, `tailwind.config.ts`
  - `npx shadcn init` → Table, Sheet, Button, AlertDialog, Skeleton, DropdownMenu コンポーネント追加
  - commit: `chore: frontend Next.js and shadcn setup`

- [ ] **Task 17: 認証基盤**
  - `src/middleware.ts`（Cookie "auth" なし → /login リダイレクト）
  - `src/app/layout.tsx`（QueryClientProvider, Toaster）
  - `src/app/login/page.tsx`（メール/パスワードフォーム → POST /auth/login → /companies へ）
  - commit: `feat: login page and route protection middleware`

- [ ] **Task 18: 保護済みレイアウト（TopBar + SideBar）**
  - `src/app/(protected)/layout.tsx`
  - `src/components/TopBar.tsx`（左: "従業員管理システム", 右: アカウントDropdownMenu → ログアウト）
  - `src/components/SideBar.tsx`（企業/部門/従業員リンク、現在ページハイライト）
  - commit: `feat: protected layout with topbar and sidebar`

- [ ] **Task 19: 企業ページ**
  - `src/features/company/List/index.tsx`（Table + Skeleton + ページネーション）
  - `src/features/company/AddForm/index.tsx`（Sheet + react-hook-form + Zodバリデーション）
  - `src/features/company/UpdateForm/index.tsx`（同上、初期値あり）
  - `src/features/company/DeleteDialog/index.tsx`（AlertDialog）
  - `src/app/(protected)/companies/page.tsx`（上記を組み合わせ）
  - commit: `feat: company list/add/update/delete UI`

- [ ] **Task 20: 部門ページ**
  - `src/features/department/` 以下4コンポーネント（企業選択 select 付き）
  - `src/app/(protected)/departments/page.tsx`
  - commit: `feat: department list/add/update/delete UI`

- [ ] **Task 21: 従業員ページ**
  - `src/features/member/` 以下4コンポーネント（部門選択 select 付き）
  - `src/app/(protected)/members/page.tsx`
  - commit: `feat: member list/add/update/delete UI`

---

## generate タスクの実行順序（開発時）

```bash
pnpm run db:migrate         # Task 3
pnpm run db:codegen         # Task 4
pnpm run openapi:generate   # Task 7
pnpm run api-client:generate # Task 15
# または:
pnpm run generate           # 上記4つをまとめて順番に実行
```

## 受け入れ確認チェックリスト

- [ ] `/login` でログイン可能（env の MOCK_EMAIL/MOCK_PASSWORD）
- [ ] ログイン後 `/companies` にリダイレクト
- [ ] TopBar に「従業員管理システム」、右端アカウントアイコン → ログアウト
- [ ] SideBar に企業/部門/従業員リンク（現在ページハイライト）
- [ ] 企業：一覧表示、追加（Sheet）、編集（Sheet）、削除（AlertDialog）
- [ ] 部門：同上、企業が存在する場合は削除不可（トースト通知）
- [ ] 従業員：同上
- [ ] ローディング中はSkeletonとスピナー表示
- [ ] `pnpm run test` が全て通過
