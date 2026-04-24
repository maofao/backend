import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE } from '../../db/db.constants';
import type { AppDatabase } from '../../db/db.types';
import { persons, users } from '../../db/schema';

@Injectable()
export class UsersRepository {
  constructor(@Inject(DRIZZLE) private readonly db: AppDatabase) {}

  async createWithPersonAndPassword(input: {
    email: string;
    displayName: string;
    passwordHash: string;
  }): Promise<{ userId: string; personId: string }> {
    return this.db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          email: input.email,
          passwordHash: input.passwordHash,
        })
        .returning({ id: users.id });
      const [person] = await tx
        .insert(persons)
        .values({ userId: user.id, displayName: input.displayName })
        .returning({ id: persons.id });
      return { userId: user.id, personId: person.id };
    });
  }

  async createWithPerson(input: {
    email: string;
    displayName: string;
  }): Promise<{ userId: string; personId: string }> {
    return this.db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({ email: input.email })
        .returning({ id: users.id });
      const [person] = await tx
        .insert(persons)
        .values({ userId: user.id, displayName: input.displayName })
        .returning({ id: persons.id });
      return { userId: user.id, personId: person.id };
    });
  }

  findById(id: string) {
    return this.db.query.users.findFirst({
      where: eq(users.id, id),
      with: { person: true },
    });
  }

  findByEmail(email: string) {
    return this.db.query.users.findFirst({
      where: eq(users.email, email),
      with: { person: true },
    });
  }

  updatePasswordHash(userId: string, passwordHash: string) {
    return this.db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }
}
