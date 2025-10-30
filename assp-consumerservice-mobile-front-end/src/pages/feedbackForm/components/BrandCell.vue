<script setup>
import {computed} from "vue";
import {uniNavigateTo} from "../../../utils/uni";
import {BRAND_SUB_CATEGORY_SPECIFICATION, SPECIFICATION} from "./constant";

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  }
})
const emits = defineEmits(["update:modelValue", "update:productModel"])

const productModel = computed({
  get: function () {
    console.log()
    return props.modelValue
  },
  set: function (val) {
    emits("update:modelValue", val)
  }
})

function navigateTo() {
  uni.$on(BRAND_SUB_CATEGORY_SPECIFICATION, (data) => {
    const _SPECIFICATION = data[SPECIFICATION][0] || null
    if(_SPECIFICATION) {
      productModel.value = _SPECIFICATION.productModel || null
    }
  })
  uniNavigateTo({ url: `/pages/feedbackForm/product/brand`})
}
</script>

<template>
<view class="cell-box">
  <wd-cell title-width="100px"
           required
           title="产品型号"
           @click="navigateTo"
           is-link>
    <view>
      {{ productModel ? productModel : "请选择产品型号" }}
    </view>
  </wd-cell>
</view>
</template>

<style scoped lang="scss">
.cell-box {
  background-color: #FFFFFF;
  margin: 15px;
  border-radius: 6px;
  overflow: hidden;
}
.brand-item {
  border-radius: 6px;
  border: solid 1px #ededed;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  padding: 10px 0;
}
:deep(.wd-grid-item__content) {
  padding: 10px !important;
}
</style>
