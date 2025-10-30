<template>
  <div class="market-line">
    <el-cascader
      v-model="selected"
      class="market-line__selector"
      expand-trigger="click"
      :props="cascaderProps"
      :options="options"
      separator="-"
      clearable
      placeholder="请选择所属线别"
      collapse-tags
      :show-all-levels="false"
      :disabled="disabled"
      popper-class="market-line__selector-popup"
      @change="handleSelect"
    ></el-cascader>
  </div>
</template>
<script>
import { getMarketLine, useSelect } from '../hooks/useMarketLine'
import { defineComponent, onMounted, reactive } from 'vue-demi'
import props from '../props'
export default defineComponent({
  name: 'OpMarketLineSelect',
  props: { ...props },
  setup(props) {
    const { options, getData } = getMarketLine()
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
      multiple: props.multiple
    })

    onMounted(() => {
      getData(props.classify).then((options) => {
        initData(options)
      })
    })

    return {
      options,
      cascaderProps,
      selected,

      initData,
      getData,
      handleSelect
    }
  }
})
</script>
<style lang="postcss">
.market-line {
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
