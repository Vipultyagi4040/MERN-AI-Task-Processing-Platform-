import { Router } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Task } from '../models/Task.js';
import { auth } from '../middleware/auth.js';
import { config } from '../config.js';

const schema = z.object({ title: z.string().min(2).max(120), inputText: z.string().min(1).max(10000), operation: z.enum(['uppercase','lowercase','reverse','word_count']) });
export function createTasksRouter(redis) {
  const router = Router();
  router.use(auth);

  router.post('/', async (req, res) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid task data', errors: parsed.error.flatten() });
    const task = await Task.create({ ...parsed.data, userId: req.user.id, logs: [{ message: 'Task created and queued' }] });
    try {
      await redis.lpush(config.queueName, JSON.stringify({ taskId: task._id.toString() }));
    } catch (error) {
      await Task.findByIdAndUpdate(task._id, { status: 'failed', error: 'Queue unavailable', $push: { logs: { level: 'error', message: error.message } } });
      return res.status(503).json({ message: 'Task saved but queue is unavailable' });
    }
    return res.status(202).json(task);
  });

  router.get('/', async (req, res) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const filter = { userId: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    const [items, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Task.countDocuments(filter)
    ]);
    res.json({ items, page, limit, total, pages: Math.ceil(total/limit) });
  });

  router.get('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id }).lean();
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  });

  router.post('/:id/retry', async (req, res) => {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.user.id, status: 'failed' }, { status: 'pending', error: null, result: null, $push: { logs: { message: 'Task manually requeued' } } }, { new: true });
    if (!task) return res.status(404).json({ message: 'Failed task not found' });
    await redis.lpush(config.queueName, JSON.stringify({ taskId: task._id.toString() }));
    res.status(202).json(task);
  });
  return router;
}
