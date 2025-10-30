<!--定制化用户中心组织树结构 就是element树结构的样式美化版 其它功能是一样的-->
<template>
  <div class="tree-search ">
    <div class="keyword-input op-flex">
      <div class="op-flex-1" style="padding-right:10px">
        <el-input
          size="mini"
          clearable
          @keyup.enter.native.stop.prevent="searchHander(searchText)"
          :placeholder="placeholder"
          v-model.trim="searchText"
        >
        </el-input>
      </div>
      <div class="op-inline-block">
        <el-button size="mini" @click="searchHander(searchText)" type="primary"
          >搜索</el-button
        >
        <slot name="extra-button"></slot>
      </div>
    </div>
    <slot name="middle-content"></slot>
    <div class="tree-search-content max-h" :style="setMax">
      <op-tree
        class="tree-body"
        ref="opTree"
        :treeid="treeid"
        :node-click="nodeClick"
        :treeData="treeData"
        :show-checkbox="showCheckbox"
        :setIconColor="setIconColor"
        :isDisabledHidden="isDisabledHidden"
        :highlight-current="highlightCurrent"
        :filterNode="filterNode"
        :check-strictly="checkStrictly"
        @checkChange="checkChange"
        @check="$emit('check', arguments[0], arguments[1])"
        :checkedNodes="defaultCheckedNodes"
        :current-node-key="currentNodeKey"
        :defaultProps="defaultProps"
        :icon-require="iconRequire"
        :loading="loading"
      >
      </op-tree>
    </div>
  </div>
