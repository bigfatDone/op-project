<template>
  <div class="tree">
    <div class="content">
      <el-tree
        :data="tree"
        node-key="id"
        default-expand-all
        :expand-on-click-node="expandOnClickNode"
        highlight-current
        :props="defaultProps"
        ref="tree"
        @node-click="treeClick"
        :filter-node-method="filterNode"
        style="margin-bottom:25px;"
      >
        <span class="span-ellipsis" slot-scope="{ node }">
          <span :title="node.label">{{ node.label }}</span>
        </span>
      </el-tree>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  name: "flowTree",
  props: ["commonFlow"],
  components: {},
  data() {
    return {
      filterText: "",
      expandOnClickNode: false,
      defaultProps: {
        children: "children",
        label: "name"
      }
    };
  },
  computed: mapState({
    tree: state => state.storeProcess.tree
  }),
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    }
  },
  methods: {
    treeClick(n, i, e) {
      this.$emit("currentTree", n);
    },
    //过滤函数
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    cancelCheck() {
      this.$refs.tree.setCurrentKey(null);
    }
  },
  created() {
    this.$store.dispatch("storeProcess/getFlowTree");
  }
};
</script>

<style lang="stylus" scoped>
.tree{
    margin-left: 13px;
}
.common{
    width :100%;
    margin-top :6px;
}
.flows{
    display :block;
    font-size :14px;
    color :#409EFF;
    text-decoration :none;
    margin-left :24px;
}
>>>.el-input__inner {
    height:36px;
}
.span-ellipsis {
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: block;
}
</style>
