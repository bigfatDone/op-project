<template>
  <div>
    <el-button type="primary" @click="dialogVisible = true" size="small">{{
      buttonTxt
    }}</el-button>
    <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      width="360"
      :close-on-click-modal="false"
      modal
    >
      <div style="font-size:14px;" v-if="tips">{{ tips }}</div>
      <el-input
        type="textarea"
        :autosize="{ minRows: 8, maxRows: 16 }"
        :placeholder="placeholder"
        v-model="mutipleText"
      ></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "mutipleSearchDialog",
  props: {
    title: {
      type: String,
      default: ""
    },
    placeholder: {
      type: String,
      default: ""
    },
    buttonTxt: {
      type: String,
      default: "批量查询"
    },
    tips: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      dialogVisible: false,
      mutipleText: ""
    };
  },
  methods: {
    handleSubmit() {
      this.$emit("submit", this.mutipleText, () => {
        this.dialogVisible = false;
      });
    }
  }
};
</script>
