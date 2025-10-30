<script setup>
import { computed, ref } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { Message } from 'element-ui'
import { useClipboard } from '@vueuse/core'
import { ACTIVE_ITEM, EVENT_TYPE } from './components/RichTextDragItem/boot'

import ActiveItemList from './components/ActiveItemList/index.vue'
import { useActiveItem } from './components/ActiveItemList/useActiveItem'

const currentEditor = ref({})
const mode = 'default'
const editorConfig = { placeholder: '请输入内容...' }
const toolbarConfig = {
  // hoverbarKeys: {
  //   index: 1,
  //   keys: [ACTIVE_ITEM],
  // },
}
const html = ref('<p>hello</p>')
function handleCreate(editor) {
  currentEditor.value = Object.seal(editor) // 一定要用 Object.seal() ，否则会报错
  currentEditor.value.on(EVENT_TYPE.ACTIVE_ITEM_CLICK, (item) => {
    console.log(EVENT_TYPE.ACTIVE_ITEM_CLICK, item)
    html.value = changeItem(item)
  })
}

const { copy } = useClipboard({ source: html })
function handleCopy() {
  copy(html.value)
  Message.success('复制成功')
}

const textFragment = computed(() => {
  const textDom = document.createElement('template')
  textDom.innerHTML = html.value
  return textDom
})

const { insertItem, changeItem } = useActiveItem(currentEditor, textFragment)
</script>

<template>
  <div class="flex w-full">
    <div style="border: 1px solid #ccc; width: 892.5px" class="flex-shrink-0">
      <active-item-list @item-click="insertItem"></active-item-list>
      <Toolbar
        style="border-bottom: 1px solid #ccc"
        :editor="currentEditor"
        :defaultConfig="toolbarConfig"
        :mode="mode"
      />
      <Editor
        class="bg-blue-200"
        style="height: 500px; overflow-y: hidden"
        v-model="html"
        :defaultConfig="editorConfig"
        :mode="mode"
        @onCreated="handleCreate"
      />
    </div>
    <div class="p-4 overflow-hidden">
      <div>
        <el-button @click="handleCopy">复制</el-button>
      </div>
      <p class="break-all">{{ html }}</p>
    </div>
  </div>
</template>
