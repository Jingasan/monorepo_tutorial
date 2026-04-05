import { z } from '../../init.js';
import { CompanySchema } from '../../entity/company.js';
import { PaginationRequestSchema, PaginationResponseSchema } from '../common.js';

export const ListCompaniesRequestSchema = PaginationRequestSchema;

export const ListCompaniesResponseSchema = z.object({
  data: z.array(CompanySchema),
  pagination: PaginationResponseSchema,
});
