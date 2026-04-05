import { z } from '../init.js';

export const CompanySchema = z
  .object({
    id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000001' }),
    name: z.string().openapi({ example: '株式会社サンプル' }),
    note: z.string().nullable().openapi({ example: '備考テキスト' }),
    createdAt: z.string().openapi({ example: '2024-01-01T00:00:00.000Z' }),
    updatedAt: z.string().openapi({ example: '2024-01-01T00:00:00.000Z' }),
  })
  .openapi('Company');
