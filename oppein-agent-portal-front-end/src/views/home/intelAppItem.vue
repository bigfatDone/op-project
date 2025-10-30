<template>
  <div class="box-warp mt-4 p-3">
    <div class="mb-1 flex items-center" @click="linkToSystem(item.url, item.code)">
      <i
        v-if="item.iconClass"
        class="iconfont text-3xl"
        :class="item.iconClass ?? ''"
        :style="{
          color: item.color ?? '',
        }"
      ></i>
      <SvgIcon v-else-if="item.svgClass" :icon-class="item.svgClass" class="text-2xl"></SvgIcon>
      <!-- 临时使用默认svg -->
      <SvgIcon v-else icon-class="appCenter" class="text-3xl"></SvgIcon>
      <div class="ml-1">{{ item.name }}</div>
    </div>
    <div class="pl-8 text-gray-500">
      <div class="my-2 text-sm">
        {{ item.desc }}
      </div>
      <div class="flex items-stretch flex-wrap" v-if="item.buttonList">
        <div
          class="mr-2 mb-1"
          v-for="(button, index) in item.buttonList.filter(button =>
            userStore.isButtonPermission(button.code)
          )"
          :key="index"
        >
          <van-button
            class="!h-7 !px-3"
            round
            size="small"
            type="success"
            :op-collect-id="button.code"
            @click="linkToApp(button.url)"
            >{{ button.name }}</van-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { LifeCycleModule, useLinkToApp } from '@/composables/useLinkToApp'
import { useUserStore } from '@/store/modules/user'

defineProps<{
  item: LifeCycleModule
}>()

const { linkToApp } = useLinkToApp()
const userStore = useUserStore()
function linkToSystem(url: string | undefined, code: string | undefined) {
  if (url && userStore.isButtonPermission(code)) linkToApp(url)
}
</script>
