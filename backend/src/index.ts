// Server entrypoint. Loads/validates env, wires event handlers (PR 4), and
// starts the HTTP listener.

import { createApp } from './app';
import { env } from './config/env';
import { registerEventHandlers } from './events/registerHandlers';

// Wire domain event handlers (e.g. stock deduction on order.created) before serving.
registerEventHandlers();

const app = createApp();

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`QuickCart backend listening on http://localhost:${env.PORT}`);
});
