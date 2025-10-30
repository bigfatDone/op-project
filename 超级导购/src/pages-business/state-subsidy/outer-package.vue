<template>
  <view class="safe-padding-bottom">
    <view class="op-p-lg">
      <DetailBusinessBox :activityInfo="activityInfo" :subsidyOrderInfo="subsidyOrderInfo" :activityColor="activityColor">
        <template #businessModule>
          <!-- 上传说明 -->
          <view class="cell-group op-m-t-lg">
            <view class="cell-group__title op-m-b-lg">上传说明</view>
            <view class="cell-group__info" style="color: #ff853f">
              <view>水印相机拍照，清晰拍摄外包装侧边的白色产品标签纸，允许多次进入上传或修改，记录最后一次内容</view>
            </view>
          </view>

          <!-- 上传外包装图 -->
          <view class="cell-group op-p-lg op-m-t-lg">
            <view class="cell-group__title">上传外包装图</view>
            <view class="op-flex-xy-center op-flex-between op-m-t-lg">
              <view class="op-flex-1">
                <sl-upload
                  v-model="subsidyOrderInfo.packagePictureList"
                  :maxCount="10"
                  :maxSize="20 * 1024 * 1024"
                  :width="70"
                  :height="70"
                ></sl-upload>
              </view>
            </view>
          </view>
        </template>
      </DetailBusinessBox>
    </view>

    <view>
      <!-- 底部操作区占位 -->
      <view class="safe-padding-bottom" style="width: 100%; height: 136rpx"></view>

      <!-- 底部操作区 -->
      <view class="state-subsidy-footer safe-padding-bottom op-bg-fff">
        <view class="op-p-lg op-flex-xy-center">
          <view class="submit-btn op-flex-1" :style="{ backgroundColor: activityColor }" @click="handleSubmit">确认提交</view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { Modal } from '@/utils/dialog'
import { handlePath } from '@/utils/tools'
import { getSubsidyOrderSnList } from '@/pages-business/static/stateSubsidy'

import DetailBusinessBox from './components/detail-business-box.vue'
export default {
  components: {
    DetailBusinessBox
  },
  data() {
    return {
      // 活动ID
      activityId: '',
      // 补贴活动详情
      activityInfo: {},
      // 活动主题颜色
      activityColor: '#4378FF',
      // 补贴单ID
      subsidyOrderId: '',
      // 补贴单详情
      subsidyOrderInfo: {}
    }
  },
  methods: {
    handlePath,
    // 获取图片预览集
    getPreviewImages(images = []) {
      return images.map((item) => {
        return handlePath(item.ossKey)
      })
    },
    // 获取国补活动详细信息
    async getSubsidyActivityInfo(activityId) {
      if (!activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyActivityInfo',
        { id: activityId },
        {
          loading: '正在加载活动详情',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '类目字典获取失败')
        return
      }
      this.activityInfo = data
      // 主题颜色
      this.activityColor = data?.activityColor || '#4378FF'
    },
    // 获取补贴单详情
    async getSubsidyOrderInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfo',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }
      // 外包装图
      data.packagePictureList = data?.packagePictureList || []
      data.packagePreviewImages = this.getPreviewImages(data?.packagePictureList || [])
      this.subsidyOrderInfo = data
      // 获取补贴单SN码
      this.subsidyOrderInfo.itemList = getSubsidyOrderSnList(this.subsidyOrderInfo?.itemList)
    },
    handleToggle(item, index) {
      item.show = !item.show
      this.subsidyOrderInfo.itemList[index] = item
    },
    // 确认提交
    async handleSubmit() {
      const { status, message } = await this.$http(
        'stateSubsidy/savePackagePicture',
        {
          subsidyOrderId: this.subsidyOrderId,
          packagePictureList: this.subsidyOrderInfo.packagePictureList
        },
        { loading: true }
      )
      if (!status) {
        this.$Toast(message || '提交失败，请稍候重试')
        return
      }

      Modal({
        title: '温馨提示',
        content: '上传成功',
        showCancel: false,
        confirmText: '确定',
        confirm: () => {
          uni.$emit('refreshSubsidyOrderList')
          this.$back()
        }
      })
    }
  },
  onLoad({ subsidyOrderId, activityId }) {
    this.subsidyOrderId = subsidyOrderId
    this.activityId = activityId
    this.getSubsidyActivityInfo(activityId)
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
.state-subsidy-footer {
  position: fixed;
  width: 100%;
  bottom: 0;
  box-shadow: 0px 2px 4px 0px #333;
  z-index: 9;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
</style>
