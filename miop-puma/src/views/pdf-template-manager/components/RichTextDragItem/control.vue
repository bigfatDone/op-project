<script setup>
import { ref } from 'vue'
import ActiveItemList from '../ActiveItemList/index.vue'
import { useActiveItem } from '../ActiveItemList/useActiveItem'

const visiable = ref(false)
const dialogTitle = ref('')
const editorInst = ref({})

const init = (editor, { title }) => {
  dialogTitle.value = title
  visiable.value = true
  editorInst.value = editor
}

const { insertItem } = useActiveItem(editorInst)

function handleInsertItem(item) {
  insertItem(item)
  visiable.value = false
}
</script>

<template>
  <el-dialog :title="dialogTitle" :visible.sync="visiable">
    <active-item-list @item-click="handleInsertItem"></active-item-list>
  </el-dialog>
</template>
