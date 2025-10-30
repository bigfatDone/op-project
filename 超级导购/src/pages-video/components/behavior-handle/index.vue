<template>
  <view class="behavior">
    <!-- 分享区 -->
    <view class="content">
      <view class="content-menu op-flex-x-center" op-collect-id="op-case-behavior-PRAISE" @click="behaviorClick('PRAISE')">
        <sl-icon
          size="30"
          :label="behaviorStatus['PRAISE_NUM']"
          labelSize="24rpx"
          labelPos="bottom"
          :labelColor="behaviorStatus['PRAISE'] ? '#4378ff' : '#fff'"
          name="dianzan1"
          :color="behaviorStatus['PRAISE'] ? '#4378ff' : '#fff'"
        ></sl-icon>
      </view>
      <view class="content-menu op-flex-x-center" op-collect-id="op-case-behavior-COLLECT" @click="behaviorClick('COLLECT')">
        <sl-icon
          size="30"
          :label="behaviorStatus['COLLECT_NUM']"
          labelSize="24rpx"
          labelPos="bottom"
          :labelColor="behaviorStatus['COLLECT'] ? '#4378ff' : '#fff'"
          name="shoucang2"
          :color="behaviorStatus['COLLECT'] ? '#4378ff' : '#fff'"
        ></sl-icon>
      </view>
      <view class="content-menu op-flex-x-center" @click="behaviorShare()">
        <sl-icon size="30" label="分享" labelSize="24rpx" labelPos="bottom" labelColor="#fff" name="zhuanfa" color="#fff"></sl-icon>
      </view>
      <view class="content-menu op-flex-x-center" @click="handleYanshi()">
        <sl-icon size="30" label="投屏演示" labelSize="24rpx" labelPos="bottom" labelColor="#fff" name="pc" color="#fff"></sl-icon>
      </view>
      <view class="content-menu op-flex-x-center" @click="handleDownload()">
        <sl-icon size="30" label="下载" labelSize="24rpx" labelPos="bottom" labelColor="#fff" name="xiazai1" color="#fff"></sl-icon>
      </view>
    </view>
  </view>
</template>
<script>
/**
 * 分享功能底部组件
 */
import { btnCollector } from '@/utils/tools.js'

export default {
  components: {},
  props: {
    // 业务ID
    categoryId: {
      type: String,
      default: null
    },
    // 业务ID
    businessId: {
      type: String,
      default: null
    },
    // 业务name
    businessName: {
      type: String,
      default: null
    },
    // 业务类型
    businessType: {
      type: String,
      default: null
    },
    // 分享数据
    shareData: {
      type: Object,
      default: null
    },
    // 投屏参数
    projectionParams: {
      type: Object,
      default: () => null
    },
    biType: {
      type: String,
      default: ''
    },
    detail: {
      type: Object,
      default: () => null
    }
  },
  data() {
    return {
      behaviorStatus: {
        PRAISE: false,
        PRAISE_NUM: 0,
        COLLECT: false,
        COLLECT_NUM: 0
      }
    }
  },
  created() {
    // 有这种底部的默认新建查看行为
    // this.behaviorCreate('VIEW')
  },
  methods: {
    biCollectFn(type) {
      if (type === 'VIEW') {
        return
      }
      const typeObj = {
        COLLECT: 'collect',
        SHARE: 'share',
        PRAISE: 'praise'
      }
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-${typeObj[type]}`)
      }
    },
    // 点赞、收藏
    async behaviorClick(type) {
      // 标记客户喜欢不报行为（暂定）
      if (this.behaviorStatus[type]) {
        this.behaviorCancel(type)
      } else {
        this.behaviorCreate(type)
      }
      this.behaviorStatus[type] = !this.behaviorStatus[type]
      this.behaviorStatus[type + '_NUM'] = this.behaviorStatus[type]
        ? this.behaviorStatus[type + '_NUM'] + 1
        : this.behaviorStatus[type + '_NUM'] - 1
      console.log('behaviorStatus', this.behaviorStatus)
      // 当收藏改变时，发送通知个人页面同步修改。
      if (type === 'COLLECT') {
        uni.$emit('CollectDataChange')
      }
    },
    // 点赞、收藏、转发
    async behaviorCreate(type) {
      this.biCollectFn(type)
      if (!this.businessId || !this.businessType || !type) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        categoryId: this.categoryId,
        businessId: this.businessId,
        businessName: this.businessName,
        businessType: this.businessType,
        actionType: type
      }
      try {
        this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },
    // 点赞、收藏、转发等行为取消
    async behaviorCancel(type) {
      console.log('behaviorCancel', type)
      this.biCollectFn(type)
      if (!this.businessId || !type) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        businessId: this.businessId,
        actionType: type
      }
      try {
        this.$http('case/behaviorCancel', params)
      } catch (error) {
        console.error('behaviorCancel', error)
      }
    },
    // 点击转发
    async behaviorShare() {
      this.biCollectFn('SHARE')
      this.$emit('share')
    },
    // 点击转发
    async handleYanshi() {
      uni.setStorageSync('projectionParams', this.projectionParams ? JSON.stringify(this.projectionParams) : '')
      this.biCollectFn('YANSHI')
      // 通过缓存进行交互 缓存标记：landscapeVideo
      this.$jumpTo({
        name: 'video-list-landscape'
      })
    },
    handleDownload() {
      this.$emit('handleDownload')
    }
  }
}
</script>
<style lang="scss" scoped>
.behavior {
  position: absolute;
  bottom: 140rpx;
  right: 0;
  z-index: 3;
  .content {
    padding-right: 20rpx;
    &-menu {
      /deep/ .u-icon__icon {
        color: #444444;
        font-size: 24rpx;
        margin-right: 10rpx;
      }
      &.active {
        /deep/ .u-icon__icon {
          color: #4367ff;
        }
      }
    }
    &-menu {
      margin-bottom: 30rpx;
    }
  }
}
</style>
