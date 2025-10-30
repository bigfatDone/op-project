<template>
  <view class="card op-bg-fff op-m-b-20 op-p-20" @click="goToDetal">
    <view class="">
      <view class="card-title">{{ item.name }}</view>
      <view class="op-flex op-flex-between">
        <view class="card-text">{{ formatDate(item.createDt, 'yyyy-MM-dd') }}</view>
        <view class="card-button op-flex-xy-center">
          <view class="card-button-item update" @tap.stop="handleUpdate(item)">修改</view>
          <view class="card-button-item delete" @tap.stop="handleDeleted(item)">删除</view>
        </view>
      </view>
    </view>
    <SaveCommunityPopup ref="saveCommunityPopup" @change="change"></SaveCommunityPopup>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import { asyncdDelay } from '@/utils/tools.js'
import SaveCommunityPopup from './SaveCommunityPopup.vue'

export default {
  components: { SaveCommunityPopup },
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    isChecked: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {},
  methods: {
    formatDate: formatDate,
    handleUpdate(row) {
      this.$refs.saveCommunityPopup.open({ type: 'edit', id: row.id, name: row.name, title: '编辑小区' })
    },
    async handleDeleted(row) {
      Confirm({
        title: '温馨提示',
        content: '确认删除该数据吗？',
        confirmText: '确定',
        cancelText: '取消',
        confirm: async () => {
          const { status, message } = await this.$http('business/delectCommunity', {
            id: row.id
          })
          if (!status) {
            message && this.$Toast(message)
            return
          }
          this.$Toast('删除成功！')
          await asyncdDelay(500)
          this.$emit('change')
        }
      })
    },
    change() {
      this.$emit('change')
    }
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.card {
  // margin: 20rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  padding: 24rpx;
  .card-title {
    font-size: 36rpx;
    font-weight: 600;
    max-width: 310rpx;
    color: #333;
    line-height: 1.5;
    position: relative;
    z-index: 1;
    padding-bottom: 8rpx;
  }
  .card-text {
    font-size: 28rpx;
    color: #666;
    font-weight: 500;
    text-align: center;
    line-height: 45rpx;
  }
  &-brand {
    border-radius: 8rpx;
    border: 1rpx solid #f59a23;
    color: #f59a23;
    font-size: 24rpx;
    width: 130rpx;
    text-align: center;
  }
  &-category {
    border-radius: 8rpx;
    border: 1rpx solid #628efd;
    color: #628efd;
    font-size: 24rpx;
    width: 130rpx;
    text-align: center;
  }
  &-status {
    color: #628efd;
  }
  .card-button {
    height: 45rpx;
    color: #4367ff;
    font-size: 26rpx;
    font-weight: 400;
    justify-content: flex-start;
    .card-button-item {
      width: 130rpx;
      text-align: center;
      line-height: 45rpx;
      color: #ffffff;
      border-radius: 999rpx;
      white-space: nowrap;
      margin-left: 5px;
      margin-right: 5px;
      opacity: 0.9;
    }
    .update {
      background: #4378ff;
    }
    .delete {
      background: #dd6161;
    }
    .disabled {
      color: #ccc;
    }
  }
}
</style>
