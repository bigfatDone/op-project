<template>
  <div>
    <el-table :data="value" border>
      <el-table-column prop="title">
        <template slot="header">
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-plus"
            @click="showAuthDialog"
            >选择</el-button
          >&nbsp;&nbsp;&nbsp;权限分类
        </template>
      </el-table-column>
      <el-table-column prop="name" label="授权给"></el-table-column>
    </el-table>
    <!-- 选择对话框  -->
    <eip-auth-dialog
      ref="eipAuthDialog"
      name="eipAuthDialog"
      @onConfirm="dialogOnConfirm"
      append-to-body
    />
  </div>
</template>
<script>
const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");

export default {
  components: {
    eipAuthDialog
  },
  computed: {},
  props: {
    permissionList: Array,
    value: {
      type: Array,
      default: () => {
        return [];
      }
    }
  },
  methods: {
    showAuthDialog() {
      this.$refs.eipAuthDialog.showDialog({
        right: this.value,
        permissionList: this.permissionList
      });
    },
    dialogOnConfirm(data, name) {
      this.$emit("input", data);
    }
  }
};
</script>
<style scoped></style>
