<template>
  <div class="mic-manager">
    <view style="display: inline-block;padding: 10px 0;">
      <wd-button
        v-if="!isRecord"
        type="primary"
        icon="sound"
        plain
        size="small"
        :disabled="isRecord"
        @click="onstartRecord"
      >语音描述问题</wd-button>
      <wd-button
        v-else
        type="primary"
        icon="stop-circle"
        plain
        size="small"
        @click="setStopRecord"
      >{{`${showTime}结束录音`}}</wd-button>
    </view>
    <!--    <view>powerLevelNum: {{ powerLevelNum }}</view>-->
    <!--    <view>bufferDurationNum: {{ bufferDurationNum }}</view>-->
    <Radio
      ref="radioRef"
      v-model:audios="audioListValue"
    />
    <wd-action-sheet v-model="showAction"
                     :actions="list"
                     :close-on-click-modal="false"
                     @close="showAction=false"
                     @select="onSelect"
                     cancel-text="关闭"
                     z-index="101" />
  </div>
  <wd-toast />
</template>

<script setup>
import {computed, reactive, ref} from "vue";
import Radio from "./Radio.vue";
import Recorder from 'recorder-core/recorder.mp3.min'
import {uploadFilePromise} from "../utils/upload";
import {dateFormat, fullOssUrl} from "../utils/format";
import {ATTACHMENT_TYPE} from "../utils/constant";
import {useToast} from "wot-design-uni";

const toast = useToast()
const props = defineProps({
  audioList: {
    type: Array,
    default: () => []
  },
  serviceId: {
    type: String,
    default: ''
  }
})
const emits = defineEmits(['update:audioList'])

const audioListValue = computed({
  get() {
    return props.audioList;
  },
  set(value) {
    emits("update:audioList", value);
  },
});

const isRecord = ref(false)
const showAction = ref(false)
const list = [
      {
        name:'上传录音',
        type: 'upload'
      },
      {
        name: '重置录音',
        type: 'reset'
      }
    ]
const currentFile = reactive({
  name: new Date().valueOf()+'.mp3',
  size: null,
  thumb: '',
  type: "audio/mp3",
  url: '',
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
  timer.value = setInterval(function() {
    count.value++;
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

function formatMs(ms,all) {
  var f=Math.floor(ms/60000),m=Math.floor(ms/1000)%60;
  var s=(all||f>0?(f<10?"0":"")+f+":":"")
      +(all||f>0||m>0?("0"+m).substr(-2)+"″":"")
      +("00"+ms%1000).substr(-3);
  return s;
}
const powerLevelNum = ref('')
const bufferDurationNum = ref('')
function onstartRecord() {
  if (rec.value && Recorder.IsOpen()) {
    recBlob.value = null;
    rec.value.start();
    isRecord.value = true
    setTime()
    toast.show("已开始录音...")
    return
  }
  const newRec = Recorder({
    type:"mp3",sampleRate:16000,bitRate:16 //mp3格式，指定采样率hz、比特率kbps，其他参数使用默认配置；注意：是数字的参数必须提供数字，不要用字符串；需要使用的type类型，需提前把格式支持文件加载进来，比如使用wav格式需要提前加载wav.js编码引擎
    ,onProcess:function(buffers,powerLevel,bufferDuration,bufferSampleRate,newBufferIdx,asyncEnd){
      //录音实时回调，大约1秒调用12次本回调
      powerLevelNum.value = powerLevel+"%"
      bufferDurationNum.value = formatMs(bufferDuration,1)+" / "+powerLevel
    }
  });
  newRec.open(function(){//打开麦克风授权获得相关资源
    rec.value=newRec;
    //此处创建这些音频可视化图形绘制浏览器支持妥妥的
    // wave.value = Recorder.FrequencyHistogramView({elem:".recwave"});
    toast.show("已打开录音，可以点击录制开始录音了")
    console.log("已打开录音，可以点击录制开始录音了",2);
    if(rec.value && Recorder.IsOpen()){
      recBlob.value = null;
      rec.value.start();
      isRecord.value = true
      setTime()
      toast.show("已开始录音...")
    }else{
      toast.show("未打开录音...")
      console.log("未打开录音",1);
    };
  },function(msg,isUserNotAllow){//用户拒绝未授权或不支持
    console.log((isUserNotAllow?"UserNotAllow，":"")+"打开录音失败："+msg,1);
    toast.show((isUserNotAllow?"UserNotAllow，":"")+"打开录音失败："+msg)
  });
}

function onSelect({item}) {
  switch (item.type) {
    case "upload":
      afterReadAudio();
      showAction.value = false
      break;
    case 'reset':
      isRecord.value = false
      showAction.value = false
      timer.value && clearInterval(timer.value)
          break;
    default:
  }
}

function setStopRecord() {
  if(!(rec.value&&Recorder.IsOpen())){
    console.log("未打开录音",1);
    toast.show("未打开录音")
    return;
  };
  isRecord.value = false
  showAction.value = true
  clearInterval(timer.value)
  rec.value.stop(function(blob,duration){
    recBlob.value=blob;
    currentFile.size = blob.size
    // console.log(blob,(window.URL||webkitURL).createObjectURL(blob),"时长:"+duration+"ms");
    // toast.show((window.URL||webkitURL).createObjectURL(blob),"时长:"+duration+"ms")
    // console.log("已录制mp3："+formatMs(duration)+"ms "+blob.size+"字节，可以点击播放、上传了",2);
  },function(msg){
    console.log("录音失败:"+msg,1);
    toast.show("录音失败")
  }, true);
}

function setPathForFile(type='audio') {
  if (!props.serviceId) return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${type}`
  return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${props.serviceId}/${type}`
}
async function afterReadAudio() {
  if (!recBlob.value) {
    return toast.show('请先录音！');
  }
  const url = (window.URL||webkitURL).createObjectURL(recBlob.value)
  currentFile.name = dateFormat(new Date(), 'YYYYMMDDHHmmss') + '.mp3'
  currentFile.thumb = url
  currentFile.url = url
  uni.showLoading({ title: "正在上传...", mask: true })
  const result = await uploadFilePromise(currentFile, setPathForFile())
  uni.hideLoading()
  const _resultNameArr = result.name.split('.')
  const _length = _resultNameArr.length
  audioListValue.value.push({
    attachmentType: ATTACHMENT_TYPE.AUDIO,
    ossKey: result.ossKey,
    attachmentName: result.name,
    businessType: 'CUSTOMER',
    prefixUrl: fullOssUrl('') || `${import.meta.env.VITE_OSS_URL}`,
    attachmentFormat: _resultNameArr[_length - 1],
  })
  audioListValue.value = [].concat(audioListValue.value)
}
</script>

<style lang="scss" scoped>
.mic-manager {
  padding: 10px 0 0;
  flex-direction: column;
}
:deep(.wd-action-sheet__action) {
  border-bottom: solid 1px #ededed;
}
</style>
