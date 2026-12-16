import { createRouter, createWebHistory } from 'vue-router';
import PublicLayout from '../views/PublicLayout.vue';
import AdminDashboard from '../views/AdminDashboard.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: PublicLayout },
    {
      path: '/tools',
      name: 'tools',
      component: () => import('../views/ToolsPage.vue'),
    },
    {
      path: '/news',
      name: 'news',
      component: () => import('../views/NewsPage.vue'),
    },
    {
      path: '/docs',
      name: 'docs',
      component: () => import('../views/DocsPage.vue'),
    },
    { path: '/_manage-data', name: 'manage-data', component: AdminDashboard },
    {
      path: '/secret/:id',
      name: 'secret-view',
      component: () => import('../views/SecretViewPage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundPage.vue'),
    },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return { top: 0 };
  },
});

export default router;
