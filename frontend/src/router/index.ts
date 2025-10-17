import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { telegram } from '../utils/telegram';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/home',
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { requiresAuth: true, showBottomNav: true },
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('../views/FavoritesView.vue'),
      meta: { requiresAuth: true, showBottomNav: true },
    },
    {
      path: '/explore',
      name: 'explore',
      component: () => import('../views/ExploreView.vue'),
      meta: { requiresAuth: true, showBottomNav: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: { requiresAuth: true, showBottomNav: true },
    },
    {
      path: '/wishlist/:slug',
      name: 'wishlist-view',
      component: () => import('../views/wishlist/WishlistView.vue'),
      meta: { isExternal: true, showBottomNav: true }, // Помечаем как внешнюю ссылку
    },
    {
      path: '/wishlist/:id/edit',
      name: 'wishlist-edit',
      component: () => import('../views/wishlist/WishlistEdit.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/home',
    },
    {
      path: '/secret-santa',
      name: 'secret-santa',
      component: () => import('../views/secret-santa/SecretSantaHome.vue'),
      meta: { requiresAuth: true, showBottomNav: true },
    },
    {
      path: '/secret-santa/create',
      name: 'secret-santa-create',
      component: () => import('../views/secret-santa/SecretSantaCreate.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/secret-santa/:id',
      name: 'secret-santa-detail',
      component: () => import('../views/secret-santa/SecretSantaDetail.vue'),
      meta: { requiresAuth: true },
    },
  ],
});

// BackButton handler
let backButtonHandler: (() => void) | null = null;

const setupBackButton = () => {
  if (backButtonHandler) {
    telegram.offBackButtonClick(backButtonHandler);
  }

  backButtonHandler = () => {
    const currentRoute = router.currentRoute.value;

    // Если пришли по внешней ссылке и некуда возвращаться - закрываем приложение
    if (currentRoute.meta.isExternal && window.history.length <= 2) {
      telegram.close();
    } else if (currentRoute.name === 'home' || currentRoute.name === 'login') {
      telegram.close();
    } else {
      router.back();
    }
  };

  telegram.onBackButtonClick(backButtonHandler);
};

// Navigation guard
router.beforeEach(async (to, _, next) => {
  const authStore = useAuthStore();

  // Если идем на страницу требующую авторизацию
  if (to.meta.requiresAuth) {
    // Если есть токен но нет пользователя - пробуем загрузить
    if (authStore.token && !authStore.user) {
      await authStore.fetchUser();
    }

    // Если все еще не авторизованы - редирект на login
    if (!authStore.isAuthenticated) {
      next({
        name: 'login',
        query: { redirect: to.fullPath },
        replace: true,
      });
      return;
    }
  }

  // Если авторизованы и идем на login - редирект на home
  if (to.name === 'login' && authStore.isAuthenticated) {
    next({ name: 'home', replace: true });
    return;
  }

  next();
});

// После каждой навигации управляем BackButton
router.afterEach((to) => {
  if (telegram.isInTelegram) {
    setupBackButton();

    // Показываем BackButton если:
    // 1. Не на главных страницах с нижней навигацией
    // 2. Или пришли по внешней ссылке
    const shouldShowBack =
      !['home', 'login'].includes((to.name as string) ?? '') ||
      to.meta.isExternal;

    if (shouldShowBack) {
      telegram.showBackButton();
    } else {
      telegram.hideBackButton();
    }
  }
});

export default router;
