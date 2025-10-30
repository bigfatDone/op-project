<template>
  <div v-if="audioList && audioList.length" class="radio-box">
    <van-cell-group border>
      <van-cell
        v-for="(audio, audioIndex) in audioList"
        :key="audioIndex"
        icon="sound"
        :title="audio.name"
        :custom-class="`${audioIndex === innerAudioContextIndex ? 'radio-box__active' : ''}`"
      >
        <div style="font-size: 12px; font-weight: 400; padding-right: 5px; display: inline">
          {{ audio.duration }}
        </div>
        <van-icon v-if="innerAudioContextIndex === audioIndex" name="pause-circle" size="12px" color="#ff771c" @click="stopAudio(audio, audioIndex)" />
        <van-icon v-else name="play-circle" size="12px" @click="onAudio(audio, audioIndex)" />
        <van-icon v-if="isDelete" name="cross" style="padding: 0 0 0 10px" size="12px" @click="onDelete(audioIndex)" />
      </van-cell>
    </van-cell-group>
  </div>
</template>
<script>
import Vue from 'vue'
import { computed, defineComponent, ref, toRefs, reactive, watch, getCurrentInstance } from 'vue-demi'
import useVModel from '@/hooks/useVModel'
import { dataFilter } from '@/filters/date'
import { Button, Toast, Dialog } from 'vant'
Vue.use(Toast)
Vue.use(Dialog)
export default defineComponent({
  name: 'VoiceList',
  props: {
    value: {
      type: Array,
      default: () => []
    },
    isDelete: {
      type: Boolean,
      default: true
    }
  },
  setup(props, { emit }) {
    const { config, value } = toRefs(props)
    const innerAudioContextIndex = ref('')
    const sound = ref(null)
    const audioElements = ref([])
    const proxy = getCurrentInstance().proxy
    const audioList = computed({
      get() {
        return props.value.map((_a, index) => {
          _a.src = _a.fullPath
          _a.audio = new Audio()
          _a.audio.src = _a.src
          _a.currentTime = null
          if (!_a.duration) {
            _a.audio.oncanplaythrough = function () {
              _a.duration = secTotime(_a.audio.duration)
              stopAudio(_a.audio, index)
            }
          }
          return _a
        })
      },
      set(value) {
        emit('input', value)
      }
    })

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
      stop(index)
      innerAudioContextIndex.value = ''
    }
    function onDelete(index) {
      Dialog.confirm({
        title: '温馨提示',
        message: '是否确定删除，不可恢复！'
      })
        .then(() => {
          audioList.value.splice(index, 1)
          audioList.value = [].concat(audioList.value)
          Toast('删除成功！')
        })
        .catch(() => {})
    }

    function stop(index) {
      if (audioList.value[index] && audioList.value[index].audio) {
        sound.value = audioList.value[index].audio
        sound.value.pause()
        audioList.value[index].currentTime = null
        audioList.value = Object.assign(audioList.value, {})
      }
    }

    function secTotime(s) {
      let t = ''
      if (s > -1) {
        const hour = Math.floor(s / 3600)
        const min = Math.floor(s / 60) % 60
        const sec = s % 60
        // if(hour < 10) {
        //   t = '0'+ hour + ":"
        // } else {
        //   t = hour + ":"
        // }
        if (min <= 9) {
          t += '0'
        }
        t += min + ':'
        if (sec <= 9) {
          t += '0'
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
        sound.value = audioList.value[index].audio = new Audio()
        sound.value.src = data.src
        sound.value.play()
      }
      innerAudioContextIndex.value = index
    }

    return {
      audioList,
      innerAudioContextIndex,

      stopAudio,
      onAudio,
      onDelete
    }
  }
})
</script>
<style lang="postcss" scoped>
.radio-box {
  margin-bottom: 10px;

  ::v-deep .vant-cell__body {
    padding: 5px 3px !important;
    border-bottom: dashed 1px transparent;
    border-radius: 6px;
  }

  &__active {
    padding-left: 0;

    :deep(.van-cell__wrapper) {
      padding-left: 10px;
      border-bottom: dashed 1px var(--primary-color);
      background-color: rgba(255, 119, 28, 0.15);
      font-weight: 600;
      color: var(--primary-color);
    }

    ::v-deep .van-icon__icon {
      font-weight: 600 !important;
      color: #ff771c !important;
    }
  }

  &__title {
    font-size: 12px;
  }
}

:deep(.van-cell .van-cell__value .van-icon) {
  margin-left: 10px;
}
</style>
