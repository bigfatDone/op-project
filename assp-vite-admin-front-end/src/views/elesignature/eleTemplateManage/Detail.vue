<script lang="ts" setup>
import { Back, Plus, QuestionFilled } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFileUpload, OpFormItemWrap } from '@oppein/vue-component-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, nextTick, onMounted, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { changeStatusEleTemplateManage, templatePreview } from './api'
import MakePdf from './components/MakePdf/MakePdf.vue'
import TemplateConfig from './components/TemplateConfig/index.vue'
import { useEleTemplateManageForm, useEleTemplateManagePermission } from './composables'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'

const useElesignature = useElesignatureStore()

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleTemplateManageDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()

const tmpContentType = ref('PDF')
const makePdf = ref<any>(null)
const uploadPdf = ref<any>(null)
const fileList = ref([])
const uploadPdfFile = ref<any>(null)

// 自适应高度
const formCard = ref<any>(null)
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

// 表单字段
const { formRef, formData, belongMarketClassifyOptions, typeOptions, handleSave, handleCreate, getDetailData } = useEleTemplateManageForm()
const { permission, rules } = useEleTemplateManagePermission(formData)

provide('formData', formData)

function handleBack() {
  router.back()
}

async function handleSubmit(type: string) {
  let valid = false
  if (type === 'save') {
    valid = await handleCreate(makePdf.value?.allSealsList, makePdf.value?.allPoiList)
  } else {
    valid = await handleSave(makePdf.value?.allSealsList, makePdf.value?.allPoiList)
  }
  if (!valid) {
    return
  }
  // // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  router.replace({ name: 'EleTemplateManage' })
}

