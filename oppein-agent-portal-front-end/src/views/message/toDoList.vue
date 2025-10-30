<template>
  <PageWarp title="待办列表">
    <PageList class="p-3" @on-get-data="onGetData">
      <MsgItem
        v-for="(item, index) in todoList"
        :title="item.typeName"
        :key="index"
        type="TODO"
        :content="item.subject"
        :time="item.createTime"
        :url="item.urlApp"
        :oriData="JSON.stringify(item)"
        @openDetail="openDetail"
      />
    </PageList>
    <ToDoDetail ref="ToDoDetailRef" />
  </PageWarp>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { getTodoTask } from '@/api/home'
import { TodoTaskItem } from '@/api/home/module/getType'
import MsgItem from './msgItem.vue'
import ToDoDetail from './toDoDetail.vue'
const todoList = ref<TodoTaskItem[]>([])
var pageBean = { pageNo: 0, pageSize: 15 }

const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || pageBean.pageNo == 0) {
    todoList.value = []
    pageBean.pageNo = 1
  } else pageBean.pageNo++
  getTodoTask(pageBean)
    .then(res => {
      if (res.status) {
        var data = res.data
        if (pageBean.pageNo >= data.pages) finished()
        todoList.value = todoList.value.concat(data.records)
      } else finished(2)
    })
    .catch(error => {
      finished(2)
      console.log(error)
    })
    .finally(() => {
      finallyBack()
    })
}
const ToDoDetailRef = ref()
const openDetail = (data: string) => {
  let oriData: TodoTaskItem = JSON.parse(data)
  ToDoDetailRef.value.handleTodo(oriData)
}
</script>
./toDoDetail
