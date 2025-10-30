<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-27 11:46:54
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-12 15:03:55
 * @FilePath: \sale-tool-frontend\src\pages-crm\contract-sign\detail.vue
-->
<template>
  <view class="contract-detail">
    <!-- 客户信息 -->
    <CustomerInfo ref="customerInfoRef" />

    <!-- 用 u-form 包装整个表单 -->
    <u-form ref="formRef" :model="signInfo.content" :rules="rules" labelWidth="200rpx">
      <!-- 选择服务单 -->
      <view class="section-container">
        <view class="section-title">选择服务单</view>
        <view class="section-content">
          <u-checkbox-group v-model="selectedServices" @change="handleOrderSelection">
            <view class="service-items">
              <view v-for="(item, index) in orderList" :key="index" class="service-item">
                <u-checkbox :name="item.orderId" :disabled="!item.checkBoxEnable" />
                <view class="op-brand" :class="[`op-${item.brand}`]"></view>
                <view class="op-category" :class="[`op-${item.category}`]"></view>
              </view>
            </view>
          </u-checkbox-group>

          <!-- 印章选择 -->
          <u-form-item label="印章选择" required>
            <u-input
              v-model="currentOrganizeName"
              placeholder="请选择印章"
              readonly
              suffixIcon="arrow-down"
              @click.native="showOrganizePicker = true"
            />
          </u-form-item>
        </view>
      </view>

      <!-- 签约信息 -->
      <view class="section-container">
        <view class="section-title">签约信息</view>
        <view v-if="signInfo.orderFormAttachmentList.length > 0" class="section-content">
          <view v-for="(orderFormItem, orderFormIndex) in signInfo.orderFormAttachmentList" :key="orderFormIndex" class="info-table">
            <view class="table-header">客户订购商品信息-{{ orderFormItem.content.brand }}</view>
            <view class="table-body">
              <view class="table-row op-flex">
                <view class="cell-label">商标/品牌</view>
                <view class="cell-value">{{ orderFormItem.content.brand }}</view>
              </view>
              <view class="table-row">
                <!-- <view class="cell-label">商品名称</view>
                <view class="cell-value">{{ orderFormItem.productName }}</view> -->
                <u-form-item label="商品名称" class="op-width-100">
                  <u-input v-model="orderFormItem.content.productName" placeholder="请输入商品名称" />
                </u-form-item>
              </view>
              <view class="table-row">
                <!-- <view class="cell-label">规格型号</view>
                <view class="cell-value">{{ orderFormItem.spec }}</view> -->
                <u-form-item label="规格型号" class="op-width-100">
                  <u-input v-model="orderFormItem.content.spec" placeholder="请输入规格型号" />
                </u-form-item>
              </view>
              <view class="table-row">
                <!-- <view class="cell-label">材料</view>
                <view class="cell-value">{{ orderFormItem.material }}</view> -->
                <u-form-item label="材料" class="op-width-100">
                  <u-input v-model="orderFormItem.content.material" placeholder="请输入材料" />
                </u-form-item>
              </view>
              <view class="table-row">
                <!-- <view class="cell-label">辅材</view>
                <view class="cell-value">{{ orderFormItem.materialSupplementary }}</view> -->
                <u-form-item label="辅材" class="op-width-100">
                  <u-input v-model="orderFormItem.content.materialSupplementary" placeholder="请输入辅材" />
                </u-form-item>
              </view>
              <view class="table-row">
                <!-- <view class="cell-label">颜色</view>
                <view class="cell-value">{{ orderFormItem.color }}</view> -->
                <u-form-item label="颜色" class="op-width-100">
                  <u-input v-model="orderFormItem.content.color" placeholder="请输入颜色" />
                </u-form-item>
              </view>

              <view class="table-row">
                <u-form-item label="数量" :prop="`orderList.${orderFormIndex}.num`" class="op-width-100">
                  <u-input v-model="orderFormItem.content.num" type="digit" placeholder="请输入数量" />
                </u-form-item>
              </view>

              <view class="table-row">
                <u-form-item label="单价" :prop="`orderList.${orderFormIndex}.price`" class="op-width-100">
                  <u-input v-model="orderFormItem.content.price" type="digit" placeholder="请输入单价" />
                </u-form-item>
              </view>

              <view class="table-row">
                <u-form-item label="合计" :prop="`orderList.${orderFormIndex}.amount`" class="op-width-100">
                  <u-input v-model="orderFormItem.content.amount" type="digit" placeholder="请输入合计" />
                </u-form-item>
              </view>

              <view class="table-row">
                <u-form-item label="备注" :prop="`orderList.${orderFormIndex}.remark`" class="op-width-100">
                  <u-textarea v-model="orderFormItem.content.remark" placeholder="请输入备注"></u-textarea>
                </u-form-item>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 合同条款 -->
      <view class="section-container">
        <view class="section-title">合同条款</view>
        <view class="section-content">
          <u-form-item label="客户总价款" prop="totalPriceAmount" required>
            <u-input v-model="signInfo.content.totalPriceAmount" type="digit" placeholder="请输入总价款" />
          </u-form-item>

          <u-form-item label="其他相关费用" prop="totalOtherAmount" required>
            <u-input v-model="signInfo.content.totalOtherAmount" type="digit" placeholder="请输入其他费用" />
          </u-form-item>

          <u-form-item label="付款方式" prop="payMethod" required>
            <view class="op-width-100">
              <view class="op-m-b-10">
                <u-input
                  v-model="currentPayMethodName"
                  type="text"
                  placeholder="请选择付款方式"
                  readonly
                  suffixIcon="arrow-down"
                  @click.native="showPayMethodPicker = true"
                ></u-input>
              </view>
              <u-input
                v-model="signInfo.content.payOtherRemark"
                placeholder="选择【其他】时，必填说明"
                :disabled="signInfo.content.payMethod === 'pay_once'"
              />
              <view v-if="showPayOtherRemarkTip" class="tip-text">{{ payOtherRemarkTipText }}</view>
            </view>
          </u-form-item>

          <u-form-item label="产品交付" prop="productDelivery" required>
            <u-input
              v-model="currentDeliveryName"
              type="text"
              placeholder="请选择交付方式"
              readonly
              suffixIcon="arrow-down"
              @click.native="showDeliveryPicker = true"
            ></u-input>
          </u-form-item>

          <u-form-item label="交货时间" prop="deliveryDate" required>
            <u-input
              v-model="signInfo.content.deliveryDate"
              placeholder="请选择时间"
              readonly
              @click.native="showTimePicker = true"
            ></u-input>
          </u-form-item>

          <u-form-item label="交货地点" prop="deliveryAddress" required>
            <u-input v-model="signInfo.content.deliveryAddress" placeholder="默认填客户地址" />
          </u-form-item>

          <u-form-item label="安装地点" prop="installAddress" required>
            <u-input v-model="signInfo.content.installAddress" placeholder="默认填客户地址" />
          </u-form-item>

          <u-form-item label="其他约定" prop="otherPromise">
            <u-textarea v-model="signInfo.content.otherPromise" placeholder="请输入其他约定内容" maxlength="500" />
          </u-form-item>

          <u-form-item label="争议解决方式" prop="disputeSolution" required>
            <view class="op-width-100">
              <view class="op-m-b-10">
                <u-input
                  v-model="currentDisputeName"
                  type="text"
                  placeholder="请选择争议解决方式"
                  readonly
                  suffixIcon="arrow-down"
                  @click.native="showDisputeMethodPicker = true"
                ></u-input>
              </view>
              <u-input
                v-model="signInfo.content.arbitrationCommittee"
                placeholder="填写当地仲裁委员会名称，选择【向仲裁委员会提请仲裁】时，必填"
              />
              <view v-if="showArbitrationCommitteeTip" class="tip-text">{{ arbitrationCommitteeTipText }}</view>
            </view>
          </u-form-item>
        </view>
      </view>

      <!-- 通用条款 -->
      <view class="section-container">
        <view class="section-title required">通用条款</view>
        <view class="section-content">
          <u-form-item label=" " labelWidth="0">
            <view>
              <!-- 条款1 -->
              <view class="input-row">
                <view class="input-row__content">
                  1、如安装完毕后因买方新增产品（金额低于
                  <u-input v-model="signInfo.content.minAmount" type="digit" :customStyle="inlineInputStyle" />
                  元）需二次上门安装的，由买方承担
                  <u-input v-model="signInfo.content.oneCallOutFee" type="digit" :customStyle="inlineInputStyle" />
                  元/次的上门费用。
                </view>
              </view>

              <!-- 条款2 -->
              <view class="input-row">
                <view class="input-row__content">
                  2、对同一交货地点，卖方只负责送货一次，如因买方原因需二次送货的，由买方承担
                  <u-input v-model="signInfo.content.secondDeliveryFee" type="digit" :customStyle="inlineInputStyle" />
                  元/次的二次送货费。
                </view>
              </view>

              <!-- 条款3 -->
              <view class="input-row">
                <view class="input-row__content">
                  3、橱柜上楼搬运费：
                  <u-input v-model="signInfo.content.minHouseLevelCg" type="digit" :customStyle="inlineInputStyle" />
                  楼住宅若无电梯，橱柜上楼搬运收
                  <u-input v-model="signInfo.content.cartageCg" type="digit" :customStyle="inlineInputStyle" />
                  元/单；
                  <u-input v-model="signInfo.content.addedMinHouseLevelCg" type="digit" :customStyle="inlineInputStyle" />
                  楼以上（含 楼），每高一层加收
                  <u-input v-model="signInfo.content.addedOneLevelCartageCg" type="digit" :customStyle="inlineInputStyle" />
                  元/单。
                  <br />
                  衣柜上楼搬运费：按合同金额的
                  <u-input v-model="signInfo.content.cartageContractPercentYg" type="digit" :customStyle="inlineInputStyle" />
                  %收取；
                  <u-input v-model="signInfo.content.addedMinHouseLevelYg" type="digit" :customStyle="inlineInputStyle" />
                  楼以上每高一层加收
                  <u-input v-model="signInfo.content.addedOneLevelCartageYg" type="digit" :customStyle="inlineInputStyle" />
                  元/套。
                  <br />
                  木门
                  <u-input v-model="signInfo.content.mumengCartage" type="digit" :customStyle="inlineInputStyle" />
                  元/扇，卫浴
                  <u-input v-model="signInfo.content.weiyuCartage" type="digit" :customStyle="inlineInputStyle" />
                  元/单，
                  <br />
                  沙发
                  <u-input v-model="signInfo.content.shafaCartage" type="digit" :customStyle="inlineInputStyle" />
                  元/单，床垫
                  <u-input v-model="signInfo.content.chuangdianCartage" type="digit" :customStyle="inlineInputStyle" />
                  元/个。
                </view>
              </view>
            </view>
            <view v-if="showGeneralTermsTip" class="tip-text">{{ generalTermsTipText }}</view>
          </u-form-item>
        </view>
      </view>

      <!-- 附件上传区域 -->
      <view class="section-container">
        <view class="section-title">附件上传</view>
        <view class="section-content">
          <!-- 添加Tab导航 -->
          <u-tabs
            v-if="orderEcontractFileList.length > 1"
            :list="
              orderEcontractFileList.map((item) => ({
                name: item.content.brand
              }))
            "
            :current="activeTabIndex"
            @change="handleTabChange"
          ></u-tabs>

          <!-- 单个服务单或当前选中Tab的附件上传 -->
          <view v-if="orderEcontractFileList.length > 0">
            <!-- <view class="order-header" v-if="orderEcontractFileList.length > 1">
              {{ `${currentOrderEcontract.content.brandName}-${currentOrderEcontract.content.categoryName}` }}
            </view> -->

            <!-- 报价 -->
            <u-form-item label="报价" required>
              <view class="upload-item">
                <view class="tip-text op-m-b-sm">(必须同时上传报价的Excel和PDF两个文件，支持pdf、xlsx格式，文件大小不超过5M)</view>
                <sl-upload
                  v-model="currentOrderEcontract.quotationAttachment"
                  accept="file"
                  :width="294 / 4"
                  :height="294 / 4"
                  :maxSize="5 * 1024 * 1024"
                  isPrivate
                  listType="text"
                  :uploadBefore="quotationUploadBefore"
                ></sl-upload>
              </view>
            </u-form-item>

            <!-- 图纸 -->
            <u-form-item label="图纸" required>
              <view class="upload-item">
                <view class="tip-text op-m-b-sm">(支持pdf、jpg、png、bmp格式，文件大小不超过5M)</view>
                <sl-upload
                  v-model="currentOrderEcontract.designPicAttachment"
                  accept="file"
                  :width="294 / 4"
                  :height="294 / 4"
                  :maxSize="5 * 1024 * 1024"
                  isPrivate
                  listType="text"
                  :uploadBefore="designPicUploadBefore"
                ></sl-upload>
              </view>
            </u-form-item>

            <!-- 方案确认函 -->
            <u-form-item label="方案确认函" required>
              <view class="upload-item">
                <view class="tip-text op-m-b-sm">(支持pdf、doc、docx格式，文件大小不超过5M)</view>
                <sl-upload
                  v-model="currentOrderEcontract.designConfirmAttachment"
                  accept="file"
                  :width="294 / 4"
                  :height="294 / 4"
                  :maxSize="5 * 1024 * 1024"
                  isPrivate
                  listType="text"
                  :uploadBefore="designConfirmUploadBefore"
                ></sl-upload>
              </view>
            </u-form-item>
          </view>

          <!-- 无服务单时的提示 -->
          <view v-else class="no-order-tip">请先选择服务单</view>
        </view>
      </view>
    </u-form>

    <view class="btn-box op-flex-x-center">
      <view v-if="existDraft" class="op-flex-1 op-m-r-lg" @click="deleteDraft">
        <u-button size="small" @click="handleDeleteDraft">删除草稿</u-button>
      </view>
      <view class="op-flex-1 op-m-r-lg">
        <u-button type="primary" size="small" @click="saveSigning('save')">保存</u-button>
      </view>
      <view class="op-flex-1"><u-button type="primary" size="small" @click="saveSigning('create')">保存并提交</u-button></view>
    </view>
    <u-safe-bottom></u-safe-bottom>

    <!-- 删除草稿弹窗 -->
    <sl-modal ref="deleteDraftModalRef">
      <view slot="content" class="madal-content">
        <view>删除将清空页面中的所有内容</view>
      </view>
    </sl-modal>

    <!-- 印章选择 -->
    <u-picker
      :show="showOrganizePicker"
      :columns="[organizeList]"
      keyName="label"
      @cancel="showOrganizePicker = false"
      @confirm="organizeSelect"
    ></u-picker>

    <!-- 付款方式选择 -->
    <u-picker
      :show="showPayMethodPicker"
      :columns="[payMethodList]"
      keyName="label"
      @cancel="showPayMethodPicker = false"
      @confirm="payMethodSelect"
    ></u-picker>

    <!-- 产品交付选择 -->
    <u-picker
      :show="showDeliveryPicker"
      :columns="[deliveryOptions]"
      keyName="label"
      @cancel="showDeliveryPicker = false"
      @confirm="deliverySelect"
    ></u-picker>

    <!-- 争议方式选择 -->
    <u-picker
      :show="showDisputeMethodPicker"
      :columns="[disputeOptions]"
      keyName="label"
      @cancel="showDisputeMethodPicker = false"
      @confirm="disputeMethodSelect"
    ></u-picker>

    <!-- 交货时间选择 -->
    <u-datetime-picker
      ref="datetimePicker"
      mode="date"
      :value="signInfo.content.deliveryDate || now"
      :show="showTimePicker"
      @confirm="chooseTime"
      :closeOnClickOverlay="true"
      @close="showTimePicker = false"
      @cancel="showTimePicker = false"
    ></u-datetime-picker>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import CustomerInfo from './components/CustomerInfo.vue'
