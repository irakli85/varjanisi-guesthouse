import pg from 'pg';
import { readFile } from 'node:fs/promises';

export function createPool() {
  const connectionString=process.env.DATABASE_URL?.trim();
  if(!connectionString) throw new Error('Configure DATABASE_URL in .env or deployment secrets.');
  return new pg.Pool({connectionString,max:5,connectionTimeoutMillis:7000});
}
export async function migrate(db) {
  const sql=await readFile(new URL('../db/001_booking_requests.sql',import.meta.url),'utf8');
  for(const statement of sql.split('-- statement-breakpoint'))await db.query(statement.trim());
}
export function createStore(db){
  return {
    async add(id,b) {
      await db.query('INSERT INTO booking_requests (id, room, arrival, departure, guests, name, email, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',[id,b.room,b.arrival,b.departure,b.guests,b.name,b.email,b.note]);
    },
    async latest() {
      const {rows}=await db.query("SELECT id,created_at,room,to_char(arrival,'YYYY-MM-DD') AS arrival,to_char(departure,'YYYY-MM-DD') AS departure,guests,name,email,note FROM booking_requests ORDER BY created_at DESC,id DESC LIMIT 200");
      return rows;
    }
  };
}
