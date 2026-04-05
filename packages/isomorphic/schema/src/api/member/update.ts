import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const UpdateMemberRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000003' }),
  number: z.number().int().openapi({ example: 100 }),
  name: z.string().min(1).openapi({ example: '山田太郎' }),
  departmentId: z.string().openapi({ example: '01900000-0000-7000-0000-000000000002' }),
  note: z.string().nullable().optional().openapi({ example: '備考テキスト' }),
});

export const UpdateMemberResponseSchema = SuccessResponseSchema;
