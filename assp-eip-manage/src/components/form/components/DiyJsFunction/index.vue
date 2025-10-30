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
          label: 'label'
        }"
        default-expand-all
        @node-click="handleNodeClick"
      ></el-tree>
    </div>
  </el-card>
</template>
<script>
import functionTree from "./function";
export default {
  name: "diy-js-function",
  props: {
    height: {
      type: String,
      default: "300px"
    }
  },
  data() {
    return {
      treeData: functionTree
    };
  },
  methods: {
    handleNodeClick(data, treeNode) {
      this.$emit("node-click", data, treeNode);
    }
  }
};
</script>
