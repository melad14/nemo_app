import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import productRouter from './src/modules/Products/products.router.js';
import { globalErr } from './src/middleware/globalErr.js';
import { apiRateLimiter } from './src/middleware/rateLimit.js';

const app = express();

mongoose.set('strictQuery', true);

app.use(cors());
app.use(express.json());


app.use('/api', apiRateLimiter);
app.use('/api/v1/products', productRouter);


app.use(globalErr);

export default app;
