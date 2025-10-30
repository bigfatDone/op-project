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
        @check="handleCheck"
        :default-checked-keys="checkedList"
        node-key="id"
        :filter-node-method="filterNode"
      ></el-tree>
    </div>
  </div>
</template>
<script>
import uc from "@/api/uc";
import { mapActions } from "vuex";
export default {
  props: {
    classify: {
      // 用于判断当前可选事业部
      type: [String, Array],
      default: () => []
    },
    selectList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      treeData: [],
      searchText: "",
      prop: {
        label: "name",
        children: "children",
        disabled: function(data, node) {
          if (node.data.type !== "CLASSIFY") {
            return true;
          }
        }
      }
    };
  },
  watch: {
    searchText(val) {
      this.$refs.tree.filter(val);
    },
    selectList(val) {
      const idList = val.map(item => item.classifyId);
      this.$refs.tree.setCheckedKeys([]);
      this.$refs.tree.setCheckedKeys(idList);
    }
  },
  computed: {
    checkedList() {
      return this.selectList.map(item => item.classifyId);
    }
  },
  methods: {
    ...mapActions({
      loadLineTree: "ucenterDic/actionLoadLineTree"
    }),
    getClassifyTree() {
      this.loadLineTree(this.classify).then(res => {
        this.treeData = res;
      });
    },
    handleCheck(item, prop) {
      const {
        checkedKeys,
        checkedNodes,
        halfCheckedKeys,
        halfCheckedNodes
      } = prop;
      const _selectList = checkedNodes.map(item => {
        return {
          classifyId: item.id,
          classifyName: item.name
        };
      });
      this.currentSelectList = _selectList;
      this.$emit("update:selectList", _selectList);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    }
  },
  created() {
    this.getClassifyTree();
  }
};
</script>
<style lang="scss" scoped>
.classify-select {
  &__search {
  }
  &__content {
    height: 50vh;
    overflow-y: auto;
  }
}
</style>
