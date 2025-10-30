<template>
  <view class="safe-padding-bottom" :style="activityBgRgba">
    <ZhengfubutieBgBox :activityImage="activityInfo.activityImage">
      <!-- 客户信息 -->
      <DetailCustomer
        v-if="activityInfo.id"
        :subsidyOrderInfo="subsidyOrderInfo"
        :activityColor="activityColor"
        :subsidyOrderDictMap="subsidyOrderDictMap"
      ></DetailCustomer>

      <!-- 购买明细 -->
      <view class="op-m-t-lg">
        <DetailPurchase
          v-if="activityInfo.id"
          :activityId="activityId"
          :activityInfo="activityInfo"
          :subsidyOrderInfo="subsidyOrderInfo"
          :activityColor="activityColor"
          :activityCategoryType="activityCategoryType"
          :isView="true"
          :showSNModel="showSNModel"
          @showSNModel="showSNModelFn"
          @changeItemListAttr="changeItemListAttr"
        ></DetailPurchase>
      </view>

      <view class="cell-group op-p-lg op-m-t-lg" v-if="packagePictureList.length">
        <view class="cell-group__title">外包装图</view>
        <view class="op-flex op-flex-wrap op-m-t-base">
          <view class="op-m-r-base op-m-b-base" v-for="item in packagePictureList" :key="item.ossKey">
            <sl-image-custom
              width="146rpx"
              height="146rpx"
              radius="8rpx"
              :isPreview="true"
              :previewImages="subsidyOrderInfo.packagePicturePreviewImages"
              :isOriginImage="true"
              :src="handlePath(item.ossKey)"
            ></sl-image-custom>
          </view>
        </view>
      </view>

      <view class="cell-group op-p-lg op-m-t-lg" v-if="receiveInstallPictureList.length">
        <view class="cell-group__title">安装图</view>
        <view class="op-flex op-flex-wrap op-m-t-base">
          <view class="op-m-r-base op-m-b-base" v-for="item in receiveInstallPictureList" :key="item.ossKey">
            <sl-image-custom
              width="146rpx"
              height="146rpx"
              radius="8rpx"
              :isPreview="true"
              :previewImages="subsidyOrderInfo.receiveInstallPreviewImages"
              :isOriginImage="true"
              :src="handlePath(item.ossKey)"
            ></sl-image-custom>
          </view>
        </view>
      </view>

      <!-- 相关资料 -->
      <view class="cell-group op-p-lg op-m-t-lg" v-if="houseAttachmentList.length || idCardFrontImage.length || idCardBackImage.length">
        <view class="cell-group__title">相关资料</view>
        <!-- 房产信息 -->
        <view v-if="houseAttachmentList.length">
          <view class="cell-group__sub2-title op-p-y-lg">房产信息</view>
          <view class="op-flex op-flex-wrap" style="margin-bottom: -16rpx">
            <view class="op-m-r-base op-m-b-base" v-for="item in subsidyOrderInfo.houseAttachmentList" :key="item.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="subsidyOrderInfo.housePreviewImages"
                :isOriginImage="true"
                :src="handlePath(item.ossKey)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
        <!-- 付款人身份证正面 -->
        <view v-if="idCardFrontImage.length">
          <view class="cell-group__sub2-title op-p-y-lg">付款人身份证正面</view>
          <view class="op-flex op-flex-wrap" style="margin-bottom: -16rpx">
            <view class="op-m-r-base op-m-b-base" v-for="item in subsidyOrderInfo.idCardFrontImage" :key="item.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="subsidyOrderInfo.idCardFrontPreviewImages"
                :isOriginImage="true"
                :src="handlePath(item.ossKey)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
        <!-- 付款人身份证反面 -->
        <view v-if="idCardBackImage.length">
          <view class="cell-group__sub2-title op-p-y-lg">付款人身份证反面</view>
          <view class="op-flex op-flex-wrap" style="margin-bottom: -16rpx">
            <view class="op-m-r-base op-m-b-base" v-for="item in subsidyOrderInfo.idCardBackImage" :key="item.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="subsidyOrderInfo.idCardBackPreviewImages"
                :isOriginImage="true"
                :src="handlePath(item.ossKey)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
      </view>

      <!-- 送货佐证资料 -->
      <view class="cell-group op-p-lg op-m-t-lg" v-if="doorPlatePicList.length || deliveryOrderPicList.length">
        <view class="cell-group__title">送货佐证资料</view>
        <!-- 带定位的门牌照 -->
        <view v-if="doorPlatePicList.length">
          <view class="cell-group__sub2-title op-p-y-lg">带定位的门牌照</view>
          <view class="op-flex op-flex-wrap" style="margin-bottom: -16rpx">
            <view class="op-m-r-base op-m-b-base" v-for="item in subsidyOrderInfo.doorPlatePicList" :key="item.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="subsidyOrderInfo.doorPlatePicPreviewImages"
                :isOriginImage="true"
                :src="handlePath(item.ossKey)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
        <!-- 带定位的送货照 -->
        <view v-if="deliveryOrderPicList.length">
          <view class="cell-group__sub2-title op-p-y-lg">带定位的送货照</view>
          <view class="op-flex op-flex-wrap" style="margin-bottom: -16rpx">
            <view class="op-m-r-base op-m-b-base" v-for="item in subsidyOrderInfo.deliveryOrderPicList" :key="item.ossKey">
              <sl-image-custom
                width="146rpx"
                height="146rpx"
                radius="8rpx"
                :isPreview="true"
                :previewImages="subsidyOrderInfo.deliveryOrderPicPreviewImages"
                :isOriginImage="true"
                :src="handlePath(item.ossKey)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
      </view>

      <!-- 合同报价清单附件 -->
      <view class="cell-group op-p-lg op-m-t-lg" v-if="contractAttachmentListImg.length || contractAttachmentListPdf.length">
        <view class="cell-group__title">合同报价清单附件</view>
        <view v-if="contractAttachmentListImg.length || contractAttachmentListPdf.length">
          <view class="op-m-t-base">
            <sl-upload
              v-if="contractAttachmentListImg.length > 0"
              v-model="contractAttachmentListImg"
              accept="all"
              :maxCount="10"
              :deletable="false"
              list-type="custom"
              disabled
              showDate
              :showDownload="false"
            ></sl-upload>
            <sl-upload
              v-if="contractAttachmentListPdf.length > 0"
              v-model="contractAttachmentListPdf"
              list-type="text"
              accept="all"
              :maxCount="10"
              :deletable="false"
              show-file-name
              disabled
              showDate
            ></sl-upload>
          </view>
        </view>
      </view>
    </ZhengfubutieBgBox>

    <u-modal :show="showSNModel" title="SN码示例">
      <template #default>
        <scroll-view scroll-y="true" class="case-selected" style="height: 870rpx">
          <view class="op-flex op-flex-column op-m-b-base" v-for="(item, index) in snImgList" :key="index">
            <sl-image-custom
              width="576rpx"
              radius="8rpx"
              mode="widthFix"
              bg-color="d8d8d8"
              isPreview
              :previewImages="snImgList"
              :src="item"
            ></sl-image-custom>
          </view>
        </scroll-view>
      </template>
      <template #confirmButton>
        <view class="sn-modal-button" :style="{ backgroundColor: activityColor }" @click="showSNModel = false">我知道了</view>
      </template>
    </u-modal>
    <!--  确认提交集团审核 106 108   -->
    <u-modal
      title="提交核验资料审核"
      :show="showGroupAuditModal"
      @confirm="handleGroupAuditSubmit"
      @cancel="showGroupAuditModal = false"
      showCancelButton
    >
      <view style="color: red; font-size: 28rpx">请检查送货单、验收单、安装图、报价清单资料是否都以按最新标准修改完。</view>
    </u-modal>
    <view slot="foot" v-if="isButton">
      <view class="footer" @click="handleSubmit()">
        <view class="footer-submit">提交并保存</view>
      </view>
    </view>
    <view slot="foot" v-if="isGroupAudit">
      <view class="footer" @click="onConfirmGroupAuditModal()">
        <view class="footer-submit">确认提交</view>
      </view>
    </view>
  </view>
