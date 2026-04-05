import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import * as yaml from 'js-yaml';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// extendZodWithOpenApi は @repo/schema の init.ts で呼ばれているが、
// このモジュール用に再度呼ぶ（冪等なので安全）
extendZodWithOpenApi(z);

// @repo/schema から全スキーマをインポート
import {
  CompanySchema,
  DepartmentSchema,
  MemberSchema,
  ListCompaniesRequestSchema,
  ListCompaniesResponseSchema,
  CreateCompanyRequestSchema,
  CreateCompanyResponseSchema,
  UpdateCompanyRequestSchema,
  UpdateCompanyResponseSchema,
  DeleteCompanyRequestSchema,
  DeleteCompanyResponseSchema,
  ListDepartmentsRequestSchema,
  ListDepartmentsResponseSchema,
  CreateDepartmentRequestSchema,
  CreateDepartmentResponseSchema,
  UpdateDepartmentRequestSchema,
  UpdateDepartmentResponseSchema,
  DeleteDepartmentRequestSchema,
  DeleteDepartmentResponseSchema,
  ListMembersRequestSchema,
  ListMembersResponseSchema,
  CreateMemberRequestSchema,
  CreateMemberResponseSchema,
  UpdateMemberRequestSchema,
  UpdateMemberResponseSchema,
  DeleteMemberRequestSchema,
  DeleteMemberResponseSchema,
  ErrorResponseSchema,
} from '@repo/schema';

const registry = new OpenAPIRegistry();

// エンティティスキーマを登録
registry.register('Company', CompanySchema);
registry.register('Department', DepartmentSchema);
registry.register('Member', MemberSchema);

// ---- Company エンドポイント ----
registry.registerPath({
  method: 'post',
  path: '/companies/list',
  summary: '企業一覧取得',
  tags: ['Company'],
  request: { body: { content: { 'application/json': { schema: ListCompaniesRequestSchema } } } },
  responses: {
    200: { description: '企業一覧', content: { 'application/json': { schema: ListCompaniesResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/companies/create',
  summary: '企業追加',
  tags: ['Company'],
  request: { body: { content: { 'application/json': { schema: CreateCompanyRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: CreateCompanyResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/companies/update',
  summary: '企業更新',
  tags: ['Company'],
  request: { body: { content: { 'application/json': { schema: UpdateCompanyRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: UpdateCompanyResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/companies/delete',
  summary: '企業削除',
  tags: ['Company'],
  request: { body: { content: { 'application/json': { schema: DeleteCompanyRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: DeleteCompanyResponseSchema } } },
    400: { description: '削除不可（部門が存在）', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ---- Department エンドポイント ----
registry.registerPath({
  method: 'post',
  path: '/departments/list',
  summary: '部門一覧取得',
  tags: ['Department'],
  request: { body: { content: { 'application/json': { schema: ListDepartmentsRequestSchema } } } },
  responses: {
    200: { description: '部門一覧', content: { 'application/json': { schema: ListDepartmentsResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/departments/create',
  summary: '部門追加',
  tags: ['Department'],
  request: { body: { content: { 'application/json': { schema: CreateDepartmentRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: CreateDepartmentResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/departments/update',
  summary: '部門更新',
  tags: ['Department'],
  request: { body: { content: { 'application/json': { schema: UpdateDepartmentRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: UpdateDepartmentResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/departments/delete',
  summary: '部門削除',
  tags: ['Department'],
  request: { body: { content: { 'application/json': { schema: DeleteDepartmentRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: DeleteDepartmentResponseSchema } } },
    400: { description: '削除不可（従業員が存在）', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ---- Member エンドポイント ----
registry.registerPath({
  method: 'post',
  path: '/members/list',
  summary: '従業員一覧取得',
  tags: ['Member'],
  request: { body: { content: { 'application/json': { schema: ListMembersRequestSchema } } } },
  responses: {
    200: { description: '従業員一覧', content: { 'application/json': { schema: ListMembersResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/members/create',
  summary: '従業員追加',
  tags: ['Member'],
  request: { body: { content: { 'application/json': { schema: CreateMemberRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: CreateMemberResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/members/update',
  summary: '従業員更新',
  tags: ['Member'],
  request: { body: { content: { 'application/json': { schema: UpdateMemberRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: UpdateMemberResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/members/delete',
  summary: '従業員削除',
  tags: ['Member'],
  request: { body: { content: { 'application/json': { schema: DeleteMemberRequestSchema } } } },
  responses: {
    200: { description: '成功', content: { 'application/json': { schema: DeleteMemberResponseSchema } } },
    400: { description: 'バリデーションエラー', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: '未認証', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ---- Generate ----
const generator = new OpenApiGeneratorV3(registry.definitions);
const document = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    title: '従業員管理システム API',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:3001' }],
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputPath = path.join(__dirname, 'openapi.yaml');
fs.writeFileSync(outputPath, yaml.dump(document, { lineWidth: 120 }));
console.log(`✅ openapi.yaml generated at ${outputPath}`);
