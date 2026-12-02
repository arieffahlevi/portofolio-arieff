import { createApp } from './app';
import { ensureOwner } from './lib/owner';

const app = createApp();
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '0.0.0.0';

ensureOwner()
  .then(() => {
    app.listen(port, host, () => console.log(`API listening on ${host}:${port}`));
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });