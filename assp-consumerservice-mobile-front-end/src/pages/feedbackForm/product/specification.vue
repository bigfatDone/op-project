<script setup>
import {reactive, ref} from "vue";
import {onLoad} from "@dcloudio/uni-app";
import {
  BRAND,
  BRAND_SUB_CATEGORY_SPECIFICATION, CDBH,
  INTELLIGENT_CLOSE_STOOL,
  SPECIFICATION,
  SUB_CATEGORY, ZNMT
} from "../components/constant";
import {__POST} from "../../../service/request";
import {useScanQRCode} from "../../../hooks/useScanQRCode";
import EmptyHolder from "../../../components/EmptyHolder.vue";
const isLoading = ref(false)
const keyword = ref("")
const value = ref("1")
const initData = [{
  productModel: "型号不详",
  productName: "型号不详",
  supplierCode: null,
  supplierId: null
}]
const list = ref([...initData])
const selectList = ref([])
//请输入智能马桶的型号或名称模糊搜索
const fromPage = ref(null)
const placeholder = ref("请输入厨电百货的型号或名称模糊搜索")
const query = ref(null)
const url = ref('/consumerservice/cdsf/findProducts')
const eventName = ref(BRAND_SUB_CATEGORY_SPECIFICATION)
const isFinish = ref(false)
const option = reactive({
  productModel: ""
})
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20
})

onLoad((_query) => {
  query.value = _query;
  fromPage.value = _query.from;
  placeholder.value = fromPage.value === INTELLIGENT_CLOSE_STOOL ? '请输入智能马桶的型号或名称模糊搜索' : '请输入厨电百货的型号或名称模糊搜索'
  if(fromPage.value === INTELLIGENT_CLOSE_STOOL) {
    option.otherCategory = ZNMT
    url.value ='/consumerservice/product/productModelPage'
    eventName.value = SPECIFICATION
  } else {
    try {
      option.otherCategory = CDBH
      const _SUB_CATEGORY = JSON.parse(_query[SUB_CATEGORY])
      option.brandThirdId = _SUB_CATEGORY.brandThirdId
    } catch (_) {}
  }
  fetchData()
})
function onSelect(item) {
  selectList.value = [item]
}
function onConfirm() {
  if(!selectList.value.length) {
    return uni.showToast({ icon: "none", title: "请选择型号！" })
  }
  let data = {}
  let delta = 1
  if(eventName.value === SPECIFICATION) {
    data = selectList.value[0]
  } else {
    delta = 3
    data = {
      [SPECIFICATION]: selectList.value,
      [SUB_CATEGORY]: query.value[SUB_CATEGORY],
      [BRAND]: query.value[BRAND],
    }
  }
  uni.$emit(eventName.value, data)
  uni.navigateBack({delta})
}

async function fetchData() {
  uni.showLoading()
  isLoading.value = true
  const url = `/consumerservice/product/productModelAllPage`;
  const { status, data } = await __POST(url, Object.assign(option, pageInfo))
    .finally(() => {
      uni.hideLoading()
      isLoading.value = false
    })
  const { current, records } = data
  if(status) {
    isFinish.value = !records.length
    list.value.push(...records.map(item => {
      item.isShow=true
      return item
    }))
    pageInfo.pageNo = current
  }
}

function loadMore() {
  pageInfo.pageNo++
  fetchData()
}

const { scanCode } =  useScanQRCode()
async function scanQRCode() {
  const supplierProductInfo = await scanCode()
  if(supplierProductInfo) {
    // 扫码成功立即返回上一页
    selectList.value = [supplierProductInfo]
    await onConfirm()
  }
}
function search(type='') {
  if(type==='clear') {
    keyword.value = ""
  }
  option.keyword = keyword.value
  list.value = [...initData]
  pageInfo.pageNo = 1
  fetchData()
}

function fuzzyMatch(str, pattern) {
  const regex = new RegExp(pattern, 'i'); // 不区分大小写的正则表达式
  return str.match(regex);
}

</script>

<template>
  <view class="page">
    <wd-search v-model="keyword" @focus="focus"
               :placeholder="placeholder"
               cancel-txt="搜索"
               @search="search"
               @cancel="search"
               @clear="search('clear')"
               maxlength="10" />
    <view class="tip" v-if="fromPage===INTELLIGENT_CLOSE_STOOL">您也可直接扫商品喷码进行报修，<span @click="scanQRCode">点击扫一扫</span></view>
    <view class="list-box" v-if="!isLoading && list.length<=1">
      <empty-holder :is-back="false" tip="没有查询到数据～" style="height: 300px !important;"  :is-loading="isLoading" />
    </view>
    <view v-else class="list-box">
      <wd-button type="primary"
                 v-for="(item, i) in list"
                 custom-style="margin-bottom:10px;"
                 :round="false"
                 size="small"
                 :key="i"
                 @click="onSelect(item)"
                 :plain="!selectList.includes(item)">{{ item.productName || item.productModel }}</wd-button>
      <view class="load-more-btn" @click="loadMore" v-if="!isFinish">
        <text>继续加载</text>
        <wd-icon name="chevron-down-circle" size="22px"></wd-icon>
      </view>
      <wd-loadmore custom-class="loadmore" state="finished"  v-else/>
    </view>
    <view class="selected-panel">
      <view class="selected-panel__title">选中型号</view>
      <view class="selected-panel__list">
        <view class="selected-panel__list-item" v-for="(item, i) in selectList"
          :key="i">
          <wd-button type="primary"
                     custom-style="margin-bottom:10px;"
                     :round="false"
                     plain
                     size="small">{{ item.productName || item.productModel }}</wd-button>
          <wd-icon name="error-fill" size="22px" @click="onSelect(item)"></wd-icon>
        </view>
      </view>
      <view style="width: 100%;padding: 8px 15px 0;box-sizing: border-box;background-color: #FFFFFF;">
        <wd-button type="primary" @click="onConfirm" block>确定</wd-button>
      </view>
    </view>
  </view>
</template>

<style  lang="scss">
page{
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
.page {
  position: relative;
  height: 100vh;
  width: 100%;
  background-color: #f5f5f5;
  overflow-y: auto;
  box-sizing: border-box;
}
uni-button{
  margin-right: 10px;
  margin-left: 0;
}
:deep(.wd-collapse) {
  position: absolute;
  bottom: 0;
  left: 0;
}
.tip{
  padding: 15px;
  font-size: 14px;
  span{
    color: var(--primary-color);
  }
}
.list-box {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  width: 100%;
  height: calc(100vh - 380px);
  //height: 100%;
  overflow-y: auto;
  padding: 10px;
  padding-bottom: 300px;
  box-sizing: border-box;
}
.load-more-btn {
  color: #027DB4;
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: center;
  text {
    margin-right: 5px;
  }
}
.selected-panel {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  box-sizing: border-box;
  height: 270px;
  background-color: #FFFFFF;
  justify-content: center;
  &__title {
    height: 38px;
    line-height: 38px;
    padding: 0 15px;
    font-size: 14px;
  }
  &__list {
    overflow-y: auto;
    height: 120px;
    background-color: #f5f5f5;
    margin: 0 10px;
    border-radius: 6px;
    padding: 10px 5px;
    box-sizing: border-box;
    &-item {
      position: relative;
      display: inline-block;
      :deep(.wd-icon) {
        font-size: 18px !important;
        position: absolute;
        right: 2px;
        top: -5px;
        color: var(--primary-color);
        font-weight: 400;
        cursor: pointer;
      }
    }
  }
}
</style>
