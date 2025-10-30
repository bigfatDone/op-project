<template>
  <sl-collapse :title="title" toggler>
    <template #right v-if="!disabled">
      <view class="sign-in-btn" @click="signInLocation">签到</view>
    </template>
    <template #content>
      <view class="sign-in-content">
        <view class="op-flex-y-center op-p-20" v-if="params.gaugeCheck">
          <u-icon name="map-fill" size="34rpx" color="#4378ff"></u-icon>
          <view class="op-font-sm op-p-x-10 op-p-r-80">
            <view style="color: #333">{{ params.gaugeCheck }}</view>
            <view style="color: #999">{{ params.timeSignIn ? $u.timeFormat(params.timeSignIn, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
          </view>
          <view class="delete-btn" v-if="!disabled">
            <u-icon name="close-circle" size="34rpx" color="#4378ff" @tap="delPosition"></u-icon>
          </view>
        </view>
        <view v-else class="sign-in-tips">暂无签到信息</view>
      </view>
      <view class="space-top">
        <template v-if="showAttachments">
          <view class="space-title">
            <view>签到照片:</view>
          </view>
          <view class="op-m-t-10">
            <SpaceUpload
              v-model="params.timeSignInPictures"
              :hasCaxa="false"
              :disabled="disabled"
              :signInWatermark="true"
              :signInData="params"
            ></SpaceUpload>
          </view>
        </template>
      </view>
    </template>
  </sl-collapse>
</template>

<script>
import { getLocation, coordinateToAddress } from '@/utils/uniapi'

import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'

export default {
  components: { SpaceUpload },
  props: {
    orderSimpleInfo: {
      type: Object,
      default: () => ({})
    },
    title: {
      type: String,
      default: ''
    },
    standardTaskCode: {
      type: String,
      default: ''
    },
    showAttachments: {
      type: Boolean,
      default: false
    },
    isFuchi: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      params: {
        gaugeCheck: '',
        timeSignIn: '',
        timeSignInPictures: []
      }
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_signInLocation')
    },
    initData(data = null) {
      this.params.gaugeCheck = data?.gaugeCheck
      this.params.timeSignIn = data?.timeSignIn
      this.params.timeSignInPictures = data?.timeSignInPictures || []
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { name, size, suffix, type, ossKey } = next
        const fileName = name ? name : ossKey.split('/').pop()
        cur.push({
          url: ossKey,
          name: fileName,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 量尺签到
    async signInLocation() {
      this.$showLoading('获取定位中...')
      const res = await getLocation()
      const { latitude, longitude } = res
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      this.$hideLoading()
      if (status) {
        this.params.gaugeCheck = regeocode.formatted_address
        this.params.timeSignIn = res.locationDate
      } else {
        uni.showToast({ title: '定位失败，请检查手机定位服务是否已开启', icon: 'none' })
        return
      }
    },
    // 删除签到记录
    delPosition() {
      this.params.gaugeCheck = ''
      this.params.timeSignIn = ''
    }
  }
}
</script>

<style lang="scss" scoped>
.space-top {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  .space-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10rpx;
    font-size: 30rpx;
    font-weight: 400;
    color: #999;
    .btn {
      color: #4378ff;
      font-size: 28rpx;
    }
  }
}
.sign-in-btn {
  background: #4378ff;
  color: #fff;
  font-size: 24rpx;
  display: inline-block;
  padding: 4rpx 24rpx;
  border-radius: 6rpx;
  text-align: center;
}
.sign-in-tips {
  text-align: center;
  padding: 24rpx 0;
  font-size: 22rpx;
  color: #666;
}
</style>
