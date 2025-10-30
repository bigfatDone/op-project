<template>
  <view
    v-if="audios && audios.length"
    class="radio-box"
  >
    <wd-cell-group border>
      <wd-cell
      v-for="(audio, audioIndex) in audioList"
      :key="audioIndex"
      icon="sound"
      :title="audio.attachmentName"
      :custom-class="`${audioIndex===innerAudioContextIndex? 'radio-box__active':''}`"
    >
        <!--        <view-->
        <!--          v-if="audio.currentTime"-->
        <!--          style="font-size: 12px;font-weight: 400;padding-right: 5px"-->
        <!--        >-->
        <!--          {{ audio.currentTime || '' }}-->
        <!--        </view>-->
        <view
          style="font-size: 12px;font-weight: 400;padding-right: 5px;display: inline;"
        >
          {{ audio.duration || '' }}
        </view>
        <wd-icon
          v-if="innerAudioContextIndex === audioIndex"
          name="pause-circle"
          size="12px"
          color="#ff771c"
          @click="stopAudio(audio, audioIndex)"
        />
        <wd-icon
          v-else
          name="play-circle"
          size="12px"
          @click="onAudio(audio, audioIndex)"
        />
        <wd-icon
          v-if="canDelete"
          name="delete-thin"
          style="padding: 0 0 0 10px"
          size="12px"
          @click="onDelete(audioIndex)"
        />
    </wd-cell>
    </wd-cell-group>
  </view>
  <wd-message-box />
</template>

<script setup>
import {computed, ref} from "vue";
import {fullOssUrl} from "../utils/format";
import {useMessage} from "wot-design-uni";

const message = useMessage()
const props = defineProps({
  audios: {
    type: Array,
    default: () => []
  },
  canDelete: {
    type: Boolean,
    default: true
  }
})
const innerAudioContextIndex = ref('')
const sound = ref(null)
const emit = defineEmits(['update:audios'])

const audioList= computed({
  get() {
      return props.audios.map((_a) => {
      _a.src = fullOssUrl(_a.ossKey);
      _a.audio = uni.createInnerAudioContext()
      _a.audio.src = _a.src
      _a.currentTime = null
      _a.audio.onCanplay(() => {
        _a.duration = secTotime(_a.audio.duration)
      });
      _a.audio.onPlay(() => {
        uni.showToast({ icon: "none", title: "开始播放" } )
      });
      _a.audio.onError((res) => {
          try {
              uni.showModal({ title: res.errCode,  content: res.errMsg})
          } catch (e) {

          }
      });
      return _a
    });
  },
  set(value) {
    emit("update:audios", value);
  },
});

function onAudio(audio, index) {
  // 重复点击同意音频
  if (index === innerAudioContextIndex.value) {
    stop(innerAudioContextIndex.value)
    play(innerAudioContextIndex.value)
  } else {
    // 切换音频播放
    stop(innerAudioContextIndex.value)
    play(index)
  }
}

function stopAudio(audio, index) {
  if(!audio.audio._stoping) {
    stop(index)
    innerAudioContextIndex.value = ""
  }
}
function onDelete(index) {
  message.confirm({
    title: "温馨提示",
    msg: "是否确定删除，不可恢复！",
  }).then(() => {
    audioList.value.splice(index, 1)
    audioList.value = [].concat(audioList.value)
    uni.showToast({ icon: "none", title: "删除成功！"})
  }).catch(() => {})
}

function stop(index) {
  if (audioList.value[index] && audioList.value[index].audio) {
    sound.value = audioList.value[index].audio
    sound.value.stop()
    audioList.value[index].currentTime = null
    audioList.value = Object.assign(audioList.value, {})
  }
}

function secTotime(s) {
  let t = '';
  if(s > -1){
    const hour = Math.floor(s / 3600);
    const min = Math.floor(s / 60) % 60;
    const sec = s % 60;
        // if(hour < 10) {
    //   t = '0'+ hour + ":"
    // } else {
    //   t = hour + ":"
    // }
    if(min <= 9){
      t += "0"
    }
    t += min + ":"
    if(sec <= 9){
      t += "0"
    }
    t += sec.toFixed(0)
  }
  return t
}

function play(index) {
  const data = audioList.value[index]
  if (data.audio) {
    sound.value = data.audio
    sound.value.play()
  } else {
    sound.value = audioList.value[index].audio = uni.createInnerAudioContext()
    sound.value.src = data.src
    sound.value.autoplay = true
    sound.value.onPlay(() => {
      console.log('开始播放');
    });
    sound.value.onCanplay(() => {
      console.log('onCanplay');
    });
  }
  sound.value.onError((res) => {
    console.log(res)
  });
  innerAudioContextIndex.value = index
}
function destroyInstance() {
  audioList.value.map(_a => {
    if (_a.audio) {
      _a.audio.destroy()
    }
  })
}
defineExpose({
  destroyInstance
})
</script>

<style lang="scss" scoped>
.radio-box {
  margin-bottom: 10px;
  ::v-deep .uv-cell__body{
    padding: 5px 3px !important;
    border-bottom: dashed 1px transparent;
    border-radius: 6px;
  }
  &__active {
    padding-left: 0;
    :deep(.wd-cell__wrapper) {
      padding-left: 10px;
      border-bottom: dashed 1px var(--primary-color);
      background-color: rgba(255, 119, 28, 0.15);
      font-weight: 600;
      color: var(--primary-color);
    }
    ::v-deep .uv-icon__icon {
      font-weight: 600 !important;
      color: #ff771c !important;
    }
  }
  &__title{
    font-size: 12px;
  }
}
:deep(.wd-cell .wd-cell__value .wd-icon) {
  margin-left: 10px;
}
</style>
