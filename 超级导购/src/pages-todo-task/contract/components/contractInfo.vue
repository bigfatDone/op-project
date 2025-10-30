<template>
  <view class="pages-toto-task__contract-info">
    <view class="content">
      <sl-card title="合同签订任务">
        <view slot="content">
          <sl-cell title="合同号" :content="orderContract ? orderContract.contractNo : '暂无合同号'"></sl-cell>
          <sl-cell title="合同品类" required>
            <view>
              <text class="op-m-r-20">{{ currentContractCategoryName }}</text>
              <view class="select-btn" @click="chooseOrderType" v-if="isEdit">选择</view>
            </view>
          </sl-cell>
          <sl-cell title="合同类型" required>
            <view>
              <text class="op-m-r-20">{{ currentContractTypeName }}</text>
              <view class="select-btn" @click="chooseContractType" v-if="isEdit">选择</view>
            </view>
          </sl-cell>
          <sl-cell
            title="请输入门店+年份+月份+批次流水/标准样编码"
            titleWidth="500"
            :isBlock="true"
            v-if="orderMainContractCO.orderType && orderMainContractCO.orderType === 'BZYD' && !isCustomerOrder"
          >
            <u-input
              border="none"
              clearable
              v-model="orderMainContractCO.standardSampleNo"
              placeholder="请输入标准样编码"
              :placeholderStyle="placeholderStyle"
              :disabled="!isEdit"
              color="#333"
              fontSize="26rpx"
            />
          </sl-cell>
          <sl-cell title="主合同号" required align="right" v-if="!isLifeHomeMarket && !isCustomerOrder">
            <view>
              <view class="op-m-b-10">
                {{ orderMainContractCO.mainContractNo || '-' }}
              </view>
              <view v-if="isEdit">
                <view class="select-btn" @click="getMainContract">生成主合同号</view>
              </view>
            </view>
          </sl-cell>
          <template v-if="isLifeHomeMarket">
            <sl-cell title="采购订单号" required>
              <u-input
                size="mini"
                border="none"
                clearable
                inputAlign="right"
                v-model="orderMainContractCO.purchaseOrderNumber"
                placeholder="请输入采购订单号"
                :placeholderStyle="placeholderStyle"
                :disabled="!isEdit"
                color="#333"
                fontSize="26rpx"
              />
            </sl-cell>
            <sl-cell title="城市名">
              <u-input
                size="mini"
                border="none"
                clearable
                inputAlign="right"
                v-model="orderMainContractCO.cityName"
                placeholder="请输入城市名"
                :placeholderStyle="placeholderStyle"
                :disabled="!isEdit"
                color="#333"
                fontSize="26rpx"
              />
            </sl-cell>
            <sl-cell title="大客户名称">
              <u-input
                size="mini"
                border="none"
                clearable
                inputAlign="right"
                v-model="orderMainContractCO.bigCustomerName"
                placeholder="请输入大客户名称"
                :placeholderStyle="placeholderStyle"
                :disabled="!isEdit"
                color="#333"
                fontSize="26rpx"
              />
            </sl-cell>
            <sl-cell title="合同签订客户名称" titleWidth="250">
              <u-input
                size="mini"
                border="none"
                clearable
                inputAlign="right"
                v-model="orderMainContractCO.contractCustomerName"
                placeholder="请输入合同签订客户名称"
                :placeholderStyle="placeholderStyle"
                :disabled="!isEdit"
                color="#333"
                fontSize="26rpx"
              />
            </sl-cell>
          </template>
          <sl-cell title="合同签订日期" required>
            <view>
              <text class="op-m-r-20">
                {{ orderContract.contractSignTime ? formatDate(orderContract.contractSignTime, 'yyyy-MM-dd') : '-' }}
              </text>
              <view class="select-btn" @click="contractSignTimePicker = true" v-if="isEdit && !disabledFormItem">修改</view>
            </view>
          </sl-cell>
          <sl-cell title="合同交期" required>
            <view>
              <text class="op-m-r-20">
                {{ orderContract.contractDeliverDt ? formatDate(orderContract.contractDeliverDt, 'yyyy-MM-dd') : '-' }}
              </text>
              <view
                class="select-btn"
                v-if="isEdit && !orderContractSignInfo.signContracted && !disabledFormItem"
                @click="contractDeliverPicker = true"
              >
                修改
              </view>
            </view>
          </sl-cell>
          <sl-cell title="合同总金额" required>
            <u-input
              border="none"
              clearable
              type="number"
              inputAlign="right"
              v-model="orderContract.contractTotalAmount"
              :disabled="!isEdit || orderContractSignInfo.signContracted || disabledFormItem"
              placeholder="请输入合同总金额/单位:元"
              :placeholderStyle="placeholderStyle"
              color="#333"
              fontSize="26rpx"
            />
          </sl-cell>
          <sl-cell title="代金券金额">
            <u-input
              border="none"
              clearable
              type="number"
              inputAlign="right"
              v-model="orderContract.contractVoucher"
              :disabled="!isEdit"
              placeholder="请输入代金券金额/单位:元"
              :placeholderStyle="placeholderStyle"
              color="#333"
              fontSize="26rpx"
            />
          </sl-cell>
          <sl-cell title="已收款金额" :content="orderContract.contractPayedAmount || '暂未收款'"></sl-cell>
          <sl-cell title="待收款金额" :content="contractPayingAmount.toString() || '0'"></sl-cell>

          <sl-cell title="上传合同图片" :required="!orderContractSignInfo.eContractAttachments" algin="left" isBlock>
            <sl-upload
              v-model="orderContractSignInfo.photos"
              accept="image"
              :width="294 / 4"
              :height="294 / 4"
              :disabled="!isEdit"
              :deletable="isEdit"
              :maxCount="30"
              :isPrivate="true"
            ></sl-upload>
            <!-- 私密链接没上生产？ -->
            <u-alert
              type="primary"
              fontSize="22rpx"
              description="说明：如上传PNG、JPG格式图片,上传后客户在【欧派家居集团】小程序可查看对应图片。"
            ></u-alert>
          </sl-cell>
          <sl-cell title="上传合同附件" algin="left" isBlock>
            <sl-upload
              v-model="orderContractSignInfo.attachments"
              accept="all"
              :width="294 / 4"
              :height="294 / 4"
              :disabled="!isEdit"
              :deletable="isEdit"
              :isPrivate="true"
            ></sl-upload>
            <!-- 私密链接没上生产？ -->
          </sl-cell>
          <sl-cell title="电子合同文件" algin="left" isBlock v-if="orderContractSignInfo.eContractAttachments">
            <sl-upload
              v-model="orderContractSignInfo.eContractAttachments"
              accept="all"
              :width="294 / 4"
              :height="294 / 4"
              :disabled="true"
              :deletable="false"
              :isPrivate="true"
            ></sl-upload>
            <!-- 私密链接没上生产？ -->
          </sl-cell>
          <sl-cell title="合同备注" isBlock>
            <u-textarea
              v-model="orderContract.contractRemark"
              type="textarea"
              placeholder="请输入合同备注"
              :placeholderStyle="placeholderStyle"
              border="surround"
              :disabled="!isEdit"
            />
          </sl-cell>
          <sl-cell title="最新发起确认时间" titleWidth="250">
            {{ sendDt ? formatDate(sendDt, 'yyyy-MM-dd HH:mm') : '-' }}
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
                {{ item.label }}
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
        </view>
      </sl-card>
    </view>

    <!-- 单列选择器 -->
    <u-picker
      :show="singlePickerShow"
      ref="singlePickerRef"
      :columns="singlePickerColumns"
      keyName="label"
      @cancel="singlePickerClose"
      @confirm="singlePickerConfirm"
      :immediateChange="true"
    ></u-picker>

    <!-- 合同签订日期 -->
    <u-datetime-picker
      :show="contractSignTimePicker"
      @cancel="contractSignTimePicker = false"
      v-model="orderContractSignInfo.orderContract.contractSignTime"
      :maxDate="contractSignTimeStartDate"
      mode="date"
      @confirm="contractSignTimeConfirm"
      ref="contractSignTimeRef"
    ></u-datetime-picker>

    <!-- 合同交期 -->
    <u-datetime-picker
      :show="contractDeliverPicker"
      @cancel="contractDeliverPicker = false"
      v-model="orderContractSignInfo.orderContract.contractDeliverDt"
      :minDate="contractDeliverStartDate"
      mode="date"
      @confirm="contractDeliverConfirm"
      ref="contractDeliverDtRef"
    ></u-datetime-picker>
  </view>
