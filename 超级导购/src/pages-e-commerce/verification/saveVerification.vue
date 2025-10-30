<template>
  <view class="op_main2 op_min_height100 op_overflow_yscroll">
    <scroll-view scroll-y>
      <view class="card_panel op-card" style="padding: 2px; margin-top: 10px">
        <view class="op-flex op-flex-center op-flex-column op-text-center">
          <span class="card_panel_contact_text">若该客户已完成合同签订任务，可点击代入合同信息</span>
          <view style="padding: 0 15rpx 15rpx 15rpx">
            <view class="card_panel_contact_btn" @click="handleInputFill">一键代入填报</view>
          </view>
        </view>
      </view>
      <sl-collapse title="合同信息" :toggler="true" :customStyle="{ margin: '20rpx 20rpx 0' }">
        <template #content>
          <sl-cell
            title="合同编号"
            titleSize="30rpx"
            titleWidth="180rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
          >
            <u-input
              v-model="params.mainContractNo"
              class="recharge-input"
              border="none"
              inputAlign="right"
              placeholderStyle="color:#999"
              placeholder="合同下单号"
            ></u-input>
          </sl-cell>
          <sl-cell
            title="合同客户号码"
            titleSize="30rpx"
            titleWidth="250rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
          >
            <u-input
              v-model="params.tel"
              type="digit"
              class="recharge-input"
              border="none"
              inputAlign="right"
              placeholderStyle="color:#999"
              @blur="checkTel"
              placeholder="客户签订留下号码"
            ></u-input>
          </sl-cell>
          <sl-cell
            title="合同金额"
            titleSize="30rpx"
            titleWidth="180rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
          >
            <u-input
              v-model="params.contractTotalAmount"
              type="digit"
              class="recharge-input"
              border="none"
              inputAlign="right"
              placeholderStyle="color:#999"
              placeholder="签订金额"
            ></u-input>
          </sl-cell>
          <sl-cell
            title="合同签订时间"
            titleSize="30rpx"
            titleWidth="250rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            :arrowRight="true"
            @onClick="showDatetimePickerFn('contractSignTime')"
          >
            <view class="op-flex op-flex-end" @click="showDatetimePickerFn('contractSignTime')">
              <text :class="[params.contractSignTime ? 'op-color-333' : 'op-color-999']">
                {{ $u.timeFormat(params.contractSignTime, 'yyyy-mm-dd') || '' }}
              </text>
            </view>
          </sl-cell>
          <sl-cell
            title="合同计入月份"
            titleSize="30rpx"
            titleWidth="250rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            :arrowRight="true"
            @onClick="showDatetimePickerFn('contractSignMonth')"
          >
            <view class="op-flex op-flex-end" @click="showDatetimePickerFn('contractSignMonth')">
              <text :class="[params.contractSignMonth ? 'op-color-333' : 'op-color-999']">
                {{ $u.timeFormat(params.contractSignMonth, 'yyyy-mm-dd') || '' }}
              </text>
            </view>
          </sl-cell>
          <!-- <sl-cell
            title="合同计入月份"
            titleSize="30rpx"
            titleWidth="250rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            :arrowRight="true"
            @onClick="showPickerFn('contractSignMonth')"
          >
            <view class="op-flex op-flex-end" @click="showPickerFn('contractSignMonth')">
              <text :class="[params.contractSignMonth ? 'op-color-333' : 'op-color-999']">
                {{ params.contractSignMonth || '登记在CRM时间' }}
              </text>
            </view>
          </sl-cell> -->
          <sl-cell
            title="成交品牌"
            titleSize="30rpx"
            titleWidth="180rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            :arrowRight="true"
            @onClick="showBrandPickerFn"
          >
            <view class="op-flex op-flex-end" @click="showBrandPickerFn">
              <text :class="[params.brandName ? 'op-color-333' : 'op-color-999']">
                {{ params.brandName || '客户签订品牌' }}
              </text>
            </view>
          </sl-cell>
          <sl-cell
            title="产品类型"
            titleSize="30rpx"
            titleWidth="180rpx"
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            :arrowRight="true"
            @onClick="showCategoryPickerFn"
          >
            <view class="op-flex op-flex-end" @click="showCategoryPickerFn()">
              <text :class="[params.productType ? 'op-color-333' : 'op-color-999']">
                {{ params.productType || '登记品类' }}
              </text>
            </view>
          </sl-cell>
          <sl-cell
            title="线上支付定金"
            titleSize="30rpx"
            titleWidth="250rpx"
            arrowRight
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            :required="true"
            @onClick="showPickerFn('onlinePay')"
          >
            <view class="op-flex op-flex-end" @click="showPickerFn('onlinePay')">
              <text :class="[params.onlinePay ? 'op-color-333' : 'op-color-999']">
                {{ params.onlinePay || '请选择' }}
              </text>
            </view>
          </sl-cell>
          <sl-cell title="合同图片" titleSize="30rpx" titleWidth="180rpx" padding="20rpx 20rpx" :required="true" :border="false"></sl-cell>
          <view class="op-flex op-flex-wrap" style="padding: 15rpx 22rpx">
            <view class="att_tips">
              注：上传合同凭证需要有客户签名页，体现品类，金额，合同页面备注拍付订单编号（否则审核不通过将无法返款）
            </view>
            <view class="input-box op-p-y-lg">
              <sl-upload v-model="params.attachments" accept="image" :width="294 / 4" :height="294 / 4" :isPrivate="true"></sl-upload>
            </view>
            <u-line class="line" />
          </view>
          <sl-cell
            title="合同优惠类型"
            titleSize="30rpx"
            titleWidth="250rpx"
            arrowRight
            padding="20rpx 20rpx"
            borderIndent="0 12rpx 0 20rpx"
            @onClick="showPickerFn('contractDiscountType')"
          >
            <view class="op-flex op-flex-end" @click="showPickerFn('contractDiscountType')">
              <text :class="[params.contractDiscountType ? 'op-color-333' : 'op-color-999']">
                {{ params.contractDiscountType || '' }}
              </text>
            </view>
          </sl-cell>
          <sl-cell title="优惠金额" titleSize="30rpx" titleWidth="180rpx" padding="20rpx 20rpx" borderIndent="0 12rpx 0 20rpx">
            <u-input v-model="params.discountAmount" type="digit" class="recharge-input" border="none" inputAlign="right"></u-input>
          </sl-cell>

          <sl-cell title="合同备注" titleSize="30rpx" titleWidth="180rpx" padding="20rpx 20rpx" :border="false"></sl-cell>
          <view class="op-flex op-flex-wrap" style="margin: 15rpx">
            <u-textarea
              v-model="params.contractRemarks"
              type="textarea"
              placeholder="如对拍付店铺来源不清楚，可在合同备注里大致填写哪个APP，但订单编号需填写清楚"
              :placeholderStyle="placeholderStyle"
              border="surround"
              count
              height="100"
              maxlength="500"
            />
          </view>
        </template>
      </sl-collapse>

      <view class="collapse-item" style="margin: 20rpx 20rpx 0">
        <view class="collapse-head">
          <view class="collapse-head-left">
            <view class="title" :style="toTitleStyle">
              <text class="op-m-r-10">拍付订单信息</text>
              <u-button
                text="新增其他拍付订单"
                shape="circle"
                size="small"
                color="#4378ff"
                customStyle="width: 240rpx;height:50rpx;margin-left: 30rpx;opacity: 0.8;"
                @click="chooseVerification"
              ></u-button>
            </view>
          </view>
          <view>
            <slot name="right"></slot>
          </view>
          <view class="collapse-head-right">
            <slot name="rightIcon"></slot>
            <view class="toggle" @click="collapseToggle">
              <view class="text">{{ toggle ? '收起' : '展开' }}</view>
              <u-icon :name="toggle ? 'arrow-up' : 'arrow-down'" size="12"></u-icon>
            </view>
          </view>
        </view>
        <view v-if="toggle">
          <view v-for="(item, index) in onlinePayInfos" :key="index">
            <view class="panel_title">
              <span>订单{{ index + 1 }}</span>
              <u-button
                text="删除"
                shape="circle"
                size="small"
                color="#dd6161"
                customStyle="width: 120rpx;height:50rpx;margin-left: 30rpx;opacity: 0.9;"
                v-if="index >= 1"
                @click="deleteVerificationObj(index)"
              ></u-button>
            </view>
            <sl-cell title="拍付订单编号" titleSize="30rpx" titleWidth="250rpx" padding="20rpx 20rpx" borderIndent="0 12rpx 0 20rpx">
              <u-input v-model="item.orderNum" class="recharge-input" border="none" inputAlign="right" placeholder="请填写"></u-input>
            </sl-cell>
            <sl-cell
              title="线上定金来源"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="20rpx 20rpx"
              borderIndent="0 12rpx 0 20rpx"
              :required="true"
            >
              <u-input v-model="item.platform" class="recharge-input" border="none" inputAlign="right" placeholder="请填写"></u-input>
            </sl-cell>
            <sl-cell title="线上定金金额" titleSize="30rpx" titleWidth="250rpx" padding="20rpx 20rpx" borderIndent="0 12rpx 0 20rpx">
              <u-input
                v-model="item.depositAmount"
                type="digit"
                class="recharge-input"
                border="none"
                inputAlign="right"
                placeholder="请填写"
              ></u-input>
            </sl-cell>
            <sl-cell title="网销优惠金额" titleSize="30rpx" titleWidth="250rpx" padding="20rpx 20rpx" borderIndent="0 12rpx 0 20rpx">
              <u-input
                v-model="item.onlineSalesDiscountAmount"
                type="digit"
                class="recharge-input"
                border="none"
                inputAlign="right"
                placeholder="请填写"
              ></u-input>
            </sl-cell>
          </view>
        </view>
      </view>

      <root-portal>
        <u-datetime-picker
          v-if="showDatetimePicker"
          :show="showDatetimePicker"
          :value="params[pickerKey] || new Date().getTime()"
          :closeOnClickOverlay="true"
          @close="showDatetimePicker = false"
          @cancel="showDatetimePicker = false"
          @confirm="dateTimeConfirm"
          mode="date"
          :immediateChange="true"
        ></u-datetime-picker>
        <u-picker
          :show="showPicker"
          :columns="[pickerList]"
          :closeOnClickOverlay="true"
          keyName="label"
          @confirm="pickerConfirm"
          @cancel="showPicker = false"
          @close="showPicker = false"
          :immediateChange="true"
        ></u-picker>
        <u-picker
          v-if="brandCategoryList"
          :show="showBrandPicker"
          :defaultIndex="[defaultBrandIndex]"
          :columns="[brandCategoryList]"
          keyName="brandName"
          @confirm="chooseBrand"
          :closeOnClickOverlay="true"
          @close="showBrandPicker = false"
          @cancel="showBrandPicker = false"
          :immediateChange="true"
        ></u-picker>
        <u-picker
          v-if="categoryList"
          :show="showCategoryPicker"
          :defaultIndex="[defaultCategoryIndex]"
          :columns="[categoryList]"
          keyName="categoryName"
          @confirm="chooseCategory"
          :closeOnClickOverlay="true"
          @close="showCategoryPicker = false"
          @cancel="showCategoryPicker = false"
        ></u-picker>

        <u-modal
          :show="showModal"
          title="请选择代入的合同信息"
          :showCancelButton="true"
          @confirm="modalConfirmFun"
          @cancel="showModal = false"
        >
          <view class="radio-content">
            <u-radio-group v-model="checkMainContractNo" placement="column">
              <view v-for="(item, index) in serviceOrderList" :key="index" class="radio op-p-y-sm op-flex op-flex-y-center op-m-b-10">
                <view class="radio-item">
                  <u-radio activeColor="#3D7FFF" :label="item.mainContractNo" :name="item.mainContractNo"></u-radio>
                </view>
              </view>
            </u-radio-group>
          </view>
        </u-modal>
      </root-portal>
      <view class="op-flex op-flex-row op-flex-between opacity08" style="height: 50px; padding: 40rpx">
        <u-button text="取消" shape="circle" color="#dd6161" @click="handleCancel"></u-button>
        <u-button text="提交核销" shape="circle" color="#4378ff" @click="handleSubmit"></u-button>
      </view>
    </scroll-view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { mapActions } from 'vuex'
