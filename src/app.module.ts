import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { CommonModule } from './common/common.module';
import { EnvConfigModule } from './config/env-config.module';
import { DbModule } from './db/db.module';
import { AppFeatureModule } from './modules/app/app-feature.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    EnvConfigModule,
    DbModule,
    CommonModule,
    AppFeatureModule,
    UsersModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
  ],
})
export class AppModule {}
