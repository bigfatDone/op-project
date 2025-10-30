<template>
  <div>
    <van-search
      v-model="searchText"
      shape="round"
      @search="onSearch"
      placeholder="请输入活动名称"
    />
    <PageList class="p-3" @on-get-data="onGetData" ref="MobilePageRef" :warpStyle="listHeight">
      <activeItem
        v-for="(item, index) in activeList"
        :data="item"
        :key="index"
        @openDetail="openDetail"
      />
    </PageList>
  </div>
</template>
<script lang="ts" setup>
//征订
import { ref } from 'vue'
import activeItem from './activeItem.vue'
import { ActiveItemType } from './module'
import { activityInstancePage } from '@/api/home'
import { ActivityInstanceParams, ActivityInstanceItem } from '@/api/home/module/getType'
import dayjs from 'dayjs'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'

defineProps<{
  listHeight: string
}>()
const searchText = ref<string>('')
const activeList = ref<ActiveItemType[]>([])

var params: ActivityInstanceParams = {
  activityStatus: 1,
  pageNo: 0,
  pageSize: 15,
}
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageNo == 0) {
    activeList.value = []
    params.pageNo = 1
  } else params.pageNo++
  let query = JSON.parse(JSON.stringify(params))
  if (searchText.value) query.activitySearchKey = searchText.value
  activityInstancePage(query)
    .then(res => {
      if (res.status) {
        var data = res.data
        if (data.current >= data.pages) finished()
        if (data.records && data.records.length) {
          data.records.forEach(item => {
            activeList.value.push({
              title: item.name,
              statusText: item.applyStatusName,
              statusClass: item.applyStatus === 0 ? 'text-[#FF7F07]' : 'text-sky-500',
              classifyName: item.belongMarketClassifyName,
              classifyCode: '',
              finalFlowDef: item.activityTypeName,
              endDt: dayjs(item.endDt).format('YYYY-MM-DD HH:mm'),
              startDt: dayjs(item.startDt).format('YYYY-MM-DD HH:mm'),
              oriData: JSON.stringify(item),
            })
          })
        }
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
const openDetail = (oriData: string) => {
  const data: ActivityInstanceItem = JSON.parse(oriData)
  const url = `${CURRENT_ENV_PATH.assp}/applicationForm?id=${data.id}`
  window.location.href = linkWithToken(url)
}

const MobilePageRef = ref()
const onSearch = (val: string) => {
  searchText.value = val
  MobilePageRef.value.onRefresh()
}
</script>
