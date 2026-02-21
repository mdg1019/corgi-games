import { createRouter, createWebHashHistory } from 'vue-router'
import CribbageView from '@/cribbage/CribbageView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'cribbage',
      component: CribbageView,
    },
  ],
})

export default router
