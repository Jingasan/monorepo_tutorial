import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const DeleteDepartmentRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000002' }),
});

export const DeleteDepartmentResponseSchema = SuccessResponseSchema;
