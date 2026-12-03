import {createPool,migrate} from './db.js';
try {
  const pool=createPool();
  try{await migrate(pool);console.log('Database schema is ready.');}
  finally{await pool.end();}
} catch(err) {
  console.error('Database migration failed:',err.code||err.message);
  process.exitCode=1;
}
