import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/elesignature',
  name: 'Elesignature',
  component: Layout,
  redirect: '/elesignature/parameter-library',
  meta: {
    title: '电子签签订管理',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'parameter-library',
      name: 'EleParameterLibraryManage',
      component: () => import('/@/views/elesignature/eleParameterLibraryManage/List.vue'),
      meta: {
        title: '电子签参数库管理',
      },
    },
    {
      path: 'parameter-library-detail/:type',
      name: 'EleParameterLibraryManageDetail',
      props: true,
      component: () => import('/@/views/elesignature/eleParameterLibraryManage/Detail.vue'),
      meta: {
        title: '参数库详情',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
    },
    {
      path: 'template',
      name: 'EleTemplateManage',
      component: () => import('/@/views/elesignature/eleTemplateManage/List.vue'),
      meta: {
        title: '文档模板管理',
      },
    },
    {
      path: 'template-detail/:type',
      name: 'EleTemplateManageDetail',
      props: true,
      component: () => import('/@/views/elesignature/eleTemplateManage/Detail.vue'),
      meta: {
        title: '文档模板详情',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
    },
    {
      path: 'deliver',
      name: 'EleDeliverManage',
      component: () => import('/@/views/elesignature/eleDeliverManage/List.vue'),
      meta: {
        title: '文档发布管理',
      },
    },
    {
      path: 'deliver-detail/:type',
      name: 'EleDeliverManageDetail',
      props: true,
      component: () => import('/@/views/elesignature/eleDeliverManage/Detail.vue'),
      meta: {
        title: '文档发布详情',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
    },
    {
      path: 'sign',
      name: 'EleSignManage',
      meta: {
        title: '文档签署管理',
      },
      children: [
        {
          path: 'sign-files-detail',
          name: 'SignFilesDetail',
          component: () => import('/@/views/elesignature/eleSignManage/List.vue'),
          meta: {
            title: '签署文档明细',
          },
        },
        {
          path: 'cancel-files-detail',
          name: 'CancelFilesDetail',
          component: () => import('/@/views/elesignature/eleSignManage/List.vue'),
          meta: {
            title: '作废文档明细',
          },
        },
      ],
    },
    {
      path: 'my-sign',
      name: 'MyEleSign',
      component: () => import('/@/views/elesignature/eleSignManage/List.vue'),
      meta: {
        title: '我的签署文档',
      },
    },
    {
      path: 'sign-files',
      name: 'EleSignFilesManage',
      meta: {
        title: '资料管理',
      },
      children: [
        {
          path: 'deliver',
          name: 'SignFilesDeliver',
          component: () => import('/@/views/elesignature/signFilesDeliver/List.vue'),
          meta: {
            title: '资料发布',
          },
        },
        {
          path: 'deliver-detail/:type',
          name: 'SignFilesDeliverDetail',
          props: true,
          component: () => import('/@/views/elesignature/signFilesDeliver/Detail.vue'),
          meta: {
            title: '资料发布详情',
            hidden: true,
            noKeepAlive: true,
            ucPermission: false,
          },
        },
        {
          path: 'deliver-details-list',
          name: 'signFilesApplyDetail',
          component: () => import('/@/views/elesignature/signFilesDeliverDetail/List.vue'),
          meta: {
            title: '资料申请明细',
            noKeepAlive: true,
          },
        },
        {
          path: 'deliver-details-detail',
          name: 'SignFilesDeliverDetailDetail',
          props: true,
          component: () => import('/@/views/elesignature/signFilesDeliverDetail/Detail.vue'),
          meta: {
            title: '资料申请详情',
            hidden: true,
            noKeepAlive: true,
            ucPermission: false,
          },
        },
        {
          path: 'market-deliver',
          name: 'MarketSignFilesDeliver',
          component: () => import('/@/views/elesignature/signFilesDeliverDetail/MarketList.vue'),
          meta: {
            title: '资料收集通知',
            noKeepAlive: true,
            hidden: true,
          },
        },
      ],
    },
  ],
} as VabRouteRecord
