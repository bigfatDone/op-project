<script setup>

import WdsUpload from "../../../components/wds-upload/wds-upload.vue";
import {computed, ref} from "vue";
import {uniNavigateTo} from "../../../utils/uni";
import {INTELLIGENT_CLOSE_STOOL, INTELLIGENT_CLOSE_STOOL_TIP_PNG, QR_CODE, SPECIFICATION} from "./constant";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../../../utils/constant";
const showTip = ref(false)
const props = defineProps({
  serviceOrderInfo: {
    type: Object,
    default: () => {}
  },
  productModel: {
    type: String,
    default: ""
  },
  productName: {
    type: String,
    default: ""
  },
  serialNumber: {
    type: String,
    default: ""
  },
  scCode: {
    type: String,
    default: ""
  },
  snCode: {
    type: String,
    default: ""
  },
  QR_CODE_IMAGES: {
    type: Array,
    default: () => []
  },
})

const emits = defineEmits(["update:productModel","update:productName","update:serialNumber","update:QR_CODE_IMAGES", "update:scCode", "update:snCode", 'changeFile'])
const productModel = computed({
  get: function () {
    return props.productModel
  },
  set: function (val) {
    emits("update:productModel", val)
  }
})
const productName = computed({
  get: function () {
    return props.productName
  },
  set: function (val) {
    emits("update:productName", val)
  }
})
const serialNumber = computed({
  get: function () {
    return props.serialNumber
  },
  set: function (val) {
    emits("update:serialNumber", val)
  }
})
const scCode = computed({
  get: function () {
    return props.scCode
  },
  set: function (val) {
    emits("update:scCode", val)
  }
})
const snCode = computed({
  get: function () {
    return props.snCode
  },
  set: function (val) {
    emits("update:snCode", val)
  }
})
const fileList = computed({
  get: function () {
    return props.QR_CODE_IMAGES
  },
  set: function (val) {
    emits("update:QR_CODE_IMAGES", val)
  }
})
function navigateSpu() {
  uni.$on(SPECIFICATION, (data) => {
    console.log(SPECIFICATION, data)
    productModel.value = data.productModel
    productName.value = data.productName
    serialNumber.value = data.serialNumber
    scCode.value = data.supplierCode || null
    snCode.value = data.productServiceNo || null
  })
  uniNavigateTo({ url: `/pages/feedbackForm/product/specification?from=${INTELLIGENT_CLOSE_STOOL}`})
}

function onchangeFile(files, _ATTACHMENT_TYPE) {
  emits('changeFile', files, _ATTACHMENT_TYPE, QR_CODE)
}
</script>

<template>
<view class="cell-box">
  <wd-button size="small"
             @click="showTip = true"
             type="primary"
             custom-style="margin-top:10px;margin-left:10px;"
             plain>信息获取指引图</wd-button>
  <wd-cell title="产品型号"
           required
           @click="navigateSpu"
           is-link>
    <view v-if="productModel">{{ productModel }}</view>
    <view style="color: #999999;font-size: 12px;line-height: 24px;" v-else>点击查看指引图录入</view>
  </wd-cell>
  <wd-cell title="产品名称" :value="productName" />
  <wd-input label="追溯码" v-model="serialNumber"/>
  <wd-cell class="file-cell" required>
    <template #title>
      <span>拍照喷码区上传</span>
      <div style="text-align: right;color: #666666;font-size: 12px;">限5张<br/>每张50M以内</div>
    </template>
    <wds-upload v-model="fileList"
                :limit="5"
                :business-id="serviceOrderInfo.serviceId"
                :accept="ATTACHMENT_TYPE_LOWER_CASE.IMAGE"
                :business-type="QR_CODE"
                @change="(files) => onchangeFile(files, ATTACHMENT_TYPE.VIDEO)"
    />
  </wd-cell>
</view>
  <wd-popup v-model="showTip" position="bottom" z-index="101" closable>
    <view style="padding: 15px;font-size: 14px;">产品型号或追溯码示意</view>
    <wd-img :src="INTELLIGENT_CLOSE_STOOL_TIP_PNG" height="300" width="100%" />
  </wd-popup>
</template>
<style scoped lang="scss">
.cell-box {
  background-color: #FFFFFF;
  margin: 15px;
  border-radius: 6px;
  overflow: hidden;
}
:deep(.file-cell .wd-cell__title) {
  flex: 0.8;
}
:deep(.file-cell .wd-cell__left) {
  margin-right: 0;
  flex: 0.7;
  padding-right: 0 !important;
}
:deep(.file-cell .wd-cell__wrapper) {
  padding-right: 0;
}
:deep(.wd-input .wd-input__body) {
  text-align: right;
}
</style>
