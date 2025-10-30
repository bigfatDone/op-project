<template>
  <div class="h-full">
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
//营销补贴
import { ref } from 'vue'
import activeItem from './activeItem.vue'
import { ActiveItemType } from './module'
import { getSubsidiesActivity } from '@/api/home'
import { SubsidiesActivityParams, SubsidiesActivityItem } from '@/api/home/module/getType'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'

const props = defineProps<{
  marketClassifyCodes: string[]
  marketClassifyKeys: {
    [x: string]: string
  }
  listHeight: string
}>()
const searchText = ref<string>('')
const activeList = ref<ActiveItemType[]>([])

var params: SubsidiesActivityParams = {
  classifyList: props.marketClassifyCodes,
  pageBean: {
    page: 0,
    pageSize: 15,
  },
}
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageBean.page == 0) {
    activeList.value = []
    params.pageBean.page = 1
  } else params.pageBean.page++
  let query = JSON.parse(JSON.stringify(params))
  if (searchText.value) query.searchKey = searchText.value
  getSubsidiesActivity(query)
    .then(res => {
      if (res.status) {
        var data = res.data
        if (data.page * data.pageSize >= data.total) finished()
        if (data.rows && data.rows.length) {
          data.rows.forEach(item => {
            activeList.value.push({
              title: item.activityName,
              statusText: item.isFill === 1 ? '已填报' : '未填报',
              statusClass: item.isFill === 1 ? 'text-sky-500' : 'text-[#FF7F07]',
              classifyName:
                props.marketClassifyKeys[item.flowClassifyCode] || item.mainProject.classifyName,
              classifyCode: item.flowClassifyCode,
              finalFlowDef: item.mainProject.typeName,
              endDt: item.endDt,
              startDt: item.startDt,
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
  const data: SubsidiesActivityItem = JSON.parse(oriData)
  const url = `${CURRENT_ENV_PATH.assp}/marketActivityDetail?detailId=${data.id}&formKey=jtyxbthd&boAlias=yxhdjbxx&name=${data.activityName}`
  window.location.href = linkWithToken(url)
}

const MobilePageRef = ref()
const onSearch = (val: string) => {
  searchText.value = val
  MobilePageRef.value.onRefresh()
}
</script>
