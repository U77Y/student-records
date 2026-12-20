import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
  APP_ORIGIN: z.string().url().default('http://localhost:4000'),
  SESSION_COOKIE_NAME: z.string().default('nemahai.sid'),
  MFA_ENCRYPTION_KEY: z.string().optional()
}).superRefine((value, context) => {
  if (value.NODE_ENV !== 'production') return;

  if (value.SESSION_SECRET.length < 64) {
    context.addIssue({
      code: 'custom',
      path: ['SESSION_SECRET'],
      message: 'SESSION_SECRET must be at least 64 characters in production'
    });
  }

  let originIsHttps = false;
  try {
    originIsHttps = new URL(value.APP_ORIGIN).protocol === 'https:';
  } catch {
    originIsHttps = false;
  }
  if (!originIsHttps) {
    context.addIssue({
      code: 'custom',
      path: ['APP_ORIGIN'],
      message: 'APP_ORIGIN must use HTTPS in production'
    });
  }

  if (!value.MFA_ENCRYPTION_KEY || !/^[a-f0-9]{64}$/i.test(value.MFA_ENCRYPTION_KEY)) {
    context.addIssue({
      code: 'custom',
      path: ['MFA_ENCRYPTION_KEY'],
      message: 'MFA_ENCRYPTION_KEY must be a dedicated 32-byte hex key in production'
    });
  }
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === 'production';
