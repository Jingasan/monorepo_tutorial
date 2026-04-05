import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const CreateCompanyRequestSchema = z.object({
  name: z.string().min(1).openapi({ example: '株式会社サンプル' }),
  note: z.string().nullable().optional().openapi({ example: '備考テキスト' }),
});

export const CreateCompanyResponseSchema = SuccessResponseSchema;
