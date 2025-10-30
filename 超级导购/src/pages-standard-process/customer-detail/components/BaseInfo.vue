<template>
  <!-- 基本信息 -->
  <view class="right-content op-height-100 op-flex op-flex-column">
    <scroll-view scroll-y class="op-height-100">
      <u-loadmore v-if="list.length === 0" status="loading" loading-text="努力加载中" bgColor="transparent" />
      <view class="card-panel op-p-x-lg op-p-y-sm" v-for="card in list" :key="card.title">
        <view v-if="card.title" class="head-panel op-flex-between op-flex-y-center">
          <div class="title-panel op-flex-y-center">
            <view class="icon-panel"></view>
            <text class="title">{{ card.title }}</text>
          </div>
        </view>
        <div class="content-panel">
          <view
            v-show="(!cell.isHide || card.toggle) && !(cell.isEmptyHide && !cell.value)"
            class="cell"
            v-for="cell in card.list"
            :key="cell.key"
          >
            <view v-if="cell.type === 'line'" class="line"></view>
            <view v-else class="op-flex-between op-flex-y-center">
              <view class="label op-nowrap" :style="{ width: cell.label.length * 28 + 'rpx' }">
                {{ cell.label }}
              </view>
              <view class="content op-flex-1">
                <view
                  v-if="cell.type === 'time'"
                  @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '暂无', cell.label)"
                >
                  {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '暂无' }}
                </view>
                <view
                  v-else-if="cell.type === 'date'"
                  @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '暂无', cell.label)"
                >
                  {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '暂无' }}
                </view>
                <view class="op-flex op-flex-wrap op-flex-end" v-else-if="cell.type === 'brandCategoryList'">
                  <view class="op-category" v-for="(item, index) in cell.value" :key="index" :class="['op-' + item]"></view>
                </view>
                <view v-else-if="cell.type === 'audio'">
                  <text v-if="!cell.value || !cell.value.length">无</text>
                  <sl-recorder v-else :disabled="true" :value="cell.value"></sl-recorder>
                </view>
                <view v-else-if="cell.type === 'tel'" @longpress="$copyText(cell.value || '暂无', cell.label)">
                  {{ cell.value || '暂无' }}
                  <sl-crm-tel-decrypt
                    class="op-m-l-10"
                    :tel="cell.value"
                    style="display: inline-block; vertical-align: middle"
                    :customerId="serviceNoInfo.customerId"
                    :serviceId="serviceNoInfo.serviceId"
                    :orderId="serviceOrderInfo.orderId"
                    scene="customer_tel"
                    @telDecrypt="
                      (tel) => {
                        $emit('telDecrypt', tel)
                      }
                    "
                  ></sl-crm-tel-decrypt>
                </view>
                <view v-else-if="cell.type === 'serviceOrder'">
                  <text v-if="!cell.value">无</text>
                  <div class="op-flex-y-center op-flex-end">
                    <view>服务单</view>
                    <view class="op-brand" :class="['op-' + cell.value.brand]"></view>
                    <view class="op-category" :class="['op-' + cell.value.category]"></view>
                    <!-- <view>{{ cell.value.no }}</view> -->
                  </div>
                </view>
                <view v-else @longpress="$copyText(cell.value || '暂无', cell.label)">{{ cell.value || '暂无' }}</view>
              </view>
            </view>
          </view>
        </div>
      </view>
      <div class="op-p-base bottom-btn-safe-padding-bottom" style="height: 88rpx"></div>
    </scroll-view>

    <view class="btn-list bottom-btn-safe-padding-bottom op-bg-fff op-flex op-p-base">
      <div class="btn" :class="{ disabled: !!serviceOrderInfo.designerId }" @click="paichi">派尺</div>
      <div class="btn" @click="editInfo">编辑</div>
      <div class="btn" @click="viewInfo">详情</div>
    </view>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
