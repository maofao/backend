import { Global, Module } from '@nestjs/common';
import { db } from './client';
import { DRIZZLE } from './db.constants';

@Global()
@Module({
  providers: [{ provide: DRIZZLE, useValue: db }],
  exports: [DRIZZLE],
})
export class DbModule {}
