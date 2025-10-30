<template>
  <div>
    <el-card shadow="never">
      <div
        class="overflow-y-auto"
        :style="{ height: height, overflowY: 'auto' }"
      >
        <el-tree
          :data="[boDefData]"
          :props="{
            children: 'children',
            label: 'desc'
          }"
          :default-expand-all="expandAll"
          @node-click="handleNodeClick"
          ref="varTree"
        >
          <span class="w-full relative" slot-scope="{ node, data }">
            <span class="w-3/4 inline-block">
              <i
                class="icon-number bo-tree__icon"
                title="数字类型的字段"
                v-if="data.columnType == 'number'"
              />
              <i
                class="icon-text bo-tree__icon"
                title="字符串类型的字段"
                v-if="data.columnType == 'varchar'"
              />
              <i
                class="icon-date bo-tree__icon"
                title="日期类型的字段"
                v-if="data.columnType == 'date'"
              />
              <span class="bo-tree__label" :title="node.label">{{
                node.label
              }}</span>
            </span>

            <span class="w-1/4 inline-block">
              <slot name="expand" v-bind:expand="{ data, node }"></slot>
            </span>
          </span>
        </el-tree>
      </div>
    </el-card>
  </div>
</template>
<script>
export default {
  name: "bodata-select-tree",
  props: {
    boDefData: {
      type: Object,
      default: () => {}
    },
    judgeFunc: {
      type: [Function, null],
      default: null
    },
    height: {
      type: String,
      default: "300px"
    }
  },
  data() {
    return {
      expandAll: true
    };
  },
  methods: {
    handleNodeClick(data, treeNode) {
      this.$emit("node-click", data, treeNode);
    }
  }
};
</script>