export default {
  props: {
    serviceNoInfo: {
      type: Object,
      default: () => null
    },
    serviceOrderInfo: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      list: []
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName']),
    houseInfo() {
      return {}
    }
  },
  watch: {
    serviceOrderInfo: {
      handler(val) {
        this.init()
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getListMenuByAccount']),
    formatDate,
    setBaseInfo() {
      // 客户分类
      const customerCategory = this.serviceNoInfo.relationBusinessList
        .filter((item) => item.businessType === 'favourable_package')
        .map((item) => item.businessName)
        .join('，')
      this.list.push({
        title: '服务信息',
        list: [
          { key: '', label: '所属门店', value: this.serviceNoInfo.shopName },
          {
            key: '',
            label: '流程类型',
            value: this.getDictCodeName(
              'ROOT_MTDS_workflow_design_category',
              `ROOT_MTDS_workflow_design_category_${this.serviceOrderInfo.workflowDesignCategory}`
            )
          },
          { key: '', label: '导购', value: this.serviceOrderInfo.salesman },
          {
            key: '',
            label: '设计',
            value: (this.serviceOrderInfo.designer || '暂未分配') + ' ' + (this.serviceOrderInfo.designerLevel || 'NA级')
          }
        ]
      })
      this.list.push({
        title: '基本个人信息',
        list: [
          { key: '', label: '姓名', value: this.serviceNoInfo.name },
          { key: '', label: '手机号', value: this.serviceNoInfo.tel, type: 'tel' },
          { key: '', label: '所在地区', value: this.serviceNoInfo.regionText.split('.').join('') },
          { key: '', label: '详细地址', value: this.serviceNoInfo.address }
        ]
      })
      const brandCategoryList = []
      this.serviceNoInfo.brandCategoryList.forEach((item) => {
        const { brand, category } = item
        const index = brandCategoryList.findIndex((x) => x.key === brand)
        if (index === -1) {
          brandCategoryList.push({
            key: brand,
            label: this.getDictCodeName('ROOT_brand', 'ROOT_brand_' + brand),
            value: [category],
            type: 'brandCategoryList'
          })
        } else {
          brandCategoryList[index].value.push(category)
        }
      })
      this.list.push({
        title: '意向品类',
        list: brandCategoryList
      })
      this.list.push({
        title: '建档信息',
        list: [
          {
            key: '',
            label: '客户来源',
            value: this.getDictCodeName('ROOT_MTDS_customer_source', `ROOT_MTDS_customer_source_${this.serviceNoInfo.customerSource}`)
          },
          { key: '', label: '客户分类', value: customerCategory }
        ]
      })
      this.list.push({
        title: '',
        list: [
          {
            key: '',
            label: '客户标签',
            value: this.serviceOrderInfo.customerTypeText
          }
        ]
      })
      this.list.push({
        title: '任务信息',
        list: [
          { key: '', label: '创建人', value: this.serviceNoInfo.creator },
          { key: '', label: '创建时间', value: this.serviceNoInfo.createDt, type: 'time' },
          { key: '', label: '更新人', value: this.serviceNoInfo.lastUpdator },
          { key: '', label: '最近更新时间', value: this.serviceNoInfo.lastUpdateDt, type: 'time' }
        ]
      })
    },

    // 初始化基本信息
    async init() {
      if (!this.serviceNoInfo) {
        return
      }
      await this.selectDictMapByCon({
        dictTypeList: ['ROOT_brand', 'ROOT_MTDS_customer_source', 'ROOT_MTDS_workflow_design_category'],
        restart: true
      })
      this.list = []
      this.setBaseInfo()

      // 格式化key
      this.list.forEach((block) => {
        block.list.forEach((item) => {
          if (!item.key) {
            item.key = item.label
          }
        })
      })
    },

    async paichi() {
      const { designerId } = this.serviceOrderInfo
      if (designerId) {
        return
      }
      const paichiPermission = await this.getListMenuByAccount({
        menuPermission: 'app_serviceNo_fenpei',
        treeFlag: false,
        filterRangeFlag: false
      })
      if (!paichiPermission.length) {
        this.$Toast('当前操作无权限,请稍后再试,或先联系管理员！')
        return
      }
      this.$emit('handleTask')
      const { customerId } = this.serviceNoInfo
      const params = {
        workflowOrderType: 'workflow_orderType_design',
        customerId
      }
      this.$jumpTo({ name: 'assign-designer', params })
    },
    editInfo() {
      this.$emit('handleTask')
      const { customerId, serviceId } = this.serviceNoInfo
      const params = {
        serviceId,
        customerId,
        opCollectId: 'app_serviceNo_edit',
        currentTab: 'serviceNo'
      }
      this.$jumpTo({
        name: 'add-customer',
        params
      })
    },
    viewInfo() {
      const { customerId, serviceId } = this.serviceNoInfo
      this.$jumpTo({
        name: 'standard-process-customer-baseinfo',
        params: { customerId, serviceId }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.card-panel {
  position: relative;
  background-color: #fff;
  border-radius: 16rpx;
  margin: 0 16rpx 16rpx;
  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
  .line {
    height: 1rpx;
    background-color: #edeff5;
  }
}
.right-content {
  position: relative;
}
.btn-list {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
    }
  }
  .btn + .btn {
    margin-left: 16rpx;
  }
}
</style>
