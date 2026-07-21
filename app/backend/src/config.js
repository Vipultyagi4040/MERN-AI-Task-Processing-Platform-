import { config as dotenvConfig } from 'dotenv';
dotenvConfig({ path: '../.env' });

const required = ['MONGO_URI', 'REDIS_URL', 'JWT_SECRET'];
if (process.env.NODE_ENV !== 'test') {
  for (const key of required) if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/ai_task_platform_test',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwtSecret: process.env.JWT_SECRET || 'test-secret-only',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  queueName: process.env.QUEUE_NAME || 'ai_tasks'
};
