<template>
  <wd-popup
    v-model="showValue"
    mode="bottom"
    round="top"
    closeable
    safe-area-inset-bottom
  >
    <view
      class="video-box"
    >
      <video
        id="myVideo"
        style="width: 100%"
        :src="currentVideo"
        controls
      />
    </view>
  </wd-popup>
</template>

<script setup>
import {computed, onMounted, ref} from "vue";

const windowTop = ref('40px');
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  currentVideo: {
    type: String,
    default: ''
  }
})

const emits = defineEmits(['update:show', 'onclose'])

const showValue = computed({
  get() {
    return props.show;
  },
  set(value) {
    console.log('update:show', value)
    emits("update:show", value);
  },
})
// const previewVideo = ref(null)
// watch(() => showValue,
//   (show) => {
//     if(show) {
//       previewVideo.value && previewVideo.value.open()
//     } else {
//       previewVideo.value && previewVideo.value.close()
//     }
//   }, { immediate: true, deep: true })
function onclose() {
  showValue.value = false
  emits('onclose', false)
}
function onchange(e) {
  const {show} = e
  showValue.value = show
  emits('onclose', show)
}

</script>

<style lang="scss" scoped>
.video-box {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #000000;
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
}
uni-video{
  height: 100% !important;
}
</style>
