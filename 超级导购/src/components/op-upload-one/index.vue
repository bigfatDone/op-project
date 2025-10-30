<template>
  <sl-upload
    ref="myUploadList"
    :accept="accept"
    :capture="capture"
    :maxSize="maxSize"
    :maxDuration="maxDuration"
    :listType="listType"
    :tipsText="tipsText"
    v-model="list"
    :width="width"
    :height="height"
    maxCount="1"
    @all-deleted="allDeleted"
  ></sl-upload>
  <!-- <view class="upload-one">
    <sl-upload v-model="list" :width="width" :height="height" maxCount="1" :deletable="false"></sl-upload>
    <view class="retry-btn op-p-x-base op-p-y-sm op-font-24" v-if="list.length > 0" @click="retry">重新选择</view>
  </view> -->
</template>
<script>
// 此组件用于只上传一个图片并且只取OSS-KEY作为字符串值，其他值需要舍弃的情况
import env from '@/utils/env'
export default {
  props: {
    tipsText: {
      type: String,
      default: ''
    },
    // 接受的文件类型, 可选值为all media image file video （默认 'image' ）
    // accept	接受的文件类型，file只支持H5（只有微信小程序才支持把accept配置为all、media）
    accept: {
      type: String,
      default: 'image'
    },
    // 图片或视频拾取模式，当accept为image类型时设置capture可选额外camera可以直接调起摄像头（默认 ['album', 'camera'] ）
    capture: {
      type: [String, Array],
      default: () => ['album', 'camera']
    },
    // 当accept为video时生效，拍摄视频最长拍摄时间，单位秒
    maxDuration: {
      type: Number,
      default: 60
    },
    // 文件大小限制，单位为byte
    maxSize: {
      type: [String, Number],
      default: Number.MAX_VALUE
    },
    // 预览模式：previewImage:预览图片, text:文件名列表, ''空字符串为不显示预览
    listType: {
      type: String,
      default: 'previewImage'
    },
    value: {
      type: [String, Object],
      default: ''
    },
    valueType: {
      type: String,
      default: 'String'
    },
    width: {
      type: [String, Number],
      // default: '700rpx'
      default: '80px'
    },
    height: {
      type: [String, Number],
      // default: '700rpx'
      default: '80px'
    }
  },
  computed: {
    list: {
      get() {
        if (this.valueType === 'Object') {
          return this.value ? [this.value] : []
        } else {
          return this.value
            ? [
                {
                  url: env.ossUrl + '/' + this.value,
                  path: this.value,
                  ossKey: this.value
                }
              ]
            : []
        }
      },
      set(v) {
        console.log('upload one set', v)
        if (this.valueType === 'Object') {
          this.$emit('input', v.length ? v[0] : null)
        } else {
          this.$emit('input', v.length ? v[0].ossKey : '')
        }
      }
    }
  },
  methods: {
    // 隐藏上传按钮时，开放手动触发上传方法
    startUpload() {
      if (this.value) {
        return
      }
      this.$refs.myUploadList.startUpload()
    },
    allDeleted(e) {
      this.$emit('deleted', e)
    },
    retry() {
      this.list = []
    }
  }
}
</script>
<style lang="scss" scoped>
.upload-one {
  position: relative;
  .retry-btn {
    position: absolute;
    top: 20rpx;
    right: 40rpx;
    border-radius: 6rpx;
    background-color: rgba(0, 0, 0, 0.5);
    color: #fff;
  }
}
</style>
