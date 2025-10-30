<template>
  <div class="org-selector">
    <el-cascader
      ref="orgSelector"
      v-model="selected"
      class="selector"
      expand-trigger="click"
      :props="cascaderProps"
      :options="options"
      separator="-"
      clearable
      collapse-tags
      :show-all-levels="false"
      :disabled="disabled || loading"
      popper-class="selector-popup"
      @change="handleChange"
    ></el-cascader>
  </div>
</template>
<script>
import { getOptionsData, useSelect } from '@/hooks/useCascader'
import { defineComponent, onMounted, reactive, ref } from 'vue-demi'
import { getUcOrganizationTree } from '~pkg/request-server/api/uc'

import props from '../props'
export default defineComponent({
  name: 'OpOrgSelector',
  props: { ...props },
  setup(props) {
    const loading = ref(false)
    const params = reactive({
      orgType: 'OPPEIN',
      type: 'oppein'
    })
    const { options, getData } = getOptionsData(getUcOrganizationTree, params)
    const orgSelector = ref(null)
    const {
      selected,

      initData,
      handleSelect
    } = useSelect(props)
    const cascaderProps = reactive({
      label: 'name',
      children: 'children',
      disabled: 'disabled',
      value: 'id',
      multiple: props.multiple,
      checkStrictly: true
    })

    const handleChange = (val) => {
      const item = orgSelector.value.getCheckedNodes(true)
      handleSelect(val, item)
    }

    onMounted(() => {
      loading.value = true
      getData().then((options) => {
        initData(options)
        loading.value = false
      })
    })

    return {
      orgSelector,
      loading,

      options,
      cascaderProps,
      selected,

      initData,
      handleChange
    }
  }
})
</script>
<style lang="postcss">
.org-selector {
  .selector {
    width: 100%;
  }
}
.selector-popup {
  .el-cascader-menu__wrap {
    /* min-height: 200px !important; */
    max-height: 400px !important;
  }
}
</style>
