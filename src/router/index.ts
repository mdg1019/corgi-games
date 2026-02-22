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
      meta: { title: 'Corgi Games' },
    },
    {
      path: '/cribbage',
      name: 'cribbage',
      component: CribbageView,
      meta: { title: 'Corgi Games - Cribbage' },
    },
    {
      path: '/klondike',
      name: 'klondike',
      component: KlondikeView,
      meta: { title: 'Corgi Games - Klondike' },
    },
  ],
})

router.afterEach((to) => {
  const title = (to.meta?.title as string) || 'Corgi Games'
  document.title = title
})

export default router
