import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const registerBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(1).max(200),
});

export class RegisterBodyDto extends createZodDto(registerBodySchema) {}

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(1024),
});

export class LoginBodyDto extends createZodDto(loginBodySchema) {}
