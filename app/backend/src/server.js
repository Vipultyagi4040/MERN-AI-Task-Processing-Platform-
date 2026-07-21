import mongoose from 'mongoose';
import Redis from 'ioredis';
import { config } from './config.js';
import { createApp } from './app.js';

const redis = new Redis(config.redisUrl, { maxRetriesPerRequest: 3, enableReadyCheck: true });
await mongoose.connect(config.mongoUri);
const server = createApp(redis).listen(config.port, () => console.log(`Backend listening on ${config.port}`));

async function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => { await Promise.allSettled([mongoose.disconnect(), redis.quit()]); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
}
['SIGTERM','SIGINT'].forEach(s => process.on(s, () => shutdown(s)));
