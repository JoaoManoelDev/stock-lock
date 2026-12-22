import { defineConfig } from 'prisma/config';
import { databaseUrl } from './src/prisma/database.ts';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node dist/prisma/seed.js',
  },
  datasource: { url: databaseUrl() },
});
