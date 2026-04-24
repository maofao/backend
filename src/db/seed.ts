import * as argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { resolvedEnv } from '../config/load-env';
import { db, pool } from './client';
import {
  permissions,
  persons,
  rolePermissions,
  roles,
  userRoles,
  users,
} from './schema';

const basicUserPermissionCodes = ['app.health', 'app.echo'] as const;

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
      { code: 'journalist', name: 'Journalist' },
    ])
    .onConflictDoNothing({ target: roles.code });

  const adminRole = await db.query.roles.findFirst({
    where: eq(roles.code, 'admin'),
  });
  const userRole = await db.query.roles.findFirst({
    where: eq(roles.code, 'user'),
  });
  const journalistRole = await db.query.roles.findFirst({
    where: eq(roles.code, 'journalist'),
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

  for (const role of [userRole, journalistRole]) {
    if (role) {
      for (const code of basicUserPermissionCodes) {
        const p = allPermissions.find((row) => row.code === code);
        if (p) {
          await db
            .insert(rolePermissions)
            .values({ roleId: role.id, permissionId: p.id })
            .onConflictDoNothing({
              target: [rolePermissions.roleId, rolePermissions.permissionId],
            });
        }
      }
    }
  }

  const seedAdminEmail = resolvedEnv.SEED_ADMIN_EMAIL;
  const seedAdminPassword = resolvedEnv.SEED_ADMIN_PASSWORD;
  if (seedAdminEmail && adminRole) {
    const displayName = resolvedEnv.SEED_ADMIN_DISPLAY_NAME;
    const existing = await db.query.users.findFirst({
      where: eq(users.email, seedAdminEmail),
    });
    let adminUserId: string;
    if (existing) {
      adminUserId = existing.id;
      if (seedAdminPassword !== undefined) {
        const passwordHash = await argon2.hash(seedAdminPassword);
        await db
          .update(users)
          .set({ passwordHash, updatedAt: new Date() })
          .where(eq(users.id, adminUserId));
      }
    } else {
      const passwordHash =
        seedAdminPassword !== undefined
          ? await argon2.hash(seedAdminPassword)
          : null;
      const [created] = await db
        .insert(users)
        .values({ email: seedAdminEmail, passwordHash })
        .returning({ id: users.id });
      await db.insert(persons).values({
        userId: created.id,
        displayName,
      });
      adminUserId = created.id;
    }
    await db
      .insert(userRoles)
      .values({ userId: adminUserId, roleId: adminRole.id })
      .onConflictDoNothing({
        target: [userRoles.userId, userRoles.roleId],
      });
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
