<template>
  <view>
    <view class="op-b-share-footer safe-padding-bottom">
      <!-- 底部分享区 -->
      <view class="content">
        <view
          class="content-foot-menu op-flex-x-center"
          :class="{ active: value['COLLECT'] }"
          op-collect-id="op-case-behavior-COLLECT"
          @click="behaviorClick('COLLECT')"
          v-if="collectShow"
        >
          <sl-icon
            size="18"
            label="收藏"
            labelSize="24rpx"
            labelColor="#333"
            :name="value['COLLECT'] ? 'yishoucang' : 'shoucang1'"
            color="#333"
          ></sl-icon>
        </view>
        <view
          class="content-foot-menu op-flex-x-center"
          :class="{ active: value['PRAISE'] }"
          op-collect-id="op-case-behavior-PRAISE"
          @click="behaviorClick('PRAISE')"
          v-if="praiseShow"
        >
          <sl-icon
            size="18"
            label="点赞"
            labelSize="24rpx"
            labelColor="#333"
            :name="value['PRAISE'] ? 'yidianzan' : 'dianzan'"
            color="#333"
          ></sl-icon>
        </view>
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
  props: {
    // 功能list
    list: {
      type: Array,
      default: () => ['PRAISE', 'COLLECT']
    },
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
    // 内容类型
    detailType: {
      type: String,
      default: null
    },
    // 案例类型 DESIGN_CASE:集团案例, TEMPLATE_CASE:总部展厅, LOCAL_CASE:案例, KN_CASE:灵感案例
    caseType: {
      type: String,
      default: null
    },
    value: {
      type: Object,
      default: null
    },
    // 分享数据
    shareData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 显示下载
    showDownload: {
      type: Boolean,
      default: true
    },
    biType: {
      type: String,
      default: ''
    },
    detail: {
      type: Object,
      default: () => null
    },
    timelineIsShow: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    // 展示点赞按钮
    praiseShow() {
      return !!this.list.includes('PRAISE')
    },
    // 展示收藏按钮
    collectShow() {
      return !!this.list.includes('COLLECT')
    }
  },
  created() {
    // 有这种底部的默认新建查看行为
    this.behaviorCreate('VIEW')
  },
  methods: {
    biCollectFn(type) {
      if (type === 'VIEW') {
        return
      }
      const typeObj = {
        COLLECT: 'collect',
        'CUSTOMER-FAVORITE': 'like',
        DOWNLOAD: 'download',
        CLICK: 'click',
        SHARE: 'share',
        PRAISE: 'praise'
      }
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-${typeObj[type]}`)
      }
    },
    checkLocalCaseShare(action = '分享') {
      if (this.detail && this.detail.type === 'LOCAL_CASE' && this.detail.upShelf !== 'ONLINE') {
        const content = `当前案例已下架，只有上架的案例才允许${action}。`
        uni.showModal({
          title: '提示',
          content,
          confirmText: '修改',
          showCancel: true,
          success: (res) => {
            if (res.confirm) {
              this.$jumpTo({ name: 'local-case-edit', params: { id: this.detail.id } })
            }
          }
        })
        return false
      }
      return true
    },
    // 点赞、收藏
    async behaviorClick(type) {
      // 标记客户喜欢不报行为（暂定）
      if (type !== 'CUSTOMER-FAVORITE') {
        if (this.value[type]) {
          this.behaviorCancel(type)
        } else {
          this.behaviorCreate(type)
        }
      } else {
        const check = this.checkLocalCaseShare('添加至喜欢列表')
        if (!check) {
          return
        }
        this.biCollectFn(type)
      }
      this.value[type] = !this.value[type]
      this.$emit('input', this.value)
      this.$emit('change', { type, value: this.value[type] })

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
      this.$emit('share')
      this.biCollectFn('SHARE')
      const check = this.checkLocalCaseShare('分享')
      if (!check) {
        return
      }
      setTimeout(() => {
        this.$refs.SharePopup.show()
      }, 100)
    }
  }
}
</script>
<style lang="scss" scoped>
.op-b-share-footer {
  background-color: #fff;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  .content {
    height: 100rpx;
    padding-left: 24rpx;
    padding-right: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-around;
    font-size: 24rpx;
    color: #333333;
    white-space: nowrap;
    &-menu {
      // width: 33.33%;
      text-align: center;
      padding: 36rpx 0;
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
    // &-foot-menu {
    //   padding-bottom: 14rpx;
    // }
    &-foot-import,
    &-foot-share {
      color: #fff;
      padding: 18rpx;
      border-radius: 999rpx;
      font-size: 30rpx;
      font-weight: 400;
      line-height: 42rpx;
    }
    &-foot-import {
      background-color: #4ab0ff;
    }
    &-foot-share {
      background-color: #4367ff;
    }
  }
}
</style>
