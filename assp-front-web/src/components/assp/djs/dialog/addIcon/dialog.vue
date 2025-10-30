<template>
  <el-dialog
    :modal="false"
    v-loading="dialogLoading"
    :close-on-click-modal="false"
    title="项目图标"
    @close="handleClose"
    class="iconList"
    width="650px"
    :visible.sync="dialogFormVisible"
  >
    <el-radio-group v-model="icon">
      <el-radio
        v-for="(icon, iconIndex) in iconList"
        :key="iconIndex"
        :label="icon.url"
      >
        <el-image
          style="width: 80px; height: 80px"
          :src="ossPath + icon.url"
          fit="cover"
        ></el-image
      ></el-radio>
    </el-radio-group>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogFormVisible = false">取 消</el-button>
      <el-button type="primary" @click="onConfirmIcon()">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
export default {
  components: {},
  props: ["value"],
  data() {
    return {
      dialogLoading: false,
      dialogFormVisible: true,
      icon: "",
      iconList: [
        {
          url: "ASSP/zzao/zz1.png"
        },
        {
          url: "ASSP/zzao/zz2.png"
        },
        {
          url: "ASSP/zzao/zz3.png"
        },
        {
          url: "ASSP/zzao/zz4.png"
        },
        {
          url: "ASSP/zzao/zz5.png"
        },
        {
          url: "ASSP/zzao/zz6.png"
        },
        {
          url: "ASSP/zzao/zz7.png"
        },
        {
          url: "ASSP/zzao/zz8.png"
        },
        {
          url: "ASSP/zzao/zz9.png"
        },
        {
          url: "ASSP/zzao/zz10.png"
        }
      ]
    };
  },
  created() {
    this.icon = this.value;
  },
  computed: {
    ossPath() {
      return req.getContext().oss;
    }
  },
  methods: {
    onConfirmIcon() {
      this.$emit("returnValue", [{ fullPath: this.icon, name: "项目图标" }]);
      this.handleClose();
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    }
  }
};
</script>
<style lang="scss">
.iconList {
  .el-radio-group {
    display: flex;
    flex-wrap: wrap;
    .el-radio {
      display: flex;
      flex-direction: column-reverse;
      text-align: center;
      flex: 1;
      margin-right: 0;
      margin-left: 15px;
      margin-bottom: 15px;
      .el-radio__input {
        margin-top: 10px;
      }
    }
  }
}
</style>
