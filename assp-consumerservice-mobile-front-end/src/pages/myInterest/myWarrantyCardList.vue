<script setup>

import {uniNavigateTo} from "../../utils/uni";
import {__POST, __PUT} from "../../service/request";
import {useUserStore} from "../../stores/user";
import {onMounted, reactive, ref} from "vue";
import {usePageLoad} from "../../hooks/usePageLoad";
import EmptyHolder from "../../components/EmptyHolder.vue";
import dayjs from "dayjs";

const userStore = useUserStore()
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 10,
  pages: 0
})
usePageLoad(fetchData, pageInfo)

onMounted(() => [
  fetchData()
])

const isLoading = ref(false)
const list = ref([])
async function fetchData() {
  isLoading.value = true
  const { status, data } = await __POST(`/consumerservice/warrantyCard/page/` , {
    customerId: userStore.userInfo.customerId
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


function statusText(item) {
  if(dayjs().isAfter(item.warrantyDeadline)) {
    return "已过期"
  }
  return "保驾护航中"
}


function isActive(item) {
  return dayjs().isBefore(item.warrantyDeadline);
}
</script>

<template>
  <view class="page">
    <view class="warning">目前仅支持智能马桶产品，其他产品敬请期待~</view>
    <empty-holder
      v-if="!list || !list.length"
      :is-loading="isLoading"
    />
    <view class="cell" v-for="(item, index) in list"
          :key="index"
          @click="uniNavigateTo({ url: `/pages/myInterest/warrantyCardDetail?id=${item.id}`})">
      <view class="cell-icon">
        <wd-icon name="creditcard" size="32px" :color="isActive(item) ? '#02A7F0' : '#888'"></wd-icon>
        <view class="status-text" :style="{color: isActive(item) ? '#02A7F0' : '#888'}">{{ statusText(item)}}</view>
      </view>
      <view class="cell-content">
        <view class="cell-content__title">{{item.productName}}{{item.productModel}}</view>
        <wd-icon name="arrow-right" size="14px"></wd-icon>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
page {
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
.warning{
  color: #999999;
  font-size: 12px;
  height: 28px;
  line-height: 28px;
  margin: 8px 10px;
}
.page {
  .cell {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    background-color: #FFFFFF;
    &-icon {
      display: flex;
      flex-direction: column;
      font-size: 12px;
      width: 65px;
      justify-content: center;
      align-items: center;
    }
    &-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      padding-left: 10px;
      &__title {
        text-align: left;
        font-size: 16px;
        color: #666666;
      }
    }
  }
  .cell + .cell {
    border-top: solid 1px #ededed;
  }

  .status-text {
    font-size: 10px;
    text-align: center;
    color: #888;
  }
}
</style>
