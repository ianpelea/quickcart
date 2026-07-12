// Server entrypoint. Loads/validates env, waits for the database, wires event
// handlers, and starts the HTTP listener.

import { createApp } from './app';
import { waitForDb } from './config/db';
import { env } from './config/env';
import { registerEventHandlers } from './events/registerHandlers';

async function start(): Promise<void> {
  // In Docker the backend can boot before Postgres is ready.
  await waitForDb();

  // Wire domain event handlers (e.g. stock deduction on order.created) before serving.
  registerEventHandlers();

  const app = createApp();
  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`QuickCart backend listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start backend:', err);
  process.exit(1);
});
