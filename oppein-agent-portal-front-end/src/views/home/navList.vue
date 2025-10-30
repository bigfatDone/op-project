<template>
  <div class="px-2">
    <div class="mt-2" v-for="(appGroup, index) in userStore.menuList" :key="index">
      <div class="py-3 text-base text-slate-800">{{ appGroup.name }}</div>
      <div class="grid grid-cols-4 gap-2 content-between">
        <AppItem
          v-for="(appItem, appIndex) in appGroup.children"
          :key="`${index}-${appIndex}`"
          :appInfo="appItem"
          size="medium"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AppItem from './appItem.vue'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
</script>
