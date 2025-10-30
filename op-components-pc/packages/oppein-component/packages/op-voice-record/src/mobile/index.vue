<template>
  <div class="mic-manager">
    <div style="display: inline-block; padding: 10px 0; width: 100%">
      <van-button v-if="!isRecord" type="primary" color="#f08519" icon="volume-o" plain size="small" :disabled="isRecord" @click="onstartRecord">
        语音描述问题
      </van-button>
      <van-button v-else type="primary" color="#f08519" icon="stop-circle" plain size="small" @click="setStopRecord">{{ `${showTime}结束录音` }}</van-button>
      <span class="tips">最多支持{{ maxLength }}个录音文件，每个文件{{ maxSize }}M以内</span>
    </div>
    <voice-list ref="radioRef" v-model="_value" :is-delete="isDelete"></voice-list>
    <van-action-sheet
      v-model="showAction"
      :actions="list"
      :close-on-click-modal="false"
      cancel-text="关闭"
      z-index="101"
      @close="showAction = false"
      @select="onSelect"
    />
  </div>
</template>
<script>
import Vue from 'vue'
import { computed, defineComponent, ref, toRefs, reactive } from 'vue-demi'
import { useFileUpload } from '@/hooks/useFileUpload'
import useVModel from '@/hooks/useVModel'
import Recorder from 'recorder-core'
import 'recorder-core/src/engine/mp3'
import 'recorder-core/src/engine/mp3-engine'
import VoiceList from './VoiceList.vue'
import props from '../props'
import { dataFilter } from '@/filters/date'
import { Button, ActionSheet, Toast } from 'vant'
Vue.use(ActionSheet)
Vue.use(Toast)
export default defineComponent({
  name: 'OpVoiceRecord',
  components: { VoiceList },
  props: {
    ...props,
    // 是否可删除
    isDelete: {
      type: Boolean,
      default: true
    },
    // 文件接受大小 单位（M）
    maxSize: { type: Number, default: 50 },
    // 文件最大上传数量
    maxLength: { type: [Number, String], default: 1 }
  },
  setup(props, { emit }) {
    let _value = computed({
      get() {
        return props.value
      },
      set(newValue) {
        emit('input', newValue)
      }
    })

    const { ossUpload, loading } = useFileUpload(props)
    const isRecord = ref(false)
    const showAction = ref(false)
    const list = [
      {
        name: '上传录音',
        type: 'upload'
      },
      {
        name: '重置录音',
        type: 'reset'
      }
    ]
    const currentFile = reactive({
      name: new Date().valueOf() + '.mp3',
      size: null,
      thumb: '',
      type: 'audio/mp3',
      url: ''
    })
    //封装一个处理单位数字的函数
    function showNum(num) {
      if (num < 10) {
        return '0' + num
      }
      return num
    }
    const timer = ref(null)
    const count = ref(0)
    const showTime = ref('00:00:00 ')
    function setTime() {
      showTime.value = '00:00:00 '
      count.value = 0
      timer.value = setInterval(function () {
        count.value++
        // 需要改变页面上时分秒的值
        let id_S = showNum(count.value % 60)
        let id_M = showNum(parseInt(count.value / 60) % 60)
        let id_H = showNum(parseInt(count.value / 60 / 60))
        showTime.value = `${id_H}:${id_M}:${id_S} `
      }, 1000)
    }

    const rec = ref(null)
    const wave = ref(null)
    const recBlob = ref(null)
    function formatMs(ms, all) {
      var f = Math.floor(ms / 60000),
        m = Math.floor(ms / 1000) % 60
      var s = (all || f > 0 ? (f < 10 ? '0' : '') + f + ':' : '') + (all || f > 0 || m > 0 ? ('0' + m).substr(-2) + '″' : '') + ('00' + (ms % 1000)).substr(-3)
      return s
    }
    const powerLevelNum = ref('')
    const bufferDurationNum = ref('')
    function onstartRecord() {
      if (rec.value && Recorder.IsOpen()) {
        recBlob.value = null
        rec.value.start()
        isRecord.value = true
        setTime()
        Toast('已开始录音...')
        return
      }
      const newRec = Recorder({
        type: 'mp3',
        sampleRate: 16000,
        bitRate: 16, //mp3格式，指定采样率hz、比特率kbps，其他参数使用默认配置；注意：是数字的参数必须提供数字，不要用字符串；需要使用的type类型，需提前把格式支持文件加载进来，比如使用wav格式需要提前加载wav.js编码引擎
        onProcess: function (buffers, powerLevel, bufferDuration, bufferSampleRate, newBufferIdx, asyncEnd) {
          //录音实时回调，大约1秒调用12次本回调
          powerLevelNum.value = powerLevel + '%'
          bufferDurationNum.value = formatMs(bufferDuration, 1) + ' / ' + powerLevel
        }
      })
      newRec.open(
        function () {
          //打开麦克风授权获得相关资源
          rec.value = newRec
          //此处创建这些音频可视化图形绘制浏览器支持妥妥的
          // wave.value = Recorder.FrequencyHistogramView({elem:".recwave"});
          Toast('已打开录音，可以点击录制开始录音了')
          console.log('已打开录音，可以点击录制开始录音了', 2)
          if (rec.value && Recorder.IsOpen()) {
            recBlob.value = null
            rec.value.start()
            isRecord.value = true
            setTime()
            Toast('已开始录音...')
          } else {
            Toast('未打开录音...')
            console.log('未打开录音', 1)
          }
        },
        function (msg, isUserNotAllow) {
          //用户拒绝未授权或不支持
          console.log((isUserNotAllow ? 'UserNotAllow，' : '') + '打开录音失败：' + msg, 1)
          Toast((isUserNotAllow ? 'UserNotAllow，' : '') + '打开录音失败：' + msg)
        }
      )
    }

    function onSelect(item) {
      switch (item.type) {
        case 'upload':
          afterReadAudio()
          showAction.value = false
          break
        case 'reset':
          isRecord.value = false
          showAction.value = false
          timer.value && clearInterval(timer.value)
          break
        default:
      }
    }

    function setStopRecord() {
      if (!(rec.value && Recorder.IsOpen())) {
        console.log('未打开录音', 1)
        Toast('未打开录音')
        return
      }
      isRecord.value = false
      showAction.value = true
      clearInterval(timer.value)
      rec.value.stop(
        function (blob, duration) {
          recBlob.value = blob
          currentFile.size = blob.size
          // console.log(blob,(window.URL||webkitURL).createObjectURL(blob),"时长:"+duration+"ms");
          // Toast((window.URL||webkitURL).createObjectURL(blob),"时长:"+duration+"ms")
          // console.log("已录制mp3："+formatMs(duration)+"ms "+blob.size+"字节，可以点击播放、上传了",2);
        },
        function (msg) {
          console.log('录音失败:' + msg, 1)
          Toast('录音失败')
        },
        true
      )
    }

    function setPathForFile(type = 'audio') {
      if (!props.serviceId) return `feedbackForm/${dataFilter(new Date(), 'YYYY_MM_DD')}/${type}`
      return `feedbackForm/${dataFilter(new Date(), 'YYYY_MM_DD')}/${props.serviceId}/${type}`
    }
    async function afterReadAudio() {
      if (!recBlob.value) {
        return Toast('请先录音！')
      }
      if (_value.value.length >= props.maxLength) {
        return Toast('已超出最大上传文件数量！')
      }
      const url = window.URL.createObjectURL(recBlob.value)
      currentFile.file = new File([recBlob.value], dataFilter(new Date(), 'YYYYMMDDHHmmss') + '.mp3')
      currentFile.filename = 'file'
      if (currentFile.file.size / 1024 / 1024 > props.maxSize) {
        return Toast(`上传文件不能超过${props.maxSize}M`)
      }
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: '正在加载...'
      })
      const result = await uploadFile(currentFile)
      isLoading.clear()
      _value.value.push(result)
    }
    // upload后按实际需要把返回值推入_value.value
    async function uploadFile(file) {
      try {
        const resData = await ossUpload(file)
        if (!resData.status) {
          return
        }
        let fileData = {
          id: resData.id || '',
          name: resData.filename,
          suffix: resData.suffix,
          ossKey: resData.name,
          path: resData.name,
          uid: resData.uid,
          size: resData.size,
          file: file,
          url: resData.signatureUrl || resData.name,
          filename: resData.filename,
          fullPath: resData.url,
          isDelete: true,
          isDownload: true
        }
        fileData[props.name] = resData.filename
        fileData[props.src] = resData.signatureUrl || resData.name
        // console.log('mobile.signatureUrl', resData.signatureUrl)
        return fileData
      } catch (error) {
        loading.value = false
        // console.error(error)
        throw new Error('文件上传失败')
      }
    }
    return {
      isRecord,
      showTime,
      showAction,
      list,
      _value,

      onstartRecord,
      setStopRecord,
      onSelect
    }
  }
})
</script>
<style lang="postcss" scoped>
.mic-manager {
  padding: 10px 0 0;
  flex-direction: column;
}
:deep(.vant-action-sheet__action) {
  border-bottom: solid 1px #ededed;
}
.tips {
  display: inline-block;
  float: right;
  color: #909399;
  font-size: 11px;
  height: 30px;
  line-height: 30px;
}
</style>
