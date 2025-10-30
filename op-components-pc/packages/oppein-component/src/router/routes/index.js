import Layout from '@/view/layout/index.vue'
export default [
  {
    path: '/demo',
    meta: {
      title: 'demo'
    },
    component: () => import('@/view/demo-view.vue')
  },
  {
    path: '/selector',
    component: Layout,
    meta: {
      title: '选择器'
    },
    children: [
      {
        path: '/UCenterSelector',
        name: 'UCenterSelector',
        meta: {
          title: '用户选择器'
        },
        component: () => import('@/view/demo-uc-center-selector.vue')
      },
      {
        meta: {
          title: '行政区域选择器'
        },
        path: '/demoRegionSelect',
        component: () => import('@/view/demo-region-select.vue')
      },
      {
        meta: {
          title: '标签选择器'
        },
        path: '/tagSelect',
        component: () => import('@/view/demo-tag-select.vue')
      },
      {
        meta: {
          title: '地图选择器'
        },
        path: '/mapSelect',
        component: () => import('@/view/demo-map-select.vue')
      },
      {
        meta: {
          title: '商场选择器'
        },
        path: '/shopSelect',
        component: () => import('@/view/demo-shop-select.vue')
      },
      {
        meta: {
          title: '查看范围选择器'
        },
        path: '/ucAllSelect',
        component: () => import('@/view/demo-all-select.vue')
      }
    ]
  }
]
