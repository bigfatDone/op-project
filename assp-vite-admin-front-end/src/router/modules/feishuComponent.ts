import VabLayoutMainPage from '/@vab/layouts/VabLayoutMainPage/index.vue'
export default {
  path: '/feishu-component',
  name: 'FeishuComponent',
  component: VabLayoutMainPage,
  redirect: '/feishu-component/find-market',
  meta: {
    title: '飞书组件',
    icon: 'home-2-line',
    hidden: true,
    ucPermission: false,
  },
  children: [
    {
      path: 'find-market',
      name: 'FindMarket',
      component: () => import('/@/views/feishuComponent/findMarket.vue'),
      meta: {
        title: '找商场',
        hidden: true,
        ucPermission: false,
      },
    },
  ],
} as VabRouteRecord
