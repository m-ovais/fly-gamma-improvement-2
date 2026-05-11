import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1).optional(),
  AERODATABOX_API_KEY: z.string().min(1, 'AERODATABOX_API_KEY is required'),
  AERODATABOX_API_HOST: z
    .string()
    .min(1)
    .default('aerodatabox.p.rapidapi.com'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const getServerEnv = (): ServerEnv => serverEnvSchema.parse(process.env);

export const hasDatabaseUrl = () => Boolean(process.env.DATABASE_URL);
