<template>
  <div>
    <van-search
      v-model="searchText"
      shape="round"
      placeholder="请输入活动名称"
      @search="onSearch"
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
//稽核申报
import { ref } from 'vue'
import activeItem from './activeItem.vue'
import { ActiveItemType } from './module'
import { getActivityCommon } from '@/api/home'
import { ActivityCommonParams, ActivityCommonItem } from '@/api/home/module/getType'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'

const props = defineProps<{
  marketClassifyCodes: string[]
  listHeight: string
}>()

const searchText = ref<string>('')
const activeList = ref<ActiveItemType[]>([])

var params: ActivityCommonParams = {
  pageNum: 0,
  pageSize: 15,
  classifyCodes: props.marketClassifyCodes,
  status: 1,
  processKeyList: [
    'OPYGCXWLTBLC',
    'OPCGCXWLTBLC',
    'OPDJGCXWLTBLC',
    'OPMMCXWLTBLC',
    'GADSYBCXWLTZBLC',
    'OBLCXWLTZBLC',
  ],
}
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageNum == 0) {
    activeList.value = []
    params.pageNum = 1
  } else params.pageNum++
  let query: ActivityCommonParams = JSON.parse(JSON.stringify(params))
  if (searchText.value) query.activityName = searchText.value
  getActivityCommon(query)
    .then(res => {
      var data = res.rows
      if (res.page * res.pageSize >= res.total) finished()
      if (data && data.length) {
        data.forEach(item => {
          activeList.value.push({
            title: item.activityName,
            statusText: item.isFill === 1 ? '已填报' : '未填报',
            statusClass: item.isFill === 1 ? 'text-sky-500' : 'text-[#FF7F07]',
            classifyName: item.classifyName,
            classifyCode: item.classifyCode,
            finalFlowDef: item.processName,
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
  var data: ActivityCommonItem = JSON.parse(oriData)
  const url = `${CURRENT_ENV_PATH.assp}/activityDetail?detailId=${data.id}&formKey=${data.formKey}&boAlias=${data.boAlias}&processKey=${data.processKey}&name=${data.activityName}`
  window.location.href = linkWithToken(url)
}

const MobilePageRef = ref()
const onSearch = (val: string) => {
  searchText.value = val
  MobilePageRef.value.onRefresh()
}
</script>
