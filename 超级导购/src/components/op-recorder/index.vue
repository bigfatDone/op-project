<template>
  <view class="record">
    <template v-if="multiple">
      <view class="record_main" v-if="!disabled">
        <view class="record_main_title">{{ title || '' }}</view>
        <view class="record_main_handle" @click="startRecord">
          <text :style="{ color: textColor }">开始录制</text>
          <u-icon name="mic" :color="textColor" size="18"></u-icon>
        </view>
      </view>
      <view class="record_list" v-if="recordList.length">
        <view class="record_li" v-for="(item, index) in recordList" :key="index">
          <view class="record-operate">
            <view class="record_title op-m-r-20">{{ item.name }}</view>
            <view class="record_handle">
              <text class="delete op-m-r-10" @click="recordDelete(index)" v-if="!disabled">删除</text>
              <text class="delete op-m-r-10" @click="onShowAudioText(index)" v-if="audioTransformText && item.audioText">转文字</text>
              <text class="play" @click="recordPlay(index)">播放</text>
              <!-- <u-icon name="mic" color="#4378ff" size="24"></u-icon> -->
              <div class="speaker_wrapper" @click="recordPlay(index)" :class="{ pressed: item.play }">
                <div class="speaker1"></div>
                <div class="speaker2"></div>
                <div class="speaker3"></div>
              </div>
            </view>
          </view>
          <view v-if="item.showAudioText">{{ item.audioText }}</view>
        </view>
      </view>
    </template>
    <template v-else>
      <view class="record_one">
        <view class="record_one_left">
          <view class="record_title" @click="checkRecordAuth" v-if="!disabled">
            <u-icon name="mic" color="#4378ff" size="24"></u-icon>
            {{ title || '语音描述' }}
          </view>
          <view class="record_second" v-if="recordList.length" @click="recordPlay(0)">
            <div class="speaker_wrapper" :class="{ pressed: recordList[0]['play'] }">
              <div class="speaker1"></div>
              <div class="speaker2"></div>
              <div class="speaker3"></div>
            </div>
            <view class="record_second_num">{{ second > 0 ? second + 's' : '播放录音' }}</view>
          </view>
        </view>
        <view class="record_delete" v-if="!disabled && recordList.length" @click="recordDelete(0)">
          <u-icon name="trash" color="#999" size="24"></u-icon>
        </view>
      </view>
    </template>
    <root-portal enable>
      <u-popup :show="showDialog" mode="center" @close="stopRecord" :closeOnClickOverlay="false" zIndex="999999">
        <view class="record_dialog">
          <view class="record_miao" @click="stopRecord">录音中，{{ second }}秒</view>
          <view class="stop_record" plain="true" @click="stopRecord">停止录音</view>
        </view>
      </u-popup>
    </root-portal>
  </view>
</template>

