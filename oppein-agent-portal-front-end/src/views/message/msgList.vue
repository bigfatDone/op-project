<template>
  <PageWarp title="消息列表">
    <PageList class="p-3" @on-get-data="onGetData">
      <MsgItem
        v-for="(item, index) in msgList"
        :title="item.title"
        :key="index"
        :content="item.content"
        :time="dayjs(item.lastUpdateDt).format('YYYY-MM-DD HH:mm')"
        :oriData="JSON.stringify(item)"
        @openDetail="openDetail"
      />
    </PageList>
  </PageWarp>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useUserStore } from '@/store/modules/user'
import MsgItem from './msgItem.vue'
import { getMessageList } from '@/api/home'
import { MessageItem, MessageParam } from '@/api/home/module/getType'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

var params: MessageParam = {
  pageNo: 0,
  pageSize: 15,
  msgStatus: 'NEW',
  sysPlatformList: ['ASSP', 'CSP', 'CSMS_ORDER', 'TRAIN'],
}
const msgList = ref<MessageItem[]>([])

const userStore = useUserStore()
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageNo == 0) {
    msgList.value = []
    params.pageNo = 1
  } else params.pageNo++
  getMessageList(params, userStore.userInfo?.id ?? '')
    .then(res => {
      if (res.status) {
        var data = res.data
        if (params.pageNo >= data.pages) finished()
        msgList.value = msgList.value.concat(data.records)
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
const router = useRouter()
const openDetail = (data: string) => {
  // let oriData: MessageItem = JSON.parse(data)
  // console.log(oriData)
  router.push({ path: '/msgDetail', query: { data } })
}
</script>
