<template>
  <div class="classify-select">
    <el-select
      v-model="currentVal"
      class="classify-select__selector"
      placeholder="请选择事业线"
      filterable
      :multiple="multiple"
      clearable
      :disabled="disabled"
      @focus="handleFocus"
      @change="handleSelect"
    >
      <el-option v-for="item in ROOT_market_classify" :key="item.value" :label="item.label" :value="item.value"></el-option>
    </el-select>
  </div>
</template>
<script>
import { useDictData } from '@/hooks/useDictionary'
import useVModel from '@/hooks/useVModel'
import props from '../props'
import { defineComponent, onMounted, ref, toRefs, computed } from 'vue-demi'
export default defineComponent({
  name: 'OpClassifySelect',
  props: { ...props },
  setup(props) {
    const { ROOT_market_classify, getDictData } = useDictData(['ROOT_market_classify'])
    const currentVal = props.multiple ? ref([]) : ref('')
    const { value } = toRefs(props)
    const [internalValue, setInnerValue] = useVModel(value, [], props.onChange, 'change')

    getDictData()

    const currentSelection = computed(() => {
      if (props.multiple) {
        return ROOT_market_classify.value.filter((x) => currentVal.value.includes(x.value))
      } else {
        return ROOT_market_classify.value.filter((x) => currentVal.value === x.value)
      }
    })

    onMounted(() => {
      if (props.multiple) {
        currentVal.value = props.value
      } else {
        currentVal.value = props.value && props.value.length > 0 ? props.value[0] : ''
      }
    })

    const handleFocus = () => {
      if (props.onFocus && typeof props.onFocus === 'function') {
        props.onFocus()
      }
    }

    const handleSelect = (val) => {
      if (props.multiple) {
        setInnerValue(val, currentSelection.value)
      } else {
        setInnerValue(val ? [val] : [], currentSelection.value)
      }
    }

    return {
      ROOT_market_classify,
      currentVal,

      handleFocus,
      handleSelect
    }
  }
})
</script>
<style lang="postcss" scoped>
.classify-select {
  &__selector {
    width: 100%;
  }
}
</style>