<script>
import { uploadFile } from '@/libs/alioss/uploadFilePublic.js'
import { formatDate, handlePath } from '@/utils/tools'
export default {
  props: {
    value: {
      type: [Array, Object],
      default: () => []
    },
    title: {
      type: String,
      default: ''
    },
    multiple: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    sysPlatform: {
      type: String,
      default: 'portal/userCenter'
    },
    businessType: {
      type: String,
      default: 'record'
    },
    textColor: {
      type: String,
      default: '#333'
    }
  },
  data() {
    return {
      showDialog: false,
      currentAudioPlay: null,
      recorderManager: null,
      innerAudioContext: null,
      recordList: [],
      h5Audio: {},
      show: true,
      second: 0,
      timer: null,
      isPlay: false
    }
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler(value) {
        if (value && this.recordList.length !== value.length) {
          this.setData(value || [])
        }
      }
    }
  },
  destroyed() {
    this.innerAudioContext && this.innerAudioContext.stop()
    this.recorderManager && this.recorderManager.stop()
  },
  methods: {
    setData(list = []) {
      this.recordList = list.map((item) => {
        item.play = false
        item.showAudioText = false
        return item
      })
      if (!this.multiple && this.recordList.length) {
        const matchName = this.recordList[0]['name'].match(/\-(\d+)秒/)
        if (matchName && matchName.length) {
          this.second = matchName[1]
        }
      }
    },
    // 校验录音权限
    checkRecordAuth() {
      const that = this
      if (this.disabled) {
        return
      }
      if (!this.multiple && this.recordList.length === 1) {
        return
      }
      // 查看是否有授予录音权限
      uni.getSetting({
        success(res) {
          if (res.authSetting && res['authSetting']['scope.record']) {
            that.startRecord()
          } else if (res['authSetting']['scope.record'] !== undefined) {
            uni.openSetting()
          } else {
            uni.authorize({
              scope: 'scope.record',
              success() {
                that.startRecord()
              },
              fail() {
                that.$tools.toast('未同意使用录音权限，无法录音')
              }
            })
          }
        }
      })
    },
    // 小程序开始录音
    startRecord() {
      if (this.isPlay) {
        return
      }
      // 先关闭当前播放中的语音
      if (!this.recorderManager) {
        this.recorderManager = uni.getRecorderManager()
      }
      if (!this.innerAudioContext) {
        this.innerAudioContext = uni.createInnerAudioContext()
      }
      this.innerAudioContext.stop()
      this.second = 0
      this.timer = setInterval(() => {
        this.second += 1
      }, 1000)
      this.showDialog = true
      this.recorderManager.start()
      uni.$emit('recordStatus', true)
      this.recorderManager.onStop(async (res) => {
        if (res.tempFilePath) {
          await this.upload(res.tempFilePath)
        } else {
          uni.showToast('录音失败')
        }
      })
    },
    // 结束录音
    stopRecord() {
      const that = this
      clearInterval(that.timer)
      that.recorderManager.stop()
      that.showDialog = false
      uni.$emit('recordStatus', false)
    },
    async upload(file) {
      uni.showLoading({ title: '上传中', mask: true })
      const options = {
        path: file,
        fileName: `${formatDate(Date.now(), 'MM-dd-HH:mm:ss')}-${this.second}s`,
        suffix: '.' + file.split('.').pop()
      }
      const [err, res] = await uploadFile('record', options)
      uni.hideLoading()
      if (err) {
        uni.showToast('上传失败')
        return
      }
      res.ossKey = res.path
      this.recordList.push(res)
      this.$emit('input', this.recordList)
      this.$emit('changeRecorder', this.recordList)
    },
    recordDelete(index) {
      this.recordList.splice(index, 1)
      this.$emit('input', this.recordList)
      this.$emit('changeRecorder', this.recordList)
    },
    onShowAudioText(index) {
      this.recordList[index].showAudioText = true
      this.$forceUpdate()
      this.$emit('input', this.recordList)
      this.$emit('changeRecorder', this.recordList)
    },
    recordPlay(index) {
      if (this.isPlay) {
        return
      }
      this.recordList[index]['play'] = true
      this.$forceUpdate()
      if (!this.innerAudioContext) {
        this.innerAudioContext = uni.createInnerAudioContext()
      }
      if (this.recordList[index] && this.recordList[index]['path']) {
        this.innerAudioContext.src = handlePath(this.recordList[index]['path'])
      }
      if (this.recordList[index] && this.recordList[index]['context']) {
        this.innerAudioContext.src = this.recordList[index]['context']
      }
      if (this.recordList[index] && this.recordList[index]['ossKey']) {
        this.innerAudioContext.src = handlePath(this.recordList[index]['ossKey'])
      }
      this.innerAudioContext.play()
      this.isPlay = true
      this.innerAudioContext.onEnded(() => {
        this.innerAudioContext.src = ''
        this.recordList[index]['play'] = false
        this.isPlay = false
        this.$forceUpdate()
      })
    }
  }
}
</script>