import { request } from '@/services'
import { handlePath } from '@/utils/tools'
import { isMobile } from '@/utils/validate'
import { showLoading, hideLoading } from '@/utils/loading'
export default {
  components: {},
  props: {},
  data() {
    return {
      showPicker: false,
      showMonthPicker: false,
      showDatetimePicker: false,
      showBrandPicker: false,
      showCategoryPicker: false,
      showPaymentPicker: false,
      defaultBrandIndex: 0,
      defaultCategoryIndex: 0,
      pickerList: [],
      // 表单提示样式
      placeholderStyle: 'font-size: 26rpx; font-weight: 400 !important',
      contractRemark: '111',
      showModal: false,
      id: '', // 拍付订单ID
      serviceOrderList: null,
      checkMainContractNo: '',
      brandCategorySelect: [],
      brandCategoryList: [],
      categoryList: [],
      customerTel: '',
      dicObj: {
        contractSignMonth: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], // 合同计入月份
        onlinePay: ['是', '否'], // 线上支付定金
        contractDiscountType: ['无', '特权定金', '优惠券']
      },
      onlinePayInfos: [
        {
          purchaseOrderId: '', //拍付单主键id
          orderNum: '', // 拍付订单编号 - 取拍付订单的订单编号
          platform: '', // 线上定金来源 - 取拍付订单的来源平台
          depositAmount: '', // 线上定金金额
          onlineSalesDiscountAmount: '' // 网销优惠金额
        }
      ],
      purchaseOrderId: '',
      params: {
        purchaseOrderId: '', //拍付单主键id
        orderId: '', //电商订单id
        mainContractNo: '', // 合同编号
        tel: '', // 客户手机号码
        contractTotalAmount: '', // 合同金额
        contractSignTime: '', // 合同签订时间
        contractSignMonth: '', // 合同计入月份
        brandName: '', // 成交品牌
        productType: '', // 产品类别
        onlinePay: '', // 线上支付定金
        onlinePayInfos: [
          //线上支付拍付单信息
          {
            purchaseOrderId: '', //拍付单主键id
            orderNum: '', // 拍付订单编号 - 取拍付订单的订单编号
            platform: '', // 线上定金来源 - 取拍付订单的来源平台
            depositAmount: '', // 线上定金金额
            onlineSalesDiscountAmount: '' // 网销优惠金额
          }
        ],
        contractDiscountType: '', // 合同优惠类型
        discountAmount: '', // 优惠金额
        contractRemarks: '', // 合同备注
        attachments: [] // 合同图片
      },

      toggle: true,
      checkedIdList: [], // 拍付订单信息
      orderId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },

  methods: {
    ...mapActions(['selectDictMapByCon']),
    handlePath,
    // 获取用户品牌品类(专业能力)
    async getUserBrandCategory() {
      const { status, data, message } = await this.$http('common/getBrandListByUserId', { userId: this.userInfo.id || '' })
      if (!status) {
        this.$Toast(message || '标签品牌品类失败')
        return
      }
      const brandCategoryList = data.reduce((ele, item) => {
        if (!ele[item.brandName]) {
          ele[item.brandName] = {
            brand: item.brand,
            brandName: item.brandName,
            children: [{ ...item, brandCategory: item.brand + '-' + item.category }]
          }
        } else {
          ele[item.brandName].children.push({
            ...item,
            brandCategory: item.brand + '-' + item.category
          })
        }
        return ele
      }, [])
      this.brandCategoryList = Object.keys(brandCategoryList).map((i) => brandCategoryList[i])

      this.brandCategoryList.forEach((item) => {
        if (this.params.brand === item.brand) {
          item.children.forEach((x) => {
            this.categoryList.push({
              category: x.category,
              categoryName: x.categoryName
            })
          })
        }
      })
    },
    async checkTel() {
      // 上一次校验通过的手机号与当前手机号相同则不再校验
      if (this.params.customerTel === this.customerTel || !this.params.customerTel) {
        return
      }
      if (!isMobile(this.params.customerTel)) {
        this.$Toast('手机号码格式不正确')
        return
      }
    },
    /* 一键代入填报 */
    handleInputFill() {
      if (!this.serviceOrderList) {
        uni.showToast({ title: '合同信息不存在', mask: true, icon: 'none' })
        return
      }
      if (this.serviceOrderList.length > 1) {
        /* 存在多个已完成合同签订的任务 */
        this.showModal = true
      }
      if (this.serviceOrderList.length === 1) {
        /* 存在一个已完成合同签订的任务 */
        this.showModal = false
        const newParams = {}
        Object.keys(this.params).forEach((key) => {
          newParams[key] = this.serviceOrderList[0][key] || ''
        })
        this.orderId = this.serviceOrderList[0].orderId
        this.params = newParams
      }
    },

    showPickerFn(key) {
      this.pickerList = this.dicObj[key]
      this.pickerKey = key
      this.showPicker = true
    },
    showDatetimePickerFn(type) {
      this.pickerKey = type
      this.$nextTick(() => {
        this.showDatetimePicker = true
      })
      this.$forceUpdate()
    },
    showBrandPickerFn() {
      this.showBrandPicker = true
    },
    showCategoryPickerFn() {
      if (!this.brandCategoryList) {
        return
      }
      if (!this.params.brandName) {
        this.$Toast('请先选择成交品牌')
        return
      }
      this.pickerList = this.categoryList
      this.showCategoryPicker = true
    },
    chooseBrand({ value }) {
      this.params.brandName = value[0].brandName
      this.setCategoryList()
      this.showBrandPicker = false
    },
    chooseCategory({ value }) {
      this.params.productType = value[0].categoryName
      this.showCategoryPicker = false
    },
    setCategoryList() {
      this.brandCategoryList.forEach((item) => {
        if (this.params.brandName === item.brandName) {
          item.children.forEach((x) => {
            this.categoryList.push({
              category: x.category,
              categoryName: x.categoryName
            })
          })
        }
      })
    },
    dateTimeConfirm({ value }) {
      this.params[this.pickerKey] = new Date(`${this.$u.timeFormat(value, 'yyyy/mm/dd')}`).valueOf()
      this.showDatetimePicker = false
    },
    pickerConfirm(e) {
      console.log(this.pickerKey, e)
      this.params[this.pickerKey] = e.value.length && (e.value[0]['value'] || e.value[0])
      this.showPicker = false
    },
    modalConfirmFun() {
      if (!this.checkMainContractNo) {
        this.$Toast('请选择合同')
        return
      }
      const serviceOrder = this.serviceOrderList.filter((x) => x.mainContractNo === this.checkMainContractNo)[0]
      this.tel = serviceOrder.tel

      const newParams = {}
      Object.keys(this.params).forEach((key) => {
        newParams[key] = serviceOrder[key] || ''
      })
      this.params = newParams
      this.showPicker = false
      this.showModal = false
    },
    // 获取服务单列表
    async getServiceOrderList() {
      if (!this.params.purchaseOrderId) {
        return false
      }
      const { status, data, message } = await request('customer/getECommerceServiceOrderList', {
        id: this.params.purchaseOrderId
      })
      if (!status) {
        return console.error(message || '服务单信息加载失败')
      }
      /* 已完成合同签订服务单 */
      this.serviceOrderList = data
    },
    collapseToggle() {
      this.$emit('change', this.toggle)
      this.toggle = !this.toggle
    },
    /* 选择其他拍付订单 */
    chooseVerification() {
      this.checkedIdList = this.onlinePayInfos.filter((x) => x.purchaseOrderId).map((y) => y.purchaseOrderId)
      this.$jumpTo({
        name: 'chooseVerification',
        params: { checkedIdList: this.checkedIdList, orderId: this.params.orderId }
      })
    },
    /* 选择拍付订单回调 */
    getEcommerceVerification(list) {
      list.forEach((item) => {
        const onlinePayInfoList = this.$deepClone(this.onlinePayInfos || [])
        const ids = onlinePayInfoList.map((x) => x.purchaseOrderId)
        if (!ids.includes(item.id)) {
          onlinePayInfoList.push({
            purchaseOrderId: item.id, //拍付订单编号
            orderNum: item.orderNum, // 拍付订单编号
            platform: item.platform, // 线上定金来源
            depositAmount: '', // 线上定金金额
            onlineSalesDiscountAmount: '' // 网销优惠金额
          })
        }
        this.params.onlinePayInfos = onlinePayInfoList
        this.onlinePayInfos = this.params.onlinePayInfos
      })
    },
    /* 删除其他拍付订单 */
    deleteVerificationObj(index) {
      this.params.onlinePayInfos.splice(index, 1)
      this.onlinePayInfos = this.params.onlinePayInfos
    },
    handleCancel() {
      uni.navigateBack()
    },
    async handleSubmit() {
      this.params.onlinePayInfos = this.onlinePayInfos
      this.params.purchaseOrderId = this.purchaseOrderId
      if (!this.validateParams()) {
        return
      }
      const params = this.$deepClone(this.params)
      console.log('params====', params)
      showLoading()
      const { status, message } = await this.$http('customer/saveVerification', params)
      hideLoading()
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '提交核销失败')
        return
      }
      uni.showModal({
        title: '提交成功!',
        confirmText: '确认',
        complete: () => {
          uni.navigateBack()
        }
      })
    },

    // 参数校验
    validateParams() {
      let validate = false
      if (!this.params.mainContractNo) {
        uni.showToast({ title: '合同编号不能为空', mask: true, icon: 'none' })
      } else if (this.params.tel && !isMobile(this.params.tel)) {
        uni.showToast({ title: '手机号码格式不正确', mask: true, icon: 'none' })
      } else if (!this.params.contractTotalAmount) {
        uni.showToast({ title: '合同金额不能为空', mask: true, icon: 'none' })
      } else if (!this.params.contractSignTime) {
        uni.showToast({ title: '请选择合同签订时间', mask: true, icon: 'none' })
      } else if (!this.params.contractSignMonth) {
        uni.showToast({ title: '请选择合同计入月份', mask: true, icon: 'none' })
      } else if (!this.params.brandName) {
        uni.showToast({ title: '请选择成交品牌', mask: true, icon: 'none' })
      } else if (!this.params.productType) {
        uni.showToast({ title: '请选择产品类型', mask: true, icon: 'none' })
      } else if (!this.params.attachments.length) {
        uni.showToast({ title: '请上传合同图片', mask: true, icon: 'none' })
      } else if (!this.params.onlinePay) {
        uni.showToast({ title: '请选择是否线上支付定金', mask: true, icon: 'none' })
      } else {
        validate = true
      }
      if (this.params.onlinePayInfos) {
        this.params.onlinePayInfos.some((x) => {
          if (!x.platform) {
            uni.showToast({ title: '线上定金来源不能为空', mask: true, icon: 'none' })
            return (validate = false)
          }
        })
      }
      return validate
    }
  },
  async onLoad(query) {
    this.purchaseOrderId = query?.id
    this.params.purchaseOrderId = query?.id
    this.params.orderId = query?.orderId
    this.onlinePayInfos[0].purchaseOrderId = query?.id
    this.onlinePayInfos[0].orderNum = query?.orderNum
    this.onlinePayInfos[0].platform = query?.platform
    await this.getServiceOrderList()
    await this.getUserBrandCategory()

    // 选择拍付订单回调
    uni.$on('chooseECommerceVerification', this.getEcommerceVerification)
  }
}
</script>

