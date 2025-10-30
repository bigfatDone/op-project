import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/store',
  name: 'Store',
  component: Layout,
  redirect: '/store/storeManage/storeList',
  meta: {
    title: '门店',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'storeManage',
      name: 'StoreManage',
      meta: {
        title: '门店管理',
        icon: '',
      },
      children: [
        {
          path: 'storeList',
          name: 'StoreList',
          component: () => import('/@/views/store/storeManage/List.vue'),
          meta: {
            title: '门店列表',
            icon: '',
            noKeepAlive: true,
          },
        },
        {
          path: 'storeAdd',
          name: 'StoreAdd',
          component: () => import('/@/views/store/storeManage/Add.vue'),
          meta: {
            title: '新增门店',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
        {
          path: 'storeDetail',
          name: 'StoreDetail',
          component: () => import('/@/views/store/storeManage/Detail.vue'),
          meta: {
            title: '门店详情',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
        {
          path: 'storeClosedStatusFlowForm/:type',
          name: 'StoreClosedStatusFlowForm',
          component: () => import('/@/views/store/storeManage/components/flow/closedStatusFlowForm.vue'),
          meta: {
            title: '门店状态流转表单',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
        {
          path: 'storeFlowTask',
          name: 'StoreFlowTask',
          component: () => import('/@/views/store/storeFlowTask/List.vue'),
          meta: {
            title: '门店流程申请单',
            icon: '',
          },
        },
        {
          path: 'storeFlowTaskDetail/:type',
          name: 'StoreFlowTaskDetail',
          component: () => import('/@/views/store/storeFlowTask/Detail.vue'),
          meta: {
            title: '门店流程申请单详情',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
      ],
    },
    {
      path: 'storeConfig',
      name: 'StoreConfig',
      meta: {
        title: '门店配置管理',
        icon: '',
      },
      children: [
        {
          path: 'storeFlowConfig',
          name: 'StoreFlowConfig',
          component: () => import('/@/views/store/storeFlowConfig/List.vue'),
          meta: {
            title: '流程单配置',
            icon: '',
          },
        },
        {
          path: 'storeFlowConfigDetail',
          name: 'StoreFlowConfigDetail',
          component: () => import('/@/views/store/storeFlowConfig/Detail.vue'),
          meta: {
            title: '流程单配置详情',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
        {
          path: 'storeFormConfig',
          name: 'StoreFormConfig',
          component: () => import('/@/views/store/storeFormConfig/List.vue'),
          meta: {
            title: '基础表单配置',
            icon: '',
          },
        },
        {
          path: 'storeFormConfigDetail',
          name: 'StoreFormConfigDetail',
          component: () => import('/@/views/store/storeFormConfig/Detail.vue'),
          meta: {
            title: '基础表单配置详情',
            icon: '',
            hidden: true,
            noKeepAlive: true,
          },
        },
      ],
    },
  ],
} as VabRouteRecord
