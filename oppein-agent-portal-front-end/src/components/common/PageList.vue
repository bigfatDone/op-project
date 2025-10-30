<template>
  <div class="overflow-auto" :style="warpStyle">
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        @load="onLoad"
        loading-text="加载中..."
        finished-text="没有更多了"
        error-text="请求失败，下拉重新加载"
      >
        <slot></slot>
      </van-list>
    </van-pull-refresh>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
withDefaults(defineProps<{ warpStyle?: string }>(), {
  warpStyle: 'height: 100%',
})

const loading = ref<boolean>(false)
const finished = ref<boolean>(false)
const error = ref<boolean>(false)
const refreshing = ref<boolean>(false)

const emit = defineEmits(['onGetData'])
const onRefresh = () => {
  refreshing.value = true
  finished.value = false
  loading.value = true
  error.value = false
  getData(true)
}
const onLoad = () => {
  getData(false)
}
const getData = (isRefresh: boolean) => {
  emit(
    'onGetData',
    isRefresh,
    (type: number = 1) => {
      finished.value = true
      if (type !== 1) error.value = true
    },
    () => {
      if (isRefresh) refreshing.value = false
      loading.value = false
    }
  )
}

defineExpose({ onRefresh })
</script>
