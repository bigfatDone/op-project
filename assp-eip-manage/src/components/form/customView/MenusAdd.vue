<template>
  <el-dialog
    title="添加到菜单"
    :visible="dialogVisible"
    :before-close="beforeClose"
    width="40%"
    append-to-body
  >
    <el-form>
      <ht-form-item label="父节点">
        <ht-input :validate="{ required: true }" v-model="parentMenuName" />
        <el-popover placement="right" width="400" trigger="click">
          <el-tree
            :data="treeData"
            :props="{ children: 'children', label: 'name' }"
            @node-click="click"
          />
          <el-button slot="reference">选择菜单</el-button>
        </el-popover>
      </ht-form-item>
      <ht-form-item label="名称">
        <ht-input :validate="{ required: true }" v-model="data.name" />
      </ht-form-item>
      <ht-form-item label="别名">
        <ht-input
          :validate="{ required: true }"
          v-model="data.alias"
          v-pinyin="data.name"
        />
      </ht-form-item>
      <ht-form-item label="路径">
        <ht-input
          :validate="{ required: true }"
          v-model="data.path"
          :disabled="true"
        />
      </ht-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="save" type="primary">保存</el-button>
      <el-button @click="close">返回</el-button>
    </div>
  </el-dialog>
</template>

<script>
import portal from "@/api/portal.js";
export default {
  props: {
    url: String
  },
  data() {
    return {
      dialogVisible: false,
      data: {
        alias: ""
      },
      parentMenuName: "",
      treeData: []
    };
  },
  methods: {
    beforeClose() {
      this.dialogVisible = false;
      this.data = {};
      this.parentMenuName = "";
    },
    handleOpen() {
      this.dialogVisible = true;
      this.$nextTick(() => {
        portal.getCurrentMenu().then(response => {
          if (response.value) {
            response.value = response.value.filter(
              menu => menu.alias == "statement"
            );
          }
          this.treeData = response.value;
        });
        this.data.path = this.url;
      });
    },
    click(data) {
      this.parentMenuName = data.name;
      this.data.parentAlias = data.alias;
    },
    save() {
      if (!this.data.parentAlias) {
        this.$message.error("请选择父菜单！");
        return;
      }
      if (!this.data.alias) {
        this.$message.error("请输入别名！");
        return;
      }
      if (!this.data.name) {
        this.$message.error("请输入名称！");
        return;
      }
      if (!this.data.path || this.data.path === "/") {
        this.$message.error("请输入路径！");
        return;
      }
      portal.isMenuExist(this.data.alias).then(data => {
        if (data.state) {
          if (data.value) {
            this.$message.error("该别名已存在，请输入其他别名！");
          } else {
            portal.saveDataTemplateToMenu(this.data).then(data => {
              if (data.state) {
                this.$message({ type: "success", message: data.message });
                this.close();
              } else {
                this.$message.error(data.message);
              }
            });
          }
        }
      });
    },
    close() {
      this.dialogVisible = false;
      this.data = {};
      this.parentMenuName = "";
    },
    async isMenuExist() {
      let isTrue = true;
      let data = await portal.isMenuExist(this.data.alias);
      if (data.state) {
        isTrue = data.value;
        if (data.value) {
          this.$message.error("该别名已存在，请输入其他别名！");
        }
      }
      return isTrue;
    }
  }
};
</script>

<style scoped></style>
