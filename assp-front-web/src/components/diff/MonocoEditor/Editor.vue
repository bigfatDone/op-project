<template>
  <div ref="container" style="height: 100%; width: 100%"></div>
</template>

<script>
import * as monaco from "monaco-editor";
import useControl from "./control";
import { addExtraLib } from "./codeCompletion/form-diy-js";
export default {
  props: {
    value: {
      type: String,
      default: ""
    },
    language: {
      type: String,
      default: ""
    },
    jsonConfig: {
      type: Object,
      default: () => {}
    },
    readOnly: {
      type: Boolean,
      default: false
    },
    extraLib: {
      type: String,
      default: ";"
    }
  },
  data() {
    return {
      monacoEditor: null,
      copyCode: ""
    };
  },
  mounted() {
    this.init();
    setTimeout(() => {
      this.monacoEditor.getAction("editor.action.formatDocument").run();
    }, 500);
  },
  methods: {
    init() {
      if (this.language === "javascript") {
        addExtraLib(monaco, this.extraLib);
      }
      this.monacoEditor = monaco.editor.create(this.$refs.container, {
        value: this.copyCode || this.value,
        language: this.language,
        lineNumbers: "on",
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: this.readOnly,
        theme: "vs-dark"
      });
      this.$emit("editorMounted", this.monacoEditor);
      this.monacoEditor.onDidChangeModelContent(event => {
        //编辑器内容changge事件
        this.copyCode = this.monacoEditor.getValue();
        this.$emit("input", this.monacoEditor.getValue());
      });
    },
    addCustomExtraLib(customStr) {
      addExtraLib(monaco, customStr);
      this.init();
    },
    destroyEditor() {
      this.monacoEditor.dispose();
    },
    refresh() {
      // TODO: 要改成change model
      if (this.monacoEditor) {
        this.destroyEditor();
        setTimeout(() => {
          this.init();
        }, 100);
      }
    },
    format() {
      this.monacoEditor.getAction("editor.action.formatDocument").run();
    },
    setValue(value) {
      const { setValue } = useControl(monaco, this.monacoEditor);
      setValue(value);
    },
    insertText(value) {
      const { insertText } = useControl(monaco, this.monacoEditor);
      insertText(value);
    }
  },
  destroyed() {
    this.destroyEditor();
  }
};
</script>
