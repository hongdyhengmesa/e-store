export const ROLES = {
  ADMIN: 1,
  USER: 2,
  MANAGER: 3,
  STAFF: 4,
};

export const ROLE_META = {
  [ROLES.ADMIN]: {
    label: 'Administrator',
    short: 'Admin',
    description: 'Full system access',
    chip: 'bg-purple-50 text-purple-700',
  },
  [ROLES.MANAGER]: {
    label: 'Manager',
    short: 'Manager',
    description: 'Business operations',
    chip: 'bg-blue-50 text-blue-700',
  },
  [ROLES.STAFF]: {
    label: 'Staff',
    short: 'Staff',
    description: 'Daily operations',
    chip: 'bg-amber-50 text-amber-700',
  },
  [ROLES.USER]: {
    label: 'Customer',
    short: 'User',
    description: 'Storefront account',
    chip: 'bg-brand-50 text-brand-700',
  },
};

export const MANAGEMENT_ROLE_IDS = [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

export const roleMeta = (roleId) => ROLE_META[Number(roleId)] || ROLE_META[ROLES.USER];
