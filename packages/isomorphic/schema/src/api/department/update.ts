import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const UpdateDepartmentRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000002' }),
  number: z.number().int().openapi({ example: 1 }),
  name: z.string().min(1).openapi({ example: '開発部' }),
  companyId: z.string().openapi({ example: '01900000-0000-7000-0000-000000000001' }),
  note: z.string().nullable().optional().openapi({ example: '備考テキスト' }),
});

export const UpdateDepartmentResponseSchema = SuccessResponseSchema;
