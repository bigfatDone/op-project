<template>
  <div class="op-orgs-tree">
    <base-tree
      ref="tree"
      :load="loadOrgTree"
      :data="orgs"
      :default-expand-all="false"
      :highlight-current="true"
      :props="{
        children: 'children',
        label: 'name',
        isLeaf: 'leaf'
      }"
      :node-key="nodeKey"
      :default-expanded-keys="['-1']"
      class="org-tree"
      accordion
      @node-click="handleNodeClick"
    />
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import { useOrgsTree } from '../hooks/useOrgsTree'
import BaseTree from '@/components/common/BaseTree/index.vue'
export default defineComponent({
  name: 'OpOrgsTree',
  components: {
    BaseTree
  },
  props: {
    nodeKey: {
      type: String,
      default: 'id'
    }
  },
  setup(props, { emit }) {
    const { orgs, loadOrgTree } = useOrgsTree()

    const handleNodeClick = (item) => {
      emit('node-click', item)
    }

    loadOrgTree()
    return {
      orgs,
      loadOrgTree,
      handleNodeClick
    }
  }
})
</script>
