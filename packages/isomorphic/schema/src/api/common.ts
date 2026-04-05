import { z } from '../init.js';

export const PaginationRequestSchema = z.object({
  page: z.number().int().min(1).default(1).openapi({ example: 1 }),
  limit: z.number().int().min(1).max(100).default(20).openapi({ example: 20 }),
});

export const PaginationResponseSchema = z.object({
  page: z.number().int().openapi({ example: 1 }),
  limit: z.number().int().openapi({ example: 20 }),
  total: z.number().int().openapi({ example: 100 }),
  totalPages: z.number().int().openapi({ example: 5 }),
});

export const SuccessResponseSchema = z.object({
  success: z.literal(true),
});

export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
});
