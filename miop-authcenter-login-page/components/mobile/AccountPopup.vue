<script setup lang="ts">
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  accountList: {
    type: Array,
    default: []
  }
})
const emit = defineEmits<{
  (e: "update:modelValue", val: any): void
}>()
const show = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
})
</script>

<template>
  <van-popup v-model:show="show"
             position="bottom"
             closeable
             class="!bg-[#F1F3F5]"
             :style="{ height: '100vh', width: '100vw', maxWidth: '100vw', margin:0, padding:0 }">
    <van-nav-bar title="切换账号" left-arrow @click-left="show = !show" />
    <div class="px-[16px] mt-[14px] text-[12px] font-light text-gray-700">轻触头像以切换账号</div>
    <van-cell-group class="!bg-transparent !mt-[14px]" inset>
      <van-cell title="单元格" class="mb-4 rounded-[8px]" @click="show = !show" is-link v-for="item in [1,2,3,4,]" :key="item" >
        <template #icon>
          <img class="rounded-[50%] h-[80px] w-p[80px] bg-gray-700 border-[1px] border-green-500"
               src="https://fastly.jsdelivr.net/npm/@vant/assets/ipad.jpeg"
               alt="">
        </template>
        <template #title>
          <div class="pl-3 flex flex-col self-center">
            <div>李照烨 <van-tag class="ml-2" type="primary" plain>店长</van-tag></div>
            <div class="font-light text-gray-500">常州市创艺湖塘商场</div>
          </div>
        </template>
        <template #extra>
          <div class="absolute right-0 top-0 flex align-start">
            <van-tag type="primary" class="!rounded-tr-[8px] !rounded-[0px] overflow-hidden !p-1">当前</van-tag>
          </div>
        </template>
      </van-cell>
    </van-cell-group>
  </van-popup>
</template>

<style scoped>
:deep(.van-cell__right-icon) {
  align-self: center;
}
:deep(.van-cell__title) {
  @apply flex;
}

</style>
