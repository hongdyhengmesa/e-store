'use strict';

// Single source of truth for role ids and permission names on the API side.
// Keep the names in sync with frontend/src/constants/permissions.js.
const ROLES = {
  ADMIN: 1,
  USER: 2,
  MANAGER: 3,
  STAFF: 4,
};

const PERMISSIONS = {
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

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: ALL_PERMISSIONS,

  [ROLES.USER]: [PERMISSIONS.PROFILE_MANAGE],

  // Runs the business: catalog, orders, campaigns and reporting.
  // Cannot change accounts or system-wide settings.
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

  // Daily operations: stock, orders and read-only access to campaigns/content.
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

const MANAGEMENT_ROLE_IDS = [
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.STAFF,
];

const roleHasPermission = (roleId, permission) => {
  const granted = ROLE_PERMISSIONS[Number(roleId)] || [];
  return granted.includes(permission);
};

module.exports = {
  ROLES,
  PERMISSIONS,
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  MANAGEMENT_ROLE_IDS,
  roleHasPermission,
};
