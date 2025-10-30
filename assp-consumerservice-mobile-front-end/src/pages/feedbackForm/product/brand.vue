<script setup>
import {computed, onMounted, ref} from "vue";
import {uniNavigateTo} from "../../../utils/uni";
import {__POST} from "../../../service/request";
import {onShow} from "@dcloudio/uni-app";
import {BRAND_SUB_CATEGORY_SPECIFICATION} from "../components/constant";
import {fullOssUrl} from "../../../utils/format";
import EmptyHolder from "../../../components/EmptyHolder.vue";

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => {}
  }
})
const emits = defineEmits(["update:modelValue"])
const value = computed({
  get: function () {
    return props.modelValue
  },
  set: function (val) {
    emits("update:modelValue", val)
  }
})
const brandKey = ref("")
const list = ref([])
const isLoading = ref(false)

onMounted(() => {
  // 监听分类选择返回
  uni.$on(BRAND_SUB_CATEGORY_SPECIFICATION, (item) => {
    console.log(BRAND_SUB_CATEGORY_SPECIFICATION, item)
  })
})

function search(type) {
  if(type === 'clear') {
    brandKey.value = ""
  }
  fetchData()
}

onShow(() => {
  fetchData()
})

async function fetchData() {
  isLoading.value = true
  const { status, data } = await __POST("/consumerservice/productBrand/list", { brandKey: brandKey.value }).finally(() => {
    isLoading.value = false
  })
  if(status) {
    list.value = data
  }
}

function navigateTo(item) {
  if(item.type === "GROUP") {
    uniNavigateTo({ url: `/pages/feedbackForm/product/subCategory?item=${JSON.stringify(item)}`})
  } else {
    uniNavigateTo({ url: `/pages/feedbackForm/product/otherBrandContact?item=${JSON.stringify(item)}`})
  }
}
</script>

<template>
  <view style="height: 100%;width: 100%; background-color: #f5f5f5;">
    <wd-search v-model="brandKey" @focus="focus"
               @search="search"
               @clear="search('clear')"
               @cancel="search"
               cancel-txt="搜索"
               maxlength="10" />
    <wd-cell-group title="请选择品牌：">
      <empty-holder v-if="!list.length" :is-loading="isLoading" tip="没有查找到数据~"/>
      <wd-grid :column="3" v-else>
        <wd-grid-item v-for="(item, i) in list"
                      :key="i"
                      @click="navigateTo(item)"
                      use-slot>
          <view class="brand-item">
            <wd-img :src="fullOssUrl(item.brandPicture)"
                    width="80"
                    radius="4"
                    height="40"/>
            <view class="brand-item__title">
              <div class="brand-item__title-text">
                {{ item.brandName}}
              </div>
            </view>
          </view>
        </wd-grid-item>
      </wd-grid>
    </wd-cell-group>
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
  height: 102px;
  &__title{
    height: 36px;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0 10px;
    box-sizing: border-box;
    &-text{
      word-break: break-all;
      display: block;
    }
  }
}
:deep(.wd-grid-item__content) {
  padding: 10px !important;
}
</style>
