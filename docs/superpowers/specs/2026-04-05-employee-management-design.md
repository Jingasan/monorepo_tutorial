# 従業員管理システム 設計ドキュメント

**作成日:** 2026-04-05  
**技術スタック:** TypeScript / Next.js / Hono / SQLite / Kysely / zod-to-openapi / Orval / Turborepo

---

## 1. アーキテクチャ概要

スキーマファーストアプローチを採用する。`packages/isomorphic/schema` に定義した Zod v4 スキーマを唯一の信頼できる情報源とし、そこから OpenAPI YAML とバックエンドバリデーション、フロントエンド型定義をすべて自動生成する。

```
packages/isomorphic/schema/     ← Zod v4 スキーマ（唯一の信頼できる情報源）
        ↓ zod-to-openapi
packages/isomorphic/openapi/openapi.yaml
        ↓ Orval
packages/frontend/api-client/src/client.ts   ← React Query hooks 自動生成

infra/db_migration/              ← Kysely マイグレーション
        ↓ kysely-codegen
packages/backend/db/src/types.ts ← DB型定義（自動生成）
        ↓
packages/backend/db/src/         ← Kysely クエリ
        ↑
apps/backend/                    ← Hono（スキーマ検証 + DB パッケージ利用）
        ↑
apps/frontend/                   ← Next.js（生成フックを利用）
```

**データフロー例（従業員追加）:**
1. フロント: Orval 生成の `useCreateMember()` hook を呼ぶ
2. API クライアント: `POST /members` にリクエスト
3. Hono: Zod スキーマでリクエストボディを検証
4. DB パッケージ: Kysely でINSERT実行（UUIDv7 でID生成）
5. レスポンス: Zod スキーマで型付けされたJSONを返す

---

## 2. データベース設計

### テーブル定義

**company（企業）**
| カラム | 型 | 制約 |
|---|---|---|
| id | VARCHAR | PK, NOT NULL, UUIDv7 |
| name | TEXT | NOT NULL |
| note | TEXT | NULL |
| created_at | TIMESTAMP | NOT NULL, DEFAULT now |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT now |

**department（部門）**
| カラム | 型 | 制約 |
|---|---|---|
| id | VARCHAR | PK, NOT NULL, UUIDv7 |
| number | INT | NOT NULL |
| name | TEXT | NOT NULL |
| company_id | VARCHAR | FK → company.id, NOT NULL |
| note | TEXT | NULL |
| created_at | TIMESTAMP | NOT NULL, DEFAULT now |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT now |

**member（従業員）**
| カラム | 型 | 制約 |
|---|---|---|
| id | VARCHAR | PK, NOT NULL, UUIDv7 |
| number | INT | NOT NULL |
| name | TEXT | NOT NULL |
| department_id | VARCHAR | FK → department.id, NOT NULL |
| note | TEXT | NULL |
| created_at | TIMESTAMP | NOT NULL, DEFAULT now |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT now |

### 削除制約（RESTRICT）

- 部門が紐づいている企業は削除不可（アプリケーションレベルで子レコード存在チェック）
- 従業員が紐づいている部門は削除不可（同上）
- 削除不可の場合はエラーレスポンスを返し、UIでトースト通知を表示する

### ID生成

全テーブルの PK は `uuidv7` ライブラリで生成する。

---

## 3. API 設計

ベースURL: `http://localhost:3001`

REST に従わず、すべての操作を POST + JSON リクエストボディで統一する（RPC スタイル）。クエリパラメータ・URLパラメータは使用しない。

### 認証（モック）

| メソッド | パス | リクエストボディ | 説明 |
|---|---|---|---|
| POST | /auth/login | `{ email, password }` | ログイン（Cookieセット） |
| POST | /auth/logout | `{}` | ログアウト（Cookie削除） |

認証はモック実装とし、将来の Cognito 移行を見越してミドルウェアとして分離する。ログイン後はセッションCookieでアクセス保護する。モックの認証情報（メールアドレス・パスワード）は `apps/backend/.env` の環境変数（`MOCK_EMAIL`, `MOCK_PASSWORD`）で設定する。

### 企業 (company)

| メソッド | パス | リクエストボディ | 説明 |
|---|---|---|---|
| POST | /companies/list | `{ page, limit }` | 一覧取得 |
| POST | /companies/create | `{ name, note }` | 追加 |
| POST | /companies/update | `{ id, name, note }` | 更新 |
| POST | /companies/delete | `{ id }` | 削除（部門が存在する場合は400エラー） |

### 部門 (department)

| メソッド | パス | リクエストボディ | 説明 |
|---|---|---|---|
| POST | /departments/list | `{ page, limit }` | 一覧取得 |
| POST | /departments/create | `{ number, name, company_id, note }` | 追加 |
| POST | /departments/update | `{ id, number, name, company_id, note }` | 更新 |
| POST | /departments/delete | `{ id }` | 削除（従業員が存在する場合は400エラー） |

### 従業員 (member)

| メソッド | パス | リクエストボディ | 説明 |
|---|---|---|---|
| POST | /members/list | `{ page, limit }` | 一覧取得 |
| POST | /members/create | `{ number, name, department_id, note }` | 追加 |
| POST | /members/update | `{ id, number, name, department_id, note }` | 更新 |
| POST | /members/delete | `{ id }` | 削除 |

### レスポンス形式

**一覧:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

**作成・更新・削除:**
```json
{ "success": true }
```

**エラー:**
```json
{ "success": false, "message": "エラーメッセージ" }
```

---

## 4. フロントエンド設計

### ページ構成

