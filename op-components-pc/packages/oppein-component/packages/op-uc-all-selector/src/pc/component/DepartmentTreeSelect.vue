<template>
  <div class="op-orgs-tree">
    <base-tree
      ref="departmentTree"
      :load="loadOrgTree"
      :data="orgs"
      :default-expand-all="false"
      :highlight-current="true"
      :support-filter="true"
      :show-checkbox="true"
      :check-strictly="true"
      :props="{
        children: 'children',
        label: 'name',
        isLeaf: 'leaf'
      }"
      :node-key="nodeKey"
      :default-expanded-keys="['-1']"
      class="org-tree"
      accordion
      @check="handleCheck"
    />
  </div>
</template>
<script>
import { defineComponent, onMounted, ref, watch } from 'vue-demi'
import { useOrgsTree } from '~pkg/op-orgs-tree/src/hooks/useOrgsTree'
import BaseTree from '@/components/common/BaseTree/index.vue'
export default defineComponent({
  components: {
    BaseTree
  },
  props: {
    nodeKey: {
      type: String,
      default: 'id'
    },
    selectList: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { orgs, loadOrgTree } = useOrgsTree()

    // 部门树逻辑
    const departmentTree = ref(null)
    function initCheck(data) {
      if (!data.id) {
        data.id = data.deptId
      }
      departmentTree.value.elTreeRef().setCheckedNodes(data)
    }
    onMounted(async () => {
      await loadOrgTree()
      initCheck(props.selectList)
    })
    watch(
      () => props.selectList,
      (newVal) => {
        initCheck(newVal)
      }
    )

    function handleCheck(checkNode, checkInfo) {
      const { checkedKeys, checkedNodes } = checkInfo
      const { id } = checkNode

      if (checkedKeys.includes(id)) {
        // 勾选
        recursionChildren(checkNode, checkedKeys, checkedNodes)
        recursionParent(checkNode, checkedKeys, checkedNodes)
      }

      const _checkedNodes = JSON.parse(JSON.stringify(checkedNodes))
      // 删除_checkedNodes所有children属性
      for (let node of _checkedNodes) {
        delete node.children
      }
      emit('update:selectList', _checkedNodes)
    }

    function recursionChildren(checkNode, checkedKeys, checkedNodes) {
      // 如果选中的节点有子节点，需要清空与子节点命中的所有checkedKeys的节点key
      if (checkNode.children && checkNode.children.length) {
        checkNode.children.forEach((child) => {
          const { id } = child
          const index = checkedKeys.indexOf(id)
          if (index > -1) {
            checkedKeys.splice(index, 1)
            checkedNodes.splice(index, 1)
          }
          recursionChildren(child, checkedKeys, checkedNodes)
        })
      }
    }
    function recursionParent(checkNode, checkedKeys, checkedNodes) {
      const { superiorId } = checkNode
      const _nodes = departmentTree.value.elTreeRef().getNode(superiorId)
      if (_nodes && _nodes.data) {
        const parentNode = _nodes.data
        const childrenIds = recursionChildrenIds(parentNode)
        const isAllChecked = childrenIds.every((childId) => checkedKeys.includes(childId))
        const hasParentKeys = checkedKeys.indexOf(superiorId)
        if (isAllChecked && hasParentKeys === -1) {
          // 如果parentNode的全部子节点id都在checkedKeys中，选中parentNode,清空parentNode的子节点
          checkedKeys.push(superiorId)
          checkedNodes.push(parentNode)
          recursionChildren(parentNode, checkedKeys, checkedNodes)
        } else if (!isAllChecked && hasParentKeys > -1) {
          // 如果子节点不是全选的，那么要删除已选的父id
          checkedKeys.splice(hasParentKeys, 1)
          checkedNodes.splice(hasParentKeys, 1)
        }
        recursionParent(parentNode, checkedKeys, checkedNodes)
      }
    }
    // 递归找出所有子节点的id
    function recursionChildrenIds(node) {
      const childrenIds = []
      if (node.children && node.children.length) {
        node.children.forEach((child) => {
          childrenIds.push(child.id)
          childrenIds.push(...recursionChildrenIds(child))
        })
      }
      return childrenIds
    }

    return {
      departmentTree,
      orgs,
      loadOrgTree,
      handleCheck
    }
  }
})
</script>
