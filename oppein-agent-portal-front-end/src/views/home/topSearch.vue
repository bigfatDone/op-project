<template>
  <div
    :class="`${curClass}`"
    class="fixed t-0 z-20 w-full max-pw items-center px-5 py-4 transition-colors flex"
  >
    <van-icon name="arrow-left" size="26" class="-ml-4 mr-2" v-if="showBack" @click="pageBack" />
    <div
      :op-collect-id="TRACK_EVENT.OPEN_SEARCH"
      :class="`h-8 rounded-full border-1 ${borderColor} border-solid px-2 flex-1`"
      @click="openSearchDialog"
    >
      <div class="flex h-full items-center gap-2">
        <van-icon name="search" size="18" />
        <span class="text-sm leading-8 align-middle">输入应用名称关键字</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { TRACK_EVENT } from '@/composables/useTrack'
import { usePageBack } from '@/composables/usePageBack'
const props = defineProps<{
  searchType: boolean
}>()
const curClass = computed(() => {
  return props.searchType ? 'text-white' : 'bg-white shadow-sm text-gray-400'
})
const borderColor = computed(() => {
  return props.searchType ? 'border-white' : 'border-[#F7F8FA] bg-[#F7F8FA]'
})
const emit = defineEmits(['openSearch'])

const { pageBack, showBack } = usePageBack()

function openSearchDialog() {
  emit('openSearch')
}
</script>
