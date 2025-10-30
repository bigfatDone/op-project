<template>
  <el-card shadow="never">
    <div slot="header" class="clearfix">
      <span class="font-semibold">内置方法</span>
    </div>
    <div class="overflow-y-auto" :style="{ height: height }">
      <el-tree
        :data="treeData"
        :props="{
          children: 'children',
          label: 'label',
        }"
        default-expand-all
        @node-click="handleNodeClick"
      ></el-tree>
    </div>
  </el-card>
</template>
<script>
import { defineComponent, ref } from 'vue'
import functionTree from './function'
export default defineComponent({
  name: 'diy-js-function',
  props: {
    height: {
      type: String,
      default: '300px',
    },
  },
  setup(props, { emit }) {
    const treeData = ref(functionTree)

    const handleNodeClick = (data, treeNode) => {
      emit('node-click', data, treeNode)
    }

    return {
      treeData,

      handleNodeClick,
    }
  },
})
</script>
