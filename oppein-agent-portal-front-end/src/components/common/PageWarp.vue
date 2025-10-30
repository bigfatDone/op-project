<template>
  <div :class="`h-screen pt-13 overflow-auto ${bagColor}`">
    <div class="fixed z-50 top-0 w-full max-pw p-3 grid grid-cols-12 gap-2 bg-white shadow">
      <van-icon
        name="arrow-left"
        class="cols-span-1 cursor-pointer"
        size="26"
        @click="onClickLeft"
      />
      <div :class="['col-span-10 text-center text-xl text-dark-200 font-bold', titltClass]">
        {{ title }}
      </div>
      <div class="cols-span-1">
        <slot name="right"></slot>
      </div>
    </div>
    <slot></slot>
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router'

interface propsType {
  title?: string
  titltClass?: string
  bagColor?: string
  onBack?: () => void
}
const props = withDefaults(defineProps<propsType>(), {
  title: '',
  titltClass: '',
  bagColor: 'bg-gray-200',
})
const router = useRouter()
function onClickLeft() {
  if (props.onBack) {
    props.onBack()
    return
  }
  router.go(-1)
}
</script>
