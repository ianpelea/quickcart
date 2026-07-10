// Server entrypoint. Loads/validates env, wires event handlers (PR 4), and
// starts the HTTP listener.

import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`QuickCart backend listening on http://localhost:${env.PORT}`);
});
