import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import TabsPage from '@/views/TabsPage.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/tabs/dash'
  },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      {
        path: '',
        redirect: '/tabs/dash'
      },
      {
        path: 'dash',
        name: 'dash',
        component: () => import('@/views/DashPage.vue')
      },
      {
        path: 'operations',
        name: 'operations',
        component: () => import('@/views/OperationsPage.vue')
      },
      {
        path: 'operations/:tid',
        name: 'operation-detail',
        component: () => import('@/views/OperationDetailPage.vue')
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('@/views/RegisterPage.vue')
      },
      {
        path: 'account',
        name: 'account',
        component: () => import('@/views/AccountPage.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/tabs/dash'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
