<template>
  <div class="classify-select">
    <field-pannel
      :list="selection"
      :disabled="disabled"
      :config="{
        label: 'label',
        value: 'value'
      }"
      @open="open"
    ></field-pannel>
    <van-popup :value="visible" round position="bottom" :close-on-click-overlay="false">
      <van-nav-bar title="" @click-left="close" @click-right="save">
        <template #left>
          <span>关闭</span>
        </template>
        <template #right>
          <span>确认</span>
        </template>
      </van-nav-bar>
      <div class="checkbox-con" :style="`max-height: ${height}px; overflow-y: auto`">
        <van-checkbox-group v-if="multiple" ref="checkboxGroup" v-model="currentVal">
          <van-cell-group>
            <van-cell v-for="item in ROOT_market_classify" :key="item.value" clickable :title="item.label" @click.stop="handleSelect(item)">
              <template #right-icon>
                <van-checkbox shape="square" :name="item.value" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-checkbox-group>
        <van-radio-group v-else v-model="currentVal">
          <van-cell-group>
            <van-cell v-for="item in ROOT_market_classify" :key="item.value" clickable :title="item.label" @click.stop="handleSelect(item)">
              <template #right-icon>
                <van-radio shape="round" :name="item.value" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </div>
    </van-popup>
  </div>
</template>

<script>
import { useDictData } from '@/hooks/useDictionary'
import useVModel from '@/hooks/useVModel'
import useModal from '@/hooks/useModal'
import props from '../props'
import FieldPannel from '@/components/common/FieldPannel/index.vue'
import { defineComponent, onMounted, ref, toRefs, computed } from 'vue-demi'

export default defineComponent({
  name: 'OpClassifySelect',
  components: { FieldPannel },
  props: {
    ...props
  },
  setup(props) {
    const height = ref(500)
    const currentVal = props.multiple ? ref([]) : ref('')
    const selection = ref([])
    const { value } = toRefs(props)
    const { ROOT_market_classify, getDictData } = useDictData(['ROOT_market_classify'])
    const { visible, open, close } = useModal(props)
    const [internalValue, setInnerValue] = useVModel(value, [], props.onChange, 'change')

    const currentSelection = computed(() => {
      if (props.multiple) {
        return ROOT_market_classify.value.filter((x) => currentVal.value.includes(x.value))
      } else {
        return ROOT_market_classify.value.filter((x) => currentVal.value === x.value)
      }
    })
    const save = () => {
      selection.value = JSON.parse(JSON.stringify(currentSelection.value))
      if (props.multiple) {
        setInnerValue(currentVal.value, currentSelection.value)
      } else {
        setInnerValue(currentVal.value ? [currentVal.valuel] : [], currentSelection.value)
      }
      close()
    }

    const handleSelect = (item) => {
      if (props.multiple) {
        const _index = currentVal.value.findIndex((x) => x === item.value)
        if (_index > -1) {
          currentVal.value.splice(_index, 1)
        } else {
          currentVal.value.push(item.value)
        }
      } else {
        currentVal.value = item.value
      }
    }

    onMounted(() => {
      if (props.multiple) {
        currentVal.value = props.value
      } else {
        currentVal.value = props.value && props.value.length > 0 ? props.value[0] : ''
      }
    })

    getDictData()
    return {
      visible,
      height,
      ROOT_market_classify,
      currentVal,
      selection,
      handleSelect,

      open,
      close,
      save
    }
  }
})
</script>

<style lang="postcss" scoped></style>
