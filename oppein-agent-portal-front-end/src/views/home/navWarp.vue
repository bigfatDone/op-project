<template>
  <div id="home_nav_warp" class="bg-light-50 box-warp overflow-hidden">
    <van-sticky :offset-top="64" @change="handleFixed">
      <div class="flex flex-row items-center p-2 bg-light-50">
        <div class="text-xl">应用导航</div>
        <div class="ml-auto text-sm text-slate-500">智能模式&nbsp;&nbsp;</div>
        <van-switch
          :op-collect-id="TRACK_EVENT.APP_TYPE_SWITCH"
          v-model="search.isIntel"
          size="20px"
          active-color="rgb(110 231 183)"
          inactive-color="rgb(231 229 228)"
        >
          <template #background> </template>
        </van-switch>
      </div>
    </van-sticky>

    <IntelNavList v-if="search.isIntel" />
    <div v-else>
      <HomeAppList />
      <!-- <NavList /> -->
    </div>
  </div>
</template>

<script lang="ts" setup>
import HomeAppList from './homeAppList.vue'
// import NavList from './navList.vue'
import IntelNavList from './intelNavList.vue'
import { TRACK_EVENT, useTrack } from '@/composables/useTrack'
import { useSearch } from '@/store/modules/search'

const search = useSearch()

const { trackCustomer } = useTrack()

function checkType() {
  search.isIntel = false
  const homeNavWarp = document.querySelector('#home_nav_warp') as HTMLElement
  document.querySelector('#homePage')!.scrollTop = homeNavWarp!.offsetTop
}

function handleFixed(isFixed: boolean) {
  if (isFixed) {
    trackCustomer('APP_TITLE_FIXED', 'SCROLL_EVENT')
  }
}

defineExpose({ checkType })
</script>
