<script setup>

import {reactive, ref} from "vue";
import {__GET, __POST} from "../../service/request";
import {onLoad} from "@dcloudio/uni-app";
import {dateFormatFull, fullOssUrl} from "../../utils/format";

const detail = ref({})
const isLoading = ref(false)

onLoad((query) => {
  console.log(query)
  fetchData(query.id)
})
async function fetchData(id) {
  isLoading.value = true
  const { status, data } = await __GET(`/consumerservice/warrantyCard/detail/${id}`).finally(() => {
    isLoading.value = false
  })
  if(status) {
    console.log(data)
    detail.value = data
  }
}
function formSubmit() {

}

</script>

<template>
  <view class="form-page">
    <view class="warning">目前仅支持智能马桶产品，其他产品敬请期待~</view>
    <wd-message-box />
    <wd-toast />
    <form>
      <wd-cell-group custom-class="group" title="保修产品信息" border>
        <wd-cell title="产品名称" :value="detail.productName" />
        <wd-cell title="产品型号" :value="detail.productModel" />
        <wd-cell title="产品条形码型号" :value="detail.serialNumber" />
        <wd-cell>
          <template #title>
            <view style="color: #333333;font-size: 14px">拍照上传</view>
            <view style="color: #666666;font-size: 12px">拍产品喷码或文字区</view>
          </template>
          <view style="display: flex;justify-content: flex-end;">
            <wd-img v-for="(img, i) in detail.attachmentList"
                    :key="i"
                    :src="fullOssUrl(img.ossKey)"
                    radius="6px"
                    width="60"
                    height="60" />
          </view>
        </wd-cell>
        <wd-cell title="购买日期" :value="dateFormatFull(detail.buyDt)"/>
        <wd-cell title="购买数量" :value="detail.buyNum"/>
        <wd-cell title="生产日期" :value="dateFormatFull(detail.produceDt)"/>
        <wd-cell title="保修期限" value="五年" />
        <wd-cell title="保修期止" :value="dateFormatFull(detail.warrantyDeadline)"/>
      </wd-cell-group>
      <wd-cell-group title="消费者信息" border>
        <wd-cell title="姓名" :value="detail.customerName"/>
        <wd-cell title="联系电话" :value="detail.customerMobile" />
        <wd-cell title="其他联系电话" :value="detail.customerStandbyMobile || '暂无'" />
        <wd-cell title="省市区街道" :value="detail.customerRegionText" />
        <wd-cell title="详细地址" :value="detail.customerAddress" />
      </wd-cell-group>
    </form>

  </view>
</template>

<style lang="scss">
page {
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
.form-page {
  //padding: 10px 15px;
}
.warning{
  color: #999999;
  font-size: 12px;
  height: 28px;
  line-height: 28px;
  margin: 15px 10px;
}

:deep(.wd-cell-group__left span:before) {
  content: "";
  height: 17px;
  width: 3px;
  display: inline-block;
  background-color: var(--primary-color);
  position: absolute;
  left: 8px;
  top: 16px;
  border-radius: 45px;
}
</style>
