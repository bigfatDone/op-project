import Layout from '@/layout'
export default [
  {
    path: '/commodity-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'commodityCenter',
    meta: {
      title: '商品中心',
      href: '/commodity-center',
    },
    children: [
      {
        path: 'attribute-definition-config',
        component: () => import('@/views/commodity-center/attribute-definition-config.vue'),
        name: 'attributeDefinitionConfig',
        meta: {
          title: '属性定义配置',
          affix: false,
          href: '/commodity-center/attribute-definition-config',
          icon: 'tag',
        },
      },
      {
        path: 'product-attribute-config',
        component: () => import('@/views/commodity-center/product-attribute-rela-config.vue'),
        name: 'productAttributeConfig',
        meta: {
          title: '产品属性关联',
          affix: false,
          href: '/commodity-center/product-attribute-config',
          icon: 'tag',
        },
      },
      {
        path: 'product-dict-config',
        component: () => import('@/views/commodity-center/product-dict-config.vue'),
        name: 'productDictConfig',
        meta: {
          title: '产品字典',
          affix: false,
          href: '/commodity-center/product-dict-config',
          icon: 'tag',
        },
      },
      {
        path: 'authority-config-util',
        component: () => import('@/views/commodity-center/authority-config-util.vue'),
        name: 'authorityConfigUtil',
        meta: {
          title: '权限管理工具',
          affix: false,
          href: '/commodity-center/authority-config-util',
          icon: 'tag',
        },
      },
      {
        path: 'authority-catalog',
        component: () => import('@/views/commodity-center/authority-catalog.vue'),
        name: 'authorityCatalog',
        meta: {
          title: '权限目录管理',
          affix: false,
          href: '/commodity-center/authority-catalog',
          icon: 'tag',
        },
      },
      {
        path: 'catalog-permission-config',
        component: () => import('@/views/commodity-center/catalog-permission-config.vue'),
        name: 'catalogPermissionConfig',
        meta: {
          title: '产商品权限配置',
          affix: false,
          href: '/commodity-center/catalog-permission-config',
          icon: 'tag',
        },
      }
    ],
  },
]
