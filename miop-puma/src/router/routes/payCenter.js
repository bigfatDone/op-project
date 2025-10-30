import Layout from '@/layout'
export default [
  {
    path: '/pay-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'payCenter',
    meta: {
      title: '支付',
      href: '/pay-center',
      // icon: 'pay',
    },
    children: [
      {
        path: 'app-access-manage',
        component: () => import('@/views/pay-center/app-access-manage.vue'),
        name: 'appAccessManage',
        meta: {
          title: '应用接入',
          affix: false,
          href: '/pay-center/app-access-manage',
          icon: 'appAccess',
        },
      },
      {
        path: 'pay-channel-manage',
        component: () => import('@/views/pay-center/pay-channel-manage.vue'),
        name: 'payChannelManage',
        meta: {
          title: '支付渠道配置',
          affix: false,
          href: '/pay-center/pay-channel-manage',
          icon: 'channel',
        },
      },
      {
        path: 'wx-order-manage',
        component: () => import('@/views/pay-center/wx-order-manage.vue'),
        name: 'wxOrderManage',
        meta: {
          title: '微信账单',
          affix: false,
          href: '/pay-center/wx-order-manage',
          icon: 'wechat',
        },
      },
      {
        path: 'wx-deal',
        hidden: true,
        component: () => import('@/views/pay-center/wx-deal.vue'),
        name: 'wxDeal',
        meta: {
          title: '微信交易账单',
          affix: false,
          href: '/pay-center/wx-deal',
          icon: 'wechat',
        },
      },
      {
        path: 'wx-fund',
        hidden: true,
        component: () => import('@/views/pay-center/wx-fund.vue'),
        name: 'wxFund',
        meta: {
          title: '微信资金账单',
          affix: false,
          href: '/pay-center/wx-fund',
          icon: 'wechat',
        },
      },
      {
        path: 'business-config',
        component: () => import('@/views/pay-center/business-config.vue'),
        name: 'businessConfig',
        meta: {
          title: '商户配置',
          affix: false,
          href: '/pay-center/business-config',
          icon: 'shop',
        },
      },
      {
        path: 'pay-query-manage',
        component: () => import('@/views/pay-center/pay-query-manage.vue'),
        name: 'payQueryManage',
        meta: {
          title: '支付数据查询',
          affix: false,
          href: '/pay-center/pay-query-manage',
          icon: 'query',
        },
      },
      {
        path: 'transfer-order',
        component: () => import('@/views/pay-center/transfer-order.vue'),
        name: 'transferOrder',
        meta: {
          title: '转账订单查询',
          affix: false,
          href: '/pay-center/transfer-order',
          icon: 'shop',
        },
      },
      {
        path: 'reconcilation-list',
        component: () => import('@/views/pay-center/reconcilation-list.vue'),
        name: 'reconcilationList',
        meta: {
          title: 'BPM对账结果查询',
          affix: false,
          href: '/pay-center/reconcilation-list',
          icon: 'query',
        },
      },
      {
        path: 'k3-relation',
        component: () => import('@/views/pay-center/k3-relation.vue'),
        name: 'k3Relation',
        meta: {
          title: 'UC,K3库存与财务',
          affix: false,
          href: '/pay-center/k3-relation',
          icon: 'shop',
        },
      },
      {
        path: 'spSubMerchant-list',
        component: () => import('@/views/pay-center/spSubMerchant-config.vue'),
        name: 'spSubMerchantList',
        meta: {
          title: '子商户配置',
          affix: false,
          href: '/pay-center/spSubMerchant-list',
          icon: 'query',
        },
      },
      {
        path: 'unionPayOrder-list',
        component: () => import('@/views/pay-center/unionPayOrder-list.vue'),
        name: 'unionPayOrderList',
        meta: {
          title: '银联订单列表',
          affix: false,
          href: '/pay-center/unionPayOrder-list',
          icon: 'query',
        },
      },
      {
        path: 'unionPayReconcilation-list',
        component: () => import('@/views/pay-center/unionPayReconcilation-list.vue'),
        name: 'unionPayReconcilationList',
        meta: {
          title: '银联对结果列表',
          affix: false,
          href: '/pay-center/unionPayReconcilation-list',
          icon: 'query',
        },
      },
      {
        path: 'unionPaySigning-list',
        component: () => import('@/views/pay-center/unionPay-signing-list.vue'),
        name: 'unionPaySigningList',
        meta: {
          title: '银联签约列表',
          affix: false,
          href: '/pay-center/unionPaySigning-list',
          icon: 'query',
        },
      },
    ],
  },
]
