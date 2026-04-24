import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE } from '../../db/db.constants';
import type { AppDatabase } from '../../db/db.types';
import { roles, userRoles, users } from '../../db/schema';

@Injectable()
export class RbacRepository {
  constructor(@Inject(DRIZZLE) private readonly db: AppDatabase) {}

  findRoleByCode(code: string) {
    return this.db.query.roles.findFirst({
      where: eq(roles.code, code),
    });
  }

  async assignRole(userId: string, roleId: string): Promise<void> {
    await this.db
      .insert(userRoles)
      .values({ userId, roleId })
      .onConflictDoNothing();
  }

  async revokeRole(userId: string, roleId: string): Promise<void> {
    await this.db
      .delete(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));
  }

  async getPermissionCodesForUser(userId: string): Promise<string[]> {
    const row = await this.db.query.users.findFirst({
      where: eq(users.id, userId),
      with: {
        userRoles: {
          with: {
            role: {
              with: {
                rolePermissions: {
                  with: { permission: true },
                },
              },
            },
          },
        },
      },
    });
    if (!row) {
      return [];
    }
    const codes = new Set<string>();
    for (const ur of row.userRoles) {
      for (const rp of ur.role.rolePermissions) {
        codes.add(rp.permission.code);
      }
    }
    return [...codes];
  }
}
