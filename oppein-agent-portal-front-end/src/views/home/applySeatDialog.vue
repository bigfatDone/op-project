<template>
  <van-popup v-model:show="isShow" position="center">
    <div class="p-6 w-[340px]">
      <div class="text-lg mb-4 text-center">申请免费席位</div>
      <div class="text-sm text-gray-600 mb-6">
        <div class="mb-2">• 欧派集团限时发放全额补贴免费账号，数量有限，先到先得！</div>
        <div class="mb-2">• 只需三步，邀你一起跑上高效协同的在线办公之旅。</div>
        <div>• 针对未使用或活跃度低的账号，欧派集团有权对其进行席位回收。</div>
      </div>
      <div class="flex flex-col relative ml-3">
        <div class="absolute left-[19px] top-[26px] bottom-[26px] w-[2px] bg-[#E5E6EB]"></div>
        <div class="flex items-center gap-2 px-4 py-4" @click="selectOption(1)">
          <van-icon name="checked" class="text-[#00B42A] !text-xs ml-[-1px]" />
          <span class="text-sm text-[#00B42A] font-bold pt-2 pl-3">申请免费席位</span>
        </div>
        <div class="flex items-center gap-2 px-4 py-3" @click="selectOption(2)">
          <div class="w-2 h-2 rounded-full relative z-10 bg-[#86909C]"></div>
          <span class="text-sm pt-2 pl-3">批量分配席位</span>
        </div>
        <div class="flex items-center gap-2 px-4 py-3" @click="selectOption(3)">
          <div class="w-2 h-2 rounded-full relative z-10 bg-[#86909C]"></div>
          <span class="text-sm pt-2 pl-3">下载飞书开启高效协作</span>
        </div>
      </div>
      <div class="mt-4">
        <van-checkbox v-model="agreeTerms" shape="square" icon-size="14px" class="!p-0 ml-1">
          <span class="text-xs text-gray-500 leading-4">
            我代表商场承诺：获得飞书平台各使用资格后，将积极参与平台培训，推动团队使用，并在三个月内提供使用反馈报告。
          </span>
        </van-checkbox>
        <div class="text-xs text-[red] leading-4 mt-2 h-4">
          <span v-if="!agreeTerms">请勾选</span>
        </div>
      </div>
      <div class="mt-4">
        <div class="flex gap-3">
          <div
            class="flex-1 h-9 rounded bg-white border border-[#E5E6EB] flex items-center justify-center"
            @click="handleCancel"
          >
            取消
          </div>
          <div
            class="flex-1 h-9 rounded bg-white text-[#00B42A] border border-[#E5E6EB] flex items-center justify-center"
            @click="handleConfirm"
          >
            确定
          </div>
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { initSeatApply } from '@/api/home'
import { useUserStore } from '@/store/modules/user'
import { showLoadingToast, showToast } from 'vant'

const userStore = useUserStore()

const isShow = ref<boolean>(false)
const agreeTerms = ref<boolean>(false)
const selectedOption = ref<number>(1)

function selectOption(option: number) {
  selectedOption.value = option
}

function openDialog() {
  isShow.value = true
  selectedOption.value = 1
}

function handleCancel() {
  isShow.value = false
  agreeTerms.value = false
  selectedOption.value = 0
}

async function handleConfirm() {
  if (!agreeTerms.value) {
    showToast('请先勾选承诺内容')
    return
  }
  const loading = showLoadingToast('加载中...')
  await initSeatApply(userStore.userInfo?.orgNo || '')
  loading.close()
  showToast('申请免费席位成功')
  handleCancel()
  location.href = 'https://oppeinlink.feishu.cn/docx/A1bAdOP0zozIlTxq7SOc5mtBnth?from=from_copylink'
}

defineExpose({ openDialog })
</script>

<style lang="postcss" scoped>
:deep(.van-checkbox__label) {
  @apply leading-4;
}
:deep(.van-checkbox__icon) {
  @apply bg-white;
}
</style>
