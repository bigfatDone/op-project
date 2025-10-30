import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

export const routes = [
  {
    path: '/',
    name: 'home',
    meta: {
      title: '首页',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "form" */ '../views/demo/list.vue'),
  },
  {
    path: '/comprehensive',
    name: 'comprehensive',
    meta: {
      title: '衣柜反馈',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "form" */ '../views/demo/list-comprehensive.vue'),
  },
  {
    path: '/TestPage',
    name: 'TestPage',
    meta: {
      title: 'TestPage',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "form" */ '../views/demo/TestPage.vue'),
  },
  {
    path: '/instance',
    name: 'instance',
    meta: {
      title: '实例列表',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "instance" */ '../views/demo/flow-instances.vue'),
  },
  {
    path: '/instance/detail',
    name: 'instanceDetail',
    meta: {
      title: '实例详情',
      hide: true,
    },
    component: () => import(/* webpackChunkName: "instance" */ '../views/demo/flow-instance-detail-demo.vue'),
  },
  {
    path: '/tasks',
    name: 'tasks',
    meta: {
      title: '任务列表',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "instance" */ '../views/demo/flow-tasks.vue'),
  },
  {
    path: '/new-task',
    name: 'new-task',
    meta: {
      title: '新任务',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "instance" */ '../views/demo/new-task.vue'),
  },
  {
    path: '/es-list',
    name: 'es-list',
    meta: {
      title: 'es实例列表',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "instance" */ '../views/demo/flow-es-list.vue'),
  },
  {
    path: '/start',
    name: 'start',
    meta: {
      title: 'start',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "start" */ '../views/demo/start.vue'),
  },
  {
    path: '/form',
    name: 'form',
    meta: {
      title: 'form',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "form" */ '../views/demo/form.vue'),
  },
  {
    path: '/task/:taskId',
    name: 'task',
    meta: {
      title: 'task',
      hide: false,
    },
    component: () => import(/* webpackChunkName: "task" */ '../views/demo/task.vue'),
    props: true,
  },
  {
    path: '/form-content',
    name: 'form-content',
    meta: {
      title: 'form-content',
    },
    component: () => import(/* webpackChunkName: "form-content" */ '../views/demo/form-content.vue'),
  },
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
})

export default router
