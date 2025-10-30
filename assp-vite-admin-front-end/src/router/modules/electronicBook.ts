import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/electronic-book',
  name: 'ElectronicBook',
  component: Layout,
  redirect: '/electronic-book/electronic-book-manage',
  meta: {
    title: '电子书籍',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'electronic-book-manage',
      name: 'ElectronicBookManage',
      component: () => import('/@/views/electronicBook/electronicBookManage/List.vue'),
      meta: {
        title: '电子书籍管理',
        noClosable: false,
      },
    },
    {
      path: 'electronic-book-list',
      name: 'ElectronicBookList',
      component: () => import('/@/views/electronicBook/electronicBookList/List.vue'),
      meta: {
        title: '电子书籍列表',
        noClosable: false,
      },
    },
  ],
} as VabRouteRecord
