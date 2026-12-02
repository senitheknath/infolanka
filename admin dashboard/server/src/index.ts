import { createApp } from './app';

const PORT = Number(process.env.PORT || 3001);
const { app, storage } = createApp();

storage
  .ensureInitialized()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[InfoLanka Server] Listening on http://localhost:${PORT}`);
      console.log(`[InfoLanka Server] Data directory: ${storage.paths.root}`);
    });
  })
  .catch((err) => {
    console.error('[InfoLanka Server] Failed to initialize data folder:', err);
    process.exit(1);
  });
