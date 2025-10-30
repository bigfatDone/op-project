<script setup>
import EmptyHolder from "../../components/EmptyHolder.vue";
import {onMounted, reactive, ref} from "vue";
import {uniNavigateTo} from "../../utils/uni";
import {usePageLoad} from "../../hooks/usePageLoad";
import {__POST} from "../../service/request";
import {useContentStore} from "../../stores/content";
import {onLoad} from "@dcloudio/uni-app";
import {PAGE_TITLE} from "./constant";

const isLoading = ref(false)
const list = ref([])
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 10,
  pages: 0
})
usePageLoad(fetchData, pageInfo)

onMounted(() => [
  fetchData()
])

const query = ref({})
onLoad((_) => {
  query.value = _
  const title = PAGE_TITLE[query.value.module]
  uni.setNavigationBarTitle({ title })
})
async function fetchData() {
  isLoading.value = true
  const { status, data } = await __POST(`/consumerservice/content/page` , {
    // category: "ZNMT",
    status: "PUBLISHED",
    name: query.value.keyword || "",
    bannerCode: query.value.module || "",
    productModel: query.value.productModel || "",
    ...pageInfo
  }).finally(() => {
    isLoading.value = false
  })
  if(status && data.records) {
    if (pageInfo.pageNo === 1) {
      list.value = data.records
    } else {
      data.records.length && list.value.push(...data.records)
    }
  }
}

const contentStore = useContentStore()
function navigateToDetail(index) {
  contentStore.setList(list.value)
  contentStore.setIndex(index)
  uniNavigateTo({ url: `/pages/installationGuide/detail?title=${PAGE_TITLE[query.value.module]}&index=${index}`})
}
</script>

<template>
  <view>
    <view class="tip">目前仅支持厨电百货平、智能马桶产品，其他产品敬请期待~</view>
    <view class="tip">为您找到以下结果：</view>
    <empty-holder v-if="!list.length" :is-loading="isLoading" tip="哦唷，查询不到数据，您可尝试精简搜索词" />
    <wd-cell-group v-else border>
      <wd-cell :icon="_.type === 'PDF' ? 'file-pdf' : 'play-circle'"
               v-for="(_, i) in list"
               :key="i"
               custom-icon-class="icon-class"
               :title="_.name+_.type"
               @click="navigateToDetail(i, _)"
               is-link />
    </wd-cell-group>
  </view>
</template>

<style lang="scss">
page {
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
:deep(.wd-cell__title) {

}
:deep(.wd-cell__right) {
  flex: 0.2;
}
:deep(.icon-class) {
  color: var(--primary-color);
}
</style>
