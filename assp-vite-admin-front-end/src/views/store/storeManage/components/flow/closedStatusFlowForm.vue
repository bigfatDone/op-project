<script lang="ts" setup>
import { Back } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFileUpload } from '@oppein/vue-component-plus'
import { ElLoading, ElMessage } from 'element-plus'
import { fetchPhysicalShopView, physicalShopUpdateStatus } from '/@/views/store/storeManage/api.ts'
import StoreForm from '/@/views/store/storeManage/components/StoreForm.vue'

const route = useRoute()
const router = useRouter()

const form = ref({
  shopCloseRemark: '',
  shopRecoveryRemark: '',
  needManagerApproval: '',
  attachment: '',
})

const showDialog = ref(false)
const isLoading = ref(false)

const detail = ref()
provide('detail', detail)
// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 105)
const instId = ref('')
const formStatusRef = ref<any>()
const isExternal = computed(() => route.path.includes('external'))

async function fetchedData() {
  isLoading.value = true
  const { status, data } = await fetchPhysicalShopView({
    shopId: route.query.shopId,
    orgId: route.query.orgId,
  }).finally(() => {
    isLoading.value = false
  })
  if (status) {
    ;(data as any).manageRightDetailList = (data as any).manageRightDetailList.map((item: any) => {
      return {
        ...item,
        id: `${item.marketManageRightDetailId}`,
      }
    })
    detail.value = data || null
  }
}

fetchedData()

function handleSubmit() {
  formStatusRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const _loading = ElLoading.service({
        text: '正在提交申请流程...',
      })
      const _form: Record<any, any> = { ...form.value }
      if (_form.attachment) {
        _form.attachment = JSON.stringify(_form.attachment)
      }
      const { status, message, code, data } = await physicalShopUpdateStatus({
        shopId: route.query.shopId,
        orgId: route.query.orgId,
        type: route.params.type, // || this.$route.query.closed == '1' ? 'open' : 'close',
        ..._form,
      }).finally(() => _loading.close())
      if (!status) {
        if (code === '202004') {
          // '提示',
          showDialog.value = true
          instId.value = data
          return
        }
        return ElMessage.error(message || '提交失败')
      }
      ElMessage.success('提交成功')
      return router.back()
    }
  })
}
function handleShowDetail() {
  showDialog.value = false
  router.push({
    name: 'StoreFlowTaskDetail',
    query: {
      instId: instId.value,
      isShowLogs: 0,
    },
  })
}
</script>
<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }" shadow="never">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2">正在申请{{ $route.params.type === 'close' ? '关闭' : '恢复' }}{{ detail?.name || '门店信息' }}</div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button :icon="Back" @click="$router.back()">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar :height="adaptHeight">
      <el-form ref="formStatusRef" label-width="160px" :model="form" size="small">
        <el-form-item
          label="是否需总经室审批"
          :prop="'needManagerApproval'"
          :rules="[{ required: true, message: '请选择是否需总经室审批', trigger: 'change' }]"
        >
          <el-select v-model="form.needManagerApproval" class="w-[30%]">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="$route.query.closed === '1'"
          label="门店恢复申请说明"
          :rules="[{ max: 2000, message: '最多输入2000个字符', trigger: 'blur' }]"
        >
          <el-input v-model="form.shopRecoveryRemark" placeholder="请输入详细说明" type="textarea" />
        </el-form-item>
        <el-form-item
          v-else
          label="门店关店申请说明"
          prop="shopCloseRemark"
          :rules="[{ max: 2000, message: '最多输入2000个字符', trigger: 'blur' }]"
        >
          <el-input v-model="form.shopCloseRemark" placeholder="请输入详细说明" type="textarea" />
        </el-form-item>
        <el-form-item label="附件">
          <div class="block w-full" style="font-size: 12px; color: #666666">
            限制上传PDF、WORD、EXCEL、jpg、png、JPG、JPED、avi、xls、xlsl、zip、rar、doc、docx格式，大小不超过20M，数量不超过10个
          </div>
          <op-file-upload
            v-model:uploadListStr="form.attachment"
            accept="pdf,word,excel,jpg,png,JPG,JPED,avi,xls,xlsl,zip,rar,doc,docx"
            business-type="apply"
            :max-length="10"
            :max-size="20"
          >
            <i class="el-icon-plus" />
          </op-file-upload>
        </el-form-item>
      </el-form>
      <store-form is-component>
        <template #buttons>
          <el-button type="primary" @click="handleSubmit">提交流程</el-button>
        </template>
      </store-form>
    </el-scrollbar>
    <el-dialog v-model:visible="showDialog" rounded title="提示" width="400px">
      <div style="font-size: 14px; color: #666666">
        <p>该门店已有在途的门店关店流程未完成，请勿重复发起！</p>
        <p>
          点击
          <span style="font-weight: bold; color: #fc9153; cursor: pointer" @click="handleShowDetail">查看门店关店流程详情</span>
          进入该关店流程详情页！
        </p>
      </div>
      <template #footer>
        <el-button size="small" type="primary" @click="showDialog = false">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped lang="scss">
:deep(.el-upload--picture-card) {
  width: 68px;
  height: 68px;
  line-height: 67px;
}
:deep(.el-collapse) {
  padding-bottom: 50px;
}
</style>
