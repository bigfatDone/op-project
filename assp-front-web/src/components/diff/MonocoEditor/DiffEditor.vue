<template>
  <div ref="container" style="height: 100%; width: 100%"></div>
</template>

<script>
import * as monaco from "monaco-editor";
import useControl from "./control";
import { addExtraLib } from "./codeCompletion/form-diy-js";
export default {
  props: {
    original: {
      type: String,
      default: '',
    },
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
      monacoEditor: {},
      navi: {},
      copyCode: ""
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.monacoEditor.value = monaco.editor.createDiffEditor(this.$refs.container, {
        lineNumbers: "on",
        enableSplitViewResizing: true,
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: this.readOnly,
        theme: "vs-dark",
      });
      this.monacoEditor.value.setModel({
        original: monaco.editor.createModel(this.original, this.language),
        modified: monaco.editor.createModel(this.value, this.language),
      });
      this.navi.value = monaco.editor.createDiffNavigator(this.monacoEditor.value, {
        followsCaret: true, // resets the navigator state when the user selects something in the editor
        ignoreCharChanges: true, // jump from line to line
      });
      this.$emit("editorMounted", this.monacoEditor.value);
    },
    addCustomExtraLib(customStr) {
      addExtraLib(monaco, customStr);
      this.init();
    },
    destroyEditor() {
      this.monacoEditor.value.dispose();
    },
    refresh() {
      // TODO: 要改成change model
      if (this.monacoEditor.value) {
        this.destroyEditor();
        setTimeout(() => {
          this.init();
        }, 100);
      }
    },
    next() {
      this.navi.value.next();
    },
    previous() {
      this.navi.value.previous();
    },
    format() {
      this.monacoEditor.value.getAction("editor.action.formatDocument").run();
    },
    setValue() {
      const { setValue } = useControl(this.monaco, this.monacoEditor);
      return setValue;
    },
    insertText() {
      const { insertText } = useControl(this.monaco, this.monacoEditor);
      return insertText;
    }
  },
  destroyed() {
    this.destroyEditor();
  }
};
</script>
