<template>
  <view class="safe-padding-bottom">
    <view class="op-p-lg">
      <VerifyUploadRequireTips v-if="['106', '108'].includes(activityInfo.id)" />
      <DetailBusinessBox :activityInfo="activityInfo" :subsidyOrderInfo="subsidyOrderInfo" :activityColor="activityColor">
        <template #businessModule>
          <!-- 安装说明 -->
          <view class="cell-group op-m-t-lg" v-if="!['106', '108'].includes(activityInfo.id)">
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
          <view class="cell-group op-m-t-lg">
            <view class="cell-group__title op-m-b-lg">上传安装图</view>
            <view class="business-specification" v-if="subsidyOrderInfo && subsidyOrderInfo.itemList && subsidyOrderInfo.itemList.length">
              <view v-for="(item, index) in subsidyOrderInfo.itemList" :key="item.id">
                <view class="cell-group__sub-title op-flex-xy-center op-flex-between" :class="{ 'op-p-b-lg': item.show }">
                  <view class="op-flex-1 op-flex">
                    {{ item.category }}
                    <view v-if="!item.attachmentList.length" style="color: #ff0b0b; font-weight: 400">（未上传）</view>
                  </view>
                  <u-icon
                    @click="handleToggle(item, index)"
                    :label="item.show ? '收起' : '展开'"
                    labelPos="left"
                    labelSize="24rpx"
                    labelColor="#999"
                    :name="item.show ? 'arrow-up' : 'arrow-down'"
                    color="#999"
                    size="24rpx"
                  ></u-icon>
                </view>
                <view v-if="item.show">
                  <view class="op-flex-xy-center op-flex-between">
                    <view class="op-flex-xy-center">规格尺寸</view>
                    <view class="op-flex-xy-center">
                      <view class="op-flex-xy-center op-flex-between" v-if="item.length">
                        <view class="op-m-r-sm op-m-l-base">长</view>
                        <view class="business-specification__input">{{ item.length }}</view>
                      </view>
                      <view class="op-flex-xy-center op-flex-between" v-if="item.width">
                        <view class="op-m-r-sm op-m-l-base">宽</view>
                        <view class="business-specification__input">{{ item.width }}</view>
                      </view>
                      <view class="op-flex-xy-center op-flex-between" v-if="item.height">
                        <view class="op-m-r-sm op-m-l-base">高</view>
                        <view class="business-specification__input">{{ item.height }}</view>
                      </view>
                      <view class="op-m-l-sm" v-if="item.length || item.width || item.height">{{ item.specUnit }}</view>
                    </view>
                  </view>
                  <view class="op-flex-xy-center op-flex-between op-m-t-10">
                    <view class="">数量</view>
                    <view class="op-flex-xy-center op-flex-between">
                      <view class="business-specification__input">{{ item.num }}</view>
                      <view class="op-m-l-sm">{{ item.unit }}</view>
                    </view>
                  </view>
                  <view class="op-flex-xy-center op-flex-between op-m-t-10">
                    <view>合同金额(单价)</view>
                    <view class="op-flex-xy-center op-flex-between">
                      <view class="op-m-r-sm">￥</view>
                      <view class="business-specification__input">{{ item.price }}</view>
                    </view>
                  </view>
                  <view class="op-m-t-base">
                    <sl-upload
                      v-model="item.attachmentList"
                      :maxCount="20"
                      :maxSize="10 * 1024 * 1024"
                      :width="70"
                      :height="70"
                    ></sl-upload>
                  </view>
                </view>
                <view class="op-p-y-lg">
                  <view class="business-specification__line"></view>
                </view>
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
          <view class="submit-btn op-flex-1" :style="{ backgroundColor: activityColor }" @click="handleSubmit">
            {{ submitDisabled ? '分享给客户' : '确认提交' }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { Modal } from '@/utils/dialog'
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
      subsidyOrderInfo: {}
    }
  },
  methods: {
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
      const _itemList = data?.itemList || []
      _itemList.forEach((item) => {
        item.show = true
        item.attachmentList = item?.attachmentList || []
      })
      data.itemList = _itemList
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
      const { valid, itemList } = (this.subsidyOrderInfo?.itemList || []).reduce(
        (prev, cur) => {
          if (!cur.attachmentList.length) {
            prev.valid = false
          }
          prev.itemList.push({
            categoryId: cur.id,
            attachmentList: cur.attachmentList
          })
          return prev
        },
        {
          itemList: [],
          valid: true
        }
      )
      if (!valid) {
        this.$Toast('每个类目都必须上传至少一张安装图，请检查后再次提交')
      }

      const { status, message } = await this.$http(
        'stateSubsidy/saveInstallPic',
        {
          subsidyOrderId: this.subsidyOrderId,
          itemList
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
