<template>
  <ht-tree-dialog
    :data="treeData"
    highlight-current
    dialog-title="选择部门"
    :show-checkbox="showCheckbox"
    :append-to-body="appendToBody"
    :props="{ children: 'children', label: 'name' }"
    :leaf-only="false"
    :include-half-checked="false"
    node-key="id"
    :default-expanded-keys="defaultExpandedKeys"
    show-checkbox
    @onConfirm="onConfirm"
    ref="htTreeDialog"
  />
</template>
<!--check-strictly-->
<script>
import utils from "@/utils.js";
export default {
  name: "UCSelectorOrgTree",
  props: {
    name,
    currentKey: {
      type: String,
      require: true
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    showCheckbox: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultExpandedKeys: ["-1"],
      treeData: []
    };
  },
  mounted() {
    this.loadTreeData();
  },
  methods: {
    /*:default-expanded-keys="defaultExpandedKeys"   treeData*/
    showDialog() {
      this.$refs.htTreeDialog.showDialog();
    },
    handleClose() {
      this.$refs.htTreeDialog.handleClose();
    },
    loadTreeData() {
      this.loading = true;
      this.$http
        .post("${ucenterapi}/internal/org/getOrganizationalStructureList", {
          orgType: "OPPEIN",
          type: "department"
        })
        .then(rep => {
          let departmentList = utils.tile2nest(
            rep.data.data.departmentList,
            "id",
            "superiorId",
            "children"
          );
          this.treeData = departmentList;
        })
        .finally(() => (this.loading = false));
    },
    onConfirm(checkedNodes) {
      if (!checkedNodes) {
        this.$message.error("请选择");
        return;
      }
      this.$emit("onConfirm", checkedNodes, this.name, this.currentKey);
    }
  }
};
</script>

<style scoped></style>
