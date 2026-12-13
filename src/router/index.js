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
    { path: '/admin', name: 'admin', component: AdminDashboard },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return { top: 0 };
  },
});

export default router;
