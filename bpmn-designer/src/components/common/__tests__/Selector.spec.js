import { createLocalVue, mount, shallowMount } from '@vue/test-utils';
import ElementUI from 'element-ui';
import Selector from '../Selector';

const localVue = createLocalVue();
localVue.use(ElementUI);

describe('Selector', () => {
  it('Selector', async () => {
    const wrapper = mount(Selector, {
      localVue,
      propsData: {
        quickSearchProps: '',
      },
      mocks: {
        $methods: jest.fn(),
      },
    });

    wrapper.find('.el-input__inner').setValue('刁世达');
    wrapper.find('.el-button--primary').trigger('click', jest.fn());
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.$data.searchWord).toBe('刁世达');
    // console.log(wrapper.find('.el-button').html())
  });
});
