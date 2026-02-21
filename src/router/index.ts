import { createRouter, createWebHashHistory } from 'vue-router'
import MenuView from '@/MenuView.vue'
import CribbageView from '@/cribbage/CribbageView.vue'
import KlondikeView from '@/klondike/KlondikeView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'menu',
      component: MenuView,
    },
    {
      path: '/cribbage',
      name: 'cribbage',
      component: CribbageView,
    },
    {
      path: '/klondike',
      name: 'klondike',
      component: KlondikeView,
    },
  ],
})

export default router
