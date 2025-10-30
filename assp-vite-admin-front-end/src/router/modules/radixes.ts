import VabLayoutMainPage from '/@vab/layouts/VabLayoutMainPage/index.vue'
const Radixes: VabRouteRecord = {
  path: '/orderInquiry',
  name: 'OrderInquiry',
  component: VabLayoutMainPage,
  redirect: '/orderInquiry/list',
  meta: {
    title: '多订单查询',
    hidden: true,
    ucPermission: false,
  },
  children: [
    {
      path: 'list',
      name: 'OrderInquiryList',
      meta: {
        title: '多订单查询',
        hidden: true,
        ucPermission: false,
      },
      component: () => import('/@/views/radixes/orderInquiry.vue'),
    },
    {
      path: 'detail',
      name: 'OrderInquiryDetail',
      meta: {
        title: '订单详情',
        hidden: true,
        noKeepAlive: true,
        ucPermission: false,
      },
      component: () => import('/@/views/radixes/orderDetail.vue'),
    },
  ],
}

export default Radixes
