<template>
  <view :class="['wd-upload', customClass]">
    <!-- 预览列表 -->
    <view :class="['wd-upload__preview', customPreviewClass]" v-for="(file, index) in uploadFiles" :key="index">
      <!-- 成功时展示图片 -->
      <view class="wd-upload__status-content" v-if="file.status === 'success'">
        <wd-img :src="file.url" radius="6px" mode="aspectFill" class="wd-upload__picture" @click="onPreviewImage(index, file)" />
      </view>

      <view  class="wd-upload__mask wd-upload__status-content" v-else>
        <!-- loading时展示loading图标和进度 -->
        <view  class="wd-upload__status-content" v-if="file.status==='loading'">
          <wd-loading size="24px" :color="loadingColor" />
<!--          <text class="wd-upload__progress-txt">{{ file.percent }}%</text>-->
        </view>
        <!-- 失败时展示失败图标以及失败信息 -->
        <view v-if="file.status === 'fail'" class="wd-upload__status-content">
          <wd-icon name="close-outline" custom-class="wd-upload__icon"></wd-icon>
          <text class="wd-upload__progress-txt">{{ file.error || '上传失败' }}</text>
        </view>
      </view>
      <!-- 上传状态为上传中时不展示移除按钮 -->
      <wd-icon v-if="file.status !== 'loading' && !disabled" name="error-fill" custom-class="wd-upload__close" @click="removeFile(index)"></wd-icon>
    </view>
    <view @click="chooseFile">
      <slot v-if="useDefaultSlot"></slot>
      <!-- 唤起项 -->
      <view
        v-if="!useDefaultSlot && (!limit || uploadFiles.length < limit)"
        :class="['wd-upload__evoke', disabled ? 'is-disabled' : '', customEvokeClass]"
      >
        <!-- 唤起项图标 -->
        <wd-icon class="wd-upload__evoke-icon" name="fill-camera"></wd-icon>
        <!-- 有限制个数时确认是否展示限制个数 -->
        <view v-if="limit && showLimitNum" class="wd-upload__evoke-num">（{{ uploadFiles.length }}/{{ limit }}）</view>
      </view>
    </view>
    <op-preview-video v-model="showVideo" :urls="uploadFiles"/>
  </view>
</template>

<script>
export default {
  name: 'wds-upload',
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared'
  }
}
</script>

<script setup>
import {computed, ref, watch} from 'vue'
import {ATTACHMENT_TYPE} from "../../utils/constant";
import OpPreviewVideo from "../op-preview-video/op-preview-video.vue";
import {useWeiXinJs} from "../../stores/weixinjs";
import {useWxImageUpload} from "../../hooks/useWxImageUpload";
const props = defineProps(
  {
    modelValue: {
      type: Array,
      default: () => []
    },
    customClass: String,
    customEvokeClass: String,
    customPreviewClass: String,
    action: String,
    businessId: String,
    multiple: {
      type: Boolean,
      default: false
    },
    fileList: {
      type: Array,
      default: () => []
    },
    accept: {
      type: String,
      default: 'image' //接受的文件类型, 可选值为all media image file video
    },
    businessType: {
      type: String,
      default: 'CUSTOMER'
    },
    showLimitNum: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    sourceType: {
      type: Array,
      default: () => ['album', 'camera']
    },
    sizeType: {
      type: String,
      default: () => ['original', 'compressed']
    },
    header: {
      type: Object,
      default: () => {}
    },
    formData: {
      type: Object,
      default: () => {}
    },
    name: {
      type: String,
      default: 'file'
    },
    loadingType: {
      type: String,
      default: 'ring'
    },
    loadingColor: {
      type: String,
      default: '#ff771c'
    },
    loadingSize: {
      type: String,
      default: '24px'
    },
    useDefaultSlot: {
      type: Boolean,
      default: false
    },
    statusKey: {
      type: String,
      default: 'status'
    },
    limit: Number,
    maxSize: {
      type: Number,
      default: Number.MAX_VALUE
    },
    beforePreview: Function,
    onPreviewFail: Function,
    beforeRemove: Function,
    beforeUpload: Function,
    beforeChoose: Function,
    customUpload: Function,
    buildFormData: Function
  }
)
const emit = defineEmits(['update:modelValue', 'fail', 'change', 'success', 'progress', 'oversize', 'chooseerror', 'remove'])
const fileList = computed({
  get: function () {
    return props.modelValue
  },
  set: function (val) {
    emit('change', val, val.attachmentType, props.businessType)
    emit('update:modelValue', val)
  }
})
const uploadFiles = ref([])
const showVideo = ref(false)

const $weixinjs = useWeiXinJs()
const wxInstance = computed(() => {
  return $weixinjs.instance
})
const { chooseFile, $fileList } =  useWxImageUpload(wxInstance, props);

watch(() => $fileList.value, function (val) {
  uploadFiles.value = [...val]
  fileList.value = val
}, { immediate: true, deep: true })

watch(
  () => props.limit,
  (val) => {
    if (val && val < uploadFiles.value.length) {
      console.error('[wot-design]Error: props limit must less than fileList.length')
    }
  },
  {
    deep: true,
    immediate: true
  }
)
/**
 * 获取图片信息
 * @param src 图片地址
 */
function getImageInfo(src) {
  return new Promise((resolve, reject) => {
    uni.getImageInfo({
      src: src,
      success: (res) => {
        resolve(res.height * res.width)
      },
      fail: () => {
        reject(0)
      }
    })
  })
}


function removeFile(index) {
  const intIndex = parseInt(index)
  const file = uploadFiles.value[intIndex]
  $fileList.value = uploadFiles.value.filter(item => item.ossKey !== file.ossKey)
}

function onPreview(index, lists) {
  uni.previewImage({
    urls: lists,
    current: lists[index],
    fail() {
      uni.showToast({ title: '预览图片失败', icon: 'none' })
    }
  })
}

function onPreviewImage(index, file) {
  if(file.attachmentType === ATTACHMENT_TYPE.VIDEO) {
    showVideo.value = true
    return
  }
  const lists = uploadFiles.value.map((file) => file.url)
  onPreview(index, lists)
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
