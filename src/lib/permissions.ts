import { getSession } from "next-auth/react";

export async function hasPermission(req: any, permissionName: string, resourceOwnerId?: string) {
  const session = await getSession({ req });
  if (!session) return false;
  const perms: string[] = (session as any).user?.permissions || [];
  if (perms.includes(permissionName)) return true;
  if (resourceOwnerId && permissionName.endsWith(":update")) {
    const own = permissionName.replace(":update", ":update_own");
    if (perms.includes(own) && (session as any).user.id === resourceOwnerId) return true;
  }
  if (resourceOwnerId && permissionName.endsWith(":delete")) {
    const own = permissionName.replace(":delete", ":delete_own");
    if (perms.includes(own) && (session as any).user.id === resourceOwnerId) return true;
  }
  return false;
}
