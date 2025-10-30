<script setup>
import {onMounted, ref} from "vue";
import {uniNavigateTo} from "../../../utils/uni";
import {onLoad} from "@dcloudio/uni-app";
import {__GET} from "../../../service/request";
import {BRAND, SUB_CATEGORY} from "../components/constant";
import EmptyHolder from "../../../components/EmptyHolder.vue";

const brandInfo = ref(null)
const isLoading = ref(false)
onLoad((option) => {
  if(option.item) {
    brandInfo.value = JSON.parse(option.item)
  }
  console.log(brandInfo.value.brandName)
})

onMounted(() => {
  fetchData()
})

const currentCategory = ref([])
async function fetchData() {
  isLoading.value = true
  const { status, data } = await __GET('/consumerservice/cdsf/prodTypeTree', {}).finally(() => {
    isLoading.value = false
  })
  if(status) {
    const brand = data.find(item => item.brandFirstName === brandInfo.value.brandName)
    currentCategory.value = brand && brand.children || []
    currentSubCategories.value = getCurrentSubCategories(categoryIndex.value) || []
  }
}
const keyword = ref("")
const categoryIndex = ref(0)
const currentSubCategories = ref([])
const lastCurrentSubCategories = ref([])
function getCurrentSubCategories(index) {
  return currentCategory.value && currentCategory.value[index] && currentCategory.value[index].children || []
}
function onCategory(index) {
  categoryIndex.value = index
  currentSubCategories.value = getCurrentSubCategories(index) || []
}

function search(type) {
  // 缓存上一次分类列表
  if(!lastCurrentSubCategories.value.length) {
    lastCurrentSubCategories.value = currentSubCategories.value;
    currentSubCategories.value = []
  }
  // 清空时候回显之前列表
  if(!keyword.value || type === 'clear') {
    currentSubCategories.value = lastCurrentSubCategories.value
  }
  // 有关键词的时候触发搜索
  if(keyword.value) {
    const list = currentCategory.value.map(item => {
      if(item && Array.isArray(item.children)) {
        return item.children.filter(sub => sub.brandThirdName.indexOf(keyword.value) !== -1)
      }
      return []
    })
    currentSubCategories.value = list.flat()
  }
}

function navigateSpu(item) {
  const url = `/pages/feedbackForm/product/specification`
  uniNavigateTo({
    url: `${url}?${SUB_CATEGORY}=${JSON.stringify(item)}&${BRAND}=${JSON.stringify(brandInfo.value)}`})
}
</script>

<template>
  <view class="page">
    <wd-search v-model="keyword" @focus="focus"
               @blur="blur"
               @search="search"
               @clear="search('clear')"
               @cancel="search"
               @change="search"
               cancel-txt="搜索"
               maxlength="10" />
    <empty-holder v-if="!currentSubCategories.length" :is-loading="isLoading" tip="次品牌暂无分类～"/>
    <wd-cell-group title="请选择分类：" v-else>
      <view class="category-box" v-if="!keyword">
          <view :class="['category-item', categoryIndex === index ? 'active' : '']"
                @click="onCategory(index)"
                v-for="(item, index) in currentCategory">{{  item.brandSecondName }}</view>
      </view>
      <wd-grid :column="keyword ? 4 : 3" :style="{width: keyword ? '100%' : '70%' }">
        <wd-grid-item icon="picture"
                      text="文字"
                      v-for="(item, i) in currentSubCategories"
                      :key="i"
                      @click="navigateSpu(item)"
                      use-slot>
          <view class="brand-item">
            <wd-img :src="item.brandThirdImg"
                    width="80"
                    radius="4"
                    height="80"/>
            <view>{{ item.brandThirdName }}</view>
          </view>

        </wd-grid-item>
      </wd-grid>
    </wd-cell-group>
  </view>
</template>
<style>
page {
  height: 100vh;
}
</style>
<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #f5f5f5;
  flex: 1;
}
:deep(.wd-cell-group) {
  height: calc(100% - 145px);
}
:deep(.wd-cell-group__body) {
  display: flex;
  width: 100%;
  background-color: #FFFFFF;
  height: 100%;
  overflow-y: auto;
}
.category-box {
  display: flex;
  flex-direction: column;
  width: calc(30% - 10px);
  margin-right: 10px;
  border-top-right-radius: 12px;
  //border-bottom-right-radius: 12px;
  background-color: rgba(255, 119, 28, 0.25);
  overflow: hidden;
}
.category-item {
  text-align: center;
  height: 45px;
  line-height: 45px;
  color: #333333;
  font-size: 14px;
}
.active {
  color: #FFFFFF;
  background-color: var(--primary-color);
}
.category-item + .category-item {
  border-top: solid 1px #FFFFFF;
}
:deep(.wd-grid) {
  width: 70%;
  flex-wrap: wrap;
  overflow-y: auto;
}
:deep(.wd-grid-item__content) {
  padding-top: 0;
}
:deep(.wd-grid-item) {
  height: 100px;
  margin-bottom: 10px;
}
</style>
