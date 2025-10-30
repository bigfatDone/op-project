<template>
  <div class="py-2 flex w-full" @click="openDetail">
    <div
      :class="`w-15 h-15 pt-1 text-center text-white text-xs rounded mr-4 bg-gradient-to-b ${activeType} flex-shrink-0`"
    >
      <i :class="`${icon} iconfont inline-block text-3xl`"></i>
      <div class="leading-5">{{ activityName }}</div>
    </div>
    <div class="flex-1 overflow-hidden">
      <div class="truncate">
        {{ activeItem.activityName }}
      </div>
      <div class="my-1 px-2 leading-6 text-[#69BA8C] inline-block rounded bg-[#D8F3E4] text-[13px]">
        {{ activityName }}
      </div>
      <div class="truncate text-slate-500 text-sm">截止：{{ activeItem.endDt }}</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import {
  AppActivityItem,
  ActivityCommonItem,
  MaterialsItem,
  MaterialsItemExtendInfo,
} from '@/api/home/module/getType'
import CURRENT_ENV_PATH from '@/utils/http/baseUrl'
import { activityTypes, collectionUrl } from '../activity/module'
import { getToken } from '@/utils/browser'
import { showNotify } from 'vant'
import { linkWithToken } from '@/utils/url'

//icon-butieshenbao
const props = defineProps<{
  activeItem: AppActivityItem
}>()
const icon = computed(() => {
  return props.activeItem.activityType === 'COMMON' ? 'icon-shenpi' : 'icon-butieshenbao'
})

const activityColors: {
  [x: string]: string
} = {
  SUBSIDIES: 'from-[#94DCF5] to-[#5BB6E8]',
  COMMON: 'from-[#F6CBA1] to-[#EA9C68]',
  COLLECTION: 'from-[#F6A1AF] to-[#EA6877]',
  ASSP_COLLECTION: 'from-[#F6A1AF] to-[#EA6877]',
}
const activeType = computed(() => {
  return activityColors[props.activeItem.activityType]
})

const activityName = computed(() => {
  return activityTypes[props.activeItem.activityType]
})

// const commonProcess: {
//   [x: string]: [string, string]
// } = {
//   'OP-YG0': ['yjjzzgjh', 'yjjzzgsb'],
//   'OP-CG0': ['desybyjjzzgjh', 'desybyjzzsb'],
//   'OP-DJG1': ['dssybyjzzjh', 'dssybyjzzsb'],
// }
const openDetail = () => {
  let data = props.activeItem
  let _path: string = ''
  if (data.activityType === 'SUBSIDIES') {
    _path = `${CURRENT_ENV_PATH.assp}/marketActivityDetail?detailId=${data.activityId}&formKey=jtyxbthd&boAlias=yxhdjbxx&name=${data.activityName}`
  } else if (data.activityType === 'COMMON') {
    let detail: ActivityCommonItem = JSON.parse(data.sourceJson)
    _path = `${CURRENT_ENV_PATH.assp}/activityDetail?detailId=${data.activityId}&formKey=bttbhd&boAlias=yxhdjbxx&processKey=${detail.processKey}&name=${data.activityName}`
  } else if (data.activityType === 'COLLECTION') {
    if (!data.orgBelongMarketClassify) {
      showNotify({ type: 'warning', message: '跳转失败，请联系管理员' })
      return
    }
    const token = getToken()
    let detail: MaterialsItem = JSON.parse(data.sourceJson)
    let extendInfo: MaterialsItemExtendInfo = JSON.parse(detail.extendInfo)
    _path = `${CURRENT_ENV_PATH.oppeinH5}${collectionUrl[data.orgBelongMarketClassify]}?detailId=${
      data.activityId
    }&definitionId=${extendInfo.definitionId}&t=${new Date().getTime()}&token=${token}&fromH5=yes`
  } else if (data.activityType === 'ASSP_COLLECTION') {
    let detail: ActivityCommonItem = JSON.parse(data.sourceJson)
    _path = `${CURRENT_ENV_PATH.assp}/activityDetail?detailId=${data.activityId}&formKey=bttbhd&boAlias=yxhdjbxx&processKey=${detail.processKey}&name=${data.activityName}`
  }
  if (_path !== '') location.href = linkWithToken(_path)
}
</script>
