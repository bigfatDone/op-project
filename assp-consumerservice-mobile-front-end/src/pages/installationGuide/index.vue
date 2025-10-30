<script setup>

import {ref} from "vue";
import {uniNavigateTo} from "../../utils/uni";
import {onLoad, onShow} from "@dcloudio/uni-app";
import {PAGE_TITLE} from "./constant";
import {useUserStore} from "../../stores/user";
import {useContentStore} from "../../stores/content";
import {useScanQRCode} from "../../hooks/useScanQRCode";
const userStore = useUserStore()
const contentStore = useContentStore()
const query = ref(null)
const searchHistory = ref([])

onShow(() => {
  if(query.value && query.value.module) {
    const title = PAGE_TITLE[query.value.module]
    uni.setNavigationBarTitle({ title })
  }
})

onLoad((option) => {
  query.value = option
  searchHistory.value = contentStore.searchHistory[query.value.module]
})
const keyword = ref("")
function search() {
  if(keyword.value) {
    contentStore.setSearchHistory(query.value.module, keyword.value)
    uniNavigateTo({ url: `/pages/installationGuide/list?keyword=${keyword.value}&module=${query.value.module}`})
  }
}

const { scanCode } =  useScanQRCode()
async function scanBarcode() {
  const supplierProductInfo = await scanCode()
  if(supplierProductInfo && supplierProductInfo.productModel) {
    contentStore.setSearchHistory(query.value.module, supplierProductInfo.productModel)
    uniNavigateTo({ url: `/pages/installationGuide/list?productModel=${supplierProductInfo.productModel}&module=${query.value.module}`})
  }
}
</script>

<template>
<view>
  <view class="tip">目前仅支持厨电百货、智能马桶产品，其他产品敬请期待~</view>
  <wd-search v-model="keyword"
             @search="search"
             @clear="search"
             @cancel="search"
             placeholder="输入产品型号或名称关键字模糊查询"
             cancel-txt="搜索"></wd-search>
  <view class="tip">或者扫产品二维码获取产品型号</view>
  <view class="barcode" @click="scanBarcode">
    <wd-icon name="scan1" size="120px" color="#666666"></wd-icon>
    <view>对准产品喷码</view>
  </view>

  <wd-card title="历史搜索">
    <view style="display: flex; gap: 10px; flex-wrap: wrap;">
      <wd-tag custom-class="space"
              type="primary"
              round v-for="(item, i) in searchHistory"
              :key="i"
              @click="uniNavigateTo({ url: `/pages/installationGuide/list?keyword=${item}&module=${query.module}`})">{{ item }}</wd-tag>
    </view>
  </wd-card>
</view>
</template>
<style>
page {
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
.barcode {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 10px;
  color: #333333;
  font-size: 14px;
  padding: 10px 0 30px;
}
</style>
