import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE } from '../../db/db.constants';
import type { AppDatabase } from '../../db/db.types';
import { persons } from '../../db/schema';

@Injectable()
export class PersonsRepository {
  constructor(@Inject(DRIZZLE) private readonly db: AppDatabase) {}

  async updateDisplayNameByUserId(
    userId: string,
    displayName: string,
  ): Promise<void> {
    await this.db
      .update(persons)
      .set({ displayName, updatedAt: new Date() })
      .where(eq(persons.userId, userId));
  }
}
