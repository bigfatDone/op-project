<template>
  <div ref="container" style="height: 100%; width: 100%"></div>
</template>
<script>
import * as monaco from 'monaco-editor'
import useControl from './control'
import { addExtraLib } from './codeCompletion/form-diy-js'
import { ref, onMounted, defineComponent } from 'vue'
export default defineComponent({
  props: {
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
    extraLib: {
      type: String,
      default: ';',
    },
  },
  setup(props, { emit }) {
    const monacoEditor = ref(null)
    const container = ref(null)
    const copyCode = ref('')

    onMounted(() => {
      init()
      setTimeout(() => {
        monacoEditor.value.getAction('editor.action.formatDocument').run()
      }, 500)
    })

    const addCustomExtraLib = (customStr) => {
      addExtraLib(monaco, customStr)
      init()
    }

    const init = () => {
      if (props.language === 'javascript') {
        addExtraLib(monaco, props.extraLib)
      }
      monacoEditor.value = monaco.editor.create(container.value, {
        value: copyCode.value || props.value,
        language: props.language,
        lineNumbers: 'on',
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: props.readOnly,
        theme: 'vs-dark',
      })
      emit('editorMounted', monacoEditor.value)
      monacoEditor.value.onDidChangeModelContent((event) => {
        //编辑器内容changge事件
        copyCode.value = monacoEditor.value.getValue()
        emit('input', monacoEditor.value.getValue())
      })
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
    const format = () => {
      monacoEditor.value.getAction('editor.action.formatDocument').run()
    }

    const { setValue, insertText } = useControl(monaco, monacoEditor)
    return {
      monacoEditor,
      container,
      copyCode,

      destroyEditor,
      refresh,
      setValue,
      insertText,
      addCustomExtraLib,
      format,
    }
  },
  destroyed() {
    this.destroyEditor()
  },
})
</script>
