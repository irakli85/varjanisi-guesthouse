import { createApp } from './app.js';
import { createPool, createStore } from './db.js';

let app;
export function vercelHandler(route) {
  return function handle(req, res) {
    try {
      const url = process.env.VERCEL_ENV === 'production'
        ? process.env.VERCEL_PROJECT_PRODUCTION_URL
        : process.env.VERCEL_URL;
      app ??= createApp({
        store: createStore(createPool()),
        hostToken: process.env.HOST_ACCESS_TOKEN,
        origin: process.env.APP_ORIGIN || (url ? 'https://' + url : undefined),
        trustProxy: 1
      });
    } catch {
      res.setHeader('Cache-Control','no-store');
      res.status(503).json({ message: 'სერვერი ჯერ არ არის გამართული.' });
      return;
    }
    req.url = route;
    app(req, res);
  };
}
