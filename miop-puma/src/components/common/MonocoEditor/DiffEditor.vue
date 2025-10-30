<template>
  <div ref="container" style="height: 100%; width: 100%"></div>
</template>
<script>
import * as monaco from 'monaco-editor'
import useControl from './control'
import { ref, onMounted, defineComponent } from 'vue'
export default defineComponent({
  props: {
    original: {
      type: String,
      default: '',
    },
    value: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: '',
    },
    jsonConfig: {
      type: Object,
      default: () => {},
    },
    readOnly: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { emit }) {
    const monacoEditor = ref(null)
    const container = ref(null)
    const navi = ref(null)

    onMounted(() => {
      init()
    })

    const init = () => {
      monacoEditor.value = monaco.editor.createDiffEditor(container.value, {
        lineNumbers: 'on',
        enableSplitViewResizing: true,
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: props.readOnly,
        theme: 'vs-dark',
      })

      monacoEditor.value.setModel({
        original: monaco.editor.createModel(props.original, props.language),
        modified: monaco.editor.createModel(props.value, props.language),
      })
      navi.value = monaco.editor.createDiffNavigator(monacoEditor.value, {
        followsCaret: true, // resets the navigator state when the user selects something in the editor
        ignoreCharChanges: true, // jump from line to line
      })

      const model = monacoEditor.value.getModel()
      const modifyModel = model.modified
      modifyModel.onDidChangeContent((event) => {
        emit('input', modifyModel.getValue())
      })
      emit('editorMounted', monacoEditor.value)
    }
    const destroyEditor = () => {
      monacoEditor.value.dispose()
    }
    const refresh = () => {
      // TODO: 要改成change model
      if (monacoEditor.value) {
        destroyEditor()
        setTimeout(() => {
          init()
        }, 100)
      }
    }

    const next = () => {
      navi.value.next()
    }
    const previous = () => {
      navi.value.previous()
    }

    const { setValue, insertText } = useControl(monaco, monacoEditor)
    return {
      monacoEditor,
      container,

      destroyEditor,
      refresh,
      setValue,
      insertText,
      next,
      previous,
    }
  },
  destroyed() {
    this.destroyEditor()
  },
})
</script>
