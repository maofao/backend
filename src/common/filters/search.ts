import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
});

export class SearchQueryDto extends createZodDto(searchQuerySchema) {}

export type SearchQuery = z.infer<typeof searchQuerySchema>;
