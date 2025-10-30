<template>
  <van-dialog
    v-model:show="dialogShow"
    title="请选择一个领导代为审批"
    show-cancel-button
    v-if="identityList.length"
    @confirm="onConfirm"
  >
    <van-radio-group v-model="checked">
      <van-radio v-for="(item, index) in identityList" :name="item.id" :key="index">{{
        item.name
      }}</van-radio>
    </van-radio-group>
  </van-dialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { TodoTaskItem } from '@/api/home/module/getType'
import { getToken } from '@/utils/browser'
import { showNotify } from 'vant'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'
const dialogShow = ref<boolean>(false)
const checked = ref<string>('')
const identityList = ref<{ id: string; name: string }[]>([])
const propData = ref<TodoTaskItem>()
const hideProcess: string = 'false'

const onConfirm = () => {
  const row = propData.value
  if (checked.value === '') {
    showNotify({ type: 'warning', message: '请选择代为审批的领导' })
    return
  }
  if (!row) return
  location.href = `${CURRENT_ENV_PATH.assp}/task/${row.id}/${checked.value}?hideProcess=${hideProcess}`
}
const handleTodo = (row: TodoTaskItem) => {
  propData.value = row
  let url = ''
  if (['1'].includes(row.dataType)) {
    const iframeUrl: string = `${CURRENT_ENV_PATH.assp}/flowTask?taskId=${row.taskId}&instId=${row.procInstId}`
    url = iframeUrl
  } else if (['3'].includes(row.dataType)) {
    url = `${CURRENT_ENV_PATH.assp}/appTaskDetailHandle?id=${row.id}&dataId=${row.boId}`
  } else if (['4', '5', '2'].includes(row.dataType)) {
    url = `${CURRENT_ENV_PATH.assp}/insitutionExamine?dataType=${row.dataType}`
  } else if (['6'].includes(row.dataType)) {
    const token = getToken()
    url = `${CURRENT_ENV_PATH.assp}/IframePage/${row.subject}/${encodeURIComponent(
      row.urlApp + '&token=' + token + `&haveHeader=no`
    )}`
  } else if (['8'].includes(row.dataType)) {
    url = `${CURRENT_ENV_PATH.assp}/eleSignatureDetail?detailId=${row.taskId}&formType=firstPai`
  } else {
    if (row.status == 'CLOCKIN') {
      if (window === top) {
        url = `${CURRENT_ENV_PATH.assp}/djsClockin/${row.procInstId}/${row.id}?hideProcess=${hideProcess}`
      } else {
        url = `${CURRENT_ENV_PATH.assp}/djsClockin/${row.procInstId}/${row.id}?hideProcess=${hideProcess}`
      }
    } else if (row.status == 'SHARE' || row.status == 'BACKSHARE') {
      if (!row.identityList) return
      if (row.identityList.length == 1) {
        url = `${CURRENT_ENV_PATH.assp}/task/${row.id}/${row.identityList[0].id}?hideProcess=${hideProcess}`
      } else {
        identityList.value = row.identityList
        dialogShow.value = true
      }
    } else {
      url = `${CURRENT_ENV_PATH.assp}/task/${row.taskId}/0?hideProcess=${hideProcess}`
    }
  }
  window.location.href = linkWithToken(url)
}
defineExpose({ handleTodo })
</script>
