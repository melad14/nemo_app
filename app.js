import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { globalErr } from './src/middleware/globalErr.js';
import { apiRateLimiter } from './src/middleware/rateLimit.js';

const app = express();

mongoose.set('strictQuery', true);

app.use(cors());
app.use(express.json());


import userRouter from './src/modules/User/user.routes.js';
import taskRouter from './src/modules/Task/task.routes.js';
import groupRouter from './src/modules/Group/group.routes.js';
import planRouter from './src/modules/Plan/plan.routes.js';

app.use('/api', apiRateLimiter);

app.use('/api/users', userRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/groups', groupRouter);
app.use('/api/plans', planRouter);

app.use(globalErr);

export default app;
