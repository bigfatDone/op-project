<template>
  <view class="task-contract__change-info op-p-lg op-bg-fff">
    <div class="card">
      <sl-cell title="合同号" :border="true">
        <view>
          {{ orderContract.contractNo || '暂未生成' }}
        </view>
      </sl-cell>
      <sl-cell title="合同类型" :border="true">
        <view>
          {{ orderTypeLabel || '无' }}
        </view>
      </sl-cell>
      <sl-cell title="主合同号" :border="true">
        <view>
          {{ orderMainContractCO.mainContractNo || '暂未生成' }}
        </view>
      </sl-cell>
      <sl-cell title="操作人" :border="true">
        <view>
          {{ orderContract.lastUpdator || '无' }}
        </view>
      </sl-cell>
      <sl-cell title="合同交期" required>
        <view>
          <text class="op-m-r-20">
            {{ orderContract.contractDeliverDt ? formatDate(orderContract.contractDeliverDt, 'yyyy-MM-dd') : '-' }}
          </text>
          <view class="select-btn" @click="contractDeliverPicker = true">修改</view>
        </view>
      </sl-cell>
      <sl-cell title="合同增补/减退金额" :border="true" titleWidth="300rpx">
        <view>
          <input
            class="input"
            v-model="contractParams.contractChangeAmount"
            placeholder="0"
            @change="handleValue"
            @blur="handleValue"
            type="text"
          />
        </view>
      </sl-cell>
      <sl-cell title="合同总金额" :border="true">
        <view>
          {{ orderContract.originalContractTotalAmount || orderContract.contractTotalAmount || 0 }}
        </view>
      </sl-cell>

      <sl-cell title="代金券金额" :border="true">
        <view>
          <input class="input" v-model="contractParams.contractVoucher" placeholder="'代金券金额/单位:元'" type="number" />
        </view>
      </sl-cell>

      <sl-cell title="已收款金额" :border="true">
        <view>
          {{ orderContract.originalContractPayedAmount || orderContract.contractPayedAmount || 0 }}
        </view>
      </sl-cell>

      <sl-cell title="待收款金额" :border="true">
        <view>
          {{ orderContract.originalContractPayingAmount || orderContract.contractPayingAmount || 0 }}
        </view>
      </sl-cell>

      <sl-cell title="签订空间" isBlock :border="false">
        <view class="checkbox-group-wrap op-flex-xy-center op-flex-between op-flex-wrap">
          <view
            v-for="(item, index) in spaceTypeList"
            class="space-type-tabs-item op-nowrap"
            :class="{ active: item.checked }"
            :key="index"
            @click="handleSpaceType(item)"
          >
            {{ item.spaceName }}
          </view>
          <!-- 用来占位的 -->
          <template v-if="spaceTypeList && spaceTypeList.length">
            <view
              class="space-type-tabs-item hide"
              v-for="otherItem in getFlexPerchLength(spaceTypeList.length, 5)"
              :key="otherItem"
            ></view>
          </template>
        </view>
      </sl-cell>

      <sl-cell title="上传合同图片" algin="left" isBlock>
        <sl-upload v-model="contractParams.photos" accept="image" :width="294 / 4" :height="294 / 4" :isPrivate="true"></sl-upload>
        <!-- 私密链接没上生产？ -->
        <u-alert
          type="primary"
          fontSize="22rpx"
          description="说明：如上传PNG、JPG格式图片,上传后客户在【欧派家居集团】小程序可查看对应图片。"
        ></u-alert>
      </sl-cell>

      <!-- 标准品产品明细 -->
      <StandardProduct :orderContractSignInfo="orderContractSignInfo" :orderSimpleInfo="orderSimpleInfo"></StandardProduct>

      <sl-cell title="合同备注" isBlock>
        <u-textarea
          v-model="contractParams.contractRemark"
          type="textarea"
          placeholder="请输入合同备注"
          :placeholderStyle="placeholderStyle"
          border="surround"
        />
      </sl-cell>

      <view class="op-text-center op-p-lg">以上金额的单位均为元</view>

      <view class="pages-toto-task__foot op-flex-xy-center op-flex-between">
        <view class="op-flex-1 op-m-r-20 op-p-lg">
          <u-button type="primary" text="取消" size="small" @click="cancel"></u-button>
        </view>
        <view class="op-flex-1 op-m-r-20 op-p-lg">
          <u-button type="primary" text="确定" size="small" @click="confirm"></u-button>
        </view>
      </view>

      <!-- 合同交期 -->
      <u-datetime-picker
        :show="contractDeliverPicker"
        @cancel="contractDeliverPicker = false"
        v-model="contractParams.contractDeliverDt"
        :minDate="contractDeliverStartDate"
        mode="date"
        @confirm="contractDeliverConfirm"
        ref="contractDeliverDtRef"
      ></u-datetime-picker>
    </div>
  </view>
