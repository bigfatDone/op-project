<template>
  <div class="pt-2 my_van_tabs">
    <van-tabs
      v-model:active="lifeCycle"
      class="px-0"
      background="none"
      sticky
      @click-tab="handleClickTab"
      animated
      ellipsis
      title-active-color="rgb(20 184 166)"
      color="rgb(20 184 166)"
      line-height="2px"
    >
      <van-tab title="新商加盟" :name="MARKET_LIFE_CYCLE.JOIN" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.JOIN]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
      <van-tab title="新开店面" :name="MARKET_LIFE_CYCLE.OPEN_SHOP" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.OPEN_SHOP]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
      <van-tab title="经销商退出" :name="MARKET_LIFE_CYCLE.CLOSE_SHOP" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.CLOSE_SHOP]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
      <van-tab title="开业运营" :name="MARKET_LIFE_CYCLE.ON_BUSINESS" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.ON_BUSINESS]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
      <van-tab title="售后支持" :name="MARKET_LIFE_CYCLE.AFTER_SALE" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.AFTER_SALE]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
      <van-tab title="服务支持" :name="MARKET_LIFE_CYCLE.SERVER_SUPPORT" class="bg-gray-100">
        <IntelAppItem
          v-for="item of intelAppList[MARKET_LIFE_CYCLE.SERVER_SUPPORT]"
          :item="item"
          :key="item.name"
        />
      </van-tab>
    </van-tabs>
  </div>
</template>

<script lang="ts" setup>
import IntelAppItem from './intelAppItem.vue'
import { useTrack } from '@/composables/useTrack'
import { useAppList, MARKET_LIFE_CYCLE } from '@/composables/useLinkToApp'

const { trackClick } = useTrack()

const { lifeCycle, intelAppList } = useAppList()
function handleClickTab(e: { name: MARKET_LIFE_CYCLE }) {
  trackClick(e.name)
}
</script>
<style scoped></style>
