import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/payCenter',
  name: 'PayCenter',
  component: Layout,
  meta: {
    title: '支付中心',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'client/list',
      name: 'PayCenterClientList',
      component: () => import('/@/views/payCenter/client/List.vue'),
      meta: {
        title: '应用接入',
      },
    },
    {
      path: 'channelConfig/list',
      name: 'PaymentChannelConfigList',
      component: () => import('/@/views/payCenter/channelConfig/List.vue'),
      meta: {
        title: '支付渠道配置',
      },
    },
    {
      path: 'unionPayOrder/list',
      name: 'PayCenterUnionPayOrderList',
      component: () => import('/@/views/payCenter/pageOrder/List.vue'),
      meta: {
        title: '银联订单查询',
      },
    },
    {
      path: 'merchantConfig/list',
      name: 'PayCenterMerchantConfigList',
      component: () => import('/@/views/payCenter/merchantConfig/List.vue'),
      meta: {
        title: '商户配置',
      },
    },
    {
      path: 'bpmReconcilation/list',
      name: 'PayCenterBpmReconcilationList',
      component: () => import('/@/views/payCenter/bpmReconcilation/List.vue'),
      meta: {
        title: 'bpm对账结果查询',
      },
    },
    {
      path: 'transferOrder/list',
      name: 'PayCenterTransferOrderList',
      component: () => import('/@/views/payCenter/transferOrder/List.vue'),
      meta: {
        title: '转账订单查询',
      },
    },
    {
      path: 'subMerchant/list',
      name: 'PayCenterSubMerchantList',
      component: () => import('/@/views/payCenter/subMerchant/List.vue'),
      meta: {
        title: '子商户查询',
      },
    },
    {
      path: 'upReconcilation/list',
      name: 'PayCenterUpReconcilationList',
      component: () => import('/@/views/payCenter/upReconcilation/List.vue'),
      meta: {
        title: '银联对账结果查询',
      },
    },
  ],
} as VabRouteRecord
