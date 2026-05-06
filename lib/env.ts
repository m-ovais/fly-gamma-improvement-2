import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1).optional(),
  AVIATIONSTACK_API_KEY: z.string().min(1, 'AVIATIONSTACK_API_KEY is required'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const getServerEnv = (): ServerEnv => serverEnvSchema.parse(process.env);

export const hasDatabaseUrl = () => Boolean(process.env.DATABASE_URL);
