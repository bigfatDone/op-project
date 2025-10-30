<template>
  <view class="package-render">
    <!-- <sl-navbar :showSearchBtn="false"></sl-navbar> -->
    <PackageRender
      v-for="(item, index) in content"
      :key="item.id"
      :item="item"
      :operationType="item.isRemark ? 'detail' : ''"
      @onRenderInput="onRenderInput($event, index)"
    ></PackageRender>

    <CustomPopup
      ref="customPopupRef"
      :placeholderName="getPlaceholderName()"
      @save="customPopupSave"
      @jumpToShare="jumpToShare"
    ></CustomPopup>

    <view class="package-render__footer op-flex-xy-center">
      <view class="op-m-r-lg op-flex op-flex-column op-flex-xy-center" @click="showRemarkPopup = true">
        <view class="iconfont icon-tianxie" style="font-size: 48rpx"></view>
        <view style="font-size: 20rpx">备注</view>
      </view>
      <view class="package-render__footer-save-btn op-m-r-lg op-flex-1" @click="jumpList()" v-if="!instanceData.id">方案列表</view>
      <view class="package-render__footer-save-btn" style="flex: 1.5" @click="handleSubmit()">
        {{ instanceId ? '保存' : '保存并生成套餐清单' }}
      </view>
    </view>

    <!-- 备注 -->
    <u-modal :show="showRemarkPopup" title="备注" @confirm="confirm">
      <u--textarea v-model="remark" placeholder="请输入内容" count :maxlength="1000" height="100"></u--textarea>
    </u-modal>
  </view>
</template>

<script>
import { formatDate, asyncdDelay } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'

import PackageRender from './components-widgets/render.vue'
import CustomPopup from './components/custom-popup'

export default {
  name: 'PackageErshiyebu598',
  components: {
    PackageRender,
    CustomPopup
  },
  data() {
    return {
      content: [],
      // 套餐模板ID
      packageId: '',
      // 套餐实例ID
      instanceId: '',
      // 已保存的套餐实例
      instanceData: {
        id: '',
        packageId: '',
        name: '',
        content: ''
      },
      // 备注
      remark: '',
      showRemarkPopup: false
    }
  },
  methods: {
    getPlaceholderName() {
      const dateFlag = formatDate(new Date().getTime(), 'yyyy-MM-dd-HH-mm-ss')
      return '套餐方案' + dateFlag.replaceAll('-', '')
    },
    // 保存备注
    async confirm() {
      this.showRemarkPopup = false
      this.setRemark()
    },
    setRemark() {
      const index = this.content.findIndex((e) => e.isRemark)
      if (index > -1) {
        const nowItem = {
          ...this.content[index],
          value: this.remark,
          id: Date.now()
        }
        this.content.splice(index, 1, nowItem)
        return
      }
      const packageTextareaParam = {
        component: 'PackageTextarea',
        title: '备注：',
        value: this.remark,
        isRemark: true,
        maxlength: 1000,
        id: Date.now()
      }
      this.content.push(packageTextareaParam)
    },
    // 初始化套餐模板
    async initPackage() {
      const { status, data } = await this.$http(
        'pricePackage/getCustomPackageDetail',
        { packageId: this.packageId },
        { loading: '正在加载套餐' }
      )
      if (!status) {
        return
      }
      this.content = JSON.parse(data?.content || '[]')
      data?.name && setPageTitle(data.name)
      console.log('this.content=', this.content)
    },
    // 初始化套餐方案实例
    async initInstance() {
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
      this.content = JSON.parse(data?.content || '[]')
      this.instanceData = {
        ...data,
        content: ''
      }
      // 备注
      this.remark = data.remark
      this.remark && this.setRemark(this.remark)
      this.packageId = data.customPackageId
      this.instanceData?.name && setPageTitle(this.instanceData.name)
    },
    // 保存清单
    async handleSubmit() {
      // 存在套餐实例ID 直接保存套餐实例数据
      if (this.instanceData.id) {
        // 删除content remark
        const index = this.content.findIndex((e) => e.isRemark)
        index > -1 && this.content.splice(index, 1)
        const params = {
          name: this.instanceData.name,
          id: this.instanceData.id,
          customPackageId: this.instanceData.customPackageId,
          content: JSON.stringify(this.content)
        }
        await this.customPackageSave(params)
        uni.$emit('on-update-instance')
        await asyncdDelay(500)
        this.$back()
        return
      }
      // 传入组合完成的保存参数
      const params = {
        planId: this.instanceData.id, // 方案ID
        planName: this.instanceData.name, // 方案名
        customerId: this.instanceData.customerId, // 关联客户ID/潜客ID
        customerTel: this.instanceData.customerTel, // 客户电话
        customerName: this.instanceData.customerName // 客户姓名
      }
      this.$refs.customPopupRef.show('save', params, { skip: '跳过并保存' })
    },
    // 关联客户弹窗回调
    async customPopupSave(planData) {
      const { planName, customerId } = planData
      const index = this.content.findIndex((e) => e.isRemark)
      index > -1 && this.content.splice(index, 1)
      const params = {
        name: planName,
        id: '',
        customPackageId: this.packageId,
        content: JSON.stringify(this.content)
      }
      // 保存套餐方案
      const instanceId = await this.customPackageSave(params)
      if (!instanceId) {
        return
      }
      // 关联客户 当前编辑套餐方案存在绑定客户则不需要重新关联
      if (!this.instanceData.customerId && !(await this.customPackageSaveRelation({ customerId, instanceId }))) {
        return
      }
      this.$jumpTo({
        name: 'package-custom-detail',
        params: {
          packageId: this.packageId,
          instanceId: instanceId
        }
      })
    },
    // 保存套餐方案
    async customPackageSave(params) {
      params.remark = this.remark

      const {
        status,
        message,
        data: instanceId
      } = await this.$http('pricePackage/customPackageSave', params, {
        loading: '保存套餐'
      })
      if (!status || !instanceId) {
        this.$Toast(message || '套餐保存失败')
        return ''
      }
      this.$Toast('套餐保存成功')
      return instanceId
    },
    // 套餐方案关联客户
    async customPackageSaveRelation({ customerId, instanceId }) {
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
        return false
      }
      return true
    },
    jumpList() {
      this.$jumpTo('package-custom-list')
    },
    // 监听子组件事件
    onRenderInput(data, index) {
      this.content[index] = data
      this.content = this.$deepClone(this.content)
    }
  },
  onLoad(query) {
    this.instanceId = query?.instanceId
    // 存在套餐方案实例则渲染套餐实例
    if (this.instanceId) {
      this.initInstance()
      return
    }
    // 存在套餐模板则渲染套餐模板
    this.packageId = query?.packageId || '1773269745936654337'
    if (this.packageId) {
      this.initPackage()
    }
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
