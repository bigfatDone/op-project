<template>
  <div class="box-warp mb-4 p-3">
    <div
      class="flex flex-row flex-nowrap items-center pb-2 border-b border-dashed border-slate-300 text-sm"
      @click="toUser"
    >
      <div class="rounded-full w-8 h-8 overflow-hidden">
        <img :src="userStore.avatar" class="w-full h-full object-cover" />
      </div>
      <div class="mx-2 max-w-18 truncate">{{ userStore.userInfo?.name }}</div>
      <div
        class="leading-5 px-2 max-w-26 truncate rounded border border-solid border-teal-500 text-teal-500"
      >
        {{ userStore.positionName }}
      </div>
      <div class="text-slate-400 ml-auto max-w-26 truncate">
        {{ userStore.userInfo?.orgName }}
      </div>
    </div>
    <div class="grid grid-cols-5 gap-1 mt-4 content-between">
      <AppItem
        v-for="(appItem, index) in userStore.headerAppList"
        :key="index"
        :appInfo="appItem"
      />
      <AppItem
        :appInfo="showMore"
        @click="openMore"
        :useSvg="true"
        :op-collect-id="TRACK_EVENT.MORE"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { TRACK_EVENT } from '@/composables/useTrack'
import { ref } from 'vue'
import { AppInfo } from '@/composables/useLinkToApp'
import { useUserStore } from '@/store/modules/user'
import { useRouter } from 'vue-router'
import AppItem from './appItem.vue'

// 个人信息
const userStore = useUserStore()
const router = useRouter()

const toUser = () => {
  router.push('userInfo')
}

const showMore = ref<AppInfo>({ name: '更多', icon: 'more' })

const emit = defineEmits(['openMore'])
function openMore() {
  emit('openMore')
}
</script>
