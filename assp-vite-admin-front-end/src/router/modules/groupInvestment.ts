import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/group-investment',
  name: 'GroupInvestment',
  component: Layout,
  meta: {
    title: '集团招商管理',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'register-customer',
      name: 'GroupInvestmentCustomerReport',
      meta: {
        title: '客户报备管理',
      },
      children: [
        {
          path: 'list',
          name: 'GroupInvestmentRegisterCustomerList',
          component: () => import('/@/views/groupInvestment/registerCustomerList/List.vue'),
          meta: {
            title: '登记客户列表',
          },
        },
        {
          path: 'detail/:type',
          name: 'GroupInvestmentRegisterCustomerDetail',
          component: () => import('/@/views/groupInvestment/registerCustomerList/Detail.vue'),
          props: true,
          meta: {
            title: '登记客户编辑',
            hidden: true,
            noKeepAlive: true,
            ucPermission: false,
          },
        },
      ],
    },
    {
      path: 'intention-customer',
      name: 'GroupInvestmentIntentionCustomerManage',
      meta: {
        title: '意向客户管理',
      },
      component: () => import('/@/views/groupInvestment/intentionCustomerManage/List.vue'),
    },
    {
      path: 'detail/:type',
      name: 'IntentionCustomerManageDetail',
      props: true,
      meta: {
        title: '意向客户编辑',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
      component: () => import('/@/views/groupInvestment/intentionCustomerManage/Detail.vue'),
    },
    {
      path: 'customer-follow-list',
      name: 'GroupInvestmentCustomerFollowList',
      meta: {
        title: '客户跟进明细',
        noKeepAlive: true,
      },
      component: () => import('/@/views/groupInvestment/customerFollowList/List.vue'),
    },
    {
      path: 'area-assign-manage',
      name: 'GroupInvestmentAreaAssignManage',
      meta: {
        title: '区域分配配置',
        noKeepAlive: true,
      },
      component: () => import('/@/views/groupInvestment/areaAssignManage/List.vue'),
    },
    {
      path: 'areaAssignManage/detail/:type',
      name: 'AreaAssignManageDetail',
      meta: {
        title: '区域分配编辑',
        hidden: true,
        noKeepAlive: true,
      },
      props: true,
      component: () => import('/@/views/groupInvestment/areaAssignManage/Detail.vue'),
    },
    {
      path: 'customer-manage',
      name: 'GroupInvestmentCustomerManage',
      meta: {
        title: '客户管理',
        noKeepAlive: true,
      },
      component: () => import('/@/views/groupInvestment/customerManage/List.vue'),
    },
    // {
    //   path: 'processManage',
    //   name: 'ProcessManage',
    //   component: Layout,
    //   meta: {
    //     title: '流程管理',
    //   },
    //   children: [
    //     {
    //       path: 'processApplyManage/list',
    //       name: 'ProcessApplyManageList',
    //       meta: {
    //         title: '流程申请明细',
    //       },
    //       component: () => import('/@/views/groupInvestment/processApplyManage/List.vue'),
    //     },
    //   ],
    // },
  ],
} as VabRouteRecord