<style lang="scss" scoped>
.card_panel {
  margin-left: 15rpx;
  margin-right: 15rpx;
  .card_panel_contact_text {
    padding: 40rpx 0;
    font-size: 29rpx;
    color: #909399;
  }
  .card_panel_contact_btn {
    padding: 20rpx 20rpx;
    background-color: #4378ff;
    border-radius: 20rpx;
    color: #ffffff;
    opacity: 0.9;
    font-size: 33rpx;
  }
}
.panel_title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
  padding: 24rpx;
}
.att_tips {
  font-size: 26rpx;
  font-weight: 400;
  color: #fa3534;
}
.radio-content {
  max-height: 300px;
  overflow: auto;
  margin-top: 25rpx;
  .radio {
    border-radius: 10rpx;
    padding: 20rpx 0;
  }
}
.collapse-item {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  box-sizing: border-box;
}
.collapse-head {
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &-left {
    display: flex;
    align-items: center;
    .icon {
      margin-right: 24rpx;
    }
    .title {
      font-size: 34rpx;
      font-weight: 600;
      color: #333;
      display: flex;
      align-items: center;
      line-height: 48rpx;
    }
    .required {
      color: red;
    }
  }
  &-right {
    display: flex;
    align-items: center;
    color: #999;
    font-size: 24rpx;
    font-weight: 400;
    .toggle {
      display: flex;
      align-items: center;
      white-space: nowrap;
      margin-left: 24rpx;
    }
    .text {
      margin-right: 8rpx;
    }
  }
}
</style>
