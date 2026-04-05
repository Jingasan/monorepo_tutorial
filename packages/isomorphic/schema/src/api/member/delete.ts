import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const DeleteMemberRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000003' }),
});

export const DeleteMemberResponseSchema = SuccessResponseSchema;
