import Layout from '@/layout'
import View from '@/layout/subViews'
export default [
  {
    path: '/app-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'appCenter',
    meta: {
      title: '应用',
      href: '/app-center',
      // icon: 'app',
    },
    children: [
      {
        path: 'app-manage',
        component: () => import('@/views/app-center/app-manage.vue'),
        name: 'appManage',
        meta: {
          title: '应用管理',
          affix: false,
          href: '/app-center/app-manage',
          icon: 'app',
        },
      },
      {
        hidden: true,
        path: 'child-app-manage/:subAppId',
        component: () => import('@/views/app-center/child-app-manage.vue'),
        name: 'childAppManage',
        meta: {
          title: '子应用管理',
          affix: false,
          href: '/app-center/app-manage/child-app-manage/',
          icon: 'app',
        },
        props: true,
      },
      {
        hidden: true,
        path: 'query-config-list-manage',
        component: () => import('@/views/app-center/query-config-list-manage.vue'),
        name: 'queryConfigListManage',
        meta: {
          title: '关联配置管理',
          affix: false,
          href: '/app-center/app-manage/query-config-list-manage',
          icon: 'app',
        },
      },
      {
        hidden: true,
        path: 'quert-filing-list-manage',
        component: () => import('@/views/app-center/quert-filing-list-manage.vue'),
        name: 'queryFilingListManage',
        meta: {
          title: '建档配置管理',
          affix: false,
          href: '/app-center/app-manage/quert-filing-list-manage',
          icon: 'app',
        },
      },
      {
        hidden: true,
        path: 'query-category-list-manage',
        component: () => import('@/views/app-center/query-category-list-manage.vue'),
        name: 'queryCategoryListManage',
        meta: {
          title: '归属品牌品类管理',
          affix: false,
          href: '/app-center/app-manage/query-category-list-manage',
          icon: 'app',
        },
      },
      {
        path: 'common-config-manage',
        component: () => import('@/views/app-center/common-config-manage.vue'),
        name: 'commonConfigManage',
        meta: {
          title: '公共配置管理',
          affix: false,
          href: '/app-center/app-manage/common-config-manage',
          icon: 'app',
        },
      },
      {
        path: 'error-code-manage',
        component: () => import('@/views/app-center/error-code-manage.vue'),
        name: 'errorCodeManage',
        meta: {
          title: '错误编码管理',
          affix: false,
          href: '/app-center/app-manage/error-code-manage',
          icon: 'app',
        },
      },
      {
        path: '/event-tracking-center',
        component: View,
        redirect: '/event-tracking-center/project-list',
        name: 'eventTrackingCenter',
        alwaysShow: true,
        meta: {
          title: '埋点数据管理',
          href: '/event-tracking-center',
          icon: 'eventTrack',
          bookLink: [
            {
              name: '埋点',
              href: 'https://library.oppein.com/f/65d19d2ba7654f65932b/',
            },
          ],
        },
        children: [
          {
            path: 'project-list',
            component: () => import('@/views/event-tracking-center/project-list.vue'),
            name: 'projectList',
            meta: {
              title: '项目列表',
              affix: false,
              href: '/event-tracking-center/project-list',
              icon: 'list',
            },
          },
          {
            path: 'key-config',
            component: () => import('@/views/event-tracking-center/key-config.vue'),
            name: 'keyConfig',
            meta: {
              title: '属性配置',
              affix: false,
              href: '/event-tracking-center/key-config',
              icon: 'list',
            },
          },
          {
            hidden: true,
            path: 'sub-app/:id/list',
            component: () => import('@/views/event-tracking-center/sub-app-list.vue'),
            name: 'subAppList',
            meta: {
              title: '子应用列表',
              affix: false,
              href: '/event-tracking-center/sub-app-list',
            },
            props: true,
          },
          {
            hidden: true,
            path: 'sub-app/:id/config',
            component: () => import('@/views/event-tracking-center/sub-app-config.vue'),
            name: 'subAppConfig',
            meta: {
              title: '配置子应用',
              affix: false,
              href: '/event-tracking-center/sub-app-list/config',
            },
            props: true,
          },
        ],
      },
    ],
  },
]
