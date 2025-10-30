import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/market-subsidy',
  name: 'MarketSubsidy',
  component: Layout,
  redirect: '/market-subsidy/detail-list',
  meta: {
    title: '集团营销补贴',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'detail-list',
      name: 'MarketSubsidyDetailList',
      component: () => import('/@/views/marketSubsidy/detailList/List.vue'),
      meta: {
        title: '填报申请明细管理',
      },
    },
  ],
} as VabRouteRecord
