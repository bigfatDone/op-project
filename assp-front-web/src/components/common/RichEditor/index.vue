<template>
  <el-tabs v-model="activeName" @tab-click="handleTabClick">
    <el-tab-pane label="富文本" name="richtext">
      <vue-editor v-model="inputVal" :config="editorConfig"></vue-editor>
    </el-tab-pane>
    <el-tab-pane label="代码模式" name="code" :lazy="true">
      <div class="w-full h-80">
        <MonacoEditor
          v-model="inputVal"
          language="html"
          ref="codeEditor"
        ></MonacoEditor>
      </div>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import { VueEditor, Quill } from "vue2-editor";
import MonacoEditor from "@/components/common/MonocoEditor";
export default {
  components: {
    VueEditor,
    MonacoEditor
  },
  name: "ht-ueditor",
  props: {
    config: {
      type: Object,
      default() {
        return {};
      }
    },
    value: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      defaultConfig: {},
      activeName: "richtext"
    };
  },
  computed: {
    inputVal: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    },
    editorConfig: function() {
      return { ...this.defaultConfig, ...this.config };
    }
  },
  methods: {
    handleTabClick(inst) {
      if (this.$refs.codeEditor && inst.name === "code") {
        this.$refs.codeEditor.setValue(this.inputVal);
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
