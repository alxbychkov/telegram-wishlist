import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { telegram } from '../utils/telegram';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/wishlist/:slug',
      name: 'wishlist-view',
      component: () => import('../views/wishlist/WishlistView.vue'),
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
    // Catch-all route - редирект на главную вместо 404
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
});

// BackButton handler
let backButtonHandler: (() => void) | null = null

const setupBackButton = () => {
  if (backButtonHandler) {
    telegram.offBackButtonClick(backButtonHandler)
  }

  backButtonHandler = () => {
    const currentRoute = router.currentRoute.value
    
    if (currentRoute.name === 'home' || currentRoute.name === 'login') {
      telegram.close()
    } else {
      router.back()
    }
  }

  telegram.onBackButtonClick(backButtonHandler)
}

// Navigation guard
router.beforeEach(async (to, _, next) => {
  const authStore = useAuthStore();

  // Если есть токен но нет пользователя - загружаем
  if (authStore.token && !authStore.user) {
    await authStore.fetchUser();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } });
  } else if (to.name === 'login' && authStore.isAuthenticated) {
    next({ name: 'home' });
  } else {
    next();
  }
});

// После каждой навигации управляем BackButton
router.afterEach((to) => {
  if (telegram.isInTelegram) {
    setupBackButton()
    
    // Показываем/скрываем BackButton в зависимости от страницы
    if (to.name === 'home' || to.name === 'login') {
      telegram.hideBackButton()
    } else {
      telegram.showBackButton()
    }
  }
})

export default router;
