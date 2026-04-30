export function hasRole(roles: string[] | null | undefined, role: string): boolean {
  return Array.isArray(roles) && roles.includes(role);
}