<style lang="scss" scoped>
@mixin flex {
  display: flex;
  align-items: center;
}
.record {
  font-size: 28rpx;
  padding: 10rpx;
  .record_main {
    @include flex;
    justify-content: space-between;
    .record_main_title {
      color: #333;
    }
    .record_main_handle {
      @include flex;
      font-size: 28rpx;
      color: #666;
      i {
        font-size: 36rpx;
        margin-right: 6rpx;
      }
    }
  }
  .record_list {
    /* margin-top: 20rpx; */
    .record_li {
      .record-operate {
        @include flex;
        justify-content: space-between;
        .record_title {
          font-size: 26rpx;
          color: $u-primary;
        }
        .record_handle {
          @include flex;
          flex-shrink: 0;
          font-size: 26rpx;
          .delete {
            color: #999;
            margin-right: 10rpx;
          }
          .play {
            color: $u-primary;
          }
        }

        & + .record_li {
          margin-top: 10rpx;
        }
      }
    }
  }
  .record_one {
    @include flex;
    justify-content: space-between;
    .record_one_left {
      @include flex;
      .record_title {
        @include flex;
        margin-right: 30rpx;
        padding: 8rpx 30rpx;
        border-radius: 10rpx;
        border: 1px solid $u-primary;
        color: $u-primary;
        font-size: 28rpx;
      }
      .record_second {
        @include flex;
        justify-content: flex-start;
        padding: 4rpx 40rpx 4px 0;
        border-radius: 10rpx;
        border: 1px solid $u-type-info;
        color: $u-type-info;
        font-size: 28rpx;
        .record_second_num {
          margin-left: 10rpx;
        }
      }
    }
    .record_delete {
      i {
        font-size: 40rpx;
        color: $u-type-info;
      }
    }
  }
}
.record_dialog {
  position: relative;
  background: #fff;
  border-radius: 20rpx;
  top: 50%;
  left: 50%;
  margin-left: -200rpx;
  margin-top: -100rpx;
  width: 400rpx;
  height: 200rpx;
  text-align: center;
  @include flex;
  justify-content: center;
  flex-direction: column;
  .record_miao {
    font-size: 28rpx;
  }
}
.stop_record {
  display: inline-block;
  padding: 10rpx 30rpx;
  margin-top: 20rpx;
  background-color: $u-primary;
  color: #fff;
  border-radius: 12rpx;
  font-size: 28rpx;
}
.speaker_wrapper {
  position: relative;
  display: inline-block;
  width: 1.5em;
  height: 1.5em;
  vertical-align: text-top;
  .speaker1 {
    width: 1.5em;
    height: 1.5em;
    border: 1px solid;
    border-radius: 50%;
    opacity: 1;
  }
  .speaker2 {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 1.2em;
    height: 1.2em;
    margin: -0.6em 0 0 -0.75em;
    border: 1px solid;
    border-radius: 50%;
    opacity: 1;
  }
  .speaker3 {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0.8em;
    height: 0.8em;
    margin: -0.4em 0 0 -0.65em;
    border: 1px solid;
    border-radius: 50%;
  }
  .speaker1,
  .speaker2,
  .speaker3 {
    border-color: transparent $u-primary transparent transparent;
  }
}
.pressed {
  .speaker1 {
    animation: speaker1 1.2s ease-in-out infinite;
  }
  .speaker2 {
    animation: speaker2 1.2s ease-in-out infinite;
  }
}
@keyframes speaker1 {
  0% {
    opacity: 0;
  }
  70%,
  100% {
    opacity: 1;
  }
}
@keyframes speaker2 {
  0% {
    opacity: 0;
  }
  20%,
  100% {
    opacity: 1;
  }
}
.speaker_wrapper {
  .speaker1,
  .speaker2,
  .speaker3 {
    border-color: transparent $u-type-info transparent transparent;
  }
}
</style>
