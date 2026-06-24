import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import healthRoute from './routes/healthRoute.js';
import bfhlRoute from './routes/bfhlRoute.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

const corsOptions = {
  origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((o) => o.trim()),
  methods: ['GET', 'POST', 'OPTIONS'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: config.jsonLimit }));

app.use('/health', healthRoute);
app.use('/bfhl', bfhlRoute);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
