import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/classification',
  },
  {
    path: '/classification',
    name: 'Classification',
    component: () => import('@/views/ClassificationView.vue'),
    meta: { title: '结构化分类查询' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/classification',
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  const title = (to.meta.title as string) || '结构化分类查询'
  document.title = title
})

export default router
