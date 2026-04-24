import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db, pool } from './client';
import { permissions, rolePermissions, roles } from './schema';

async function seed() {
  await db
    .insert(permissions)
    .values([
      { code: 'app.health', description: 'Health / hello' },
      { code: 'app.echo', description: 'Echo endpoint' },
    ])
    .onConflictDoNothing({ target: permissions.code });

  await db
    .insert(roles)
    .values([
      { code: 'user', name: 'User' },
      { code: 'admin', name: 'Administrator' },
    ])
    .onConflictDoNothing({ target: roles.code });

  const adminRole = await db.query.roles.findFirst({
    where: eq(roles.code, 'admin'),
  });
  const userRole = await db.query.roles.findFirst({
    where: eq(roles.code, 'user'),
  });
  const allPermissions = await db.select().from(permissions);

  if (adminRole) {
    for (const p of allPermissions) {
      await db
        .insert(rolePermissions)
        .values({ roleId: adminRole.id, permissionId: p.id })
        .onConflictDoNothing({
          target: [rolePermissions.roleId, rolePermissions.permissionId],
        });
    }
  }

  if (userRole) {
    for (const code of ['app.health', 'app.echo'] as const) {
      const p = allPermissions.find((row) => row.code === code);
      if (p) {
        await db
          .insert(rolePermissions)
          .values({ roleId: userRole.id, permissionId: p.id })
          .onConflictDoNothing({
            target: [rolePermissions.roleId, rolePermissions.permissionId],
          });
      }
    }
  }
}

void seed()
  .then(() => {
    console.info('db:seed done');
  })
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    void pool.end();
  });
