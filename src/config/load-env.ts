import 'dotenv/config';
import { envSchema, type Env } from './env.schema';

export const resolvedEnv: Env = envSchema.parse(process.env);
