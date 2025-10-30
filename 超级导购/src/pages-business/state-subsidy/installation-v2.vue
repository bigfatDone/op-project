<template>
  <view class="safe-padding-bottom">
    <view class="op-p-lg">
      <DetailBusinessBox :activityInfo="activityInfo" :subsidyOrderInfo="subsidyOrderInfo" :activityColor="activityColor">
        <template #businessModule>
          <!-- 安装说明 -->
          <view class="cell-group op-m-t-lg">
            <view class="cell-group__title op-m-b-lg">安装说明</view>
            <view class="cell-group__info" style="color: #ff853f">
              <view>1、安装的实物图片需带送货地址和安装时间的水印；</view>
              <view>2、上传的安装实物图与送货单实际销售的商品必须一致；</view>
              <view>
                审核不通过的情况：拍摄的实物水印照片显示的地址与送货地址不符、照片显示时间早于送货单签收时间；2个客户家的实拍照片一模一样。严禁上传虚假图片，骗取补贴的行为，一经发现报商务厅进行处罚；安装实物图与送货单实际销售商品不一致。
              </view>
            </view>
          </view>

          <!-- 上传安装图 -->
          <view class="cell-group op-p-lg op-m-t-lg">
            <view class="cell-group__title">上传安装图</view>
            <view class="op-flex-xy-center op-flex-between op-m-t-lg">
              <view class="op-flex-1">
                <sl-upload
                  v-model="subsidyOrderInfo.receiveInstallPictureList"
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
      // 验收安装图
      data.receiveInstallPictureList = data?.receiveInstallPictureList || []
      data.receiveInstallPreviewImages = this.getPreviewImages(data?.receiveInstallPictureList || [])
      this.subsidyOrderInfo = data
      // 获取补贴单SN码
      this.subsidyOrderInfo.itemList = getSubsidyOrderSnList(this.subsidyOrderInfo?.itemList)
    },
    // 确认提交
    async handleSubmit() {
      const { status, message } = await this.$http(
        'stateSubsidy/saveReceiveInstallPic',
        {
          subsidyOrderId: this.subsidyOrderId,
          receiveInstallPictureList: this.subsidyOrderInfo.receiveInstallPictureList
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
