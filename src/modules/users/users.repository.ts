import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE } from '../../db/db.constants';
import type { AppDatabase } from '../../db/db.types';
import { persons, users } from '../../db/schema';

@Injectable()
export class UsersRepository {
  constructor(@Inject(DRIZZLE) private readonly db: AppDatabase) {}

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
}
