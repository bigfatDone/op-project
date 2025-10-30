<template>
  <div class="monaco" :style="{height}" ref="monacoEditor" v-loading="loading"></div>
</template>

<script>
import { loadMonaco } from '@/components/util';

export default {
  name: 'MonacoEditor',
  props: {
    value: String,
    language: String,
    readOnly: {
      type: Boolean,
      default: false,
    },
    height: {
      type: String,
      default: '100vh',
    },
    isShowDiff: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      Monaco: null,
      loading: false,
      navigate: null,
      monacoEditor: null,
      monaco: null,
    };
  },
  watch: {
    value: {
      deep: true,
      handler: function (val) {
        // this.updateContent(val)
      }
    }
  },
  methods: {
    updateContent(str) {
      this.Monaco && this.Monaco.setValue(str)
    },
    init(original, modified) {
      const loading = this.__Loading();
      if (this.isShowDiff) {
        loadMonaco((monaco) => {
          if (!this.monacoEditor) {
            this.monaco = monaco;
            this.monacoEditor = monaco.editor.createDiffEditor(this.$refs.monacoEditor, {
              lineNumbers: 'on',
              enableSplitViewResizing: true,
              roundedSelection: false,
              scrollBeyondLastLine: false,
              readOnly: false,
              theme: 'vs-dark',
            });
          }
          this.monacoEditor.setModel({
            original: this.monaco.editor.createModel(original, this.language),
            modified: this.monaco.editor.createModel(modified, this.language),
          });
          this.navigate = this.monaco.editor.createDiffNavigator(this.monacoEditor, {
            followsCaret: true, // resets the navigator state when the user selects something in the editor
            ignoreCharChanges: true, // jump from line to line
          });
          loading.close();
        });
      } else {
        loadMonaco((monaco) => {
          this.loading = true;
          this.monaco = monaco;
          monaco.editor.onDidCreateModel((codeEditor) => {
            this.loading = false;
          });
          this.Monaco = monaco.editor.create(this.$refs.monacoEditor, {
            value: this.value,
            language: this.language,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: this.readOnly,
            theme: 'vs-dark',
          });
          loading.close();
          this.Monaco.onDidChangeModelContent((e) => {
            setTimeout(() => {
              this.$emit('input', this.Monaco.getValue())
            }, 300)
          });
        });
      }
    },
    setOriginal(original, modified) {
      if (!this.monacoEditor || !this.monaco) return;
      this.monacoEditor.setModel({
        original: this.monaco.editor.createModel(original, this.language),
        modified: this.monaco.editor.createModel(modified, this.language),
      });
    },
    getModifiedValue() {
      if (!this.monacoEditor || !this.monaco) return false;
      return this.monacoEditor.getModifiedEditor().getValue();
    },
    next() {
      this.navigate && this.navigate.next();
    },
    previous() {
      this.navigate && this.navigate.previous();
    },
    insertText(text) {
      const line = this.Monaco.getPosition()
      const range = new this.monaco.Range(line.lineNumber, line.column, line.lineNumber, line.column)
      const options = {
        range: range,
        text: text,
        forceMoveMarkers: true,
      }
      this.Monaco.executeEdits('my-source', [options])
    }
  },
};
</script>

<style scoped>
.monaco{
  border: solid 1px #ededed;
  text-align: left;
  border-radius: 8px;
  overflow: hidden;
}
</style>
