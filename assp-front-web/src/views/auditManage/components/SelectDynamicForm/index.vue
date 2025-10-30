<!-- eslint-disable vue/valid-v-for -->
<template>
  <el-dialog
    width="60%"
    title="选择字段"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-row>
      <el-col :span="24">
        <span style="color: red;">*</span>
        <span>异常类型：</span>
        <el-select v-model="type" placeholder="请选择">
          <el-option
            v-for="item in abnormals"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="24" style="margin-top: 20px;">
        <el-checkbox-group
          v-model="selectData"
          size="small"
          @change="checkChange"
        >
          <el-row>
            <el-col :span="6" v-for="it in dynamicHeaders">
              <el-checkbox
                style="margin:0 8px 8px 0"
                :key="it.prop"
                class="span-ellipsis"
                :label="it.prop"
                >{{ it.label }}</el-checkbox
              >
            </el-col>
          </el-row>
        </el-checkbox-group>
      </el-col>
    </el-row>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: {
    dynamicHeaders: {
      type: Array,
      default: () => []
    },
    abnormals: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      type: "",
      selectData: []
    };
  },
  watch: {
    dynamicHeaders(newV, oldV) {
      if (!(newV.length == 0 || JSON.stringify(newV) == JSON.stringify(oldV))) {
        this.selectData = newV.map(it => it.prop);
      }
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
    },
    handleSubmit() {
      if (!this.type && this.type != 0) {
        this.$message.error("请选择异常类型");
        return;
      }
      const selectHeader = this.dynamicHeaders.filter(it =>
        this.selectData.includes(it.prop)
      );
      this.$emit("submit", {
        type: this.type,
        selectHeader
      });
      this.handleClose();
    },
    show() {
      this.dialogVisible = true;
    },
    checkChange() {}
  }
};
</script>
<style lang="postcss" scoped>
.span-ellipsis {
  width: 100%;
  overflow: hidden;
  /* white-space: nowrap;
  text-overflow: ellipsis; */
  display: block;
}
</style>
