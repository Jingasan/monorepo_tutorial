import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const UpdateCompanyRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000001' }),
  name: z.string().min(1).openapi({ example: '株式会社サンプル' }),
  note: z.string().nullable().optional().openapi({ example: '備考テキスト' }),
});

export const UpdateCompanyResponseSchema = SuccessResponseSchema;
