import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
  APP_ORIGIN: z.string().url().default('http://localhost:5500'),
  SESSION_COOKIE_NAME: z.string().default('nemahai.sid')
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === 'production';
