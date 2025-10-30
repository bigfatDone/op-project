<template>
  <view class="cell-group op-p-lg" v-if="subsidyOrderInfo">
    <view class="op-flex op-flex-between">
      <view class="cell-group__title op-m-b-lg">购买明细</view>
      <view class="op-m-b-lg op-font-sm case-text" style="color: #666666" v-if="subsidyOrderInfo.categoryUpdateDt">
        订单修改时间: {{ subsidyOrderInfo.categoryUpdateDt | formatDate }}
      </view>
    </view>
    <!-- 家电补贴 -->
    <div v-if="['111', '105'].includes(activityId)" class="detail__jiadian">
      <div v-if="subsidyOrderInfo && subsidyOrderInfo.itemList && subsidyOrderInfo.itemList.length">
        <view class="case-item op-m-t-lg" v-for="(item, index) in subsidyOrderInfo.itemList" :key="index">
          <view class="op-flex op-flex-between op-m-b-10">
            <view class="case-title op-m-r-20">{{ item.category }}</view>
            <view class="case-text">{{ item.energyEfficiencyLevel }}</view>
          </view>
          <view class="op-flex op-flex-between op-flex-y-center case-text op-m-b-10">
            <view>规格型号：{{ item.productModel }}</view>
            <view>x {{ item.num }}</view>
          </view>

          <view class="case-text op-m-b-10">单价：￥{{ item.price }}</view>

          <view class="case-text op-m-b-10 subtotal op-flex op-flex-y-center op-flex-end">
            <view>小计：</view>
            <view class="price">￥{{ (item.num * item.price).toFixed(2) }}</view>
          </view>
          <view class="op-m-y-lg"><u-line color="#eeeeee"></u-line></view>

          <template v-if="item.snList && item.snList.length > 0">
            <view class="cell-group op-m-t-lg" v-for="(sItem, sIndex) in item.snList" :key="sIndex" style="padding: 0">
              <view class="cell-group__sub2-title op-m-b-lg" v-if="item.snList.length > 1">第{{ sIndex + 1 }}件</view>
              <view class="cell-group__info op-m-t-lg op-flex op-flex-between">
                <view :class="{ 'op-required-after': snEdit }">SN码</view>
                <view class="op-flex-xy-center">
                  <view class="op-flex-xy-center op-m-l-base">
                    <view v-if="!snEdit">{{ sItem.sn || '-' }}</view>
                    <u-input v-else v-model="sItem.sn" placeholder="请输入SN码" border="none" inputAlign="right" clearable></u-input>
                    <view class="op-m-l-base" @click="showSNModelFn">
                      <u-icon name="info-circle" color="#909399" size="15"></u-icon>
                    </view>
                  </view>
                </view>
              </view>
            </view>
            <view class="op-m-y-lg"><u-line color="#eeeeee"></u-line></view>
          </template>
        </view>
      </div>
    </div>

    <!-- 存在规则的活动 -->
    <!-- '101', '106', '107', '108', '109' -->
    <view class="business-specification" v-else-if="activitySpecFormat">
      <view v-if="subsidyOrderInfo && subsidyOrderInfo.itemList && subsidyOrderInfo.itemList.length">
        <view v-for="(item, index) in subsidyOrderInfo.itemList" :key="item.id">
          <view class="cell-group__sub-title op-p-b-lg">{{ item.category }}</view>
          <view class="op-flex-xy-center op-flex-between">
            <view class="op-flex-xy-center" @click="handleTips">
              规格尺寸
              <sl-icon class="op-m-l-10" name="yiwen" :color="activityColor" size="28rpx"></sl-icon>
            </view>
            <view class="op-flex-xy-center">
              <view class="op-flex-xy-center op-flex-between">
                <view class="op-m-r-sm op-m-l-base">长</view>
                <input
                  v-if="['107', '109'].includes(activityId)"
                  style="width: 84rpx"
                  class="form-2__input-class"
                  placeholder-class="form-2__placeholder"
                  type="digit"
                  v-model.number="item.length"
                  placeholder="请输入"
                  maxlength="5"
                  @input="handleInputInteger($event, index, 'length')"
                />
                <view v-else class="business-specification__input">{{ item.length || 0 }}</view>
              </view>
              <view class="op-flex-xy-center op-flex-between">
                <view class="op-m-r-sm op-m-l-base">宽</view>
                <input
                  v-if="['107', '109'].includes(activityId)"
                  style="width: 84rpx"
                  class="form-2__input-class"
                  placeholder-class="form-2__placeholder"
                  type="digit"
                  v-model.number="item.width"
                  placeholder="请输入"
                  maxlength="5"
                  @input="handleInputInteger($event, index, 'width')"
                />
                <view v-else class="business-specification__input">{{ item.width || 0 }}</view>
              </view>
              <view class="op-flex-xy-center op-flex-between">
                <view class="op-m-r-sm op-m-l-base">高</view>
                <input
                  v-if="['107', '109'].includes(activityId)"
                  style="width: 84rpx"
                  class="form-2__input-class"
                  placeholder-class="form-2__placeholder"
                  type="digit"
                  v-model.number="item.height"
                  placeholder="请输入"
                  maxlength="5"
                  @input="handleInputInteger($event, index, 'height')"
                />
                <view v-else class="business-specification__input">{{ item.height || 0 }}</view>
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
          <div
            class="op-flex op-flex-wrap op-m-t-10"
            style="margin-bottom: -16rpx"
            v-if="item.attachmentList && item.attachmentList.length"
          >
            <div class="op-m-r-base op-m-b-base" v-for="cItem in item.attachmentList" :key="cItem.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="item.previewImages"
                :isOriginImage="true"
                :src="handlePath(cItem.ossKey)"
              ></sl-image-custom>
            </div>
          </div>
          <view class="op-p-y-lg">
            <view class="business-specification__line"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 其他活动 -->
    <view class="business-table" v-else>
      <view class="business-table__th op-flex-y-center">
        <view class="op-flex-1 op-text-left">类目</view>
        <view class="w120">数量</view>
        <view class="w220">合同金额(单价)</view>
      </view>
      <view v-if="subsidyOrderInfo && subsidyOrderInfo.itemList && subsidyOrderInfo.itemList.length">
        <view class="business-table__tr op-flex-y-center" v-for="item in subsidyOrderInfo.itemList" :key="item.code">
          <view class="op-flex-1 op-text-left">{{ item.category }}</view>
          <view class="w120">× {{ item.num }}</view>
          <view class="w220">￥{{ getAmountThousands(item.price) }}</view>
        </view>
      </view>
    </view>

    <view v-if="activityId !== '301'">
      <view class="cell-group__sub2-title op-p-t-lg">电子合同</view>
      <view class="cell-group__file info" v-if="!econtractPdfAttachmentList.length">文件暂未生成</view>
      <view v-else>
        <view v-for="item in econtractPdfAttachmentList" :key="item.id" class="cell-group__file" @click="fileView(item.url)">
          <view>{{ item.name }}</view>
          <view style="color: #666666; font-size: 23rpx; font-weight: 300" v-if="item.uploadDt">更新时间： {{ item.uploadDt }}</view>
        </view>
      </view>
    </view>
    <view v-if="invoiceAttachmentList.length">
      <view class="cell-group__sub2-title op-p-t-lg">电子发票</view>
      <view v-for="(item, index) in invoiceAttachmentList" :key="index" class="cell-group__file" @click="fileView(item.url)">
        <view>{{ item.name }}</view>
        <view style="color: #666666; font-size: 23rpx; font-weight: 300" v-if="item.uploadDt">更新时间： {{ item.uploadDt }}</view>
      </view>
    </view>
  </view>
