import { createRouter, createWebHashHistory } from 'vue-router'
import { useAppStore } from '../stores/app.js'
import LoadingView from '../views/LoadingView.vue'
import LoginView from '../views/LoginView.vue'
import AgentView from '../views/AgentView.vue'
import ClassicView from '../views/ClassicView.vue'
import DashboardView from '../views/DashboardView.vue'
import WorkOrderView from '../views/WorkOrderView.vue'
import CheckInView from '../views/CheckInView.vue'
import LeaveView from '../views/LeaveView.vue'
import DormView from '../views/DormView.vue'
import NoticeView from '../views/NoticeView.vue'

const routes = [
  { path: '/', name: 'Loading', component: LoadingView },
  { path: '/login', name: 'Login', component: LoginView },
  { path: '/agent', name: 'Agent', component: AgentView, meta: { requiresAuth: true } },
  {
    path: '/classic',
    component: ClassicView,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/classic/workorder' },
      { path: 'workorder', component: WorkOrderView },
      { path: 'checkin', component: CheckInView },
      { path: 'leave', component: LeaveView },
      { path: 'dorm', component: DormView },
      { path: 'notice', component: NoticeView },
      { path: 'dashboard', component: DashboardView },
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const appStore = useAppStore()
  if (to.meta.requiresAuth && !appStore.isLoggedIn) {
    next('/login')
    return
  }
  // 角色权限控制
  const role = appStore.user?.role
  const path = to.path
  if (path.startsWith('/agent') && role !== 'student') {
    next('/login')
    return
  }
  if (path.startsWith('/classic/dashboard') && role !== 'leader') {
    next('/login')
    return
  }
  if (path.startsWith('/classic') && role === 'student') {
    next('/login')
    return
  }
  next()
})

export default router
