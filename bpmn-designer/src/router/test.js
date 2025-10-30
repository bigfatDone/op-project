import Layout from '../layout/index';
import TestComponent from '@/TestComponent';

export default {
  path: '/TestComponent',
  name: 'TestComponent',
  redirect: '/_TestComponent',
  component: Layout,
  meta: {
    title: '测试',
    affix: false,
    icon: 'tree',
  },
  children: [
    {
      path: '/_TestComponent',
      name: '_TestComponent',
      component: TestComponent,
      meta: {
        title: '测试',
        affix: false,
        icon: 'flowModel',
      },
    },
  ],
};