</template>
<script>
import opTree from "./index.vue";
export default {
  name: "treeSearch",
  components: { opTree },
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    nodeClick: { type: Function },
    otherCondition: {
      // 根据节点设置需要过滤的条件
      type: Function,
      default: (data, node) => {
        if (node.checked || node.indeterminate) {
          return true;
        }
      }
    },
    setIconColor: {
      type: Function,
      default: (data, node) => {
        if (node.checked || node.indeterminate) {
          return true;
        }
      }
    },
    currentNode: { type: Object, default: _ => ({}) },
    byKey: { type: String, default: "id" }, // 确定树组件标记唯一值时依照的属性 因为我们有时候未必是需要所有属性值入参的
    treeData: { type: Array, default: _ => [] },
    defaultExpandedNodes: { type: Array, default: _ => [] },
    defaultCheckedNodes: { type: Array, default: _ => [] },
    maxWidth: { type: Number },
    maxHeight: { type: Number },
    minHeight: { type: Number },
    showCheckbox: { type: Boolean, default: false },
    isSingle: { type: Boolean, default: false },
    treeid: { type: String, default: _ => "op_tree" },
    placeholder: { type: String, default: "关键字搜索组织或人员" },
    highlightCurrent: { type: Boolean, default: false },
    isDisabledHidden: { type: Boolean, default: false },
    checkStrictly: { type: Boolean, default: false },
    defaultFilterable: { type: Boolean, default: false }, // 是否需要组件默认加载自动执行过滤
    searchNeedCollapse: { type: Boolean, default: false }, // 搜索是否需要折叠不符合条件的node
    iconRequire: {
      type: Object,
      default: _ => ({
        keyword: "type",
        style: {
          agent: require("@/assets/img/ucenter/market.png"),
          shop: require("@/assets/img/ucenter/store.png"),
          department: require("@/assets/img/ucenter/department.png"),
          team: require("@/assets/img/ucenter/team.png"),
          oppein: require("@/assets/img/ucenter/oppein.png"),
          member: require("@/assets/img/ucenter/member.png"),
          other: require("@/assets/img/ucenter/position.png")
        }
      })
    }
  },
  data() {
    return {
      searchText: "",
      defaultProps: {
        children: "children",
        label: "name"
      }
    };
  },
  watch: {
    treeDataChange(e) {
      if (e.length > 0 && this.defaultFilterable) {
        this.$nextTick(_ => {
          this.$refs.opTree.filter();
        });
      }
    },
    currentNodeKey(val) {
      if (!this.$refs.opTree) {
        return;
      }
      this.$refs.opTree.setCurrentKey(val);
    },
    searchText(val) {
      if (!this.$refs.opTree) {
        return;
      }
      if (!val) {
        this.$refs.opTree.clearLighten(val);
      }
    }
  },
  computed: {
    currentNodeKey: function() {
      return this.currentNode[this.byKey] || "";
    },
    setMax: function() {
      let str = "";
      if (this.maxHeight) {
        str += `max-height:${this.maxHeight}px;`;
      }
      if (this.minHeight) {
        str += `min-height:${this.minHeight}px;`;
      }
      if (this.maxWidth) {
        str += `max-width:${this.maxHeight}px;`;
      }
      return str;
    }
  },
  methods: {
    filter(val) {
      this.$refs.opTree.filter(val);
    },
    remove(data, refNode) {
      if (this.$refs.opTree) {
        return this.$refs.opTree.remove(data, refNode);
      }
    },
    expandCollapseAllNode(Bool) {
      // 全部展开或者折叠节点
      let nodes = this.allNode();
      if (Array.isArray(nodes) && nodes.length > 0) {
        nodes.forEach(i => {
          if (!i.isLeaf) {
            i.expanded = Bool;
          }
        });
      }
    },
    getCheckedKeys(leafOnly) {
      if (this.$refs.opTree) {
        return this.$refs.opTree.getCheckedKeys(leafOnly);
      }
    },
    searchHander(val) {
      if (!val.trim()) {
        this.$message({
          message: "搜索内容不能为空",
          duration: 2000
        });
        return;
      }
      this.$refs.opTree.searchNode(val.trim(), this.searchNeedCollapse);
    },
    searchHanderByIds(idsArr) {
      if (Array.isArray(idsArr) && idsArr.length > 0) {
        return this.$refs.opTree.searchNode(idsArr);
      }
    },
    // 多选禁用的逻辑加到过滤里面以免造成多重遍历耗费性能，在node实例中添加disabled,这里不能加在data里面
    filterNode(value, data, node) {
      return this.otherCondition(data, node, value);
    },
    checkChange(data, checked, childrenCheked) {
      // if (checked && this.checkStrictly && this.isSingle) {
      //   this.setCheckedKeys([data[this.byKey]])
      // }
      // let checkeds = this.$refs.opTree.getCheckedNodes()
      // this.$emit('getCheckedData', checkeds)
    },
    setChecked(keyordata, checked, deep) {
      if (this.$refs.opTree && this.$refs.opTree.setChecked) {
        return this.$refs.opTree.setChecked(keyordata, checked, deep);
      }
    },
    setCheckedKeys(keys, leafOnly) {
      if (this.$refs.opTree) {
        return this.$refs.opTree.setCheckedKeys(keys, leafOnly);
      }
    },
    findNodeBykey(key) {
      if (this.$refs.opTree && this.$refs.opTree.findNodeBykey) {
        return this.$refs.opTree.findNodeBykey(key);
      }
    },
    getNode(key) {
      if (this.$refs.opTree && this.$refs.opTree.getNode) {
        return this.$refs.opTree.getNode(key);
      }
    },
    allNode() {
      // 将扁平化的树节点集合返回到外部供外部处理
      if (this.$refs.opTree && this.$refs.opTree.allNode) {
        return this.$refs.opTree.allNode();
      }
    }
  },
  mounted() {
    this.$nextTick(_ => {
      if (this.treeData.length > 0 && this.defaultFilterable) {
        this.$refs.opTree.filter();
      }
    });
  }
};
</script>
<style lang="scss" scoped>
@media screen and (min-width: 1500px) {
  .max-h {
    max-height: 670px;
  }
}
@media screen and (max-width: 1500px) {
  .max-h {
    max-height: 570px;
  }
}
@media screen and (max-width: 1300px) {
  .max-h {
    max-height: 380px;
  }
}
.tree-search {
  .tree-search-content {
    text-align: left;
    overflow: auto;
    min-height: 260px;
  }
  .tree-body {
    padding: 0 10px;
    min-height: 200px;
  }
  .keyword-input {
    margin-bottom: 10px;
  }
}
</style>
