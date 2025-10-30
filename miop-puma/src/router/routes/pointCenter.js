import Layout from '@/layout'
export default [
  {
    path: '/point-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'pointCenter',
    meta: {
      title: '积分',
      href: '/point-center',
      // icon: 'point',
    },
    children: [
      {
        path: 'point-acount-list',
        component: () => import('@/views/point-center/point-acount-list.vue'),
        name: 'pointAcountList',
        meta: {
          title: '积分账号列表',
          affix: false,
          href: '/point-center/point-acount-list',
          icon: 'user',
        },
      },
      {
        path: 'point-record-list',
        component: () => import('@/views/point-center/point-record-list.vue'),
        name: 'pointRecordList',
        meta: {
          title: '积分流水列表',
          affix: false,
          href: '/point-center/point-record-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'point-activity-list',
        component: () => import('@/views/point-center/point-activity-list.vue'),
        name: 'pointActivityList',
        meta: {
          title: '积分活动列表',
          affix: false,
          href: '/point-center/point-activity-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'point-activity-record-list',
        component: () => import('@/views/point-center/point-activity-record-list.vue'),
        name: 'pointActivityRecordList',
        meta: {
          title: '积分活动中奖记录',
          affix: false,
          href: '/point-center/point-activity-record-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'red-packet-electronic-list',
        component: () => import('@/views/point-center/red-packet-electronic-list.vue'),
        name: 'redPacketElectronicList',
        meta: {
          title: '红包/电子卡定义管理',
          affix: false,
          href: '/point-center/red-packet-electronic-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'electronic-card-list',
        component: () => import('@/views/point-center/electronic-card-list.vue'),
        name: 'electronicCardList',
        meta: {
          title: '电子卡管理',
          affix: false,
          href: '/point-center/electronic-card-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'point-issue-rule-list',
        component: () => import('@/views/point-center/point-issue-rule-list.vue'),
        name: 'pointIssueRuleList',
        meta: {
          title: '积分规则管理',
          affix: false,
          href: '/point-center/point-issue-rule-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'point-issue-record-list',
        component: () => import('@/views/point-center/point-issue-record-list.vue'),
        name: 'pointIssueRecordList',
        meta: {
          title: '积分发放管理',
          affix: false,
          href: '/point-center/point-issue-record-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'red-packet-exhcange-record-list',
        component: () => import('@/views/point-center/red-packet-exhcange-record-list.vue'),
        name: 'redPacketExhcangeRecordList',
        meta: {
          title: '红包/电子卡兑换管理',
          affix: false,
          href: '/point-center/red-packet-exhcange-record-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'red-packet-exhcange-record-count-list',
        component: () => import('@/views/point-center/red-packet-exhcange-record-count-list.vue'),
        name: 'redPacketExhcangeRecordCountList',
        meta: {
          title: '红包/电子卡兑换合计表',
          affix: false,
          href: '/point-center/red-packet-exhcange-record-count-list',
          icon: 'el-icon-s-data',
        },
      },
      {
        path: 'points-exhcange-order-list',
        component: () => import('@/views/point-center/points-exhcange-order-list.vue'),
        name: 'pointsExhcangeOrderList',
        meta: {
          title: '礼品兑换管理',
          affix: false,
          href: '/point-center/points-exhcange-order-list',
          icon: 'pointRecord',
        },
      },
      {
        path: 'point-rule-poll-list',
        component: () => import('@/views/point-center/point-rule-poll-list.vue'),
        name: 'pointsIssueRulePoolList',
        meta: {
          title: '规则积分池管理',
          affix: false,
          href: '/point-center/point-rule-poll-list',
          icon: 'pointRecord',
        },
      },
    ],
  },
]
