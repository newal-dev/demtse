// Start the server: npm start
import { openDb } from './db.js';
import { createApp, sweep } from './app.js';
import { seedDemo, DEMO } from './seed.js';

const port = Number(process.env.PORT || 3000);
const db = openDb(process.env.DB_FILE || 'data/demtse.db');
const app = createApp({ db });

if (process.env.SEED_DEMO !== 'false' && await seedDemo(db)) {
  console.log(`Demo inbox ready: partner "${DEMO.partnerId}", password "${DEMO.password}", passphrase "${DEMO.passphrase}"`);
}

// Delete reports older than 30 days, now and every hour.
sweep(db);
setInterval(() => sweep(db), 60 * 60 * 1000).unref();

app.listen(port, () => {
  console.log(`Demtse running on http://localhost:${port}`);
  console.log(`  Her side (recipe disguise): http://localhost:${port}/`);
  console.log(`  Service inbox:              http://localhost:${port}/inbox.html`);
  console.log(`  USSD simulator:             http://localhost:${port}/ussd.html`);
});
