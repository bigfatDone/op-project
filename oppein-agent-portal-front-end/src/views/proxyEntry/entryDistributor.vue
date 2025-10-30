<template>
  <PageWarp title="录入分销号码">
    <template #right>
      <div class="text-[#FF7F07] break-normal ml-[-26px] pt-1" @click="toAdd">新增</div>
    </template>
    <van-search
      v-model="params.distributorKeyword"
      shape="round"
      placeholder="请输入分销商号码/名称"
      @search="onSearch"
    />
    <div class="mt-4">
      <div
        class="flex justify-between items-center px-2 py-4 rounded-lg mb-2 mx-2 bg-white"
        v-for="item in list"
        :key="item.id"
      >
        <div class="ml-1">
          <span class="pr-2">{{ item.distributorNumber }}</span
          ><span>{{ item.distributorName }}</span>
        </div>
        <div class="w-3 text-[#FF7F07] mr-4 ml-2" @click="toDelet(item)">
          <van-icon name="delete-o" />
        </div>
      </div>
    </div>
    <van-popup
      v-model:show="showPopup"
      closeable
      round
      position="bottom"
      @closed="handleClose"
      :style="{ maxHeight: '80%', overflow: 'auto' }"
    >
      <van-form ref="formRef" @submit="onSubmit">
        <van-cell-group inset class="!mt-9">
          <van-field
            required
            v-model="form.distributorNumber"
            label="分销商号码"
            placeholder="请输入分销商手机号码"
            :rules="[{ required: true, pattern: /1[3-9]\d{9}/, message: '请输入分销商手机号码' }]"
          />
          <van-field
            required
            v-model="form.distributorName"
            label="分销商名称"
            placeholder="请输入分销商名称"
            :rules="[{ required: true, message: '请输入分销商名称' }]"
          />
        </van-cell-group>
        <div class="w-[80%] ml-[10%] mt-[30px] mb-[20px]" v-show="!isKeyboardVisible">
          <van-button round block type="primary" native-type="submit"> 提交 </van-button>
        </div>
        <div v-if="isKeyboardVisible" class="h-[180px]"></div>
      </van-form>
    </van-popup>
  </PageWarp>
</template>
<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { showConfirmDialog } from 'vant'
import type { FormInstance } from 'vant'
import { useRoute } from 'vue-router'
import { showSuccessToast, showLoadingToast, closeToast } from 'vant'
import { getDistributorsList, deleteDistributors, creatDistributors } from '@/api/home'
import { useUserStore } from '@/store/modules/user'

const route = useRoute()
const { userInfo } = useUserStore()

const showPopup = ref(false)
const formRef = ref<FormInstance>()
const form = ref({
  distributorName: '',
  distributorNumber: '',
})
const list: any = ref([])
const params = ref({
  activityId: route.query.id as string,
  classifyCode: route.query.classifyCode as string,
  distributorKeyword: '',
  deleted: 0,
})
const isKeyboardVisible = ref(false)

const checkKeyboard = () => {
  if (!window.visualViewport) return

  const viewportHeight = window.visualViewport.height
  const windowHeight = window.innerHeight

  // 当视口高度明显小于窗口高度时，说明软键盘弹出
  // 设置阈值为100px，您可以根据实际情况调整
  isKeyboardVisible.value = windowHeight - viewportHeight > 100

  // 如果软键盘弹出，可以自动滚动到表单底部
  if (isKeyboardVisible.value && formRef.value) {
    setTimeout(() => {
      // 使用延时确保DOM已更新
      if (formRef.value?.$el) {
        const formElement = formRef.value.$el
        formElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 300)
  }
}

const onSearch = () => {
  showLoadingToast({
    forbidClick: true,
  })
  getDistributorsList(params.value).then(res => {
    if (res.status) {
      closeToast()
      list.value = res.data.records
    }
  })
}

const toAdd = () => {
  showPopup.value = true
}
const toDelet = (item: any) => {
  showConfirmDialog({
    title: '温馨提示',
    message: `是否删除以下数据，删除后将无法恢复\n${item.distributorNumber}  ${item.distributorName}`,
  })
    .then(() => {
      showLoadingToast({
        forbidClick: true,
      })
      deleteDistributors([item.id]).then(res => {
        if (res.status) {
          closeToast()
          showSuccessToast('删除成功')
          onSearch()
        }
      })
    })
    .catch(() => {
      // on cancel
    })
}
const onSubmit = () => {
  const params: any = {
    activityId: route.query.id,
    activityName: route.query.title,
    orgNo: userInfo?.orgNo,
    orgName: userInfo?.orgName,
    orgId: userInfo?.orgId,
    distributorNumber: form.value.distributorNumber,
    distributorName: form.value.distributorName,
  }
  showLoadingToast({
    forbidClick: true,
  })
  creatDistributors(params).then(res => {
    if (res.status) {
      closeToast()
      showSuccessToast('添加成功')
      handleClose()
      onSearch()
    }
  })
}
const handleClose = () => {
  showPopup.value = false
  form.value = {
    distributorName: '',
    distributorNumber: '',
  }
  formRef.value?.resetValidation()
}

onMounted(() => {
  onSearch()
  window.visualViewport?.addEventListener('resize', checkKeyboard)
})

onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener('resize', checkKeyboard)
})
</script>
