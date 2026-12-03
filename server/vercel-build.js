import { createPool, migrate } from './db.js';
if (process.env.VERCEL_ENV === 'production') {
  if (!/^[\x21-\x7E]{32,200}$/.test(process.env.HOST_ACCESS_TOKEN || '')) {
    throw new Error('Set a random HOST_ACCESS_TOKEN in Vercel Production environment variables.');
  }
  let pool;
  try {
    pool = createPool();
    await migrate(pool);
    console.log('Production booking schema is ready.');
  } catch {
    console.error('Database preparation failed. Check DATABASE_URL, branch, and permissions in Vercel.');
    process.exitCode = 1;
  } finally {
    if (pool) await pool.end();
  }
}
