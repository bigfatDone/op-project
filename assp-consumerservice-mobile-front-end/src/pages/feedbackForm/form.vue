<template>
  <view class="page">
    <service-order-info-card
      :is-selector="!!supplierProductInfo"
      :service-order-info="serviceOrderInfo"
      @onSelect="navigateToServiceList"/>
    <!--厨电百货-->
    <brand-cell v-if="serviceOrderInfo.otherCategory === CDBH" v-model="form.productModel"/>
    <!--智能马桶-->
    <intelligent-closestool
      :serviceOrderInfo="serviceOrderInfo"
      v-model:productName="form.productName"
      v-model:productModel="form.productModel"
      v-model:serialNumber="form.serialNumber"
      v-model:QR_CODE_IMAGES="QR_CODE_IMAGES"
      v-model:scCode="form.scCode"
      v-model:snCode="form.snCode"
      @changeFile="onchangeFile"
      v-if="serviceOrderInfo.otherCategory === ZNMT"/>
    <form
      ref="form1"
      label-width="160"
      label-position="left"
    >
      <wd-cell
        title="联系信息"
        :border="false"
      />
      <view class="form-sub-box">
        <wd-datetime-picker v-model="timeValue"
                            label-width="110px"
                            required
                            z-index="120"
                            label="期望联系时间段"
                            :min-date="miniDate"
                            :display-format-tab-label="displayFormatTabLabel"
                            @confirm="handleConfirm"></wd-datetime-picker>
        <wd-input
          label="联系人"
          label-width="100px"
          :maxlength="20"
          :show-word-limit="false"
          name="customerName"
          required
          clearable
          v-model="form.customerName"
          placeholder="请填写联系人"
        />
        <wd-input
          label="联系电话"
          label-width="100px"
          name="customerMobile"
          required
          clearable
          v-model="form.customerMobile"
          placeholder="请填写联系电话"
        />
        <wd-input
          label="其他联系电话"
          label-width="100px"
          name="customerStandbyMobile"
          clearable
          v-model="form.customerStandbyMobile"
          placeholder="请填写联系电话"
        />
        <region-picker v-model="form.customerRegion"
                     v-model:regionText="form.customerRegionText"
                     title="省市区街道"
                     placeholder="请选择省市区街道" />
        <wd-input
          label="详细地址"
          label-width="100px"
          name="customerAddress"
          clearable
          v-model="form.customerAddress"
          placeholder="请输入详细地址"
        />
      </view>
      <wd-cell
        title="问题描述"
        :border="false"
      />
      <view class="form-card">
        <problem-description
          v-model:problemTypes="problemTypes"
          :switch-type="switchType"
        >
          <view
            :class="['button-list__item', problemTypes.qualityIssuer ? 'button-list__item-active' : '']"
            @click="problemTypes.qualityIssuer = !problemTypes.qualityIssuer"
          >
            <wd-icon :name="assets['quality-mini']" />
            <view class="button-text">
              质量类
            </view>
          </view>
          <view
            :class="['button-list__item', problemTypes.serviceIssuer ? 'button-list__item-active' : '']"
            @click="problemTypes.serviceIssuer = !problemTypes.serviceIssuer"
          >
            <wd-icon :name="assets['service-mini']" />
            <view class="button-text">
              服务类
            </view>
          </view>
        </problem-description>
        <wd-textarea
          v-model="form.description"
          placeholder="为快速定位并解决问题，请详细描述您的问题···"
          :maxlength="240"
          clearable
          show-word-limit
          custom-class="textarea"
          placeholderStyle="color:#333333;font-weight:600;"
        />
        <record-problem
          v-if="serviceOrderInfo.serviceId"
          v-model:audioList="audioList"
          :service-id="form.serviceId"
        />
        <wd-cell
          title="附件"
          :required="problemTypes.qualityIssuer"
          custom-class="category-cell"
        />
        <view style="font-size: 12px;color:#666666;margin-bottom: 10px;">
          为快速有效定位并解决问题，请务必上传相关佐证资料；最多9个，每个100M以内。<br/>
          （温馨提示：视频效果更佳噢）
        </view>
        <wd-cell
          title="照片上传"
          custom-class="category-cell"
        />
        <wds-upload v-model="fileList1"
                    :limit="9"
                    multiple
                    :business-id="serviceOrderInfo.serviceId"
                    :accept="ATTACHMENT_TYPE_LOWER_CASE.IMAGE"
                    @change="onchangeFile" />
        <wd-cell
          title="视频附件上传"
          custom-class="category-cell"
        />
        <wds-upload v-model="videoList"
                    :limit="9"
                    multiple
                    :business-id="serviceOrderInfo.serviceId"
                    :accept="ATTACHMENT_TYPE_LOWER_CASE.VIDEO"
                    @change="onchangeFile" />
      </view>
      <safe-bottom />
      <safe-bottom-button
        text="提交"
        :disabled="isLoading"
        @click="submit"
      />
    </form>
    <create-tag-dialog
      v-model:show="showDialog"
      title="添加问题标签"
    />
  </view>