import { formatDate, deepClone } from '@/utils/tools'
import { Toast } from '@/utils/dialog'
import { handleFile, handleOssKey, copyFileList, limitSuffix } from '@/pages-decoration/decorationTool.js'

const defaultFormData = {
  submit: false,
  id: '',
  serviceId: '',
  organizeId: '',
  content: {
    totalPriceAmount: '',
    totalOtherAmount: '',
    payMethod: '',
    payOtherRemark: '',
    productDelivery: '',
    deliveryDate: '',
    deliveryAddress: '',
    installAddress: '',
    otherPromise: '',
    disputeSolution: '',
    arbitrationCommittee: '',
    orderList: [],

    // 通用条款
    minAmount: '',
    oneCallOutFee: '',
    secondDeliveryFee: '',
    minHouseLevelCg: '',
    cartageCg: '',
    addedMinHouseLevelCg: '',
    addedOneLevelCartageCg: '',
    cartageContractPercentYg: '',
    addedMinHouseLevelYg: '',
    addedOneLevelCartageYg: '',
    mumengCartage: '',
    weiyuCartage: '',
    shafaCartage: '',
    chuangdianCartage: ''
  },
  orderFormAttachmentList: [],
  otherAttachment: []
}
export default {
  name: 'Detail',
  options: {
    styleIsolation: 'shared'
  },
  components: {
    CustomerInfo
  },
  data() {
    return {
      now: new Date().getTime(),
      pageQuery: {},
      customerInfo: null,
      selectedServices: [],
      signInfo: deepClone(defaultFormData),
      rules: {
        selectedServices: [{ required: true, message: '请选择服务单', trigger: ['change'] }],
        totalPriceAmount: [{ required: true, message: '请输入客户总价款', trigger: ['blur', 'change'] }],
        totalOtherAmount: [{ required: true, message: '请输入其他相关费用', trigger: ['blur', 'change'] }],
        payMethod: [{ required: true, message: '请选择付款方式', trigger: ['change'] }],
        productDelivery: [{ required: true, message: '请选择产品交付方式', trigger: ['change'] }],
        deliveryDate: [{ required: true, message: '请选择交货时间', trigger: ['blur', 'change'] }],
        deliveryAddress: [{ required: true, message: '请输入交货地点', trigger: ['blur', 'change'] }],
        installAddress: [{ required: true, message: '请输入安装地点', trigger: ['blur', 'change'] }],
        disputeSolution: [{ required: true, message: '请选择争议解决方式', trigger: ['change'] }]
      },
      payOtherRemarkTipText: '选择【其他】付款方式时，必须填写说明',
      arbitrationCommitteeTipText: '选择【向仲裁委员会提请仲裁】时，必须填写仲裁委员会名称',
      generalTermsTipText: '请填写所有通用条款字段',
      // 印章选项
      organizeList: [],
      showOrganizePicker: false,
      currentOrganizeName: '',
      // 付款方式选项
      payMethodList: [],
      // 产品交付选项
      deliveryOptions: [
        { label: '卖方送货', value: '卖方送货' },
        { label: '买方自提', value: '买方自提' }
      ],
      disputeOptions: [],
      showPayMethodPicker: false,
      currentPayMethodName: '',
      showDeliveryPicker: false,
      currentDeliveryName: '',
      showDisputeMethodPicker: false,
      currentDisputeName: '',
      showTimePicker: false,
      existDraft: false,
      orderList: [], // 服务单列表
      activeOrderEcontract: 0, // 选中的合同附件
      orderEcontractFileList: [], // 合同附件列表
      currentOrderEcontract: {}, // 当前选中的服务单附件对象
      showGeneralTermsTip: false,
      inlineInputStyle: {
        margin: '0 10rpx 10rpx',
        width: '120rpx',
        'flex-basis': '120rpx',
        'flex-grow': 0,
        'flex-shrink': 0,
        border: '1px solid #ddd',
        'border-radius': '4rpx',
        'font-size': '26rpx',
        display: 'inline-block'
      }
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    this.serviceId = query?.serviceId
    this.initPage()
    uni.$on('refresh-contract-sign', () => {
      this.getEContractInfo()
    })
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 是否显示付款方式其他说明必填提示
    showPayOtherRemarkTip() {
      return (
        this.signInfo.content.payMethod === 'pay_other' &&
        (!this.signInfo.content.payOtherRemark || this.signInfo.content.payOtherRemark.trim() === '')
      )
    },

    // 是否显示仲裁委员会必填提示
    showArbitrationCommitteeTip() {
      return (
        this.signInfo.content.disputeSolution === 'other' &&
        (!this.signInfo.content.arbitrationCommittee || this.signInfo.content.arbitrationCommittee.trim() === '')
      )
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async initPage() {
      this.$nextTick(async () => {
        this.customerInfo = await this.$refs.customerInfoRef.init({
          serviceId: this.serviceId
        })
      })
      await Promise.all([this.getServiceOrder(), this.getDict(), this.getOrganizeList()])
      this.getEContractInfo(this.pageQuery?.type, this.pageQuery?.businessId)
    },
    async getDict() {
      // 批量获取字典
      this.subsidyOrderDictMap = await this.selectDictMapByCon({
        /**
         * ROOT_MTDS_pay_method: MTDS字典-消费者电子合同-付款方式
         * ROOT_MTDS_dispute_solution: MTDS字典-消费者电子合同-争议解决方式
         */
        dictTypeList: ['ROOT_MTDS_pay_method', 'ROOT_MTDS_dispute_solution']
      })
      this.payMethodList = this.subsidyOrderDictMap.ROOT_MTDS_pay_method
      this.disputeOptions = this.subsidyOrderDictMap.ROOT_MTDS_dispute_solution
    },
    // 获取印章列表
    async getOrganizeList() {
      const { status, data } = await this.$http('econtract/selectOrganizePage', {
        pageNo: 1,
        pageSize: 1000,
        orgId: this.userInfo.orgId
      })
      if (!status) {
        return
      }
      this.organizeList = data.records.map((item) => {
        item.label = item.name
        item.value = item.id
        return item
      })
    },
    // 获取服务单列表
    async getServiceOrder() {
      if (!this.serviceId) {
        return Toast('获取服务单异常')
      }
      const { status, data, message } = await this.$http('econtract/mtdsSelectOrderList', {
        serviceId: this.serviceId
      })
      if (!status) {
        return Toast(message || '获取服务单异常')
      }
      this.orderList = data.map((item) => {
        return {
          orderId: item.id,
          no: item.no,
          brand: item.brand,
          brandName: item.brandName,
          category: item.category,
          categoryName: item.categoryName,
          createDt: item.createDt,
          checkBoxDisableMessage: item.checkBoxDisableMessage,
          checkBoxEnable: item.checkBoxEnable,
          workflowNodeStatus: item.checkBoxEnable,
          workflowNodeStatusText: item.workflowNodeStatusText
        }
      })
    },
    // 服务单选择
    handleOrderSelection(selection) {
      selection = this.orderList.filter((order) => {
        return selection.includes(order.orderId)
      })

      if (this.checkedFlag) {
        return
      }
      // 没选中的时候清空
      if (!selection.length) {
        this.signInfo.content.orderList = []
        this.orderEcontractFileList = []
        this.activeTabIndex = 0
        return
      }

      // 删除没选中的服务单
      const selectedOrder = selection.map((e) => e.orderId)
      this.signInfo.orderFormAttachmentList.forEach((item, index) => {
        if (!selectedOrder.includes(item.orderId)) {
          this.signInfo.orderFormAttachmentList.splice(index, 1)
        }
      })

      // 已选中的产品/设计合同
      const orderEcontractIds = this.signInfo.orderFormAttachmentList.map((e) => e.orderId)

      // 添加选中的服务单
      selection.forEach((order) => {
        if (!orderEcontractIds.includes(order.orderId)) {
          const addOrder = {
            brand: `${order.brandName}-${order.categoryName}`,
            productName: '',
            spec: '',
            material: '',
            materialSupplementary: '',
            color: '',
            num: '',
            price: '',
            amount: '',
            remark: ''
          }
          this.signInfo.orderFormAttachmentList.push({
            orderId: order.orderId,
            content: addOrder,
            quotationAttachment: [],
            designPicAttachment: [],
            designConfirmAttachment: []
          })
        }
      })

      this.orderEcontractFileList = this.signInfo.orderFormAttachmentList

      if (this.orderEcontractFileList.length > 0) {
        this.handleTabChange({ index: 0 })
      }

      if (!this.signInfo.content.deliveryAddress) {
        this.signInfo.content.deliveryAddress = this.customerInfo?.address
      }
      if (!this.signInfo.content.installAddress) {
        this.signInfo.content.installAddress = this.customerInfo?.address
      }
    },
    // 印章选择
    organizeSelect({ value }) {
      this.signInfo.organizeId = value[0].value
      this.currentOrganizeName = value[0].name
      this.showOrganizePicker = false
    },
    // 付款方式选择
    payMethodSelect({ value }) {
      this.signInfo.content.payMethod = value[0].value
      this.currentPayMethodName = value[0].label
      this.showPayMethodPicker = false
      this.$refs.formRef.validateField('payMethod')
    },
    // 产品交付选择
    deliverySelect({ value }) {
      this.signInfo.content.productDelivery = value[0].value
      this.currentDeliveryName = value[0].label
      this.showDeliveryPicker = false
      this.$refs.formRef.validateField('productDelivery')
    },
    // 交货时间选择
    chooseTime({ value }) {
      this.signInfo.content.deliveryDate = formatDate(value, 'yyyy-MM-dd')
      this.showTimePicker = false
      this.$refs.formRef.validateField('deliveryDate')
    },
    // 争议解决方式选择
    disputeMethodSelect({ value }) {
      this.signInfo.content.disputeSolution = value[0].value
      this.currentDisputeName = value[0].label
      this.showDisputeMethodPicker = false
      this.$refs.formRef.validateField('disputeSolution')
    },

    showPicker() {
      this.showTimePicker = true
    },

    // Tab切换处理
    handleTabChange({ index }) {
      this.activeTabIndex = index
      this.currentOrderEcontract = this.orderEcontractFileList[index]
    },

    // 校验是否选择不同品牌服务单
    validOrderBrandCategory(list) {
      const brandCategory = list.map((item) => item.brand + '-' + item.category)
      if (brandCategory.length && brandCategory.length !== Array.from(new Set(brandCategory)).length) {
        Toast('不能同时选择同品牌品类的两个或以上服务单')
        return true
      }
      return false
    },
    // 自定义校验函数，检查通用条款相关字段是否有值
    validateGeneralTerms(rule, value, callback) {
      const requiredFields = [
        'minAmount',
        'oneCallOutFee',
        'secondDeliveryFee',
        'minHouseLevelCg',
        'cartageCg',
        'addedMinHouseLevelCg',
        'addedOneLevelCartageCg',
        'cartageContractPercentYg',
        'addedMinHouseLevelYg',
        'addedOneLevelCartageYg',
        'mumengCartage',
        'weiyuCartage',
        'shafaCartage',
        'chuangdianCartage'
      ]
      const emptyFields = requiredFields.filter((field) => {
        const fieldValue = this.signInfo.content[field]
        return fieldValue === undefined || fieldValue === null || fieldValue === ''
      })

      if (emptyFields.length > 0) {
        return false
      }
      return true
    },
    quotationUploadBefore(event) {
      return limitSuffix(event, ['pdf', 'xlsx', 'xls'])
    },
    designPicUploadBefore(event) {
      return limitSuffix(event, ['pdf', 'jpg', 'jpeg', 'png', 'bmp'])
    },
    designConfirmUploadBefore(event) {
      return limitSuffix(event, ['pdf', 'doc', 'docx'])
    },
    // 附件校验
    validFile() {
      const validInfoList = []
      if (!this.hideContractInfo) {
        for (let i = 0; i < this.orderEcontractFileList.length; i++) {
          const attachment = this.orderEcontractFileList[i]
          const brandCategory = attachment.content.brand

          // 检查三项附件是否都存在
          const hasQuotation = attachment.quotationAttachment && attachment.quotationAttachment.length > 0
          const hasDesignPic = attachment.designPicAttachment && attachment.designPicAttachment.length > 0
          const hasDesignConfirm = attachment.designConfirmAttachment && attachment.designConfirmAttachment.length > 0

          // 检查报价附件是否同时包含Excel和PDF
          let hasValidQuotation = true
          if (hasQuotation) {
            let hasExcel = false
            let hasPdf = false

            attachment.quotationAttachment.forEach((file) => {
              const fileName = file.fileName || file.name || ''
              const fileExtension = fileName.toLowerCase().split('.').pop()

              if (['xlsx', 'xls'].includes(fileExtension)) {
                hasExcel = true
              } else if (fileExtension === 'pdf') {
                hasPdf = true
              }
            })

            hasValidQuotation = hasExcel && hasPdf
          }

          // 如果任何一项附件缺失或报价附件不完整，则标记该品类需要完善
          if (!hasQuotation || !hasDesignPic || !hasDesignConfirm || !hasValidQuotation) {
            // 避免重复添加相同的品类
            if (!validInfoList.includes(brandCategory)) {
              validInfoList.push(brandCategory)
            }
          }
        }
      }

      const status = this.hideContractInfo || validInfoList.length === 0
      if (!this.hideContractInfo && validInfoList.length > 0) {
        // 格式化错误信息
        const errorMessages = validInfoList.join('，')
        Toast(`请完善${errorMessages}附件必填项！`)
      }
      return status
    },
    // 所有创建表单校验
    async validateCreateFields() {
      try {
        if (!this.signInfo.organizeId) {
          Toast('请选择印章')
          return false
        }
        // 1. 基础表单校验
        const formValid = await this.$refs.formRef.validate()
        if (!formValid) {
          return false
        }

        // 2. 付款方式其他说明校验
        if (this.showPayOtherRemarkTip) {
          Toast(this.payOtherRemarkTipText)
          return false
        }

        // 3. 争议解决方式仲裁委员会校验
        if (this.showArbitrationCommitteeTip) {
          Toast(this.arbitrationCommitteeTipText)
          return false
        }

        // 4. 通用条款校验
        this.showGeneralTermsTip = !this.validateGeneralTerms()
        if (this.showGeneralTermsTip) {
          Toast(this.generalTermsTipText)
          return false
        }

        // 5. 附件校验
        const isFileValid = this.validFile()
        if (!isFileValid) {
          return false
        }
        // 所有校验通过
        return true
      } catch (error) {
        Toast('表单校验出错，请检查输入内容')
        return false
      }
    },
    async saveSigning(type) {
      if (!this.orderEcontractFileList.length) {
        return Toast('请勾选服务单并填写签约信息')
      }

      let status = false
      status = this.validOrderBrandCategory(this.signInfo.content.orderList)

      if (status) {
        return
      }
      const handleFn = async () => {
        this.loading = true
        const params = JSON.parse(JSON.stringify(this.signInfo))
        params.serviceId = this.serviceId
        params.customerId = this.customerInfo.customerId
        params.lastUpdator && delete params.lastUpdator
        params.lastUpdatorId && delete params.lastUpdatorId
        params.lastUpdateDt && delete params.lastUpdateDt
        params.deliveryAddress = params.deliveryAddress ? params.deliveryAddress.replaceAll(/[^a-z0-9()_\-\u4e00-\u9fa5]+/gi, '') : ''
        params.otherAttachment = handleOssKey(this.signInfo.otherAttachment)
        params.orderFormAttachmentList = params.orderFormAttachmentList.map((item) => {
          item.quotationAttachment = handleOssKey(item.quotationAttachment)
          item.designPicAttachment = handleOssKey(item.designPicAttachment)
          item.designConfirmAttachment = handleOssKey(item.designConfirmAttachment)
          return item
        })
        params.submit = false

        if (type === 'create') {
          // 提交
          params.submit = true
        }
        this.$showLoading()
        const { status, data, message } = await this.$http('econtract/mtdsSaveEContract', params)
        this.$hideLoading()
        if (!status) {
          return
        }
        this.contractData = data
        Toast(message)
        if (type === 'create') {
          this.$jumpTo({
            name: 'mtds-contract-preview',
            params: {
              serviceFormId: data?.serviceFormId,
              econtractNo: data?.econtractNo,
              contractUrl: encodeURIComponent(data?.ossKey)
            }
          })
        } else if (type === 'save') {
          uni.$emit('refresh-contract-management')
          this.$back()
        }
      }

      if (type === 'create') {
        if (await this.validateCreateFields()) {
          handleFn()
        }
      } else {
        handleFn()
      }
    },
    getLabelName(list, id) {
      const res = list.find((item) => {
        return item.value === id
      })
      return res ? res.label : ''
    },
    // 获取草稿信息
    async getEContractInfo(type, id) {
      this.loading = true
      const params = {}
      if (type && type === 'reissue') {
        params.serviceFormId = id
      } else {
        params.serviceId = this.serviceId
      }
      // const { status, data } = await request('mtdsSelectTempEContract', params)
      const { status, data } = await this.$http('econtract/mtdsSelectTempEContract', params, {
        loading: true
      })
      if (!status) {
        this.loading = false
        return
      }
      this.existDraft = false

      if (data) {
        this.existDraft = type !== 'reissue'
        this.signInfo = { ...data, submit: false }
        this.signInfo.content = data.content ? JSON.parse(data.content) : {}
        this.signInfo.orderFormAttachmentList.forEach((item) => {
          item.content = item.content ? JSON.parse(item.content) : {}
        })
        this.signInfo.content.payMethod = this.signInfo.content.payOtherRemark ? 'pay_other' : 'pay_once'
        this.currentOrganizeName = this.getLabelName(this.organizeList, this.signInfo.organizeId)
        this.currentPayMethodName = this.getLabelName(this.payMethodList, this.signInfo.content.payMethod)
        this.currentDeliveryName = this.getLabelName(this.deliveryOptions, this.signInfo.content.productDelivery)
        this.currentDisputeName = this.getLabelName(this.disputeOptions, this.signInfo.content.disputeSolution)

        if (!type) {
          // 草稿id
          this.draftId = data.id
        }

        this.selectedServices = data.orderFormAttachmentList.map((order) => order.orderId)
        this.signInfo.otherAttachment = handleFile(this.signInfo.otherAttachment)
        this.signInfo.orderFormAttachmentList.forEach((item) => {
          item.quotationAttachment = handleFile(item.quotationAttachment)
          item.designPicAttachment = handleFile(item.designPicAttachment)
          item.designConfirmAttachment = handleFile(item.designConfirmAttachment)
        })

        if (type === 'reissue') {
          this.signInfo.otherAttachment = await copyFileList(data.otherAttachment)
          data.orderFormAttachmentList.forEach(async (item, index) => {
            const updateItem = this.signInfo.orderFormAttachmentList[index]
            updateItem.quotationAttachment = await copyFileList(item.quotationAttachment)
            updateItem.designPicAttachment = await copyFileList(item.designPicAttachment)
            updateItem.designConfirmAttachment = await copyFileList(item.designConfirmAttachment)
          })

          this.signInfo.id = this.draftId
        }

        this.orderEcontractFileList = this.signInfo.orderFormAttachmentList

        this.orderEcontractFileList.length && this.handleTabChange({ index: 0 })
      }
      this.loading = false
    },
    resetSignInfo() {
      this.selectedServices = []
      this.orderEcontractFileList = []
      this.activeTabIndex = 0
      this.currentOrganizeName = ''
      this.currentPayMethodName = ''
      this.currentDeliveryName = ''
      this.currentDisputeName = ''
      this.currentOrderEcontract = {}
      this.signInfo = deepClone(defaultFormData)
    },
    handleDeleteDraft() {
      this.$refs.deleteDraftModalRef.init({
        show: true,
        confirm: async () => {
          const { status, message } = await this.$http('econtract/mtdsDeleteCustomerEcontract', {
            serviceFormId: this.signInfo.id
          })
          this.$Toast(message)
          if (status) {
            this.initPage()
            this.resetSignInfo()
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.contract-detail {
  background-color: #f9f9f9;
  padding: 20rpx 20rpx 130rpx;
  min-height: 100vh;
}

/* 通用容器样式 */
.section-container {
  margin-top: 30rpx;
  background: #fff;
  border-radius: 8rpx;
  overflow: hidden;

  &:first-child {
    margin-top: 0;
  }
}

.section-title {
  padding: 24rpx;
  font-size: 32rpx;
  color: #333;
  border-bottom: 2rpx solid #eee;
  font-weight: bold;

  /* 必填项星号 */
  &.required {
    &::before {
      content: '* ';
      color: #ff4d4f;
      font-weight: bold;
    }
  }
}

.section-content {
  padding: 20rpx;
}

/* 表单行样式 */
.input-row {
  padding-bottom: 20rpx;
  display: flex;

  &__content {
    gap: 10rpx;
    flex: 1;
    font-size: 28rpx;
  }
}

/* 内联输入框样式（用于通用条款中的输入框） */
.inline-input {
  margin: 0 10rpx 10rpx;
  width: 120rpx;
  flex-basis: 120rpx;
  flex-grow: 0;
  flex-shrink: 0;
  border: 1px solid #ddd;
  border-radius: 4rpx;
  font-size: 26rpx;
  display: inline-block;
}

/* 选择服务单样式 */
.service-items {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-bottom: 20rpx;

  .service-item {
    display: flex;
    align-items: center;
    gap: 10rpx;
  }

  .tag {
    padding: 4rpx 12rpx;
    border-radius: 4rpx;
    font-size: 24rpx;
    white-space: nowrap;
  }
}

/* 签约信息表格样式 */
.info-table {
  border: 1px solid #ddd;
  border-radius: 8rpx;
  overflow: hidden;
  &:not(:last-child) {
    margin-bottom: 20rpx;
  }

  .table-header {
    background-color: #f5f5f5;
    padding: 20rpx;
    font-size: 28rpx;
    color: #333;
  }

  .table-body {
    .table-row {
      border-bottom: 1px solid #eee;
      padding: 0 20rpx;
      font-size: 26rpx;

      &:last-child {
        border-bottom: none;
      }

      .cell-label {
        width: 160rpx;
        color: #666;
      }

      .cell-value {
        flex: 1;
        color: #333;
      }
      .cell-label,
      .cell-value {
        padding: 10rpx 0;
      }
    }
  }
}

/* 附件上传样式 */
.upload-item {
  margin-bottom: 30rpx;

  &:last-child {
    margin-bottom: 0;
  }

  .label {
    font-size: 28rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 10rpx;
  }
}
.tip-text {
  font-size: 24rpx;
  color: red;
}

.btn-box {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 10;
  padding: 24rpx;
  background: #fff;
}
</style>
