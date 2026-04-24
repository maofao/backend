import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const EchoBodySchema = z.object({
  message: z.string().min(1),
});

export class EchoBodyDto extends createZodDto(EchoBodySchema) {}
