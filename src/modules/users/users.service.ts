import { Injectable, NotFoundException } from '@nestjs/common';
import { PersonsRepository } from './persons.repository';
import { RbacRepository } from './rbac.repository';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly personsRepository: PersonsRepository,
    private readonly rbacRepository: RbacRepository,
  ) {}

  createUserWithPerson(email: string, displayName: string) {
    return this.usersRepository.createWithPerson({ email, displayName });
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

  async assignRoleByCode(userId: string, roleCode: string): Promise<void> {
    const role = await this.rbacRepository.findRoleByCode(roleCode);
    if (!role) {
      throw new NotFoundException();
    }
    await this.rbacRepository.assignRole(userId, role.id);
  }

  async revokeRoleByCode(userId: string, roleCode: string): Promise<void> {
    const role = await this.rbacRepository.findRoleByCode(roleCode);
    if (!role) {
      throw new NotFoundException();
    }
    await this.rbacRepository.revokeRole(userId, role.id);
  }

  getPermissionCodesForUser(userId: string) {
    return this.rbacRepository.getPermissionCodesForUser(userId);
  }
}
