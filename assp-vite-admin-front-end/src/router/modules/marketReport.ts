import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/subsidy',
  name: 'Subsidy',
  component: Layout,
  redirect: '/subsidy/activityList',
  meta: {
    title: '营销线填报',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'activity-list',
      name: 'SubsidyActivityList',
      component: () => import('/@/views/marketReport/activityList/List.vue'),
      meta: {
        title: '填报活动管理',
      },
    },
    {
      path: 'detail/:type',
      name: 'SubsidyActivityListDetail',
      component: () => import('/@/views/marketReport/activityList/Detail.vue'),
      props: true,
      meta: {
        title: '填报活动',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
    },
  ],
} as VabRouteRecord