</template>
<script>
import { mapActions } from 'vuex'
import { handlePath, objectToStyle, isImage } from '@/utils/tools'
import { hexToRgb, getSubsidyOrderSnList } from '@/pages-business/static/stateSubsidy'
import env from '@/utils/env'

import { Alert, Modal, Confirm } from '@/utils/dialog'
import ZhengfubutieBgBox from './components/bg-box.vue'
import DetailCustomer from './components/detail-customer.vue'
import DetailPurchase from './components/detail-purchase.vue'
import { subsidyOrderSubmitGroupAudit } from '@/services/apis/stateSubsidy'

export default {
  components: {
    ZhengfubutieBgBox,
    DetailCustomer,
    DetailPurchase
  },
  data() {
    return {
      // 国补状态字典
      subsidyOrderDictMap: {},
      // 活动ID
      activityId: '',
      // 补贴活动详情
      activityInfo: {},
      // 活动主题颜色
      activityColor: '#4378FF',
      // 补贴单ID
      subsidyOrderId: '',
      // 补贴单详情
      subsidyOrderInfo: null,
      // 类型
      activityCategoryType: '',
      // 是否显示提交并保存按钮
      isButton: false,
      // 是否显示提交核验资料审核
      isGroupAudit: false,
      showGroupAuditModal: false, // 显示提交核验资料审核弹窗
      showSNModel: false,
      snImgList: [
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img1.png`,
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img2.png`,
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img3.png`
      ],
      // 合同附件IMG
      contractAttachmentListImg: [],
      // 合同附件PDF
      contractAttachmentListPdf: [],
      // 合同附件活动ID
      contractInfoActivityIds: ['101', '106', '108']
    }
  },
  computed: {
    // 活动背景颜色
    activityBgRgba() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: `rgba(${r},${g},${b}, 0.1)`
      })
    },
    // 是否显示提交并保存按钮
    ifShowSubmit() {
      if (!this.subsidyOrderInfo?.itemList || !Array.isArray(this.subsidyOrderInfo.itemList)) {
        return false
      }

      // 检查 itemList 中是否有项目的 length、width、height 字段没有值
      return this.subsidyOrderInfo.itemList.some((item) => {
        // 如果 length、width、height 中有一个没有值，返回 true
        return !item.length || !item.width || !item.height
      })
    },
    // 合同附件
    econtractPdfAttachmentList() {
      return this.subsidyOrderInfo?.econtractPdfAttachmentList || []
    },
    // 房产信息附件
    houseAttachmentList() {
      return this.subsidyOrderInfo?.houseAttachmentList || []
    },
    // 付款人身份证正面
    idCardFrontImage() {
      return this.subsidyOrderInfo?.idCardFrontImage || []
    },
    // 付款人身份证反面
    idCardBackImage() {
      return this.subsidyOrderInfo?.idCardBackImage || []
    },
    // 带定位的门牌照
    doorPlatePicList() {
      return this.subsidyOrderInfo?.doorPlatePicList || []
    },
    // 带定位的送货照
    deliveryOrderPicList() {
      return this.subsidyOrderInfo?.deliveryOrderPicList || []
    },
    // 外包装图
    packagePictureList() {
      return this.subsidyOrderInfo?.packagePictureList || []
    },
    // 安装图
    receiveInstallPictureList() {
      return this.subsidyOrderInfo?.receiveInstallPictureList || []
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    handlePath,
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

      // 类型
      this.activityCategoryType = data?.activityCategoryType || ''
    },
    // 获取图片预览集
    getPreviewImages(images = []) {
      if (!Array.isArray(images)) {
        return []
      }
      return images.map((item) => {
        return handlePath(item.ossKey)
      })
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
        this.$Toast(message || '补贴单详情获取失败，请稍候重试')
        return
      }

      const itemList = (data?.itemList || []).reduce((prev, cur) => {
        prev.push({
          ...cur,
          previewImages: this.getPreviewImages(cur.attachmentList || [])
        })
        return prev
      }, [])
      data.itemList = itemList
      // 房产信息附件
      data.housePreviewImages = this.getPreviewImages(data?.houseAttachmentList || [])
      // 付款人身份证正面
      data.idCardFrontPreviewImages = this.getPreviewImages(data?.idCardFrontImage || [])
      // 付款人身份证反面
      data.idCardBackPreviewImages = this.getPreviewImages(data?.idCardBackImage || [])
      // 带定位的门牌照
      data.doorPlatePicPreviewImages = this.getPreviewImages(data?.doorPlatePicList || [])
      // 带定位的送货照
      data.deliveryOrderPicPreviewImages = this.getPreviewImages(data?.deliveryCo?.deliveryOrderPicList || [])
      // 外包装图
      data.packagePicturePreviewImages = this.getPreviewImages(data?.packagePictureList || [])
      // 安装图
      data.receiveInstallPreviewImages = this.getPreviewImages(data?.receiveInstallPictureList || [])
      this.subsidyOrderInfo = data
      // 获取补贴单SN码
      this.subsidyOrderInfo.itemList = getSubsidyOrderSnList(this.subsidyOrderInfo?.itemList)

      // 合同报价清单附件IMG
      this.contractAttachmentListImg = this.subsidyOrderInfo.contractAttachmentList.filter((item) => {
        return isImage(item.ossKey)
      })
      // 合同报价清单附件PDF
      this.contractAttachmentListPdf = this.subsidyOrderInfo.contractAttachmentList.filter(
        (item) => item.ossKey && item.ossKey.split('.').pop().toUpperCase() === 'PDF'
      )
      if (this.checkItemListAttrs(this.subsidyOrderInfo.itemList, ['length', 'width', 'height']) && this.isButton) {
        this.isButton = false
        uni.showModal({
          title: '温馨提示',
          content: '数据已补填，请耐心等待集团统一提交核验。',
          showCancel: false
        })
        return
      }
    },
    // 显示SN码示例
    showSNModelFn() {
      this.showSNModel = true
    },
    changeItemListAttr(index, keyName, val) {
      this.subsidyOrderInfo.itemList[index][keyName] = val
    },
    onConfirmGroupAuditModal() {
      this.showGroupAuditModal = true
    },
    // 提交并保存
    handleSubmit() {
      // 验证规格尺寸是否完整
      if (!this.checkItemListAttrs(this.subsidyOrderInfo.itemList, ['length', 'width', 'height'])) {
        this.$Toast('规格尺寸必填，请完善规格尺寸信息')
        return
      }

      Modal({
        title: '温馨提示',
        content: '请确认是否提交数据？提交后不可再修改。',
        confirmText: '确认',
        confirm: () => {
          this.handleSubmitFn()
        },
        cancel: () => {}
      })
    },
    // 提交核验资料审核
    async handleGroupAuditSubmit() {
      if (!this.subsidyOrderId) {
        return this.$Toast('数据异常，请稍候重试')
      }
      // 验证规格尺寸是否完整
      uni.showLoading()
      const { status, message } = await this.$http(
        'stateSubsidy/subsidyOrderSubmitGroupAudit',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      ).finally(() => {
        uni.showLoading()
      })
      if (!status) {
        return this.$Toast(message || '提交失败，请稍候重试')
      }
      this.$Toast('提交成功')
      uni.$emit('refreshSubsidyOrderList')
      uni.navigateBack()
    },
    async handleSubmitFn() {
      const params = {
        subsidyOrderId: this.subsidyOrderId,
        itemList: this.subsidyOrderInfo.itemList
      }
      const { status, message, data } = await this.$http('stateSubsidy/subsidyOrderUpdateCategorySpecInfo', params, { loading: true })
      if (!status) {
        this.$Toast(message || '更新类目规格信息失败')
        return
      }
      this.getSubsidyOrderInfo()
      this.$Toast('提交成功')
    },
    // 检查数组中的每个对象是否都有指定的属性值
    checkItemListAttrs(itemList, properties = []) {
      if (!Array.isArray(itemList) || itemList.length === 0) {
        return false
      }
      // 检查每个项目是否都有完整的属性值
      const result = itemList.every((item, index) => {
        // 检查所有可能的字段名（包括大小写变体）
        const possibleFields = properties
          .map((prop) => [
            prop, // 原始字段名
            prop.charAt(0).toUpperCase() + prop.slice(1), // 首字母大写
            prop.toUpperCase(), // 全大写
            prop.toLowerCase() // 全小写
          ])
          .flat()
        const hasAllProps = properties.every((prop) => {
          const value = item[prop]
          const valueUpper = item[prop.charAt(0).toUpperCase() + prop.slice(1)]
          const valueAllUpper = item[prop.toUpperCase()]
          const valueLower = item[prop.toLowerCase()]

          // 检查值是否有效（不为 null、undefined、空字符串、纯空格、不等于0）
          const isValid =
            value !== null &&
            value !== undefined &&
            value !== '' &&
            value.toString().trim() !== '' &&
            value !== 0 &&
            parseFloat(value) !== 0
          return isValid
        })
        return hasAllProps
      })

      return result
    },
    // 属性全都为空，表示为true；如果属性全都有值，也表示为true；否则为false
    checkObjectAttrs(obj, properties = []) {
      // 检查是否所有属性都为空
      const allEmpty = properties.every((prop) => !obj[prop])
      // 检查是否所有属性都有值
      const allFilled = properties.every((prop) => !!obj[prop])
      // 如果所有属性都为空或所有属性都有值，则返回 true
      if (allEmpty || allFilled) {
        return true
      }
      // 否则，返回 false
      return false
    }
  },
  async onLoad({ subsidyOrderId, activityId, isButton, isGroupAudit = '0' }) {
    // 批量获取字典
    this.subsidyOrderDictMap = await this.selectDictMapByCon({
      /**
       * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
       * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
       */
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status']
    })
    this.subsidyOrderId = subsidyOrderId
    this.activityId = activityId
    this.isButton = isButton
    this.isGroupAudit = isGroupAudit == '1'
    await this.getSubsidyActivityInfo(activityId)
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
.footer {
  width: 100%;
  position: fixed;
  bottom: 0;
  z-index: 100;
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
}
.footer-submit {
  width: 90%;
  height: 88rpx;
  line-height: 88rpx;
  color: #fff;
  background: #4378ff;
  border-radius: 45rpx;
  font-size: 32rpx;
  text-align: center;
  margin: 0 auto;
}
</style>
