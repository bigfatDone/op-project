<template>
  <el-dialog
    v-if="isDialog"
    width="1040px"
    top="8vh"
    title="编辑脚本"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <codemirror
      ref="mycode2"
      v-model="dialogValue"
      :options="options"
      class="dialog_code"
      :id="id"
    ></codemirror>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <el-button type="primary" @click="handleUpdate">保 存</el-button>
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
  <codemirror
    v-else
    ref="mycode2"
    v-model="inputVal"
    :options="options"
    :class="className"
    :id="id"
  ></codemirror>
</template>
<script>
import { codemirror } from "vue-codemirror";
require("codemirror/mode/python/python.js");
require("codemirror/addon/fold/foldcode.js");
require("codemirror/addon/fold/foldgutter.js");
require("codemirror/addon/fold/brace-fold.js");
require("codemirror/addon/fold/xml-fold.js");
require("codemirror/addon/fold/indent-fold.js");
require("codemirror/addon/fold/markdown-fold.js");
require("codemirror/addon/fold/comment-fold.js");

export default {
  props: {
    id: { type: String, required: true },
    className: {
      type: String,
      default: "code"
    },
    isDialog: {
      type: Boolean,
      default: false
    },
    options: {
      typs: Object,
      default: () => {
        return {
          showCursorWhenSelecting: true,
          value: "",
          mode: "javascript",
          readOnly: false,
          smartIndent: true,
          tabSize: 2,
          theme: "base16-light",
          lineNumbers: true,
          line: true,
          autofocus: true,
          inputStyle: "textarea"
        };
      }
    },
    updateData: Function
  },
  components: {
    codemirror
  },
  computed: {
    inputVal: {
      get: function () {
        return this.value;
      },
      set: function (val) {
        this.$emit("input", val);
      }
    }
  },
  data() {
    return {
      dialogValue: "",
      dialogVisible: false
    };
  },
  methods: {
    openDialog(value) {
      this.dialogValue = value;
      this.dialogVisible = true;
    },
    handleUpdate() {
      this.updateData(this.dialogValue);
      this.handleClose();
    },
    handleClose() {
      this.dialogValue = "";
      this.dialogVisible = false;
    }
  }
};
</script>
<style scoped>
.code >>> .CodeMirror {
  font-family: monospace;
  height: 100px !important;
  line-height: 16px;
}
.dialog_code >>> .CodeMirror {
  font-family: monospace;
  height: 500px !important;
  line-height: 16px;
}
</style>
