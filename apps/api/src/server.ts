import { buildApp, depsFromConfig } from './app.js';
import { createLogger } from './infrastructure/logger/create-logger.js';
import { loadConfig } from './shared/config.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function main(): Promise<void> {
  const config = loadConfig(process.env);
  const logger = createLogger(config);
  const app = await buildApp(depsFromConfig(config, logger));

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'server.stopping');
    setTimeout(() => {
      logger.error({}, 'server.forced_exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS).unref();
    app.close().then(
      () => {
        logger.info({}, 'server.stopped');
        process.exit(0);
      },
      (error: unknown) => {
        logger.error(
          { reason: error instanceof Error ? error.message : 'erro desconhecido' },
          'server.stop_failed',
        );
        process.exit(1);
      },
    );
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  await app.listen({ host: '0.0.0.0', port: config.PORT });
  logger.info({ port: config.PORT, env: config.NODE_ENV }, 'server.started');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'erro desconhecido';
  console.error(`server.failed: ${message}`);
  process.exit(1);
});
