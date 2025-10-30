<template>
  <div class="box-warp mb-4 p-3" v-if="!userStore.isOppein && (hasOPLink || isAdmin)">
    <div class="flex flex-row flex-nowrap items-center text-sm">
      <div class="text-slate-400">常用申请</div>
      <div class="ml-auto text-slate-600" @click="toReport">
        填报记录&nbsp;<van-icon name="arrow" size="1rem" />
      </div>
    </div>
    <div class="p-0.5">
      <div
        class="bg-[#f9f9f9] box-warp mt-2 py-1 px-2 flex justify-between"
        v-for="(item, key) in applyList"
        v-show="item.isShow"
        :key="key"
      >
        <div class="text-base flex-1 items-center break-all">
          <i class="text-1xl mr-2">
            <SvgIcon :icon-class="item.icon" class="inline-block"> </SvgIcon>
          </i>
          <span class="text-sm">{{ item.title }}</span>
        </div>
        <div class="ml-2 leading-4">
          <van-button
            type="primary"
            square
            class="!w-14 !rounded !text-sm"
            size="mini"
            @click="toApply(item.icon)"
            >申请</van-button
          >
        </div>
      </div>
    </div>
    <ApplySeatDialog ref="applySeatDialogRef" />
  </div>
</template>

<script lang="ts" setup>
import { ref, onBeforeMount, computed } from 'vue'
// import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
// import { getUserQueryAccountPosition, surveyDataRightsPage } from '@/api/login'
import { checkAccountIsBind } from '@/api/home'
import ApplySeatDialog from './applySeatDialog.vue'

// const router = useRouter()
const userStore = useUserStore()
const asspUrl = import.meta.env.VITE_ASSP_URL
const feishuCode: string = import.meta.env.VITE_FEISHU_CODE
const applySeatDialogRef = ref()

const isAdmin = computed(() => {
  return userStore.userInfo?.roles.some(
    (item: { systemCode: string; roleCode: string }) =>
      item.systemCode == 'MTDS' && item.roleCode === '商场系统管理员'
  )
})
// const isKQDCMM = ref(true)
const hasOPLink = ref(false)

const applyList = computed(() => {
  return [
    {
      title: 'OPLink账号申请',
      icon: 'OPLink',
      isShow: hasOPLink.value,
    },
    // {
    //   title: '消费者满意度明细权限',
    //   icon: 'KQPermission',
    //   isShow: isAdmin.value && !isKQDCMM.value,
    // },
    // {
    //   title: '设计师等级调整',
    //   icon: 'designerLevel',
    //   isShow: userStore.isButtonPermission('button_tzfj'),
    // },
  ]
})
async function getCheckAccountIsBind() {
  if (!userStore.userInfo || !userStore.userInfo.mobile) return
  const res = await checkAccountIsBind([userStore.userInfo.mobile], feishuCode)
  if (res.status) hasOPLink.value = res.data ? false : true
}

// async function searchBelongClassify(orgNo: string) {
//   const params = {
//     orgNo,
//     pageNo: 1,
//     pageSize: 1000,
//   }
//   const res = await surveyDataRightsPage(params)
//   const myBelongClassify: string[] = []
//   if (res.status && res.data?.status && res.data.data?.records) {
//     res.data!.data!.records.forEach((item: { belongMarketClassify: string }) => {
//       if (!myBelongClassify.includes(item.belongMarketClassify))
//         myBelongClassify.push(item.belongMarketClassify)
//     })
//   }
//   isKQDCMM.value = userStore.belongClassify?.every((item: string) =>
//     myBelongClassify.includes(item)
//   )!
// }
onBeforeMount(() => {
  getCheckAccountIsBind()
  // if (userStore?.userInfo?.orgNo) searchBelongClassify(userStore.userInfo.orgNo)
})
function toReport() {
  location.href = `${asspUrl}/marketSubsidyReport`
}

function toApply(type: string) {
  if (type === 'OPLink') {
    toJump()
  } else if (type === 'KQPermission') {
    location.href = `${asspUrl}/marketActivityFill?flowKey=SQCZKKQSJMXLC&name=终端设计师等级调整`
  } else if (type === 'designerLevel') {
    location.href = `${asspUrl}/marketActivityFill?flowKey=ZDSJSDJTZ&name=终端设计师等级调整`
  }
}
function toJump() {
  // if (isAdmin.value) {
  applySeatDialogRef.value?.openDialog()
  //   return
  // }
  // getUserQueryAccountPosition().then(res => {
  //   if (res.status) {
  //     const filteredData = res.data.filter((item: { orgNo: string }) => item.orgNo !== 'OPPEIN.COM')
  //     const uniqueData = Array.from(
  //       new Map(filteredData.map((item: { id: any }) => [item.id, item])).values()
  //     )
  //     if (uniqueData.length === 1) {
  //       router.push({ path: '/applyFeishuAccount' })
  //     } else {
  //       router.push({ path: '/switchAccount' })
  //     }
  //   }
  // })
}
</script>
