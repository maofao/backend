import { Injectable } from '@nestjs/common';
import { PersonsRepository } from './persons.repository';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly personsRepository: PersonsRepository,
  ) {}

  createUserWithPerson(email: string, displayName: string) {
    return this.usersRepository.createWithPerson({ email, displayName });
  }

  registerWithHashedPassword(
    email: string,
    displayName: string,
    passwordHash: string,
  ) {
    return this.usersRepository.createWithPersonAndPassword({
      email,
      displayName,
      passwordHash,
    });
  }

  setPasswordHash(userId: string, passwordHash: string) {
    return this.usersRepository.updatePasswordHash(userId, passwordHash);
  }

  findUserById(id: string) {
    return this.usersRepository.findById(id);
  }

  findUserByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  updatePersonDisplayName(userId: string, displayName: string) {
    return this.personsRepository.updateDisplayNameByUserId(
      userId,
      displayName,
    );
  }
}