function changeModePopover(type: string) {
  tmpContentType.value = type
  if (type === 'PDF') {
    // uploadPdf.value.value = ''
    // uploadPdf.value.click()
    const inputElement = uploadPdfFile.value?.$el.querySelector('input[type="file"]')
    fileList.value = []
    if (inputElement) {
      inputElement.click()
    }
  }
}
watch(fileList, (newVal: any) => {
  if (newVal.length > 0) {
    formData.content = newVal[0].ossKey
    nextTick(() => {
      makePdf.value?.init([], `${import.meta.env.VITE_APP_CDN}/${formData.content}`, [])
    })
  }
})
function fileSelected() {
  // TODO文件上传
  formData.content = 'ASSP/public/1059461051903307776.pdf'
  nextTick(() => {
    makePdf.value?.init([], `${import.meta.env.VITE_APP_CDN}/${formData.content}`, [])
  })
}
function handleSetCoordinateParams(data: any) {
  makePdf.value?.setPoiParams(data)
}
function setPoiList(data: any) {
  makePdf.value?.updataPoiList(data)
}
function setSealsList(data: any) {
  data.forEach((item: any, index: number) => {
    item.order = index + 1
  })
  makePdf.value?.updataSealsList(data)
}
function getClassifyName(data: string) {
  const classifyObj = belongMarketClassifyOptions.value.find((x: any) => x.value === data)
  if (classifyObj) {
    formData.belongMarketClassifyName = classifyObj.label
  }
}
async function handleEleTemplateStatus() {
  let statusMsg = '是否需要禁用该条模板，禁用后不可使用！'
  if (formData.status === 'DISABLE') {
    statusMsg = '是否需要启动该条模板，启用后可进行使用！'
  }
  const confirm = await ElMessageBox.confirm(statusMsg, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
  if (confirm === 'confirm') {
    let isDisable = formData.status === 'DISABLE'
    const res = await changeStatusEleTemplateManage({
      id: formData.id,
      status: isDisable ? 'ACTIVATED' : 'DISABLE',
    })
    if (res.status) {
      ElMessage.success(`您已成功${isDisable ? '启用' : '禁用'}该模板！`)
      if (isDisable) {
        formData.status = 'ACTIVATED'
      } else {
        formData.status = 'DISABLE'
      }
    }
  }
}
async function previewTemplate() {
  if (!formData.content) {
    ElMessage('请先制作模板！')
    return
  }
  const res = await templatePreview({
    content: formData.content,
    params: JSON.stringify(makePdf.value.allPoiList),
    seals: JSON.stringify(makePdf.value.allSealsList),
  })
  if (res) {
    const blob = new Blob([res as unknown as BlobPart], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url)
  }
}
async function downloadPdf() {
  if (!formData.content) {
    ElMessage('请先制作模板！')
    return
  }
  const res = await templatePreview({
    content: formData.content,
    params: JSON.stringify(makePdf.value.allPoiList),
    seals: JSON.stringify(makePdf.value.allSealsList),
  })
  if (res) {
    const blob = new Blob([res as unknown as BlobPart], { type: 'application/pdf' })
    const eleLink = document.createElement('a')
    eleLink.download = '电子签模板'
    eleLink.style.display = 'none'
    eleLink.href = URL.createObjectURL(blob)
    document.body.appendChild(eleLink)
    eleLink.click()
    document.body.removeChild(eleLink)
  }
}

onMounted(async () => {
  if (route.query.id) {
    await getDetailData(route.query.id as string)
    makePdf.value?.init(JSON.parse(formData.params), `${import.meta.env.VITE_APP_CDN}/${formData.content}`, formData.seals)
  } else {
    useElesignature.setStorePoiList([])
    useElesignature.setSealsList([])
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }" class="formCard">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold"></div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button v-if="type !== 'view' && ['DISABLE'].includes(formData.status)" @click="handleEleTemplateStatus">启用</el-button>
          <el-button v-if="type !== 'view' && ['ACTIVATED'].includes(formData.status)" @click="handleEleTemplateStatus">禁用</el-button>
          <el-button v-if="type !== 'view'" type="primary" @click="handleSubmit('active')">
            <el-tooltip
              class="item"
              content="发布新版，将升级1个版本,在电子签发布时只可选择这条的最新版本。"
              effect="dark"
              placement="top-start"
            >
              <el-icon class="pr-1"><question-filled /></el-icon>
            </el-tooltip>
            发布新版
          </el-button>
          <el-button
            v-if="type !== 'view' && !['ACTIVATED', 'DISABLE'].includes(formData.status)"
            :icon="Plus"
            type="primary"
            @click="handleSubmit('save')"
          >
            保存草稿
          </el-button>
          <el-button @click="previewTemplate">
            <el-tooltip class="item" content="点击可预览配置的参数样式。" effect="dark" placement="top-start">
              <el-icon class="pr-1"><question-filled /></el-icon>
            </el-tooltip>
            预览
          </el-button>
          <el-button @click="downloadPdf">
            <el-tooltip class="item" content="点击可下载配置的参数样式。" effect="dark" placement="top-start">
              <el-icon class="pr-1"><question-filled /></el-icon>
            </el-tooltip>
            下载
          </el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-container>
        <el-header>
          <el-form
            ref="formRef"
            class="formRef overflow-x-hidden"
            :disabled="!editable"
            label-width="auto"
            :model="formData"
            :rules="rules"
            status-icon
            :validate-on-rule-change="editable"
          >
            <el-row :gutter="20">
              <op-form-item-wrap label="电子签模板名称" :permission="permission.name" prop="name">
                <el-input v-model="formData.name" clearable placeholder="请输入电子签模板名称" />
              </op-form-item-wrap>
              <op-form-item-wrap label="所属事业部" :permission="permission.belongMarketClassify" prop="belongMarketClassify">
                <el-select
                  v-model="formData.belongMarketClassify"
                  clearable
                  placeholder="请选择所属事业部"
                  style="width: 100%"
                  @change="getClassifyName"
                >
                  <el-option
                    v-for="item of belongMarketClassifyOptions"
                    :key="String(item.value)"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="模板类型" :permission="permission.type" prop="type">
                <el-select v-model="formData.type" clearable placeholder="请选择模板类型" style="width: 100%">
                  <el-option v-for="item of typeOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="PDF文件" :permission="permission.content" prop="content">
                <el-button type="primary" @click="changeModePopover('PDF')">导入PDF文件</el-button>
                <input v-show="false" ref="uploadPdf" accept="application/pdf" name="file" type="file" @change="fileSelected" />
                <op-file-upload
                  v-show="false"
                  key="uploadfile"
                  ref="uploadPdfFile"
                  v-model="fileList"
                  accept="pdf"
                  app-code="ASSP"
                  business-type="Public"
                  :max-size="200"
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
            </el-row>
          </el-form>
        </el-header>
        <div class="templateBox">
          <div class="pdfAndRichText">
            <template v-if="tmpContentType === 'PDF' && formData.content">
              <make-pdf ref="makePdf" :need-sign="true" :show-reset-btn="true" />
              <!--              <maskPdf-->
              <!--                ref="maskPdf"-->
              <!--                :needSign="true"-->
              <!--                :showResetBtn="!isViewEleTemplate"-->
              <!--              ></maskPdf>-->
            </template>
          </div>
          <div class="templateConfig">
            <template-config
              :form-data="formData"
              @set-coordinate-params="handleSetCoordinateParams"
              @set-poi-list="setPoiList"
              @set-seals-list="setSealsList"
            />
          </div>
        </div>
      </el-container>
    </el-scrollbar>
  </el-card>
</template>

<style lang="scss" scoped>
.formCard {
  .formRef {
    :deep(.el-col-lg-8) {
      display: inline-block !important;
      flex: unset !important;
      max-width: unset !important;
    }
    :deep(.el-input),
    :deep(.el-select) {
      width: 200px !important;
    }
    :deep(.el-form-item__label-wrap) {
      margin-left: unset !important;
    }
  }
  .templateBox {
    display: flex;
    .pdfAndRichText {
      flex: 1;
    }
    .templateConfig {
      width: 500px;
    }
  }
}
</style>
