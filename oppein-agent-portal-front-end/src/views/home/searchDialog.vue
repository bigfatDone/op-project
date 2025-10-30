<template>
  <van-popup v-model:show="isShow" position="top" class="max-pw h-full !left-auto">
    <div class="px-1 py-3">
      <van-search
        v-model="searchValue"
        show-action
        shape="round"
        placeholder="输入应用名称关键字"
        @search="onSearch"
        @cancel="onCancel"
      />
    </div>
    <searchCustomerService :searchValue="searchValue"></searchCustomerService>
    <div class="px-4 mb-8" v-if="!searchValue">
      <div class="flex">
        <div class="title">历史记录</div>
        <van-icon class="ml-auto" size="20" name="delete-o" @click="searchStore.resetHistory" />
      </div>
      <div class="flex flex-wrap gap-4 pt-4 pb-9 border-b border-solid border-slate-100">
        <div
          :op-collect-id="TRACK_EVENT.HISTORY_SEARCH"
          class="words"
          @click="handleClick(item)"
          v-for="(item, index) in searchStore.historys"
          :key="index"
        >
          {{ item }}
        </div>
      </div>
    </div>
    <div class="px-4" v-if="!searchValue">
      <div class="title">热门搜索</div>
      <div class="flex flex-wrap gap-4 pt-4">
        <div
          :op-collect-id="TRACK_EVENT.HOT_SEARCH"
          class="words"
          @click="handleClick(item)"
          v-for="(item, index) in searchStore.hotList"
          :key="index"
        >
          {{ item }}
        </div>
      </div>
    </div>
    <div class="px-4 mb-8" v-if="appList.length > 0">
      <div class="title">应用</div>
      <div class="grid grid-cols-4 gap-3 pt-4">
        <AppItem v-for="(appItem, index) in appList" :key="index" :appInfo="appItem" />
      </div>
    </div>
    <div class="px-4 mb-8" v-if="intelAppList.length > 0">
      <div class="title">智能应用</div>
      <div>
        <IntelAppItem v-for="item of intelAppList" :item="item" :key="item.name" />
      </div>
    </div>
    <div class="px-4 mb-8" v-if="activeList.length > 0">
      <div class="title">可报活动</div>
      <div>
        <activeItem
          v-for="(item, index) in activeList"
          :data="item"
          :key="index"
          @openDetail="openDetail"
        />
        <van-loading size="24px" vertical v-if="activeItemLoading">活动查询中...</van-loading>
      </div>
    </div>
  </van-popup>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import { TRACK_EVENT, useTrack } from '@/composables/useTrack'
import { useSearch } from '@/store/modules/search'
import { AppInfo } from '@/composables/useLinkToApp'
const searchStore = useSearch()
import AppItem from './appItem.vue'
import IntelAppItem from './intelAppItem.vue'
import activeItem from '@/views/activity/activeItem.vue'
import { activitySearch } from '@/api/home'
import { ActiveItemType } from '@/views/activity/module'
import { ActivityCommonItem } from '@/api/home/module/getType'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { linkWithToken } from '@/utils/url'
import searchCustomerService from './searchCustomerService.vue'

const isShow = ref<boolean>(false)
const activeList = ref<ActiveItemType[]>([])
let activeItemLoading = ref<boolean>(false)
function openDialog() {
  isShow.value = true
}
function onCancel() {
  isShow.value = false
}

const searchValue = ref<string>('')
const appList = ref<AppInfo[]>([])
// 智能模式app
const intelAppList = ref<any[]>([])

const { trackCustomer } = useTrack()
function onSearch(value: string) {
  appList.value = searchStore.searchApp(value) as any
  intelAppList.value = searchStore.searchIntelApp(value)
  trackCustomer('SEARCH_APP', 'SEARCH_APP', { searchValue: value })
}
function handleClick(str: string) {
  searchValue.value = str
  onSearch(str)
  getActivit()
}
function getActivit() {
  activeList.value = []
  activeItemLoading.value = true
  activitySearch({ searchKey: searchValue.value }).then(res => {
    if (res.status) {
      res.data.forEach((item: { sourceJson: string }) => {
        let data = JSON.parse(item.sourceJson)
        activeList.value.push({
          title: data.activityName,
          statusText: data.isFill === 1 ? '已填报' : '未填报',
          statusClass: data.isFill === 1 ? 'text-sky-500' : 'text-[#FF7F07]',
          classifyName: data.classifyName,
          classifyCode: data.classifyCode,
          finalFlowDef: data.processName,
          endDt: data.endDt,
          startDt: data.startDt,
          oriData: JSON.stringify(data),
        })
      })
      activeItemLoading.value = false
    }
  })
}
const openDetail = (oriData: string) => {
  const data: ActivityCommonItem = JSON.parse(oriData)
  const url = `${CURRENT_ENV_PATH.assp}/activityDetail?detailId=${data.id}&formKey=${data.formKey}&boAlias=${data.boAlias}&processKey=${data.processKey}&name=${data.activityName}`
  window.location.href = linkWithToken(url)
}
defineExpose({ openDialog })
</script>
<style lang="postcss" scoped>
.words {
  @apply px-2 leading-6 min-w-[20%]  bg-cyan-50 text-sm text-center truncate;
}
.title {
  @apply text-black font-bold;
}
</style>
