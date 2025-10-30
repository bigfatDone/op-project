<template>
  <van-popup v-model="dialogVisible" style="height: 100vh; width: 100%" position="bottom">
    <van-nav-bar title="选择部门" fixed left-text="返回" left-arrow @click-right="$emit('click-right')" @click-left="dialogVisible = false" />
    <el-tree
      style="margin: 40px 0 60px"
      :data="orgs"
      :default-expand-all="false"
      highlight-current
      :default-expanded-keys="['-1']"
      node-key="id"
      check-strictly
      :props="{
        children: 'children',
        label: 'name',
        isLeaf: 'leaf'
      }"
      @node-click="handleRowClick"
    ></el-tree>
    <div class="popup__footer">
      <el-button type="primary" @click="handelConfirm">确定</el-button>
    </div>
  </van-popup>
</template>

<script>
import { defineComponent, ref } from 'vue-demi'
import { Notify } from 'vant'
import { useOrgsTree } from '../hooks/useOrgsTree'
export default defineComponent({
  name: 'OpOrgsTree',
  setup(props, { emit }) {
    const { orgs, loadOrgTree } = useOrgsTree()
    const dialogVisible = ref(false)
    const currentNode = ref(null)
    const selectors = ref([])

    const showPopup = async () => {
      currentNode.value = null
      dialogVisible.value = true
      await loadOrgTree()
    }
    const handleRowClick = (node) => {
      currentNode.value = node
    }
    const handelConfirm = () => {
      if (!currentNode.value) return Notify('请选择一项！')
      emit('node-click', currentNode.value)
      dialogVisible.value = false
    }
    return {
      orgs,
      dialogVisible,
      loadOrgTree,
      currentNode,
      selectors,

      showPopup,
      handleRowClick,
      handelConfirm
    }
  }
})
</script>

<style lang="postcss" scoped>
@import 'popup.css';
>>> .el-tree-node {
  border-bottom: solid 1px #f5f5f5;
}
>>> .el-tree-node__content {
  border-bottom: solid 1px #f5f5f5;
  height: 40px;
}
>>> .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  background-color: var(--primary-color, #eeeeee);
  height: 40px;
  color: var(--light-color, #333333);
  font-weight: bold;
}
</style>
