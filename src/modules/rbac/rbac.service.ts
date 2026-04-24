import { Injectable, NotFoundException } from '@nestjs/common';
import { RbacRepository } from './rbac.repository';

@Injectable()
export class RbacService {
  constructor(private readonly rbacRepository: RbacRepository) {}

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
