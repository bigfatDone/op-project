export default [
  {
    path: '/entryDistributor',
    name: 'entryDistributor',
    component: () => import('@/views/proxyEntry/entryDistributor.vue'),
    meta: {},
  },
  {
    path: '/entryList',
    name: 'entryList',
    component: () => import('@/views/proxyEntry/entryList.vue'),
    meta: {},
  },
]
