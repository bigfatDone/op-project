<template>
  <view class="package-render">
    <PackageRender
      v-for="(item, index) in content"
      :key="item.id"
      :item="item"
      @onRenderInput="onRenderInput($event, index)"
      operationType="detail"
    ></PackageRender>

    <CustomPopup ref="customPopupRef" placeholderName="输入方案套餐名称" @save="customPopupConfirm"></CustomPopup>

    <view class="package-render__footer op-flex-xy-center">
      <view class="package-render__footer-save-btn op-m-r-lg op-flex-1" @click="handleEdit()">编辑</view>
      <view
        class="package-render__footer-save-btn op-m-r-lg op-flex-1"
        @click="setItemRelation()"
        v-if="instanceData.id && !instanceData.customerId"
      >
        关联客户
      </view>
      <view class="package-render__footer-save-btn op-flex-1" @click="handleShare()">分享套餐</view>
    </view>

    <SharePopup ref="SharePopup" :shareData="shareData" @confirm="onShareConfirm" biType="package-custom"></SharePopup>
  </view>
</template>

<script>
import { setPageTitle } from '@/utils/uniapi'

import PackageRender from '../components-widgets/render.vue'
import CustomPopup from '../components/custom-popup'
import SharePopup from '@/root-components/share-popup/index.vue'

export default {
  name: 'PackageErshiyebu598',
  components: {
    PackageRender,
    CustomPopup,
    SharePopup
  },
  data() {
    return {
      // 方案清单ID
      instanceId: '',
      content: [],
      // 已保存的套餐实例
      instanceData: {
        id: '',
        packageId: '',
        name: '',
        content: ''
      }
    }
  },
  computed: {
    shareData() {
      return {
        title: this.instanceData.name || '分享套餐',
        image: this.instanceData.coverImage || '',
        instanceId: this.instanceData?.id || '',
        shareType: 'sale-tool-package-custom',
        businessType: 'PACKAGES_CUSTOM'
      }
    }
  },
  methods: {
    // 初始化页面
    async initInstance() {
      if (!this.instanceId) {
        this.$Toast('套餐方案不存在')
        return
      }
      const { status, data } = await this.$http(
        'pricePackage/getCustomPackageInstanceDetail',
        {
          instanceId: this.instanceId
        },
        {
          loading: '正在加载套餐'
        }
      )
      if (!status) {
        return
      }
      this.content = []
      this.content = JSON.parse(data?.content || '[]')
      data.remark && this.setRemark(data.remark)
      this.instanceData = {
        ...data,
        content: ''
      }
      this.instanceData?.name && setPageTitle(this.instanceData.name)
    },
    setRemark(remark) {
      const index = this.content.findIndex((e) => e.isRemark)
      if (index > -1) {
        const nowItem = {
          ...this.content[index],
          value: remark,
          id: Date.now()
        }
        this.content.splice(index, 1, nowItem)
        return
      }
      const packageTextareaParam = {
        component: 'PackageTextarea',
        title: '备注：',
        value: remark,
        isRemark: true,
        maxlength: 1000,
        id: Date.now()
      }
      this.content.push(packageTextareaParam)
    },
    // 编辑方案
    handleEdit() {
      this.$jumpTo({
        name: 'package-custom',
        params: {
          instanceId: this.instanceId
        }
      })

      uni.$off('on-update-instance')
      uni.$once('on-update-instance', () => {
        this.initInstance()
      })
    },
    // 分享方案
    handleShare() {
      this.$refs.SharePopup.show()
    },
    onShareConfirm() {
      this.behaviorCreate()
    },
    async behaviorCreate() {
      const params = {
        categoryId: '',
        businessId: this.instanceData.instanceId,
        businessName: this.instanceData.title,
        businessType: this.instanceData.businessType,
        actionType: 'SHARE'
      }
      this.$http('case/behaviorCreate', params, { hasToast: false })
    },
    // 关联客户弹窗
    setItemRelation(item) {
      this.nowItem = item
      const params = {
        planId: this.instanceData.id, // 方案ID
        planName: this.instanceData.name, // 方案名
        customerId: this.instanceData.customerId, // 关联客户ID/潜客ID
        customerTel: this.instanceData.customerTel, // 客户电话
        customerName: this.instanceData.customerName, // 客户姓名
        bussinessType: 'saveRelation'
      }
      this.$refs.customPopupRef.show('save', params, { planNameDisabled: true })
    },
    // 套餐方案关联客户
    async customPackageSaveRelation({ customerId, planId: instanceId }) {
      if (!customerId) {
        return true
      }
      const { status, message } = await this.$http(
        'pricePackage/customPackageSaveRelation',
        {
          customerId,
          instanceId
        },
        {
          loading: '关联客户'
        }
      )
      if (!status) {
        this.$Toast(message || '客户关联失败')
        return
      }
    },
    // customPopup回调
    async customPopupConfirm(data) {
      const bussinessType = data?.bussinessType
      if (bussinessType === 'saveRelation') {
        await this.customPackageSaveRelation(data)
        this.initInstance()
      }
    },
    // 监听子组件事件
    onRenderInput(data, index) {
      this.content[index] = data
      this.content = this.$deepClone(this.content)
    }
  },
  onLoad(query) {
    this.instanceId = query?.instanceId
    this.initInstance()
  }
}
</script>

<style lang="scss" scoped>
.package-render {
  padding-bottom: calc(constant(safe-area-inset-bottom) + 144rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 144rpx);
  /* 兼容 iOS >= 11.2 */
}
.package-render__footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  box-shadow: 0 -2rpx 4rpx 0 #ecf1fc;
  padding: 24rpx 24rpx 0;
  z-index: 99;
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
  .package-render__footer-save-btn {
    background: #4378ff;
    color: #fff;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    line-height: 1;
    padding: 24rpx 0;
    text-align: center;
  }
}
</style>
