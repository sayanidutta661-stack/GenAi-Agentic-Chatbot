import { createServer } from './index';
import { postgresService } from './db/postgres';

const PORT = parseInt(process.env.PORT || '5000', 10);

const server = createServer();
server.listen(PORT, async () => {
  console.log(`[UpToSkills API] Server listening on http://localhost:${PORT}`);
  const migrationResult = await postgresService.runMigrations();
  console.log(`[UpToSkills DB] ${migrationResult.message}`);
});