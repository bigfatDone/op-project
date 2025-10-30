<template>
  <ht-tree-dialog
    :data="treeData"
    highlight-current
    dialog-title="所属线别"
    :show-checkbox="showCheckbox"
    :append-to-body="appendToBody"
    :props="{ children: 'children', label: 'name' }"
    :leaf-only="false"
    :include-half-checked="false"
    node-key="id"
    :default-expanded-keys="defaultExpandedKeys"
    support-filter
    @onConfirm="onConfirm"
    ref="htTreeDialog"
  />
</template>
<script>
export default {
  name: "UCLineTypeDialog",
  components: {},
  props: {
    name,
    orgBelongClassifyList: {
      type: Array,
      default() {
        return [];
      }
    },
    appendToBody: {
      type: Boolean,
      default: true
    },
    showCheckbox: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      treeData: [],
      defaultExpandedKeys: ["1"]
    };
  },
  created() {
    if (this.orgBelongClassifyList && this.orgBelongClassifyList.length > 0) {
      this.treeData = this.composeTree(this.orgBelongClassifyList);
    } else {
      this.loadTreeData();
    }
  },
  methods: {
    showDialog() {
      this.$refs.htTreeDialog.showDialog();
    },
    handleClose() {
      this.$refs.htTreeDialog.handleClose();
    },
    loadTreeData() {
      const user = sessionStorage.getItem("currentUser");
      if (user) {
        const userId = JSON.parse(user).id;
        var url =
          "${ucenterapi}/internal/line/selectAllManageLineListByAccountId?accountId=" +
          userId;
        this.$http.get(url).then(res => {
          let data = res.data.data || [];
          if (data.length) {
            this.$http.get(url + "&includeDel=true").then(subRes => {
              data = subRes.data.data || [];
              this.$emit("loadComplete", data);
              this.treeData = this.composeTree(data);
            });
            return;
          }
          // data = [...new Set(data.map(i => i.id))].map(index => data.find(value => value.id === index));
          this.$emit("loadComplete", data);
          this.treeData = this.composeTree(data);
        });
      }
    },
    composeTree(list) {
      const data = JSON.parse(JSON.stringify(list)); // 浅拷贝不改变源数据
      const result = [];
      if (!Array.isArray(data)) {
        return result;
      }
      data.forEach(item => {
        delete item.children;
      });
      const map = {};
      data.forEach(item => {
        map[item.id] = item;
      });
      data.forEach(item => {
        const parent = map[item.parentId];
        if (parent) {
          (parent.children || (parent.children = [])).push(item);
        } else {
          result.push(item);
        }
      });
      return result;
    },
    onConfirm(checkedNodes) {
      if (!checkedNodes) {
        this.$message.error("请选择");
        return;
      }
      this.$emit("onConfirm", checkedNodes, this.name);
    }
  }
};
</script>

<style lang="scss" scoped>
> .el-dialog {
  width: 300px;
  height: 500px;
}

> .el-dialog__header {
  border-bottom: 1px solid darkgrey;
}

> .el-dialog__body {
  padding: 0px;
  height: 380px;
}

> .el-dialog__footer {
  position: absolute;
  text-align: center;
  bottom: 0px;
  left: 0px;
  right: 0px;
}
</style>
