import { ROLES, MANAGEMENT_ROLE_IDS } from './roles';

// Names must match backend/constants/access.js.
export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  PRODUCTS_VIEW: 'products.view',
  PRODUCTS_MANAGE: 'products.manage',
  CATEGORIES_VIEW: 'categories.view',
  CATEGORIES_MANAGE: 'categories.manage',
  ORDERS_VIEW: 'orders.view',
  ORDERS_MANAGE: 'orders.manage',
  PROMOTIONS_VIEW: 'promotions.view',
  PROMOTIONS_MANAGE: 'promotions.manage',
  BANNERS_VIEW: 'banners.view',
  BANNERS_MANAGE: 'banners.manage',
  NOTIFICATIONS_VIEW: 'notifications.view',
  NOTIFICATIONS_MANAGE: 'notifications.manage',
  ANALYTICS_VIEW: 'analytics.view',
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_MANAGE: 'settings.manage',
  PROFILE_MANAGE: 'profile.manage',
};

export const PERMISSION_LABELS = {
  [PERMISSIONS.DASHBOARD_VIEW]: 'View dashboard',
  [PERMISSIONS.USERS_VIEW]: 'View user accounts',
  [PERMISSIONS.USERS_MANAGE]: 'Manage user accounts and roles',
  [PERMISSIONS.PRODUCTS_VIEW]: 'View products',
  [PERMISSIONS.PRODUCTS_MANAGE]: 'Create and edit products',
  [PERMISSIONS.CATEGORIES_VIEW]: 'View categories',
  [PERMISSIONS.CATEGORIES_MANAGE]: 'Manage categories',
  [PERMISSIONS.ORDERS_VIEW]: 'View orders',
  [PERMISSIONS.ORDERS_MANAGE]: 'Manage order status',
  [PERMISSIONS.PROMOTIONS_VIEW]: 'View promotions',
  [PERMISSIONS.PROMOTIONS_MANAGE]: 'Manage promotions',
  [PERMISSIONS.BANNERS_VIEW]: 'View banners',
  [PERMISSIONS.BANNERS_MANAGE]: 'Manage banners',
  [PERMISSIONS.NOTIFICATIONS_VIEW]: 'View notifications',
  [PERMISSIONS.NOTIFICATIONS_MANAGE]: 'Manage notifications',
  [PERMISSIONS.ANALYTICS_VIEW]: 'View analytics and reports',
  [PERMISSIONS.SETTINGS_VIEW]: 'Open settings',
  [PERMISSIONS.SETTINGS_MANAGE]: 'Manage system settings',
  [PERMISSIONS.PROFILE_MANAGE]: 'Edit own profile',
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: ALL_PERMISSIONS,
  [ROLES.USER]: [PERMISSIONS.PROFILE_MANAGE],
  [ROLES.MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_MANAGE,
    PERMISSIONS.CATEGORIES_VIEW,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PROMOTIONS_VIEW,
    PERMISSIONS.PROMOTIONS_MANAGE,
    PERMISSIONS.BANNERS_VIEW,
    PERMISSIONS.BANNERS_MANAGE,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.NOTIFICATIONS_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.PROFILE_MANAGE,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_MANAGE,
    PERMISSIONS.CATEGORIES_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PROMOTIONS_VIEW,
    PERMISSIONS.BANNERS_VIEW,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.PROFILE_MANAGE,
  ],
};

export const permissionsForRole = (roleId) => ROLE_PERMISSIONS[Number(roleId)] || [];

export const can = (roleId, permission) => permissionsForRole(roleId).includes(permission);

export const isManagementRole = (roleId) => MANAGEMENT_ROLE_IDS.includes(Number(roleId));