</template>
<script>
import { getAmountThousands, handlePath } from '@/utils/tools'
import { Alert } from '@/utils/dialog'

export default {
  filters: {
    formatDate: function (value) {
      if (!value) {
        return ''
      }
      return uni.$u.timeFormat(value, 'yyyy-mm-dd hh:MM:ss') || ''
    }
  },
  props: {
    activityId: {
      type: String,
      default: null
    },
    activityInfo: {
      type: Object,
      default: () => ({})
    },
    subsidyOrderInfo: {
      type: Object,
      default: () => ({})
    },
    activityColor: {
      type: String,
      default: null
    },
    activityCategoryType: {
      type: String,
      default: ''
    },
    // 是否可编辑SN码
    snEdit: {
      type: Boolean,
      default: false
    },
    showSNModel: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      flag: false,
      invoiceAttachmentList: []
    }
  },
  computed: {
    // 合同附件
    econtractPdfAttachmentList() {
      return this.subsidyOrderInfo?.econtractPdfAttachmentList || []
    },
    // 是否存在规格
    activitySpecFormat() {
      const categoryList = this.activityInfo?.categoryList || []
      return !!categoryList[0]?.specFormat
    }
  },
  watch: {
    subsidyOrderInfo(info) {
      if (info?.id && !this.flag) {
        // this.getInvoice(info.id)
        this.getAuditFileDetail(info.id)
      }
    }
  },
  destroyed() {
    this.flag = false
  },
  methods: {
    getAmountThousands,
    handlePath,
    handleInputInteger(e, index, keyName) {
      const val = e?.detail?.value
      this.$nextTick(() => {
        const _val = Math.floor(val) || 0
        this.$emit('changeItemListAttr', index, keyName, _val)
      })
    },
    // 规格规格提示
    handleTips() {
      Alert('定制大类尺寸不确定时就填写跟客户约定的大概尺寸，跟客户讲清楚产品实际交付尺寸以实际下单为准')
    },
    // 查看PDF附件
    fileView(contractFileUrl) {
      if (!contractFileUrl) {
        this.$Toast('文件暂未生成，请稍候重试')
        return
      }
      this.$showLoading()
      uni.downloadFile({
        url: contractFileUrl,
        success: (res) => {
          const filePath = res.tempFilePath
          uni.openDocument({
            filePath: filePath,
            showMenu: true,
            success: () => {
              this.$hideLoading()
            },
            fail: () => {
              this.$hideLoading()
              this.$Toast('链接有误,查看失败')
            }
          })
        },
        fail: () => {
          this.$hideLoading()
          this.$Toast('链接有误,查看失败')
        }
      })
    },
    // async getInvoice(subsidyOrderId) {
    //   if (!subsidyOrderId || this.subsidyOrderInfo?.invoiceStatus !== 'invoice_created') {
    //     return
    //   }
    //   const { status, data } = await this.$http('stateSubsidy/subsidyOrderInvoiceGet', {
    //     subsidyOrderId
    //   })
    //   this.flag = true
    //   if (!status || !data) {
    //     return
    //   }
    //   const arr = data.split('?')[0].split('.')
    //   this.invoiceAttachmentList = [
    //     {
    //       name: `${this.subsidyOrderInfo?.customerName || ''}-${this.subsidyOrderInfo?.customerTel || ''}.${arr[arr.length - 1]}`,
    //       url: data,
    //       uploadDt: this.subsidyOrderInfo?.invoiceIssuedDate || null
    //     }
    //   ]
    // },
    async getAuditFileDetail(subsidyOrderId) {
      if (!subsidyOrderId) {
        return
      }
      const { status, data } = await this.$http('stateSubsidy/subsidyOrderGetAuditFileDetail', {
        subsidyOrderId
      })
      this.flag = true
      if (!status || !data) {
        return
      }
      const arr = data?.invoicePdfUrl?.split('?')[0].split('.')
      this.invoiceAttachmentList = [
        {
          name: `${this.subsidyOrderInfo?.customerName || ''}-${this.subsidyOrderInfo?.customerTel || ''}.${arr[arr.length - 1]}`,
          url: data.invoicePdfUrl,
          uploadDt: data?.invoiceIssuedDate || null
        }
      ]
    },
    // SN码数据
    getSnList() {
      return (this.subsidyOrderInfo?.itemList || []).reduce((prev, cur) => {
        if (cur?.snList?.length) {
          cur?.snList.forEach((sItem) => {
            prev.push(sItem)
          })
        }
        return prev
      }, [])
    },
    showSNModelFn() {
      this.$emit('showSNModel', true)
    }
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
.detail__jiadian {
  .case-item {
    margin-bottom: 24rpx;
  }
  .case-title {
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
    line-height: 42rpx;
  }
  .case-text {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    white-space: nowrap;
  }
  .subtotal {
    color: #333333;
    font-size: 26rpx;
    .price {
      color: #ff853f;
    }
  }
  .form-2__input-class {
    width: 100%;
    text-align: center;
    height: 40rpx;
    line-height: 40rpx;
    color: #333;
    font-size: 28rpx;
    &.error {
      border-color: $u-type-error;
    }
  }
  /deep/ .form-2__placeholder {
    font-weight: 400;
    font-size: 28rpx;
    color: #b7b7b7;
    text-align: right;
  }
}
</style>
