import type { GuildSummary } from '../providers/discord-rest';
import { computeGuildPermissions } from './staff-authority';
import type { StaffActor } from './staff-authority';

export function guildStaffActor(
  guildId: string,
  guild: GuildSummary,
  userId: string,
  roleIds: readonly string[],
): StaffActor {
  return {
    isOwner: guild.ownerId === userId,
    roleIds,
    permissions: computeGuildPermissions({
      guildId,
      memberRoleIds: roleIds,
      guildRoles: guild.roles,
    }),
  };
}
