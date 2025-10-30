<script lang="ts" setup>
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { potentialCustomerShareLink, queryPermissionStatusById } from '../api'
import { useUserStore } from '/@/store/modules/user.ts'
defineOptions({
  name: 'MoreOperate',
})
const props = defineProps({
  scopeRow: {
    type: Object,
    default: () => ({}),
  },
  hideEdit: {
    type: Boolean,
    default: () => false,
  },
})
const router = useRouter()
const { copy } = useClipboard()
const { userInfo } = useUserStore()
const instance: any = getCurrentInstance()
const userId = ref<any>(userInfo?.userId)
const userName = ref<string>(userInfo?.fullname || '')
const loading = ref(false)
const idPeeks = ref<Record<string, string>[]>([])
const deliverPromise = ref(null)
function visibleChange(value: any) {
  if (value && props.hideEdit) {
    handleOperate()
  }
}
function handleOperate() {
  loading.value = true //开始
  queryPermissionStatusById({ potentialCustomerId: props.scopeRow.id })
    .then((res: any) => {
      if (res.status) {
        idPeeks.value.push({
          id: props.scopeRow.id,
          canOperate: res.data,
        })
      }
    })
    .finally(() => {
      loading.value = false // 结束
    })
}
function getCanOperate(type: any): boolean {
  let item: any = idPeeks.value.find((item: any) => item.id == props.scopeRow.id)
  if (type && item) {
    return item.canOperate[type]
  }
  return false
}
function handleCommand(type: any, permission = false) {
  const initiateDt = dayjs().format('YYYY-MM-DD HH:mm:ss')
  let url, belongMarketClassify
  let alias = type
  if (['INITIATE_QUALIFICATION_COLLECT', 'COPY_QUALIFICATION_LINK'].includes(type)) {
    alias = 'canInitiateQualificationInfoCollection'
  } else if (['INITIATE_FRANCHISE_COLLECT', 'COPY_FRANCHISE_LINK'].includes(type)) {
    alias = 'canInitiateJoinInfoCollection'
  } else if (['INITIATE_COMMITMENT_SIGN'].includes(type)) {
    alias = 'canInitiateCommitmentSigning'
  }
  if (!permission && !getCanOperate(alias)) return
  switch (type) {
    case 'edit': {
      router.push({
        name: 'IntentionCustomerManageDetail',
        query: {
          type: 'edit',
          activeName: type,
          id: props.scopeRow.id,
          isQualify: String(!getCanOperate('canInitiateQualificationInfoCollection')),
          isJoin: String(!getCanOperate('canInitiateJoinInfoCollection')),
        },
        params: {
          type: 'edit',
        },
      })
      break
    }
    case 'record': {
      router.push({
        name: 'IntentionCustomerManageDetail',
        query: {
          type: 'edit',
          activeName: type,
          id: props.scopeRow.id,
          isQualify: String(!getCanOperate('canInitiateQualificationInfoCollection')),
          isJoin: String(!getCanOperate('canInitiateJoinInfoCollection')),
        },
        params: {
          type: 'edit',
        },
      })
      break
    }
    case 'INITIATE_QUALIFICATION_COLLECT': {
      url = `${import.meta.env.VITE_APP_ASSP_MOBILE}/groupInvestment/fiiloutCredential?id=${props.scopeRow.id}&initiateDt=${encodeURIComponent(initiateDt)}&userName=${encodeURIComponent(userName.value)}&userId=${userId.value}`
      sendMsg(type, url)
      break
    }
    case 'INITIATE_FRANCHISE_COLLECT': {
      url = `${import.meta.env.VITE_APP_ASSP_MOBILE}/groupInvestment/fiiloutJoinMaterials?id=${props.scopeRow.id}&initiateDt=${encodeURIComponent(initiateDt)}&userName=${encodeURIComponent(userName.value)}&userId=${userId.value}`
      sendMsg(type, url)
      break
    }
    case 'COPY_QUALIFICATION_LINK': {
      url = `${import.meta.env.VITE_APP_ASSP_MOBILE}/groupInvestment/fiiloutCredential?id=${props.scopeRow.id}&initiateDt=${encodeURIComponent(initiateDt)}&userName=${encodeURIComponent(userName.value)}&userId=${userId.value}`
      sendOperate(type, url, (dataUrl?: any) => {
        copy(dataUrl)
        ElMessage.success('复制链接成功')
      })
      break
    }
    case 'COPY_FRANCHISE_LINK': {
      url = `${import.meta.env.VITE_APP_ASSP_MOBILE}/groupInvestment/fiiloutJoinMaterials?id=${props.scopeRow.id}&initiateDt=${encodeURIComponent(initiateDt)}&userName=${encodeURIComponent(userName.value)}&userId=${userId.value}`
      sendOperate(type, url, (dataUrl?: any) => {
        copy(dataUrl)
        ElMessage.success('复制链接成功')
      })
      break
    }
    case 'INITIATE_COMMITMENT_SIGN': {
      belongMarketClassify = props.scopeRow.belongMarketClassify
      if (props.scopeRow.regionInfo && props.scopeRow.regionInfo.belongMarketClassify)
        belongMarketClassify = props.scopeRow.regionInfo.belongMarketClassify
      instance?.refs[`elDropdown${props.scopeRow.id}`]?.handleClose()
      // deliverPromise.value.openDialog({
      //   ...props.scopeRow,
      //   belongMarketClassify,
      // })
      break
    }
    case 'canInitiateJoinAudit':
    case 'canInitiateQualificationAudit': {
      toStart(type)
      break
    }
  }
}
async function sendMsg(type: any, url: string) {
  sendOperate(type, url, () => {
    ElMessage.success('发送短信成功')
  })
}
async function sendOperate(type: any, url: string, callback: { (dataUrl: any): void; (dataUrl: any): void; (): void; (arg0: any): void }) {
  const res = await potentialCustomerShareLink({
    potentialCustomerId: props.scopeRow.id,
    shareType: type,
    timeoutDays: 1,
    customerMobile: props.scopeRow.customerMobile,
    url,
  })
  if (res.status) {
    callback(res.data)
  }
}
function toStart(type: string) {
  let queryOb: any = {}
  let user: any = JSON.parse(sessionStorage.getItem('currentUser') || '')
  queryOb['user'] = user
  queryOb['row'] = props.scopeRow
  const { base64 } = useBase64(JSON.stringify(queryOb))
  sessionStorage.setItem('flowQueryOb', base64.value)
  router.push({
    name: 'flowStart',
    query: {
      flowKey: type == 'canInitiateJoinAudit' ? 'ZSJMSHLC' : 'ZSZZSHLC',
      type: 'investment',
    },
  })
}
function hasPermission(value: any) {
  return !!value
}
</script>
<template>
  <el-dropdown
    v-if="hasPermission('intentionCustomerManage_edit')"
    :ref="'elDropdown' + scopeRow.id"
    v-loading="loading"
    placement="left-start"
    size="small"
    :trigger="hideEdit ? 'hover' : 'click'"
    @visible-change="visibleChange"
  >
    <el-button :plain="!hideEdit" :size="hideEdit ? 'default' : 'small'" type="primary" @click="handleOperate()">编辑更多</el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <div v-if="hasPermission('intentionCustomerManage_edit_info') && !hideEdit" class="dropdown" @click="handleCommand('edit', true)">
          编辑客户信息
        </div>
        <div
          v-if="hasPermission('intentionCustomerManage_edit_record') && !hideEdit"
          class="dropdown"
          @click="handleCommand('record', true)"
        >
          编辑跟进进度
        </div>
        <div :class="['dropdown', 'no-pointer', getCanOperate('canInitiateQualificationInfoCollection') || 'isDiasbled']">
          <span
            v-if="hasPermission('intentionCustomerManage_qualify')"
            class="pointer"
            @click="handleCommand('INITIATE_QUALIFICATION_COLLECT')"
          >
            发起资质资料收集
          </span>
          <span
            v-if="hasPermission('intentionCustomerManage_qualify_copy')"
            class="pointer copy"
            @click="handleCommand('COPY_QUALIFICATION_LINK')"
          >
            复制链接
          </span>
        </div>
        <div :class="['dropdown', 'no-pointer', getCanOperate('canInitiateJoinInfoCollection') || 'isDiasbled']">
          <span v-if="hasPermission('intentionCustomerManage_join')" class="pointer" @click="handleCommand('INITIATE_FRANCHISE_COLLECT')">
            发起加盟资料收集
          </span>
          <span
            v-if="hasPermission('intentionCustomerManage_join_copy')"
            class="pointer copy"
            @click="handleCommand('COPY_FRANCHISE_LINK')"
          >
            复制链接
          </span>
        </div>
        <div
          v-if="hasPermission('intentionCustomerManage_promise')"
          :class="['dropdown', getCanOperate('canInitiateCommitmentSigning') || 'isDiasbled']"
          @click="handleCommand('INITIATE_COMMITMENT_SIGN')"
        >
          发起承诺书签订
        </div>
        <div
          v-if="hasPermission('intentionCustomerManage_qualify_approve')"
          :class="['dropdown', getCanOperate('canInitiateQualificationAudit') || 'isDiasbled']"
          @click="handleCommand('canInitiateQualificationAudit')"
        >
          发起资质审批
        </div>
        <div
          v-if="hasPermission('intentionCustomerManage_join_approve')"
          :class="['dropdown', getCanOperate('canInitiateJoinAudit') || 'isDiasbled']"
          @click="handleCommand('canInitiateJoinAudit')"
        >
          发起加盟审批
        </div>
      </el-dropdown-menu>
    </template>
    <deliver-promise ref="deliverPromise" />
  </el-dropdown>
</template>
<style lang="scss" scoped>
.dropdown {
  padding: 0 15px;
  font-size: 13px;
  line-height: 27px;
  color: rgb(96, 98, 102);
  text-align: center;
  cursor: pointer;
  outline: none;
  &:hover {
    color: var(--el-color-primary);
    background-color: var(--el-color-primary-light-9);
  }
  .copy {
    margin-left: 15px;
  }
}
.pointer {
  cursor: pointer;
}
.no-pointer {
  cursor: none;
}
.isDiasbled {
  color: #ccc !important;
}
</style>
