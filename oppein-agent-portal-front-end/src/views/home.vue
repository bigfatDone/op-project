<template>
  <div class="page-container" id="homePage">
    <TopSwipe v-show="topSearchType" />
    <TopSearch @open-search="openSearch" :searchType="topSearchType" />
    <div class="pt-44 pb-6 px-3 z-10 relative">
      <PersonalWarp @openMore="openMore" />
      <ApplyFeishuNav />
      <MsgWarp />
      <ActiveWarp />
      <NavWarp ref="navWarpRef" />
    </div>
    <SearchDialog ref="SearchDialogRef" />
    <EvaluateDialog />
    <CustomerService v-if="!inApp()"></CustomerService>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import TopSearch from './home/topSearch.vue'
import TopSwipe from './home/topSwipe.vue'
import PersonalWarp from './home/personalWarp.vue'
import MsgWarp from './home/msgWarp.vue'
import ActiveWarp from './home/activeWarp.vue'
import NavWarp from './home/navWarp.vue'
import SearchDialog from './home/searchDialog.vue'
import EvaluateDialog from './home/evaluateDialog.vue'
import CustomerService from './home/customerService.vue'
import ApplyFeishuNav from './home/applyFeishuNav.vue'
import { inApp } from '@/utils/browser'

const SearchDialogRef = ref()
const navWarpRef = ref()
const topSearchType = ref<boolean>(true)
function openSearch() {
  SearchDialogRef.value.openDialog()
}
onMounted(() => {
  const container = document.querySelector('#homePage') as HTMLElement
  container.onscroll = function () {
    let scrollTop = container.scrollTop
    let searchType: boolean = scrollTop > 100 ? false : true
    if (topSearchType.value !== searchType) topSearchType.value = searchType
  }
})
function openMore() {
  navWarpRef.value.checkType()
}
</script>
<style scoped>
#homePage {
  height: 100vh;
  overflow: scroll;
  position: relative;
}
</style>
