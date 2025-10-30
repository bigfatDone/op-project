<template>
  <view class="content">
    <wd-loading
      size="50px"
      color="#ff771c"
      v-if="isLoading"
    />
    <wd-status-tip
      v-else
      :image="mode"
      :tip="tip"
    >
    </wd-status-tip>
    <view style="display: flex;margin-top: 38px" v-if="!isLoading">
      <wd-button
        v-if="isBack"
        type="primary"
        plain
        size="small"
        style="width: 100px;"
        @click="compatibleBack"
      >
        返回
      </wd-button>
      <view style="margin-right: 10px"></view>
      <slot />
    </view>
  </view>
</template>

<script setup>
import {compatibleBack} from "../utils/uni";

defineProps({
  isBack: {
    type: Boolean,
    default: true
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  mode: {
    type: String,
    default: 'content'
  },
  tip: {
    type: String,
    default: null
  },
})
</script>

<style scoped>
.content {
  height: calc(100vh - 240px);
  display: flex;flex: 1;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}
</style>
