<template>
  <ht-tree-dialog
    lazy
    :load="loadTreeData"
    highlight-current
    dialog-title="选择区域"
    :show-checkbox="showCheckbox"
    :accordion="accordion"
    :check-strictly="checkStrictly"
    :append-to-body="appendToBody"
    :props="{ children: 'children', label: 'name' }"
    :leaf-only="false"
    :include-half-checked="false"
    node-key="id"
    :default-expanded-keys="defaultExpandedKeys"
    @onConfirm="onConfirm"
    ref="htTreeDialog"
  />
</template>
<script>
import sysType from "@/api/sys.js";
export default {
  name: "uc-regoin-dialog",
  components: {},
  props: {
    name,
    catId: {
      type: String,
      default: ""
    },
    typeKey: {
      type: String,
      default: ""
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    showCheckbox: {
      type: Boolean,
      default: false
    },
    accordion: {
      type: Boolean,
      default: false
    },
    checkStrictly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultExpandedKeys: ["1"]
    };
  },
  methods: {
    showDialog() {
      this.$refs.htTreeDialog.showDialog();
    },
    handleClose() {
      this.$refs.htTreeDialog.handleClose();
    },
    loadTreeData(node, resolve) {
      if (node && node.data) {
        if (node.data.children) {
          resolve(node.data.children);
        } else {
          this.loadRegionData(resolve, node.data.id);
        }
      } else {
        this.loadRegionData(resolve, 1);
      }
    },
    loadRegionData(resolve, regionPid) {
      this.$http
        .get(
          `${
            window.context.ucenterapi
          }/internal/region/getRegionListByPid?regionPid=${regionPid}`
        )
        .then(resp => {
          let result = resp.data.data;
          if (regionPid==1) {
            result = [{ id: "1", code: "1", name: "全国", children: result }];
          }
          resolve(result);
        });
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
>>> .el-dialog {
  width: 300px;
  height: 500px;
}
>>> .el-dialog__header {
  border-bottom: 1px solid darkgrey;
}
>>> .el-dialog__body {
  padding: 0px;
  height: 380px;
}
>>> .el-dialog__footer {
  position: absolute;
  text-align: center;
  bottom: 0px;
  left: 0px;
  right: 0px;
}
</style>
