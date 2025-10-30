<template>
  <div class="channel">
    <field-pannel :list="viewList" @open="open"></field-pannel>
    <van-popup v-model="visible" round position="bottom">
      <van-cascader v-model="lastValue" :field-names="cascaderProps" title="请选择渠道" :options="options" @close="close" @finish="onFinish" />
    </van-popup>
  </div>
</template>
<script>
import { getOptionsData, useSelect } from '@/hooks/useCascader'
import { getUcOrganizationTree } from '~pkg/request-server/api/uc'

import useModal from '@/hooks/useModal'
import { defineComponent, onMounted, reactive, computed, ref } from 'vue-demi'
import FieldPannel from '@/components/common/FieldPannel/index.vue'
import props from '../props'
export default defineComponent({
  name: 'OpOrgSelector',
  components: {
    FieldPannel
  },
  props: { ...props },
  setup(props) {
    const params = reactive({
      orgType: 'OPPEIN'
    })
    const { getData, flatData, options } = getOptionsData(getUcOrganizationTree, params)
    const {
      selected,
      lastValue,

      initData,
      handleSelect
    } = useSelect(props)
    const { visible, open, close } = useModal(props)
    const cascaderProps = reactive({
      text: 'name',
      children: 'children',
      value: 'id'
    })

    onMounted(() => {
      getData().then(() => {
        initData()
      })
    })

    const onFinish = ({ selectedOptions }) => {
      const _val = selectedOptions.map((item) => item.id)
      handleSelect(_val, selectedOptions)
      visible.value = false
    }

    const viewList = computed(() => {
      if (flatData.value && flatData.value.length > 0) {
        return flatData.value.filter((x) => props.value.includes(x.value))
      } else {
        return []
      }
    })

    return {
      options,
      cascaderProps,
      selected,
      viewList,
      visible,
      lastValue,

      initData,
      handleSelect,
      open,
      close,
      onFinish
    }
  }
})
</script>
<style lang="postcss">
.channel {
  &__selector {
    width: 100%;
    &-popup {
      .el-cascader-menu__wrap {
        min-height: 200px !important;
      }
    }
  }
}
</style>
