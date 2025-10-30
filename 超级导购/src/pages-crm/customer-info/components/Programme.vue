<template>
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <scroll-view scroll-x class="programme-tabs op-flex op-p-y-base op-p-x-lg">
      <view
        v-for="(item, index) in actionTypeList"
        :key="index"
        @click="tabsChange(item)"
        :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
        :class="['item', item.actionType === actionType && 'active']"
      >
        {{ item.title }}
      </view>
    </scroll-view>
    <view class="section op-p-lg" v-if="actionType === 'MEASURE'">
      <view
        class="measure_records_panel op-p-30 op-m-b-base"
        v-for="(measureItem, measureIndex) in measureRecords"
        :key="measureIndex"
        @click="toMeasureDetail(measureItem)"
      >
        <view class="">量尺地址：{{ measureItem.locationAddress.locationAddress || '' }}</view>
        <view class="op-m-t-20">更新时间：{{ formatDate(measureItem.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
      </view>
      <view class="measure_records_add op-p-30 op-m-b-base" @click="addRuler">
        <view class="measure_records_add-icon op-flex op-flex-xy-center op-m-r-20">
          <u-icon name="plus" color="#3c5efe" size="23" :bold="true" class="op-flex-xy-center"></u-icon>
        </view>
        <span>添加线上量尺本</span>
      </view>
    </view>
    <view class="section op-p-lg" v-if="actionType === 'PACKAGE'">
      <u-empty
        v-if="packageList.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <template v-else>
        <template v-if="packageTabsType === 'chugui'">
          <view
            class="quoted-price-panel op-p-lg op-m-b-base op-flex-y-center"
            v-for="item in packageList"
            :key="item.id"
            @click="goToPackageDetail(item)"
          >
            <view class="info-panel op-flex-1 op-flex-column op-flex-x-center">
              <view class="title" @longpress="$copyText(item.planName, '报价名称')">{{ item.planName }}</view>
              <view class="cell op-flex-y-center op-m-t-sm">
                <view class="desc op-m-r-sm">预估价：</view>
                <view class="price-tag op-m-r-sm">套餐</view>
                <view class="desc" @longpress="$copyText(item.price, '套餐报价金额')">¥{{ item.price }}</view>
              </view>
              <view class="cell op-flex op-m-t-sm">
                <view class="desc">更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
              </view>
            </view>
            <view class="icon-panel op-flex-column op-flex-items-end">
              <view class="delete-icon" v-if="userInfo.id === item.creatorId" @click.stop="deletePackageDetail(item)">
                <u-icon name="trash-fill" size="40rpx" color="#58A1A6"></u-icon>
              </view>
              <view class="price-icon" v-else>
                <view class="iconfont icon-baojiafangan"></view>
              </view>
            </view>
          </view>
        </template>
        <template v-if="packageTabsType === 'ouboli' && packageList.length">
          <view
            class="quoted-price-panel op-p-lg op-m-b-base op-flex-y-center"
            v-for="item in packageList"
            :key="item.id"
            @click="goToPackageDetail(item)"
          >
            <view class="info-panel op-flex-1 op-flex-column op-flex-x-center">
              <view class="title" @longpress="$copyText(item.planName, '报价名称')">{{ item.customerName }}-{{ item.programmeName }}</view>
              <view class="cell op-flex op-m-t-sm">
                <view class="desc">更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
              </view>
            </view>
            <view class="icon-panel op-flex-column op-flex-items-end">
              <view class="delete-icon" v-if="userInfo.id === item.creatorId" @click.stop="deleteOuboliPackage(item)">
                <u-icon name="trash-fill" size="40rpx" color="#58A1A6"></u-icon>
              </view>
              <view class="price-icon" v-else>
                <view class="iconfont icon-baojiafangan"></view>
              </view>
            </view>
          </view>
        </template>
      </template>
    </view>
    <view class="section op-p-lg" v-if="actionType === 'DESIGN'">
      <u-empty
        v-if="designList.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <view class="design-panel op-m-b-base op-flex-y-center" v-for="item in designList" :key="item.id">
        <view class="picture op-m-r-lg">
          <image class="picture" :src="item.coverPictureUrl" mode="aspectFit"></image>
        </view>
        <view class="info-panel op-flex-1">
          <view class="title op-m-b-sm">{{ item.schemeName }}</view>
          <view class="desc op-m-b-lg">更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
          <view class="action-btns-panel op-flex op-flex-between">
            <view class="btn-item op-flex-xy-center" @click="designBtn(item, '场景')">
              <view class="iconfont icon-shipin"></view>
            </view>
            <view class="btn-item op-flex-xy-center" @click="designBtn(item, '全景图')">
              <u-icon name="photo-fill" size="40rpx" color="#5C5C66"></u-icon>
            </view>
            <view class="btn-item op-flex-xy-center" @click="designBtn(item, 'editTitle')">
              <view class="iconfont icon-bianji1"></view>
            </view>
            <view class="btn-item op-flex-xy-center" @click="designBtn(item, 'delete')">
              <u-icon name="trash-fill" size="40rpx" color="#5C5C66"></u-icon>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="section op-p-lg" v-if="actionType === 'CUSTOM_PACKAGE'">
      <u-empty
        v-if="customPackageList.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <view
        class="quoted-price-panel op-p-lg op-m-b-base op-flex-y-center"
        v-for="item in customPackageList"
        :key="item.id"
        @click="goToCustomPackageDetail(item)"
      >
        <view class="info-panel op-flex-1 op-flex-column op-flex-x-center">
          <view class="title" @longpress="$copyText(item.name, '报价名称')">{{ item.name }}</view>
          <view class="cell op-flex-y-center op-m-t-sm"></view>
          <view class="cell op-flex op-m-t-sm">
            <view class="desc">更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
          </view>
        </view>
        <view class="icon-panel op-flex-column op-flex-items-end">
          <view class="delete-icon" @click.stop="deleteCustomPackage(item)">
            <u-icon name="trash-fill" size="40rpx" color="#58A1A6"></u-icon>
          </view>
        </view>
      </view>
    </view>
  </scroll-view>
</template>
<script>
// getDesignScheme
// （方案报价tab页面：删除原内容，将已关联当前客户的设计方案及报价方案显示在tab页面中，导购工具小程序中，可对方案进行操作，APP中无操作按钮，点击跳转小程序进入设计方案详情页）

import { mapGetters } from 'vuex'
import { formatDate, objectToQuery } from '@/utils/tools'
import { Confirm, Toast } from '@/utils/dialog'
import env from '@/utils/env'

const { aiDesignUrl } = env
export default {
  data() {
    return {
      actionType: 'MEASURE',
      actionTypeList: [
        { title: '量尺记录', actionType: 'MEASURE' },
        { title: '预算方案', actionType: 'PACKAGE' },
        { title: '套餐方案', actionType: 'CUSTOM_PACKAGE' },
        { title: '设计方案', actionType: 'DESIGN' }
      ],
      packageTabsType: 'ouboli',
      measureRecords: [],
      packageList: [],
      designList: [],
      loading: '',
      customPackageList: [] // 自定义套餐方案
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'customerInfo']),
    // 服务单关联的报备
    serviceNoInfo() {
      return (this.customerInfo && this.customerInfo.serviceNoInfo) || {}
    }
  },
  methods: {
    formatDate,
    tabsChange(item) {
      this.actionType = item.actionType
    },
    packageTabsClick(e) {
      this.packageList = []
      this.packageTabsType = e.type
      this[e.fn]()
    },
    async getPackageList() {
      const { status, data, message } = await this.$http('pricePackage/selectPackagePlanPage', {
        customerId: this.serviceNoInfo.customerId,
        pageNo: 1,
        pageSize: 100
      })
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '预算方案列表获取失败')
        return
      }
      this.packageList = data.records || []
    },
    async getOuboliPackageList() {
      const { status, data, message } = await this.$http('pricePackage/quotationPlanPage', {
        customerId: this.serviceNoInfo.customerId,
        pageNo: 1,
        pageSize: 100
      })
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '预算方案列表获取失败')
        return
      }
      this.packageList = data.records || []
    },
    toMeasureDetail(item) {
      this.$jumpTo({
        name: 'pages-measuring-info',
        params: {
          measuringId: item.id,
          serviceId: this.serviceNoInfo.serviceId,
          editable: this.userInfo.id === item.creatorId ? 'yes' : 'no'
        }
      })
    },
    async addRuler() {
      const { customerId, name, nickName, tel, address } = this.serviceNoInfo
      const measureData = {
        id: '',
        customerId: customerId,
        potentialCustomerId: '',
        customerName: name || nickName,
        customerTel: tel,
        locationAddress: {
          mapType: '',
          lat: '',
          lng: '',
          locationAddress: address || '',
          floorName: ''
        },
        measureGaugeColumnList: [],
        snapshotJsonId: '',
        snapshotJson: ''
      }
      const responseData = await this.measureAdd(measureData, true)
      if (responseData?.data) {
        measureData.id = responseData.data
        uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
        this.$jumpTo({
          name: 'pages-measuring-book',
          params: { measuringId: responseData?.data, serviceId: this.serviceNoInfo.serviceId }
        })
      }
    },
    async measureAdd(params, tipsIsShow = true) {
      if (this.serviceNoInfo?.sourceChannel === '108') {
        // 电商客户
        params.sourceChannel = '108'
      }
      const responseData = await this.$http('measuring/measureSave', params, {
        loading: tipsIsShow,
        hasToast: false
      })
      if (!responseData?.data) {
        uni.showModal({
          title: '温馨提示',
          content: responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
      }
      return responseData
    },
    goToPackageDetail(item) {
      let routeName = 'cupboard-shopping-detail'
      const params = { id: item.id }
      if (this.packageTabsType === 'ouboli') {
        routeName = 'ouboli-package-comparison'
        params.type = 'view'
        params.planId = item.id
      }
      this.$jumpTo({
        name: routeName,
        params
      })
    },
    deletePackageDetail(item) {
      Confirm({
        content: '确认删除当前预算方案？请谨慎操作',
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/deletedPackagePlan', {
            planId: item.id,
            businessId: item.id,
            businessType: 'plan'
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            this.getPackageList()
          }
        }
      })
    },
    deleteOuboliPackage(item) {
      Confirm({
        title: '温馨提示',
        content: '确认清除当前客户的报价方案？请谨慎操作！',
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/quotationPlanDelete', {
            id: item.id
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            this.getOuboliPackageList()
          }
        }
      })
    },
    async getDesignList() {
      const { status, data, message } = await this.$http('customer/getDesignScheme', {
        serviceId: this.serviceNoInfo.serviceId,
        isRelation: true,
        includePotentialCustomer: true,
        pageNo: 1,
        pageSize: 100
      })
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '设计方案列表获取失败')
        return
      }
      this.designList = data.records || []
    },
    designBtn(item, type) {
      const caseId = item.schemeId.split('#')[0]
      const taskId = item.fullDesignAttachmentList.length ? JSON.parse(item.fullDesignAttachmentList[0]).id : ''
      let url = ''
      const params = {}
      switch (type) {
        case '全景图':
          url = '/#/tourdesign'
          params.taskId = taskId
          if (!taskId) {
            this.$Toast('该设计没有生成全景图')
            return
          }
          this.$jumpTo({
            name: 'h5',
            params: {
              page: encodeURIComponent(`${aiDesignUrl}${url}?${objectToQuery(params)}`),
              title: '全景图'
            }
          })
          break
        case '场景':
          url = '/#/layout-result'
          params.caseId = caseId
          params.share = true
          this.$jumpTo({
            name: 'h5',
            params: {
              page: encodeURIComponent(`${aiDesignUrl}${url}?${objectToQuery(params)}`),
              title: '场景'
            }
          })
          break
        case 'editTitle':
          uni.$emit('modal-init', {
            show: true,
            title: '修改方案名称',
            type: 'form',
            formConfig: {
              // form 配置项
              value: '',
              type: 'input',
              placeholder: '请输入新名称'
            },
            confirm: async (value) => {
              const { status, message } = await this.$http('customer/editDesignScheme', {
                id: item.id,
                schemeName: value
              })
              if (status) {
                await this.getDesignList()
              }
              this.$Toast(message)
            }
          })
          break
        case 'delete':
          Confirm({
            title: '删除设计方案',
            content: '删除设计方案后将不可恢复, 是否继续?',
            confirm: async () => {
              const { status } = await this.$http('customer/deleteDesignScheme', { id: item.id })
              if (status) {
                this.$Toast('删除成功')
              }
              await this.getDesignList()
            }
          })
          break
        default:
      }
    },
    async getMeasureRecords() {
      this.loading = 'loading'
      const params = {
        customerId: this.serviceNoInfo.customerId,
        pageNo: 1,
        pageSize: 100
      }
      const { status, message, data } = await this.$http('customer/measurePageList', params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      this.loading = 'success'
      this.measureRecords = data.records
    },
    async getCustomPackageList() {
      this.loading = 'loading'
      const params = {
        customerId: this.serviceNoInfo.customerId
      }
      const { status, message, data } = await this.$http('pricePackage/getCustomPackageListByCustomerId', params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      this.loading = 'success'
      this.customPackageList = data
    },
    deleteCustomPackage(item) {
      Confirm({
        content: '确认删除当前套餐方案？请谨慎操作',
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/customPackageDelete', {
            instanceId: item.id
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            Toast('删除成功')
            this.getCustomPackageList()
          }
        }
      })
    },
    goToCustomPackageDetail(item) {
      this.$jumpTo({
        name: 'package-custom-detail',
        params: {
          instanceId: item.id
        }
      })
    },
    async init() {
      await this.getMeasureRecords()
      await this.getOuboliPackageList()
      await this.getDesignList()
      await this.getCustomPackageList()
      this.loading = 'success'
    }
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-crm/common/style.scss';
.measure_records_add {
  height: 80rpx;
  line-height: 80rpx;
  background-color: #bac6f733;
  text-align: center;
  border-radius: 16rpx;
  &-icon {
    display: inline-block;
    background: #3e61fe1a;
    padding: 20rpx;
    border-radius: 50%;
  }
}
.design-panel {
  .picture {
    width: 280rpx;
    height: 210rpx;
    background: #cccccc;
    border-radius: 8rpx;
  }
  .title {
    font-size: 30rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 42rpx;
  }
  .desc {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 30rpx;
  }
  .btn-item {
    width: 56rpx;
    height: 56rpx;
    background: #e1e1ea;
    border-radius: 12rpx;
    color: #5c5c66;
  }
}
.quoted-price-panel {
  background: linear-gradient(131deg, #ecfcfd 0%, #cef8fb 100%);
  border-radius: 16rpx;
  .title {
    font-size: 30rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 42rpx;
  }
  .desc {
    height: 33rpx;
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 33rpx;
  }
  .price-tag {
    color: white;
    background-color: #3c5efe;
    border-radius: 22rpx;
    padding: 2rpx 10rpx;
    font-size: 12px;
  }
  .icon-panel {
    .icon-baojiafangan {
      font-size: 135rpx;
      color: #beeaed;
    }
  }
}
.programme-tabs {
  white-space: nowrap;
  box-sizing: border-box;
  width: 100%;
  .item {
    display: inline-block;
    color: #333;
    height: 64rpx;
    padding: 0 24rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
</style>
