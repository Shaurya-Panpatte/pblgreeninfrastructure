// Keep the original launch command available for existing checkouts.
process.env.PORT ??= process.argv[2] ?? '8000';
process.env.HOST ??= '127.0.0.1';
await import('./server.mjs');
