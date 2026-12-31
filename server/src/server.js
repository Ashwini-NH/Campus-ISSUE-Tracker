import { app } from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

// Connect to MongoDB first, so the server never accepts requests it cannot serve.
async function start() {
  await connectDB(env.mongoUri);
  app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}`));
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
