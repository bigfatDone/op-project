<template>
  <div class="classify-select">
    <div class="classify-select__search">
      <el-input v-model="searchText" placeholder="请输入关键字"></el-input>
    </div>
    <div class="classify-select__content">
      <el-tree
        ref="tree"
        :data="treeData"
        :props="prop"
        show-checkbox
        :check-strictly="true"
        :default-checked-keys="checkedList"
        :default-expanded-keys="checkedList"
        node-key="id"
        :filter-node-method="filterNode"
        @check="handleCheck"
      ></el-tree>
    </div>
  </div>
</template>
<script>
import { computed, defineComponent, ref } from 'vue-demi'
import { getMarketLine } from '~pkg/op-market-line-select/src/hooks/useMarketLine'
export default defineComponent({
  props: {
    classify: {
      // 用于判断当前可选事业部
      type: Array,
      default: () => []
    },
    selectList: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { treeData, getTreeData } = getMarketLine()
    getTreeData(props.classify)

    const searchText = ref('')
    const prop = ref({
      label: 'name',
      children: 'children',
      disabled: function (data, node) {
        if (node.data.type !== 'CLASSIFY') {
          return true
        }
      }
    })
    const checkedList = computed(() => {
      return props.selectList.map((item) => item.classifyId)
    })
    const currentSelectList = ref([])
    const handleCheck = (item, prop) => {
      const { checkedKeys, checkedNodes, halfCheckedKeys, halfCheckedNodes } = prop
      const _selectList = checkedNodes.map((item) => {
        return {
          classifyId: item.id,
          classifyName: item.name
        }
      })
      currentSelectList.value = _selectList
      emit('update:selectList', _selectList)
    }
    const filterNode = (value, data) => {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    }
    return {
      searchText,
      treeData,
      prop,
      checkedList,
      currentSelectList,
      handleCheck,
      filterNode
    }
  },
  watch: {
    searchText(val) {
      this.$refs.tree.filter(val)
    },
    selectList(val) {
      const idList = val.map((item) => item.classifyId)
      this.$refs.tree.setCheckedKeys([])
      this.$refs.tree.setCheckedKeys(idList)
    }
  }
})
</script>
<style lang="postcss" scoped>
.classify-select {
  &__search {
  }
  &__content {
    height: 50vh;
    overflow-y: auto;
  }
}
</style>