| パス | ページ | 認証 |
|---|---|---|
| /login | ログインページ | 不要 |
| /companies | 企業一覧 | 必要 |
| /departments | 部門一覧 | 必要 |
| /members | 従業員一覧 | 必要 |

### レイアウト

- **カラースキーム:** ライト × グレー（shadcn デフォルトテーマ）
- **トップバー:** 左端「従業員管理システム」、右端アカウントアイコン → クリックでドロップダウン（ログアウト）
- **左サイドバー:** 固定幅、企業 / 部門 / 従業員 のナビリンク（現在ページをハイライト）

### 一覧ページ共通構成

```
[ページタイトル]                          [+ 追加ボタン]
┌────────────────────────────────────────────────────┐
│ 各カラム...                              │ 編集 削除 │
└────────────────────────────────────────────────────┘
[← 前へ]  ページ 1 / N  [次へ →]
```

### フォーム（追加・編集）

- shadcn `Sheet`（スライドオーバーパネル）を使用、右からスライドして表示
- 追加・編集でタイトルを変えるだけで同コンポーネントを共用
- `react-hook-form` + Zod スキーマでクライアントサイドバリデーション
- 保存成功時: パネルを閉じて一覧をリフレッシュ（React Query の `invalidateQueries`）
- エラー時: shadcn `Sonner`（トースト）でエラーメッセージ表示

### 削除確認

- shadcn `AlertDialog` で「本当に削除しますか？」確認ダイアログを表示してから DELETE 実行
- RESTRICT エラー時: 「〇〇が紐づいているため削除できません」をトーストで通知

### ローディング表示

- **一覧取得中:** テーブルをスケルトン表示に置き換え
- **追加・更新・削除中:** 操作ボタンをローディングスピナー付きに変更し無効化（二重送信防止）

---

## 5. テストとビルド

### 単体テスト（Vitest）

- 対象: `packages/backend/db/src/*.test.ts`
- 各テーブルの CRUD 処理を実際の SQLite（インメモリ）に対してテスト
- テストごとにマイグレーションを適用しクリーンな状態で実行

### E2Eテスト（Playwright）

- 要件では「将来的に利用」のため今回はスコープ外

### Turborepo タスク構成

| タスク | パッケージ | 内容 |
|---|---|---|
| `db:migrate` | `infra/db_migration` | DBマイグレーションを実行（SQLiteファイルにスキーマ適用） |
| `db:codegen` | `infra/db_migration` | kysely-codegen でDBスキーマから型定義ファイルを生成（`packages/backend/db/src/types.ts`） |
| `openapi:generate` | `packages/isomorphic/openapi` | zod-to-openapi で Zod スキーマから `openapi.yaml` を生成 |
| `api-client:generate` | `packages/frontend/api-client` | Orval で `openapi.yaml` から React Query hooks を生成 |
| `generate` | ルート | 上記4コマンドを順番に実行するショートカット |
| `dev` | ルート | frontend + backend を並行起動 |
| `build` | ルート | frontend + backend をビルド |
| `test` | ルート | DB パッケージの Vitest を実行 |
| `lint` | ルート | Biome で全パッケージを lint |

**`generate` の実行順序:**
```
db:migrate → db:codegen → openapi:generate → api-client:generate
```
マイグレーションでDBスキーマを確定させてから型生成を行うため、この順序を守る。

### 開発時の起動手順

```bash
pnpm install
pnpm run db:migrate         # DBマイグレーション実行
pnpm run db:codegen         # DB型定義生成（types.ts）
pnpm run openapi:generate   # OpenAPI YAML 生成
pnpm run api-client:generate # APIクライアント生成（React Query hooks）
# または上記4つをまとめて:
pnpm run generate

pnpm run dev   # frontend (localhost:3000) + backend (localhost:3001) 同時起動
```

---

## 6. リポジトリ構成

要件ファイル記載の構成に準拠する。主要ファイルの役割を以下に示す。

```
apps/
  frontend/src/features/
    company/
      AddForm/        ← 企業追加フォーム
      UpdateForm/     ← 企業更新フォーム
      List/           ← 企業一覧テーブル
      DeleteDialog/   ← 企業削除確認ダイアログ
    department/
      AddForm/        ← 部門追加フォーム
      UpdateForm/     ← 部門更新フォーム
      List/           ← 部門一覧テーブル
      DeleteDialog/   ← 部門削除確認ダイアログ
    member/
      AddForm/        ← 従業員追加フォーム
      UpdateForm/     ← 従業員更新フォーム
      List/           ← 従業員一覧テーブル
      DeleteDialog/   ← 従業員削除確認ダイアログ

  backend/src/
    routes/           ← Hono ルート定義（company / department / member / auth）
    middleware/       ← 認証ミドルウェア（モック、将来Cognito対応）

packages/
  isomorphic/
    schema/src/
      entity/         ← 各テーブルの基本 Zod スキーマ
      api/
        company/      ← 企業 API リクエスト・レスポンス用 Zod スキーマ
        department/   ← 部門 API リクエスト・レスポンス用 Zod スキーマ
        member/       ← 従業員 API リクエスト・レスポンス用 Zod スキーマ
    openapi/          ← zod-to-openapi で生成した openapi.yaml

  frontend/
    api-client/       ← Orval で生成した React Query hooks

  backend/
    db/src/
      types.ts        ← kysely-codegen 自動生成
      company.ts      ← 企業 CRUD（Kysely）
      department.ts   ← 部門 CRUD（Kysely）
      member.ts       ← 従業員 CRUD（Kysely）

infra/db_migration/migrations/
  001_create_company.ts
  002_create_department.ts
  003_create_member.ts
```
