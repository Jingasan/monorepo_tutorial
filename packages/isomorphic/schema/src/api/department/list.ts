import { z } from '../../init.js';
import { DepartmentSchema } from '../../entity/department.js';
import { PaginationRequestSchema, PaginationResponseSchema } from '../common.js';

export const ListDepartmentsRequestSchema = PaginationRequestSchema;

export const ListDepartmentsResponseSchema = z.object({
  data: z.array(DepartmentSchema),
  pagination: PaginationResponseSchema,
});
