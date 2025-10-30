<template>
  <div>
    <van-field v-model="fieldName" :is-link="!disabled" readonly :placeholder="placeholder" @click="handleClick" />
    <van-popup v-model="show" round position="bottom" :style="{ height: '70%' }">
      <van-search v-model="searchVal" placeholder="请输入搜索关键词" />
      <van-cascader
        :field-names="cascaderProps"
        v-model="cascaderValue"
        :title="placeholder"
        :options="filterOptions"
        @close="show = false"
        @finish="onFinish"
      />
    </van-popup>
  </div>
</template>
<script>
import { computed, defineComponent, ref, watch } from '@vue/composition-api'
export default defineComponent({
  props: {
    placeholder: {
      type: String,
      default: '请选择',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    value: {
      type: Array,
      default: [],
    },
    options: {
      type: Array,
      default: () => [],
    },
    cascaderProps: {
      type: Object,
      default: () => ({
        text: 'label',
        value: 'value',
        children: 'children',
      }),
    },
    separator: {
      type: String,
      default: '/',
    },
  },
  setup(props, { emit }) {
    // 搜索相关
    const searchVal = ref('')

    // 级联相关
    const show = ref(false)
    const cascaderValue = ref('')
    // 根据searchVal过滤options
    const filterOptions = computed(() => {
      if (!searchVal.value) return props.options
      function filterTree(tree, label) {
        const result = []
        for (const node of tree) {
          if (node.label.includes(label)) {
            result.push(node)
          } else if (node.children) {
            const childTree = filterTree(node.children, label)
            if (childTree.length) {
              result.push({ ...node, children: childTree })
            }
          }
        }
        return result
      }

      return filterTree(props.options, searchVal.value)
    })

    // 找出cascaderValue所对应的层级label
    function findNodePath(tree, value) {
      for (const node of tree) {
        if (node.value === value) {
          return [node.label]
        }
        if (node.children) {
          const childPath = findNodePath(node.children, value)
          if (childPath.length) {
            return [node.label, ...childPath]
          }
        }
      }
      return []
    }
    const fieldName = computed(() => {
      if (!cascaderValue.value) return ''
      // 找出options中对应的label，同时拼接上父级的label
      const labels = findNodePath(props.options, cascaderValue.value)
      return labels.join(props.separator)
    })

    // 监听value变化，设置cascaderValue，eip-cascader的值是['xxx','xxx','xxx']
    watch(
      () => props.value,
      val => {
        if (!val || val.length === 0) return
        const lastVal = val[val.length - 1]
        cascaderValue.value = lastVal
      },
      {
        immediate: true,
      }
    )

    function onFinish({ selectedOptions }) {
      emit(
        'input',
        selectedOptions.map(o => o.value)
      )
      emit('change', [selectedOptions])
      show.value = false
    }
    function handleClick() {
      if (!props.disabled) {
        show.value = true
      }
    }

    return {
      searchVal,
      show,
      fieldName,
      cascaderValue,
      filterOptions,

      onFinish,
      handleClick,
    }
  },
})
</script>
