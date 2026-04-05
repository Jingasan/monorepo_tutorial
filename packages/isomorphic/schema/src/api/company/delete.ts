import { z } from '../../init.js';
import { SuccessResponseSchema } from '../common.js';

export const DeleteCompanyRequestSchema = z.object({
  id: z.string().openapi({ example: '01900000-0000-7000-0000-000000000001' }),
});

export const DeleteCompanyResponseSchema = SuccessResponseSchema;
