import app from './app.js';
import { config } from './config/env.js';

app.listen(config.port, () => {
  console.log(`BFHL API listening on port ${config.port}`);
});
