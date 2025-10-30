<template>
  <div class="channel">
    <el-cascader
      v-model="selected"
      class="channel__selector"
      expand-trigger="click"
      :props="cascaderProps"
      :options="channelData"
      collapse-tags
      separator="-"
      clearable
      :disabled="disabled"
      :placeholder="placeholder"
      popper-class="channel__selector-popup"
      @change="handleSelect"
    ></el-cascader>
  </div>
</template>
<script>
import { getChannelData, useSelect } from '../hooks/useChannelSelect'
import { defineComponent, onMounted, reactive } from 'vue-demi'
import props from '../props'
export default defineComponent({
  name: 'OpChannelSelect',
  props: { ...props },
  setup(props) {
    const { channelData, getChannel } = getChannelData()
    const {
      selected,

      initData,
      handleSelect
    } = useSelect(props)
    const cascaderProps = reactive({
      label: 'dictLabel',
      children: 'children',
      disabled: 'disabled',
      value: 'dictValue',
      multiple: props.multiple
    })

    onMounted(() => {
      getChannel().then(() => {
        initData()
      })
    })

    return {
      channelData,
      cascaderProps,
      selected,

      initData,
      handleSelect,
      getChannel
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
