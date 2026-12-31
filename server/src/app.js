import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

// The Express app is kept separate from server.js so tests can import it without opening a port.
export const app = express();

app.use(helmet());                                   // Secure default HTTP headers
app.use(cors({ origin: env.clientOrigin }));         // Only the client origin may call the API
app.use(express.json({ limit: '100kb' }));           // Reject oversized bodies

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);

app.use(notFound);
app.use(errorHandler);
