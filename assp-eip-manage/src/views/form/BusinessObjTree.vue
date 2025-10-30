<template>
  <el-dialog
    title="选择分类"
    :visible.sync="dialogVisible"
    width="30%"
    :before-close="handleClose"
  >
    <ht-tree
      :data="typeData"
      :props="defaultProps"
      support-filter
      @node-click="handleNodeClick"
    ></ht-tree>
    <el-button type="primary" @click="updateCategory()">确 定</el-button>
    <el-button @click="dialogVisible = false">取 消</el-button>
  </el-dialog>
</template>

<script>
import form from "@/api/form.js";
export default {
  props: ["updateData"],
  methods: {
    //修改分类
    updateCategory() {
      var id = [];
      if (this.clickNode.id == undefined) {
        this.$message({ message: "请选择分类", type: "warning" });
        return;
      }
      for (let i = 0; i < this.updateData.length; i++) {
        id.push(this.updateData[i].id);
      }
      form
        .updateCategory(id, this.clickNode.id, this.clickNode.name)
        .then(resp => {
          if (resp.data.state == true) {
            this.$message({ message: resp.data.message, type: "success" });
            this.dialogVisible = false;
            this.$emit("loadTableData");
            return;
          }
          this.$message.error(resp.data.message);
        });
    },
    //节点点击
    handleNodeClick: function(typeData) {
      this.$message({
        message: "您点击了节点 " + typeData.name,
        type: "success"
      });
      this.clickNode.id = typeData.id;
      this.clickNode.name = typeData.name;
    },
    //关闭
    handleClose() {
      this.dialogVisible = false;
    },
    //打开
    handleOpen() {
      this.dialogVisible = true;
      this.getTypeData();
    },
    //分类树数据
    getTypeData() {
      form.getCategory("DEF_TYPE", data => {
        this.typeData = data.data;
      });
    }
  },
  data() {
    return {
      typeData: [],
      clickNode: {},
      dialogVisible: false,
      defaultProps: {
        children: "children",
        label: "name"
      }
    };
  }
};
</script>

<style scoped></style>
