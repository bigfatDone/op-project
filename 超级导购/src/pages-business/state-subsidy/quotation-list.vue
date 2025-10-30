<template>
  <view class="safe-padding-bottom">
    <view class="op-p-lg">
      <VerifyUploadRequireTips v-if="['106', '108'].includes(activityInfo.id)" />
      <DetailBusinessBox :activityInfo="activityInfo" :subsidyOrderInfo="subsidyOrderInfo" :activityColor="activityColor">
        <template #businessModule>
          <!-- 合同报价清单附件 -->
          <view class="cell-group">
            <view class="cell-group__title op-m-b-lg">合同报价清单附件</view>
            <view class="cell-group__info" style="color: #ff853f">
              <view class="cell-group__tips op-m-b-base">
                注意：只需要传客户签字定制产品报价表，清单包含{{
                  activityCategoryType === 'jiadian' ? '' : '定制'
                }}产品明细和金额。报价表的产品要跟建档支付的产品一致，可以多不能少！
              </view>
            </view>
            <sl-upload
              v-model="attachmentListImage"
              :customButtonStyle="customButtonStyle"
              uploadText="相册或拍照"
              accept="image"
              :maxCount="10"
            ></sl-upload>
            <sl-upload
              v-model="attachmentListAll"
              uploadText="从对话框选择"
              :upload-before="beforeUpload"
              accept="all"
              :maxCount="10"
              :customButtonStyle="customButtonStyle"
            ></sl-upload>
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
          <view class="submit-btn op-flex-1" :style="{ backgroundColor: activityColor }" @click="handleSubmit">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { isImage } from '@/utils/tools'
import { getSubsidyOrderSnList } from '@/pages-business/static/stateSubsidy'

import DetailBusinessBox from './components/detail-business-box.vue'
import VerifyUploadRequireTips from "@/pages-business/state-subsidy/components/verify-upload-require-tips.vue";

export default {
  components: {
    VerifyUploadRequireTips,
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
      subsidyOrderInfo: {},
      attachmentListAll: [],
      attachmentListImage: [],
      customButtonStyle: {
        display: 'flex',
        flexDirection: 'column'
      },
      tip: ''
    }
  },
  computed: {
    // 国补类型：家电jiadian、家装jiazhuang
    activityCategoryType() {
      return this.activityInfo?.activityCategoryType || ''
    }
  },
  methods: {
    formatDate,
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

      this.subsidyOrderInfo = data
      this.attachmentListImage = data.contractAttachmentList.filter((item) => isImage(item.ossKey)) || []
      this.attachmentListAll = data.contractAttachmentList.filter((item) => item.ossKey.split('.').pop().toUpperCase() === 'PDF') || []
      // 获取补贴单SN码
      this.subsidyOrderInfo.itemList = getSubsidyOrderSnList(this.subsidyOrderInfo?.itemList)
    },
    // 上传前校验
    beforeUpload(event) {
      const _files = event.file.filter((item) => !isImage(item.name) && item.name.split('.').pop().toUpperCase() !== 'PDF') || []
      if (_files.length) {
        uni.showToast({ title: '请上传图片或者PDF文件', icon: 'none' })
        return false
      }
      return true
    },
    // 确认提交
    async handleSubmit() {
      const { status, message } = await this.$http(
        'stateSubsidy/saveContractInfo',
        {
          subsidyOrderId: this.subsidyOrderId,
          contractAttachmentList: [...this.attachmentListAll, ...this.attachmentListImage]
        },
        { loading: true }
      )
      if (!status) {
        this.$Toast(message || '保存失败，请稍候重试')
        return
      }
      this.$Toast('保存成功')
      this.$back()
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

.reminder_box-button {
  display: inline-block;
  color: #ffff;
  height: 110rpx;
  border-radius: 55rpx;
  background: #e29300;
  font-size: 36rpx;
  font-weight: 600;
  text-align: center;
  line-height: 110rpx;
}
</style>
