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
//补贴督查
import { ref } from 'vue'
import activeItem from './activeItem.vue'
import { ActiveItemType } from './module'
import { getSubsidyList } from '@/api/home'
import { SubsidyListParams, SubsidyListItem } from '@/api/home/module/getType'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'

defineProps<{
  listHeight: string
}>()
const searchText = ref<string>('')
const activeList = ref<ActiveItemType[]>([])

var params: SubsidyListParams = {
  pageNum: 0,
  pageSize: 15,
  type: 0,
  status: 1,
  validityDt: new Date().getTime(),
}
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageNum == 0) {
    activeList.value = []
    params.pageNum = 1
  } else params.pageNum++
  let query = JSON.parse(JSON.stringify(params))
  if (searchText.value) query.activityName = searchText.value
  getSubsidyList(query)
    .then(res => {
      var data = res.rows
      if (data && data.length) {
        if (res.page * res.pageSize >= res.total) finished()
        data.forEach(item => {
          activeList.value.push({
            title: item.activityName,
            statusText: item.isFill === 1 ? '已填报' : '未填报',
            statusClass: item.isFill === 1 ? 'text-sky-500' : 'text-[#FF7F07]',
            classifyName: item.classifyName || '',
            classifyCode: item.classifyCode || '',
            finalFlowDef: item.typeName,
            endDt: item.endDt,
            startDt: item.startDt,
            oriData: JSON.stringify(item),
          })
        })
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
  const data: SubsidyListItem = JSON.parse(oriData)
  const url = `${CURRENT_ENV_PATH.assp}/activityDetail?detailId=${data.id}&instId&processKey=${data.processKey}&formKey=${data.formKey}&name=${data.activityName}&boAlias=${data.boAlias}`
  window.location.href = linkWithToken(url)
}

const MobilePageRef = ref()
const onSearch = (val: string) => {
  searchText.value = val
  MobilePageRef.value.onRefresh()
}
</script>
