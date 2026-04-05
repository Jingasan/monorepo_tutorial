import { z } from '../../init.js';
import { MemberSchema } from '../../entity/member.js';
import { PaginationRequestSchema, PaginationResponseSchema } from '../common.js';

export const ListMembersRequestSchema = PaginationRequestSchema;

export const ListMembersResponseSchema = z.object({
  data: z.array(MemberSchema),
  pagination: PaginationResponseSchema,
});
