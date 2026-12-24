import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { ROLES, MANAGEMENT_ROLE_IDS } from "@/constants/roles";
import { PERMISSIONS, can, isManagementRole } from "@/constants/permissions";
const routes = [
  {
    path: "/",
    component: () => import("@/layouts/LandingLayout.vue"),
    children: [
      {
        path: "",
        name: "landingPage",
        component: () => import("@/views/LandingPage.vue"),
      },
      {
        path: "aboutus",
        name: "aboutUsView",
        component: () => import("@/views/AboutUsView.vue"),
      },
      {
        path: "contactus",
        name: "contactUsView",

        component: () => import("@/views/ContactUsView.vue"),
      },
    ],
  },

  // Auth pages use a dedicated full-screen layout (no storefront header/footer).
  {
    path: "/",
    component: () => import("@/layouts/AuthLayout.vue"),
    children: [
      {
        path: "login",
        name: "login",
        component: () => import("@/components/auth/Login.vue"),
        meta: { guestOnly: true },
      },
      {
        path: "register",
        name: "register",
        component: () => import("@/components/auth/Register.vue"),
        meta: { guestOnly: true },
      },
    ],
  },
  {
    path: "/app",
    component: () => import("@/layouts/MainLayout.vue"),

    meta: { requiresAuth: true, requiredRoles: [ROLES.USER, ROLES.ADMIN] },
    children: [
      {
        path: '', name: "home", component: () => import("@/views/user/HomePage.vue"),
      },
      {
        path: "category/:catName",
        name: "categoryView",
        component: () => import("@/views/user/CategoryView.vue"),
      },
      {
        path: "profile",
        name: "profile",
        component: () => import("@/views/user/ProfileView.vue"),
      },
    ],
  },

  // Public storefront listing. Absolute child path keeps /products at the
  // root while still using MainLayout's header/footer shell.
  {
    path: "/store",
    component: () => import("@/layouts/MainLayout.vue"),
    children: [
      {
        path: "/products",
        name: "products",
        component: () => import("@/views/user/ProductsView.vue"),
        meta: { title: "All Products" },
      },
    ],
  },

  // Admin Layout
  {
    path: "/admin",
    component: () => import("@/layouts/AdminLayout.vue"),
    redirect: '/admin/dashboard',
    meta: { requiresAuth: true, requiredRoles: MANAGEMENT_ROLE_IDS },
    children: [
      {
        path: 'dashboard',
        name: 'adminDashboard',
        component: () => import("@/components/admin/DashboardTab.vue"),
        meta: { title: 'Dashboard', permission: PERMISSIONS.DASHBOARD_VIEW },
      },
      {
        path: 'users',
        name: 'adminUsers',
        component: () => import("@/components/admin/UsersTab.vue"),
        meta: { title: 'Users', permission: PERMISSIONS.USERS_VIEW },
      },
      {
        path: 'products',
        name: 'adminProducts',
        component: () => import("@/components/admin/Products.vue"),
        meta: { title: 'Products', permission: PERMISSIONS.PRODUCTS_VIEW },
      },
      {
        path: 'categories',
        name: 'adminCategories',
        component: () => import("@/components/admin/CategoriesTab.vue"),
        meta: { title: 'Categories', permission: PERMISSIONS.CATEGORIES_VIEW },
      },
      {
        path: 'orders',
        name: 'adminOrders',
        component: () => import("@/components/admin/OrdersTab.vue"),
        meta: { title: 'Orders', permission: PERMISSIONS.ORDERS_VIEW },
      },
      {
        path: 'promotions',
        name: 'adminPromotions',
        component: () => import("@/components/admin/Promotions.vue"),
        meta: { title: 'Promotions', permission: PERMISSIONS.PROMOTIONS_VIEW },
      },
      {
        path: 'banners',
        name: 'adminBanners',
        component: () => import("@/components/admin/Banner.vue"),
        meta: { title: 'Banners', permission: PERMISSIONS.BANNERS_VIEW },
      },
      {
        path: 'notifications',
        name: 'adminNotifications',
        component: () => import("@/components/admin/NotificationsTab.vue"),
        meta: { title: 'Notifications', permission: PERMISSIONS.NOTIFICATIONS_VIEW },
      },
      {
        path: 'analytics',
        name: 'adminAnalytics',
        component: () => import("@/components/admin/AnalyticsTab.vue"),
        meta: { title: 'Analytics', permission: PERMISSIONS.ANALYTICS_VIEW },
      },
      {
        path: 'settings',
        name: 'adminSettings',
        component: () => import("@/components/admin/SettingsTab.vue"),
        meta: { title: 'Settings', permission: PERMISSIONS.SETTINGS_VIEW },
      }
    ],
  },
  {
    name: "productView",
    path: "/product/:productId",
    component: () => import("@/views/user/ProductView.vue"),
  },
  {
    name: "cartView",
    path: "/cartView",
    component: () => import("@/views/user/CartView.vue"),
    meta: { requiresAuth: true, requiredRole: ROLES.USER },
  },
  {
    name: "wishlist",
    path: "/wishlist",
    component: () => import("@/views/user/WishlistView.vue"),
    meta: { requiresAuth: true, requiredRole: ROLES.USER },
  },
  {
    name: "checkoutView",
    path: "/checkoutView",
    component: () => import("@/views/user/CheckoutView.vue"),
    meta: { requiresAuth: true, requiredRole: ROLES.USER },
  },
  {
    name: "paymentSuccess",
    path: "/payment-success",
    component: () => import("@/views/user/PaymentSuccessView.vue"),
  },
  {
    name: "receipt",
    path: "/receipt/:orderId",
    component: () => import("@/components/order/Receipt.vue"),
  },
  {
    name: "forbidden",
    path: "/forbidden",
    component: () => import("@/views/errors/ForbiddenView.vue"),
  },
  {
    name: "notFound",
    path: "/:catchAll(.*)",
    component: () => import("@/views/errors/NotFoundView.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: "smooth" };
    return { top: 0 };
  },
});

const DEFAULT_TITLE = "E-Store";
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${DEFAULT_TITLE}` : DEFAULT_TITLE;
});
router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  if (!authStore.checkedAuth) {
    await authStore.fetchCurrentUser();
  }

  // Redirect to login if route requires auth and user is not authenticated
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: "login" };
  }

  // No reason to show login/register to someone who is already signed in.
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: isManagementRole(authStore.user?.roleId) ? 'adminDashboard' : 'home' };
  }

  // Role checks. `requiredRoles` is inherited from parent admin/storefront
  // records; `permission` is added per admin child route.
  const roleId = authStore.user?.roleId;

  if (to.meta.requiredRole && Number(roleId) !== Number(to.meta.requiredRole)) {
    return { name: "forbidden" };
  }

  if (to.meta.requiredRoles && !to.meta.requiredRoles.map(Number).includes(Number(roleId))) {
    return { name: "forbidden" };
  }

  if (to.meta.permission && !can(roleId, to.meta.permission)) {
    return { name: "forbidden" };
  }
});

export default router;
