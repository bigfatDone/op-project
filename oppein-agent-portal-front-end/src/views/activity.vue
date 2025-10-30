<template>
  <PageWarp title="可报活动">
    <template #right>
      <div class="break-normal ml-[-46px] pt-1" style="width: 70px" @click="toReport">填报记录</div>
    </template>
    <van-tabs
      v-model:active="active"
      @click-tab="onClickTab"
      class="h-full"
      title-active-color="rgb(20 184 166)"
      color="rgb(20 184 166)"
    >
      <van-tab title="营销补贴">
        <Subsidies
          v-if="active === 0 && marketClassifyCodes.length"
          :marketClassifyCodes="marketClassifyCodes"
          :marketClassifyKeys="marketClassifyKeys"
          :listHeight="listHeight"
        />
        <van-empty v-else image="error" class="bg-white" description="无权限" />
      </van-tab>
      <van-tab title="整装稽核/申报">
        <Declaration
          v-if="active === 1 && marketClassifyCodes.length"
          :marketClassifyCodes="marketClassifyCodes"
          :listHeight="listHeight"
        />
        <van-empty v-else image="error" class="bg-white" description="无权限" />
      </van-tab>
      <van-tab title="促销物料">
        <Materials
          v-if="active === 2 && marketClassifyCodes.length"
          :listHeight="listHeight"
          :marketClassifyCodes="marketClassifyCodes"
        />
        <van-empty v-else image="error" class="bg-white" description="无权限" />
      </van-tab>
      <van-tab title="征订">
        <Subscriptions v-if="active === 3" :listHeight="listHeight" />
      </van-tab>
      <van-tab title="补贴督查">
        <Supervision v-if="active === 4" :listHeight="listHeight" />
      </van-tab>
      <van-tab title="申报填报">
        <Application
          v-if="active === 5 && marketClassifyCodes.length"
          :marketClassifyCodes="marketClassifyCodes"
          :listHeight="listHeight"
        />
        <van-empty v-else image="error" class="bg-white" description="无权限" />
      </van-tab>
      <van-tab title="设计师等级" v-if="false">
        <div class="p-3">
          <div @click="openDesignerApply" class="box-warp py-3 px-4 text-sm">
            <div class="flex justify-between">
              <div class="text-base font-bold flex-1 items-center break-all">
                设计师等级调整申请
              </div>
              <div class="ml-2 leading-6">
                <van-icon name="arrow" class="cols-span-1 cursor-pointer" size="20" />
              </div>
            </div>
          </div>
        </div>
      </van-tab>
    </van-tabs>
  </PageWarp>
</template>
<script lang="ts" setup>
import { ref, onBeforeMount, computed } from 'vue'
import Application from './activity/application.vue'
import Declaration from './activity/declaration.vue'
import Materials from './activity/materials.vue'
import Subscriptions from './activity/subscriptions.vue'
import Subsidies from './activity/subsidies.vue'
import Supervision from './activity/supervision.vue'
import { getOrgBelongMarketClassifyByOrgId } from '@/api/login'
import { MarketClassify } from '@/api/login/module/getUserInfo'
// import { useUserStore } from '@/store/modules/user'

const active = ref<number>(0)
const marketClassifys = ref<MarketClassify[]>([])
const marketClassifyCodes = ref<string[]>([])
const marketClassifyKeys = ref<{
  [x: string]: string
}>({})

const listHeight = computed(() => {
  return `height:${(window.innerHeight - 152).toString()}px`
})

async function getOrgBelongMarketClassify() {
  const res = await getOrgBelongMarketClassifyByOrgId()
  if (res.status) {
    marketClassifys.value = res.data
    res.data.forEach(item => {
      marketClassifyCodes.value.push(item.orgBelongMarketClassify)
      if (typeof item.orgBelongMarketClassify === 'string')
        marketClassifyKeys.value[item.orgBelongMarketClassify] = item.orgBelongMarketClassifyName
    })
  }
}
// const userStore = useUserStore()
const asspUrl = import.meta.env.VITE_ASSP_URL
function toReport() {
  location.href = `${asspUrl}/marketSubsidyReport`
}
function openDesignerApply() {
  location.href = `${asspUrl}/marketActivityFill?flowKey=ZDSJSDJTZ&name=终端设计师等级调整`
}
function onClickTab() {
  sessionStorage.setItem('activityTab', active.value.toString())
}
onBeforeMount(() => {
  getOrgBelongMarketClassify()
  const tab = sessionStorage.getItem('activityTab')
  if (tab) {
    active.value = Number(tab)
  }
})
</script>