</template>
<script>
import { getFlexPerchLength, formatDate } from '@/utils/tools'
import StandardProduct from './components/standardProduct.vue'
import { mapActions } from 'vuex'
export default {
  components: { StandardProduct },
  data() {
    return {
      orderId: '',
      orderContractSignInfo: {},
      contractParams: {
        contractDeliverDt: '',
        contractChangeAmount: 0,
        contractVoucher: 0,
        contractSpace: '',
        contractRemark: '',
        photos: []
      },
      contractDeliverPicker: false,
      deliverDtParams: {
        year: true,
        month: true,
        day: true,
        hour: true,
        minute: true,
        second: false
      },
      spaceTypeList: [],
      // 服务单详情
      orderSimpleInfo: null,
      // 订单性质List
      contractTypeList: []
    }
  },
  computed: {
    contractDeliverStartDate: () => {
      return new Date().getTime()
    },
    orderContract() {
      const { orderContract } = this.orderContractSignInfo
      return orderContract || {}
    },
    orderMainContractCO() {
      return this.orderContractSignInfo?.orderMainContractCO || {}
    },
    orderTypeLabel() {
      if (!this.contractTypeList.length) {
        return
      }
      const item = this.contractTypeList.find((item) => item.orderType === this.orderContractSignInfo?.orderMainContractCO?.orderType) || {}
      return item?.orderTypeName || ''
    }
  },
  watch: {
    'orderContract.contractDeliverDt': {
      deep: true,
      handler(val) {
        val && this.$refs.contractDeliverDtRef.updateColumnValue(val)
      }
    }
  },
  methods: {
    ...mapActions(['getDictSimple']),
    getFlexPerchLength,
    formatDate,
    // 合同交付确认回调
    contractDeliverConfirm({ value }) {
      this.contractDeliverPicker = false
      this.contractParams.contractDeliverDt = value
    },
    handleValue(value) {
      const arr = value.detail.value.match(/-[0-9]\d*|[0-9]\d*/g)
      const val = arr && arr.length ? arr[0] : 0
      this.$set(this.contractParams, 'contractChangeAmount', val)
      this.$forceUpdate()
    },
    // 获取MTDS字典
    async getMtdsDictList() {
      // 空间类型字典
      const { status, data, message } = await this.$http('standardProcess/getSimpleDetails', {
        orderId: this.orderSimpleInfo.id
      })
      if (!status) {
        return
      }
      let spaceTypeList = data?.spaceAttachments || []
      // 当前合同签订空间
      const contractSpacesList = (this.orderContract?.contractSpaces || '').split(',')
      this.spaceTypeList = (spaceTypeList || []).reduce((prev, next) => {
        prev.push({
          ...next,
          checked: contractSpacesList.includes(next.spaceType)
        })
        return prev
      }, [])
    },
    async getOrderContractSignInfo() {
      if (!this.orderId) {
        return
      }
      const { status, data, message } = await this.$http('customer/contractSignInfo', {
        orderId: this.orderId,
        telEncrypt: true
      })
      if (!status) {
        this.$Toast(message || '合同信息加载失败')
        return
      }
      this.orderContractSignInfo = data
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      try {
        if (!this.orderId) {
          return
        }
        const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '合同信息加载失败')
          return
        }
        this.orderSimpleInfo = data
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取子品类、订单性质
    async getContractCategory(config) {
      const { dataKey, labelKey, valueKey, category, subCategory } = config
      try {
        if (!category) {
          return []
        }
        const params = {
          category: category,
          subCategory: null
        }
        if (subCategory) {
          params.subCategory = subCategory
        }
        const { status, data } = await this.$http('customer/contractCategory', params)
        if (!status) {
          return []
        }
        this[dataKey] = (data || []).reduce((prev, next) => {
          prev.push({
            ...next,
            label: next[labelKey],
            value: next[valueKey]
          })
          return prev
        }, [])
        console.log('contractTypeList', this.contractTypeList)
      } catch (error) {
        console.error('获取子品类、订单性质', error)
        return []
      }
    },
    // 选择产商品中心标准品回调
    orderStandardProductsEvent(orderStandardProducts) {
      this.orderContractSignInfo.orderStandardProducts = orderStandardProducts
    },
    // 选择or取消空间
    handleSpaceType(item) {
      item.checked = !item.checked
      const spaceTypeList = this.$deepClone(this.spaceTypeList)
      // 强制更新
      this.spaceTypeList = null
      this.spaceTypeList = spaceTypeList
      this.contractParams.contractSpace = (spaceTypeList || [])
        .reduce((prev, next) => {
          next.checked && prev.push(next.spaceType)
          return prev
        }, [])
        .join()
    },
    cancel() {
      uni.navigateBack()
    },
    // /crm/orderContract/change
    async confirm() {
      if (!this.contractParams.contractDeliverDt) {
        return this.$Toast('请选择合同交期')
      }
      const HandelFileData = (failArr) => {
        return failArr.map((fileItem) => {
          return {
            id: fileItem.id || '',
            name: fileItem.name,
            ossKey: fileItem.ossKey || fileItem.uid,
            uid: fileItem.ossKey || fileItem.uid,
            path: fileItem.url || fileItem.aliName,
            url: fileItem.url || fileItem.aliName
          }
        })
      }
      const params = {
        orderId: this.orderId,
        contractNo: this.orderContract.contractNo,
        mainContractNo: this.orderMainContractCO.mainContractNo,
        ...this.contractParams,
        orderStandardProducts: this.orderContractSignInfo.orderStandardProducts
      }
      params.photos = HandelFileData(params.photos)
      console.log('params', params)
      const { status, message } = await this.$http('todoTask/contractChange', params)
      if (!status) {
        return this.$Toast('操作失败' || message)
      }
      this.$Toast('变更成功！')
      setTimeout(() => {
        uni.navigateBack()
      }, 3000)
    }
  },
  async onLoad(query) {
    this.orderId = query.orderId
    this.getOrderSimpleInfo()
    await this.getOrderContractSignInfo()
    const category = this.orderContractSignInfo?.category
    const contractCategory = this.orderContractSignInfo?.orderMainContractCO?.contractCategory
    this.getContractCategory({
      dataKey: 'contractTypeList',
      labelKey: 'contractTypeName',
      valueKey: 'contractType',
      category: category,
      subCategory: contractCategory
    })
    this.getMtdsDictList()
    const { orderContract, photos } = this.orderContractSignInfo
    if (orderContract) {
      const keys = Object.keys(this.contractParams)
      keys.forEach((key) => {
        if (orderContract[key]) {
          this.contractParams[key] = orderContract[key]
        }
      })
    }
    if (photos) {
      this.contractParams.photos = photos
    }
    // 监听标准品选择完成
    uni.$on('CHOOSE_ORDER_STANDARD_PRODUCTS', this.orderStandardProductsEvent)
  },
  onUnload() {
    uni.$off('CHOOSE_ORDER_STANDARD_PRODUCTS')
    uni.$emit('refresh')
  }
}
</script>
<style lang="scss" scoped>
/deep/ input {
  padding-left: 15rpx !important;
  padding-right: 15rpx !important;
}
.task-contract__change-info {
  .select-btn {
    color: #fff;
    background-color: #4378ff;
    border-color: #4378ff;
    border-width: 1px;
    border-style: solid;
    display: inline-block;
    min-width: 100rpx;
    border-radius: 6rpx;
    font-size: 10px;
    line-height: 1;
    padding: 5rpx 10rpx;
    text-align: center;
  }
  .space-type {
    &-tabs {
      &-group {
        width: 100%;
      }
      &-item {
        width: calc(100% / 5 - 8rpx);
        font-size: 24rpx;
        font-weight: 400;
        height: 45rpx;
        line-height: 45rpx;
        background-color: #f1f3f5;
        color: #606266;
        margin-bottom: 12rpx;
        border-radius: 40rpx;
        text-align: center;
        &.active {
          color: #4367ff;
          background-color: #c6d6ff;
        }
        &.hide {
          background-color: transparent;
        }
      }
      /deep/ .u-tab-item {
        z-index: 10;
      }
    }
  }
  .input {
    border: 1rpx solid #e4e7ed;
    padding: 12rpx 20rpx;
    border-radius: 8rpx;
  }
}
</style>
