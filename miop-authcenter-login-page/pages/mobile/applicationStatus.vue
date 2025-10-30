<script setup lang="ts">
import {LoginForm, IdentityType} from "~/composables/type";
import dayjs from "dayjs";
import {OAuth} from "#imports";

definePageMeta({
  layout: false
})
const detail = ref<any>({})
const { query: _query } = useRoute()
const query = ref(<LoginForm>_query)
if(query.value) {
  getApply(query.value.identifier, query.value.identityType)
}

async function getApply(identifier: string, identityType: IdentityType) {
  const { status, data } = await OAuth.getApply({ identifier, identityType })
  if(status && data) {
    detail.value = data
  }
}

</script>

<template>
  <div class="page">
    <van-nav-bar title="审核状态" left-arrow @clickLeft="$router.back" />
    <van-form class="flex flex-col h-full mt-[14px]">
      <van-cell-group class="group-card pb-[24px] min-h-[148px]">
        <div class="group-title">
          <div class="group-title__icon">
            <van-icon name="shop-o" color="#FFF" size="14" />
          </div>
          商场信息</div>
        <van-cell title="商场组织编码" :value="detail.orgNo" />
        <van-cell title="商场名称" :value="detail.orgName" />
      </van-cell-group>

      <van-cell-group class="group-card">
        <div class="group-title">
          <div class="group-title__icon">
            <van-icon name="manager-o" color="#FFF" size="14" />
          </div>
          账号信息</div>
        <van-cell title="姓名" :value="detail.name" />
        <van-cell title="手机号" :value="detail.mobile" />
        <van-cell title="门店名称" :value="detail.departmentName" />
        <van-cell title="岗位类型" :value="detail.positionTypeName" />
      </van-cell-group>

      <van-cell-group class="group-card">
        <div class="group-title">
          <div class="group-title__icon">
            <van-icon name="tosend" color="#FFF" size="14" />
          </div>
          审核信息</div>
        <van-cell title="审核结果" :value="detail.statusName" />
        <van-cell title="审核时间" :value="dayjs(detail.updateDate).format('YYYY-MM-DD HH:mm:ss')" />
        <van-cell title="审核意见" :value="detail.approvalRemarks" />
      </van-cell-group>
    </van-form>
  </div>
</template>

<style lang="scss" scoped>
.page {
  @apply w-full h-screen bg-[#F1F3F5] pt-0;
  .group-card {
    @apply rounded-[8px] overflow-hidden bg-white mt-2 mb-5 mx-[24px] py-2;
  }
  .group-title {
    @apply text-[17px] font-bold pl-[12px] h-[40px] leading-[40px] flex justify-start items-center mb-1;
    &__icon {
      @apply h-[24px] w-[24px] bg-[var(--van-primary-color)] rounded-[50%] flex items-center justify-center mr-2;
    }
  }
  :deep(.van-cell__title) {
    color: #666;
  }
  :deep(.van-cell__value) {
    color: #333;
  }
}
</style>
