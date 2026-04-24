import { Module } from '@nestjs/common';
import { PersonsRepository } from './persons.repository';
import { RbacRepository } from './rbac.repository';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

@Module({
  providers: [UsersRepository, PersonsRepository, RbacRepository, UsersService],
  exports: [UsersService],
})
export class UsersModule {}