</template>

<script setup>
import {onMounted, ref, unref, watch} from "vue";
import SafeBottomButton from "../../components/SafeBottomButton.vue";
import CreateTagDialog from "../../components/CreateTagDialog.vue";
import {uniNavigateTo} from "../../utils/uni";
import ProblemDescription from "../../components/ProblemDescription.vue";
import RecordProblem from "../../components/RecordProblem.vue";
import SafeBottom from "../../components/safe-bottom/safe-bottom.vue";
import {onLoad} from "@dcloudio/uni-app";
import {__POST} from "../../service/request";
import {useUserStore} from "../../stores/user";
import {fullOssUrl} from "../../utils/format";
import {__DEV__, ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../../utils/constant";
import {useWeiXinJs} from "../../stores/weixinjs";
import {useOrderFormStore} from "../../stores/orderForm";
import {onUnmounted} from "vue";
import WdsUpload from "../../components/wds-upload/wds-upload.vue";
import ServiceOrderInfoCard from "./components/ServiceOrderInfoCard.vue";
import BrandCell from "./components/BrandCell.vue";
import IntelligentClosestool from "./components/IntelligentClosestool.vue";
import {CDBH, CUSTOMER, QR_CODE, SERVICE_LIST, ZNMT} from "./components/constant";
import {getSupplierProductInfoByProductServiceNo} from "../../service";
import RegionPicker from "../../components/RegionPicker.vue";

const showCollapse = ref(true)
setTimeout(() => {showCollapse.value = false}, 100)
const fileList1 = ref([])
let showDialog = ref(false)
const userStore = useUserStore()
const form = ref({
  customerId: userStore.userInfo.customerId,
  createEndpoint: 'CUSTOMER',
  acceptContactDtStart: new Date(),
  acceptContactDtEnd: '',
  orderType: '',
  goodsCategory: '',
  label: '',
  description: '',
  customerName: '',
  customerMobile: '',
  customerStandbyMobile: '',
  customerAddress: '',
  customerRegion: '',
  customerRegionText: '',
  serviceOrderId: '',
  serviceOrderNo: '',
  serviceId: '',
  serviceNo: '',
  mainContractNo: '',
  contractSignTime: null,
  brand: '',
  brandName: '',
  category: '',
  categoryName: '',
  shopId: '',
  shopName: '',
  orgId: '',
  attachmentsList: [],
  // 新增字段：
  otherCategory: null,
  productModel: null,
  productName: null,
  snCode: null,
  scCode: null,
  serialNumber: null,
})
const serviceOrderInfo = ref({})
const problemTypes = ref({
  quality: [], // "定制柜-电视柜,餐边柜,榻榻米",
  service: [],
  qualityIssuer: false,
  serviceIssuer: false,
})
const audioList = ref([])
const videoList = ref([])
const mode = ref('datetime')
const switchType = ref('') // 通过首页路由参数设置问题类型
const $weixinjs = useWeiXinJs()
const isLoading = ref(false)
const timeValue = ref(["", ""])
const miniDate = ref(new Date().valueOf())
const QR_CODE_IMAGES = ref([]) // 智能马桶分类专用拍照扫码区图片

function handleConfirm({ value }) {
  if(value && value[0]) {
    form.value.acceptContactDtStart = value[0]
  }
  if(value && value[1]) {
    form.value.acceptContactDtEnd = value[1]
  }
}

const displayFormatTabLabel = (items) => {
  return `${items[0].label}年${items[1].label}月${items[2].label}日 ${items[3].label}:${items[4].label}`
}

onMounted(async () => {
  await $weixinjs.init()
  // 缓存初始化
  const _serviceOrderId = form.value?.serviceOrderId || null
  if (_serviceOrderId && orderFormStore.orderFormList[_serviceOrderId]) {
    form.value = Object.assign(form.value, orderFormStore.orderFormList[_serviceOrderId] || {})
    timeValue.value = [new Date(form.value.acceptContactDtStart).valueOf(), new Date(form.value.acceptContactDtEnd).valueOf()]
    // 类型标签
    if(form.value.label) {
      problemTypes.value.serviceIssuer = true
      problemTypes.value.service = form.value.label.split('|')
    }
    // 品类
    if(form.value.goodsCategory && form.value.goodsCategory.length) {
      problemTypes.value.qualityIssuer = true
      problemTypes.value.quality = JSON.parse(form.value.goodsCategory)
    }
    // 附件
    if(form.value.attachmentsList) {
      QR_CODE_IMAGES.value = form.value.attachmentsList
          .filter(_ => _.attachmentType === ATTACHMENT_TYPE.IMAGE && _.businessType === 'QR_CODE')
          .map(_ => Object.assign(_, {url: fullOssUrl(_.ossKey)}))
      fileList1.value = form.value.attachmentsList
          .filter(_ => _.attachmentType === ATTACHMENT_TYPE.IMAGE && _.businessType !== 'QR_CODE')
          .map(_ => Object.assign(_, {url: fullOssUrl(_.ossKey)}))
      videoList.value = form.value.attachmentsList
          .filter(_ => _.attachmentType === ATTACHMENT_TYPE.VIDEO)
          .map(_ => Object.assign(_, {url: fullOssUrl(_.ossKey)}))
      audioList.value = form.value.attachmentsList
          .filter(_ => _.attachmentType === ATTACHMENT_TYPE.AUDIO)
          .map(_ => Object.assign(_, {url: fullOssUrl(_.ossKey)}))
    }
  }
})

const orderFormStore = useOrderFormStore()

onUnmounted(() => {
  // 如问题描述类型发生变法，对应更新相关描述
  if(!problemTypes.value.qualityIssuer) {
    form.value.goodsCategory = []
  }
  if(!problemTypes.value.serviceIssuer) {
    form.value.label = ''
  }
  orderFormStore.setOrderFormList(form.value)
})

// 问题类型监听
watch(() => problemTypes.value,
    (problemTypes, _) => {
  if (problemTypes) {
    if (problemTypes['quality']) {
      form.value.goodsCategory = JSON.stringify(problemTypes['quality'])
    }
    if (problemTypes['service']) {
      form.value.label = problemTypes['service'].join('|')
    }
  }
    }, { deep: true, immediate: true })

const supplierProductInfo = ref(null)

onLoad( async function (query) {
  // ⚠️注意：智能马桶扫码场景，必须非空，即使错误编号，目前作为此场景判断依据
  if(query.supplierCode && query.productServiceNo) {
    supplierProductInfo.value =  {
      supplierCode: query.supplierCode,
      productServiceNo: query.productServiceNo,
    }
    form.value.scCode = query.supplierCode
    form.value.snCode = query.productServiceNo
    form.value.brand = "brand_oppein"
    form.value.brandName = "欧派"
    form.value.category = "category_weiyu"
    form.value.categoryName = "卫浴"
    serviceOrderInfo.value.otherCategory = ZNMT // 临时缓存，保持判断UI展示依据一致
    // ⚠️扫码场景没有用户名和手机号的时候，获取当前登录用户信息填充
    if(!form.value.customerMobile && userStore.userInfo) {
      form.value.customerMobile = userStore.userInfo.phone || null
    }
    if(!form.value.customerName && userStore.userInfo) {
      form.value.customerName = userStore.userInfo.name || userStore.userInfo.nickName || null
    }
  }
  try {
    // ⚠️根据编号查询产品型号和名称，智能马桶扫码场景
    const unknown = 'unknown'.toUpperCase()
    if(query.supplierCode && query.productServiceNo.toUpperCase() !== unknown) {
      const resp = await getSupplierProductInfoByProductServiceNo(query.supplierCode, query.productServiceNo)
      if(resp) {
        form.value.productModel = resp.productModel
        form.value.productName = resp.productName
        form.value.serialNumber = resp.serialNumber
      }
    }
    // 服务单跳转场景
    // 选中类型状态
    problemTypes.value.qualityIssuer = query.from === 'quality'
    problemTypes.value.serviceIssuer = query.from === 'service'
    // 表单默认参数处理
    const _item = JSON.parse(query.item || "{}")
    const _serviceOrderInfo = Object.assign(serviceOrderInfo.value, _item) // 合并订单跳转过来携带query参数
    serviceOrderInfo.value = _serviceOrderInfo // 临时缓存
    form.value = Object.assign(form.value, _serviceOrderInfo) // 合并到表单
  } catch (_) {}
})

watch(() => fileList1.value, (files) => {
  if(files) {
    onchangeFile(files, ATTACHMENT_TYPE.IMAGE)
  }
}, { immediate: true, deep: true })
watch(() => videoList.value, (files) => {
  if(files) {
    onchangeFile(files, ATTACHMENT_TYPE.VIDEO)
  }
}, { immediate: true, deep: true })
watch(() => form.value.attachmentsList, (files) => {
  if(__DEV__) {
    console.log(JSON.stringify(files, null, 8))
  }
}, { immediate: true, deep: true })
function onchangeFile(fileList) {
  if(!fileList.length) return
  const attachmentType = fileList[0].attachmentType
  const businessType = fileList[0].businessType
  if(attachmentType === ATTACHMENT_TYPE.VIDEO) {
    const otherList = form.value.attachmentsList.filter(_ => _.attachmentType !== ATTACHMENT_TYPE.VIDEO)
    form.value.attachmentsList = otherList.concat(fileList)
  } else if(attachmentType === ATTACHMENT_TYPE.IMAGE) {
    if(businessType && businessType === QR_CODE) {
      const otherList = form.value.attachmentsList.filter(_ => (_.businessType !== QR_CODE))
      form.value.attachmentsList = otherList.concat(fileList)
    } else if(businessType && businessType === CUSTOMER) {
      const otherList = form.value.attachmentsList.filter(_ => (_.businessType !== CUSTOMER))
      form.value.attachmentsList = otherList.concat(fileList)
    }
  }
}

function validateChinesePhoneNumber(phoneNumber) {
  // 定义中国手机号码的正则表达式
  const chinesePhoneNumberRegex = /^1\d{10}$/;

  // 使用正则表达式进行匹配
  return chinesePhoneNumberRegex.test(phoneNumber);
}

async function submit() {
  // 问题类型设置
  const orderType = []
  if (problemTypes.value.qualityIssuer) orderType.push('质量类')
  if (problemTypes.value.serviceIssuer) {
      orderType.push('服务类')
      if(!form.value.label) {
          return uni.showToast({ title: '请选择服务类相关标签！', icon: "none"})
      }
  }
  if(!orderType.length) {
    return uni.showToast({ title: '请选择问题描述类型！', icon: "none"})
  }
  form.value.orderType = orderType.join('|')
  if (!form.value.acceptContactDtStart) return uni.showToast({ title: '请选择期望联系开始时间！', icon: "none"})
  if (!form.value.acceptContactDtEnd) return uni.showToast({ title: '请选择期望联系结束时间！', icon: "none"})
  if (!form.value.customerName) return uni.showToast({ title: '请输入联系人！', icon: "none"})
  if (!form.value.customerMobile) return uni.showToast({ title: '请输入联系电话！', icon: "none"})
  if (!validateChinesePhoneNumber(form.value.customerMobile)) return uni.showToast({ title: '请输入正确的手机号！', icon: "none"})
  if (!form.value.goodsCategory || form.value.goodsCategory === '[]') return uni.showToast({ title: '请选择品牌品类！', icon: "none"})
  if (!form.value.description) return uni.showToast({ title: '请输入反馈内容！', icon: "none"})
  if (problemTypes.value.qualityIssuer && (!form.value.attachmentsList || !form.value.attachmentsList.filter(_ => _.businessType !== QR_CODE).length)) {
    return uni.showToast({title: '至少上传一张图片！', icon: "none"})
  }
  // 开始时间
  if (form.value.acceptContactDtStart) {
    form.value.acceptContactDtStart = new Date(form.value.acceptContactDtStart).valueOf()
  }
  // 结束时间
  if (form.value.acceptContactDtEnd) {
    form.value.acceptContactDtEnd = new Date(form.value.acceptContactDtEnd).valueOf()
  }
  // 录音
  if (audioList.value && Array.isArray(audioList.value)) {
    form.value.attachmentsList.push(...audioList.value)
  }
  // 二期新增字段
  form.value.otherCategory = serviceOrderInfo.value.otherCategory; // 其他品类;枚举：CDBH("厨电百货"), ZNMT("智能马桶");
  // 扫码区域图片
  if(form.value.otherCategory === ZNMT) {
    if(!QR_CODE_IMAGES.value.length) {
      return uni.showToast({ title: '至少上传一张照片！', icon: "none"})
    }
    if(!form.value.productModel) {
      return uni.showToast({ title: '请选择产品型号！', icon: "none"})
    }
  }
  // 厨电百货产品型号必须选择
  if(form.value.otherCategory === CDBH) {
    if(!form.value.productModel) {
      return uni.showToast({ title: '请选择产品型号！', icon: "none"})
    }
  }
  if(!form.value.contractSignTime) {
    form.value.contractSignTime = null
  }
  if (!form.value.customerRegion || !form.value.customerRegionText) return uni.showToast({ title: '省市区不能为空！', icon: "none"})
  if (!form.value.customerAddress) return uni.showToast({ title: '详细地址不能为空！', icon: "none"})
  if(!userStore.userInfo) {
    return uni.showToast("用户信息异常！")
  }
  if(!form.value.customerId) {
    form.value.customerId = userStore.userInfo.customerId
  }
  uni.showLoading()
  isLoading.value = true
  const { status, message } = await __POST('/consumerservice/order', form.value).finally(() => {
    uni.hideLoading()
    setTimeout(() => {
      isLoading.value = false
    }, 300)
  })
  if (status) {
    uni.showToast({ title: '我们已收到您的申请，请耐心等候处理~', icon: "none" })
    if(orderFormStore.orderFormList[form.value.serviceOrderId]) {
      orderFormStore.removeOrderForm(form.value.serviceOrderId)
    }
    setTimeout(() => {
      // uniNavigateTo({ url: '/' })
      uni.redirectTo({ url: '/pages/serviceProgress/list?fromType=submit' })
    }, 300)
    return
  }
  uni.showToast({ title: message || '未知错误！', icon: 'error'})
}

function navigateToServiceList() {
  uni.$on(SERVICE_LIST, (item) => {
    if(item && typeof  item === "object") {
      serviceOrderInfo.value = JSON.parse(JSON.stringify(item))
      const _serviceOrderInfo = unref(serviceOrderInfo)
      form.value = Object.assign(form.value, _serviceOrderInfo)
    }
  })
  uniNavigateTo({ url: `/pages/feedbackForm/order?actionType=SERVICE_LIST&otherCategory=${ZNMT}` })
}
</script>

<style lang="scss">
page{
  background-color: #f5f5f5;
  padding-bottom: 64px;
}
</style>
<style lang="scss" scoped>
.page {
  .order-title {
    background-color: #ffffff;
    padding: 10px;
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    justify-content: space-between;
    &__left {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
}
::v-deep .uv-collapse-item .uv-cell__body, ::v-deep u-cell .uv-cell__body {
  padding: 0 10px;
  font-size: 12px;
  .uv-cell__title-text, .cell__value {
    font-size: 12px;
  }
}
::v-deep .uv-collapse-item__content{
  background-color: #ffffff;
  margin: 0 12px;
  border-radius: 6px;
}
::v-deep .uni-textarea-placeholder {
  color: #333333 !important;
  font-weight: bold;
}
::v-deep .uni-textarea-textarea{
  font-weight: bold;
}
.form-sub-box{
  background-color: #ffffff;
  padding: 0 12px;
  margin: 0 12px;
  border-radius: 6px;
  box-sizing: border-box;
}
::v-deep .form-sub-box {
  .wd-picker__cell {
    padding-left: 0;
    padding-right: 0;
  }
  .wd-picker__value{
    text-align: right;
  }
}
.form-card {
  background-color: #ffffff;
  padding: 10px 15px;
  margin: 0 12px 12px;
  border-radius: 6px;
}

::v-deep .form-sub-box .uv-form-item .uv-form-item__body {
  padding: 5px 0;
}
.form-sub-box {
  :deep(.is-cell) {
    padding: 5px  0 !important;
  }
}
.button-list{
  display: flex;
  &__item {
    width: 100px;
    height: 32px;
    border-radius: 4px;
    font-size: 14px;
    color: #ff771c;
    display: flex;
    border: solid 1px #ff771c;
    justify-content: center;
    align-items: center;
    margin-right: 10px;
    ::v-deep .uv-icon {
      margin-right: 10px;
    }
    .button-text {
      font-size: 14px;
      padding-left: 5px;
    }
    &-active {
      background-color: #ff771c !important;
      color: #FFFFFF;
      ::v-deep .u-icon {
        margin-right: 10px;
        color: #FFFFFF !important;
      }
    }
  }
}

:deep(.wd-cell) {
  background-color: transparent !important;
}
:deep(.wd-picker__field) {
  padding: 0 !important;
}
:deep(.wd-picker__value) {
  margin-right: 2px !important;
}
:deep(.wd-input__textarea) {
  padding: 0 !important;
}
:deep(textarea) {
  border: solid 1px #ededed !important;
  border-radius: 6px;
  padding: 6px !important;
}
:deep(.category-cell) {
  padding-left: 0 !important;
}
:deep(.category-cell .wd-cell__wrapper) {
  padding: var(--wot-cell-wrapper-padding, 13px) 0 !important;
}
:deep(.textarea .input__textarea .textarea-placeholder) {
  color: #333333 !important;
  background-color: #7C8DBB;
}
:deep(.textarea .wd-input__textarea-suffix) {
  width: 50px;
}
:deep(.textarea .wd-input__textarea-suffix .wd-input__textarea-icon) {
  margin-top: -15px;
  margin-left: 65px;
}
:deep(.custom-class-tag) {
  margin-right: 8px;
  margin-bottom: 8px;
}
.service-cell{
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #FFFFFF;
  padding: 15px;
  box-sizing: border-box;
  margin: 15px;
  &__right {
    display: flex;
    gap: 10px;
  }
}

:deep(.form-sub-box .wd-cell) {
  padding-left: 0;
  padding-right: 0;
}
:deep(.form-sub-box .wd-cell__wrapper) {
  padding-left: 0;
  padding-right: 0;
}
:deep(.form-sub-box .wd-cell__left) {
  flex: 0.45;
}
</style>
