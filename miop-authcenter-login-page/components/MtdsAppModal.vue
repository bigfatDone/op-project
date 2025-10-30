<template>
  <el-dialog title="APP二維碼！"
             v-model="dialogVisible"
             @close="close"
             append-to-body
             top="30px"
             width="600px"
             draggable>
    <template #header="{ close, titleId, titleClass }">
      <div class="flex">
        <h2>APP二维码</h2>
      </div>
    </template>
    <div class="px-8 py-5 text-gray-800 text-[14px] leading-5">
      <img :src="$assets.mtdsApp" class="w-full h-full">
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ElButton, ElDialog } from 'element-plus'
import { CircleCloseFilled } from '@element-plus/icons-vue'
import {useNuxtApp} from "nuxt/app";

const {$assets} = useNuxtApp()

const emit = defineEmits<{
  (e: 'update:modelValue', isShow: boolean): void
}>();

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const dialogVisible = computed({
  get() {
    return props.modelValue;
  },
  set(value) {
    emit("update:modelValue", value);
  },
});
const close = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped>

</style>
