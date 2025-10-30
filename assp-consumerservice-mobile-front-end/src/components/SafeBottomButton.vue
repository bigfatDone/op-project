<template>
  <view class="bottom-action">
    <wd-button
      type="primary"
      block
      @click="emits('click')"
    >{{text}}</wd-button>
    <safe-bottom />
  </view>
</template>

<script setup>
import safeBottom from "./safe-bottom/safe-bottom.vue";
const props = defineProps({
  text: String
})
const emits = defineEmits(['click'])
</script>

<style scoped>
.bottom-action{
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 99;
  background-color: #ffffff;
  padding: 12px 20px;
  box-sizing: border-box;
  border-top: solid 1px #ededed;
}
</style>