</template>

<script>
/**
 * 客户信息
 */
import { isArray, formatDate, getFlexPerchLength } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import env from '@/utils/env'
// import { actionSheet } from '@/utils/uniapi'

export default {
  props: {
    // 是否编辑模式
    isEdit: {
      type: Boolean,
      default: false
    },
    // 是否禁用
    disabledFormItem: {
      type: Boolean,
      default: false
    },
    // 合同信息
    value: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 校验合同是否需要确认
    contractConfirmVerify: {
      type: Function,
      default: () => {}
    },
    // 服务单详情
    orderSimpleInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 生活家商场标识
    isLifeHomeMarket: {
      type: Boolean,
      default: false
    },
    // 是否按客下单商场
    isCustomerOrder: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      nodeEnvType: env.nodeEnvType,
      arrList: [],
      errFile: '',
      formatDate,
      getFlexPerchLength,
      // 操作类型
      operateType: null,
      // 合同签订信息
      orderContractSignInfo: null,
      // 子品类List
      subCategoryList: null,
      // 订单性质List
      contractTypeList: null,
      // 空间类型字典
      spaceTypeList: null,
      // 表单提示样式
      placeholderStyle: 'font-size: 26rpx; font-weight: 400 !important',
      // 合同签订日期Picker
      contractSignTimePicker: false,
      // 合同交期Picker
      contractDeliverPicker: false,
      // 单列选择器
      singlePickerShow: false,
      // 单列选择器数据
      singlePickerColumns: false,
      // 当前单列选择器类型
      singlePickerType: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    contractSignTimeStartDate: () => {
      return new Date().getTime()
    },
    contractDeliverStartDate: () => {
      return new Date().getTime()
    },
    orderContract() {
      return this.orderContractSignInfo?.orderContract || {}
    },
    orderMainContractCO() {
      return this.orderContractSignInfo?.orderMainContractCO || {}
    },
    orderType() {
      return this.orderContractSignInfo?.orderMainContractCO?.orderType || ''
    },
    contractCategory() {
      return this.orderContractSignInfo?.orderMainContractCO?.contractCategory || ''
    },
    // 当前合同类型名称
    currentContractTypeName() {
      if (!this.orderType) {
        return ''
      }
      return this.getLabel(this.contractTypeList, this.orderType)
    },
    // 当前系统合同类型名称
    currentContractCategoryName() {
      if (!this.contractCategory) {
        return ''
      }
      return this.getLabel(this.subCategoryList, this.contractCategory)
    },
    // 待收款金额
    contractPayingAmount() {
      const { contractTotalAmount, contractVoucher, contractPayedAmount } = this.orderContract || {}
      return +contractTotalAmount - +contractVoucher - +contractPayedAmount
    },
    confirmStatus() {
      return this.orderContract?.orderContractConfirmInfo?.confirmStatus
    },
    confirmReason() {
      return this.orderContract?.orderContractConfirmInfo?.confirmReason
    },
    sendDt() {
      return this.orderContract?.orderContractConfirmInfo?.sendDt
    }
  },
  watch: {
    value: {
      deep: true,
      handler(val) {
        this.orderContractSignInfo = val
      }
    },
    orderContractSignInfo: {
      deep: true,
      handler(val) {
        this.$emit('input', val)
      }
    },
    orderType: {
      deep: true,
      handler(val, oVal) {
        if (!oVal) {
          return
        }
        this.$emit('orderTypeChange', val)
      }
    },
    'orderContract.contractSignTime': {
      deep: true,
      handler(val) {
        if (val) {
          this.$refs.contractSignTimeRef.updateColumnValue(val)
        } else {
          this.$refs.contractSignTimeRef.updateColumnValue(Number(new Date()))
        }
      }
    },
    'orderContract.contractDeliverDt': {
      deep: true,
      handler(val) {
        val && this.$refs.contractDeliverDtRef.updateColumnValue(val)
      }
    }
  },
  created() {
    this.orderContractSignInfo = this.$deepClone(this.value)
  },
  methods: {
    ...mapActions(['getDictSimple']),
    async init(orderContractSignInfo) {
      this.orderContractSignInfo = orderContractSignInfo
      const category = orderContractSignInfo?.category
      this.$showLoading('合同信息加载中...')
      // 获取合同品类
      await this.getContractCategory({
        dataKey: 'subCategoryList',
        labelKey: 'subCategoryName',
        valueKey: 'subCategory',
        category: category,
        subCategory: null
      })

      // 获取MTDS字典
      await this.getMtdsDictList()
      this.$hideLoading()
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
        if (dataKey === 'subCategoryList') {
          const contractCategory = this.orderContractSignInfo?.orderMainContractCO?.contractCategory
          // 合同品类不存在，则默认选择第一个
          if (!contractCategory) {
            //  合同品类需默认为服务单品类 集成家居默认衣柜 没有默认第一个
            const categoryName = this.orderSimpleInfo?.categoryName
            const SPECIAL_CATEGORY_MAP = {
              集成家居: '衣柜'
            }
            const findCategory = this.subCategoryList?.find((item) => {
              return item.label === categoryName || item.label === SPECIAL_CATEGORY_MAP[categoryName]
            })
            if (findCategory) {
              this.orderContractSignInfo.orderMainContractCO.contractCategory = findCategory.value
            } else if (this.subCategoryList.length) {
              this.orderContractSignInfo.orderMainContractCO.contractCategory = this.subCategoryList[0].value
            } else {
              this.orderContractSignInfo.orderMainContractCO.contractCategory = ''
            }
          }
          // 获取合同类型
          await this.getContractCategory({
            dataKey: 'contractTypeList',
            labelKey: 'contractTypeName',
            valueKey: 'contractType',
            category: category,
            subCategory: this.orderContractSignInfo.orderMainContractCO.contractCategory
          })
        } else if (dataKey === 'contractTypeList') {
          // 合同类型不存在，则默认选择第一个
          const orderType = this.orderContractSignInfo?.orderMainContractCO?.orderType
          if (!orderType) {
            this.orderContractSignInfo.orderMainContractCO.orderType = this.contractTypeList[0]?.value
            if (this.isCustomerOrder && this.orderContractSignInfo.orderMainContractCO.orderType) {
              this.updateMainContractInfo()
            }
          }
        }
      } catch (error) {
        console.error('获取子品类、订单性质', error)
        return []
      }
    },
    // 根据value获取字典名称
    getLabel(list, value) {
      if (!value) {
        return ''
      }
      if (!isArray(list) || !list.length) {
        return value
      }
      return (list || []).reduce((prev, next) => {
        if (next.value === value) {
          prev = next.label
        }
        return prev
      }, '')
    },
    // 获取MTDS字典
    async getMtdsDictList() {
      // 空间类型字典
      const spaceTypeList = await this.getDictSimple({
        type: 'ROOT_MTDS_space_type',
        restart: true
      })
      // 当前合同签订空间
      const contractSpacesList = (this.orderContract?.contractSpaces || '').split(',')
      this.spaceTypeList = (spaceTypeList || []).reduce((prev, next) => {
        prev.push({
          ...next,
          checked: contractSpacesList.includes(next.value)
        })
        return prev
      }, [])
    },
    // 选择or取消空间
    handleSpaceType(item) {
      if (!this.isEdit) {
        return
      }
      item.checked = !item.checked
      const spaceTypeList = this.$deepClone(this.spaceTypeList)
      // 强制更新
      this.spaceTypeList = null
      this.spaceTypeList = spaceTypeList
      this.orderContract.contractSpaces = (spaceTypeList || [])
        .reduce((prev, next) => {
          next.checked && prev.push(next.value)
          return prev
        }, [])
        .join()
    },
    // 选择系统合同类型
    chooseOrderType() {
      const subCategoryList = this.subCategoryList || []
      if (!subCategoryList.length) {
        this.$Toast('系统合同类型字典数据不存在')
        return
      }
      this.singlePickerColumns = [subCategoryList]
      this.singlePickerShow = true
      this.singlePickerType = 'orderType'
    },
    // 选择合同类型
    chooseContractType() {
      const contractTypeList = this.contractTypeList || []
      if (!this.contractCategory) {
        this.$Toast('请选择系统合同类型 ')
        return
      }
      if (!contractTypeList.length) {
        this.$Toast('合同类型字典数据不存在')
        return
      }
      this.singlePickerColumns = [contractTypeList]
      this.singlePickerShow = true
      this.singlePickerType = 'contractType'
    },
    // 关闭单列选择器
    singlePickerClose() {
      this.singlePickerColumns = []
      this.singlePickerShow = false
      this.singlePickerType = ''
    },
    // 单列选择器回调
    singlePickerConfirm(data) {
      const { value } = data
      if (this.singlePickerType === 'orderType') {
        this.orderContractSignInfo.orderMainContractCO.contractCategory = value[0]?.subCategory
        this.orderContractSignInfo.orderMainContractCO.orderType = ''
        this.getContractCategory({
          dataKey: 'contractTypeList',
          labelKey: 'contractTypeName',
          valueKey: 'contractType',
          category: this.orderContractSignInfo?.category,
          subCategory: value[0]?.subCategory
        })
      } else if (this.singlePickerType === 'contractType') {
        this.orderContractSignInfo.orderMainContractCO.orderType = value[0]?.contractType
        if (this.isCustomerOrder && this.orderContractSignInfo.orderMainContractCO.orderType) {
          this.updateMainContractInfo()
        }
      }
      this.singlePickerClose()
    },
    // 按客下单更新主合同相关字段
    updateMainContractInfo() {
      this.$http('todoTask/updateMainContractInfo', { orderId: this.orderSimpleInfo.id })
    },
    // 生成主合同号
    async getMainContract() {
      const { orderType, contractCategory, standardSampleNo, purchaseOrderNumber, cityName, bigCustomerName, contractCustomerName } =
        this.orderMainContractCO
      if (!orderType) {
        this.$Toast('请选择系统合同类型')
        return
      }
      if (!contractCategory) {
        this.$Toast('请选择合同类型')
        return
      }
      if (orderType === 'BZYD' && !standardSampleNo) {
        this.$Toast('请输入标准样编码')
        return
      }

      if (this.isLifeHomeMarket && !purchaseOrderNumber) {
        this.$Toast('采购订单号不能为空')
        return false
      }

      const params = {
        orderId: this.orderSimpleInfo.id, // 服务单ID
        brand: this.orderSimpleInfo.brand, // 品牌
        category: this.orderSimpleInfo.category, // 品类
        shopId: this.orderSimpleInfo.shopId, // 服务单门店ID
        contractCategory, // 合同类型
        orderType, // 服务单类型
        standardSampleNo, // 标准样编码
        purchaseOrderNumber, // 采购订单号
        cityName, // 城市名
        bigCustomerName, // 大客户名称
        contractCustomerName, // 合同签订客户名称
        isLifeMarket: this.isLifeHomeMarket
      }
      try {
        const { status, message, data } = await this.$http('todoTask/getMainContractNo', params, { loading: '生成主合同号...' })
        if (!status) {
          this.$Toast(message || '生成主合同号失败')
          return
        }
        this.orderMainContractCO.mainContractNo = data
        this.contractConfirmVerify(orderType)
      } catch (error) {
        console.error('生成主合同号', error)
      }
    },
    // 合同签订日期回调
    contractSignTimeConfirm({ value }) {
      this.contractSignTimePicker = false
      this.orderContract.contractSignTime = value
    },
    // 合同交付确认回调
    contractDeliverConfirm({ value }) {
      this.contractDeliverPicker = false
      this.orderContract.contractDeliverDt = value
    }
  }
}
</script>
<style lang="scss" scoped>
/deep/ input {
  padding-left: 15rpx !important;
  padding-right: 15rpx !important;
}
.pages-toto-task__contract-info {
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
}
</style>
