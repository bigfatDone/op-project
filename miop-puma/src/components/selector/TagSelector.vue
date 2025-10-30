<template>
  <div class="tag-selector">
    <el-select v-model="tagVal" placeholder="请选择标签" clearable>
      <el-option v-show="false" v-for="item in tempSelect" :value="item.code" :label="item.code"></el-option>
      <el-option value disabled>
        <op-aside-tree
          ref="sysTree"
          width="300px"
          @node-click="handleNodeClick"
          :default-expanded-keys="[0]"
          :hasNavbarCollapse="false"
        />
      </el-option>
    </el-select>
  </div>
</template>
<script>
import { defineComponent, ref, toRefs, watch, getCurrentInstance, onMounted } from 'vue'
import { HookFunction } from '@oppein/oppein-component'

export default defineComponent({
  name: 'tag-selector',
  props: {
    value: {
      type: String,
      default: '',
    },
    onChange: {
      type: [Function, null],
      default: null,
    },
  },
  setup(props, { emit }) {
    const tagVal = ref('')
    const tempSelect = ref([])
    const sysTree = ref(null)
    const { value } = toRefs(props)
    const [internalValue, setInnerValue] = HookFunction.useVModel(value, [], props.onChange, 'change')
    const handleNodeClick = (data, treeNode) => {
      if (data.code) {
        tempSelect.value = [data]
        tagVal.value = data.code
        setInnerValue(data.code)
      }
    }

    watch(
      () => value.value,
      (nval, oval) => {
        if (nval && !oval) {
          initData(nval)
        }
      }
    )
    const initData = (code) => {
      const item = {
        code: code,
        name: '',
      }
      tagVal.value = code
      tempSelect.value.push(item)
    }
    onMounted(() => {
      sysTree.value.isCanShowCode = true
    })

    return {
      sysTree,
      tagVal,
      tempSelect,
      handleNodeClick,
    }
  },
})
</script>
<style lang="postcss" scoped>
.el-select {
  width: 100%;
}
.el-select-dropdown__item {
  height: 100% !important;
}
</style>
