<script lang="ts" setup>
import DecorateFormItem from './DecorateFormItem.vue'
import {
  DecorateAreaContent,
  STORE_RECTIFICATION_ADD,
  STORE_RECTIFICATION_CHECK,
  STORE_RECTIFICATION_EDIT,
  STORE_RECTIFICATION_VIEW,
  validates,
} from '/@/views/store/storeManage/composables/constant.ts'
import { ElLoading, ElMessage } from 'element-plus'
import { useDictData } from '@oppein-component-plus/hooks'
import { OpFileUpload } from '@oppein/vue-component-plus'
import {
  decorateRecordAccept,
  decorateRecordCreate,
  decorateRecordUpdate,
  getShopBaseFormConfigDetail,
} from '/@/views/store/storeManage/api.ts'

const FIELD_DATA = ref<any>()
provide('FIELD_DATA', FIELD_DATA)
const route = useRoute()
const isEdit = ref(true)
const dialogVisible = ref(false)
const loading = ref(false)
const activeNames = ref(['1', '2', '3'])
const isFlow = ref(false)
const form = reactive<{ [key: string]: any }>({
  id: null,
  decorateType: '',
  departmentId: route.query.shopId, //门店id
  code: '', //展示设计项目编号
  dataCommitDt: '', //资料实际提交时间
  shouldCheckAndAcceptDt: '', //应验收时间
  firstCheckAndAcceptDt: '', //首次验收时间
  firstCheckAndAcceptResult: '', //首次验收结果
  firstUnqualifiedDecorateDeadlineDt: '', //首验不合格整改期限
  secondCheckAndAcceptDt: '', //二次验收时间
  secondCheckAndAcceptResult: '', //二次验收结果
  lastCheckAndAcceptDt: '', //最终验收合格时间
  lastCheckAndAcceptResult: '', //最终验收结果
  actualDecorateArea: '', //实际整改面积
  shopOverallArea: '', //店面整体面积
  initialSampleOrderDt: '', //首套下样时间
  lastSampleOrderDt: '', //最后一套下样时间
  changeSampleOrderRate: '', //换样率
  sampleOrderStandardRate: '', //下样达标率
  noStandardRate: '', //非标率
  requestSampleOrderIntervalDays: '', //要求下样间隔天数
  actualSampleOrderIntervalDays: '', //实际下样间隔天数
  sampleOrderTotalNum: '', //下样总套数
  // decorateAreaContent: '', //整改面积内容
  // shopTotalAreaContent: '', //店面总面积内容
  // remarks: '', //备注信息
  decorateAreaContentVO: JSON.parse(JSON.stringify(DecorateAreaContent)), //整改面积内容
  shopTotalAreaContentVO: JSON.parse(JSON.stringify(DecorateAreaContent)), //店面总面积内容
  // 验收字段
  shopDecordAcceptRemark: '', //验收说明
  attachment: [], //附件
})

const formRef = ref<any>()
const title = ref<string>('添加')
const emit = defineEmits(['refresh'])

function submitForm() {
  formRef.value.validate(async (valid: boolean, errors: any[]) => {
    if (valid) {
      loading.value = true
      const _loading = ElLoading.service({
        lock: true,
        text: '正在提交中...',
        background: 'rgba(0, 0, 0, 0.1)',
      })
      // 深拷贝
      const _form = JSON.parse(JSON.stringify(form)) // 深拷贝
      // 图片需要强转为字符串
      if (!Array.isArray(_form.attachment)) {
        _form.attachment = []
      }
      _form.attachment = JSON.stringify(_form.attachment || [])

      let request = decorateRecordCreate // 默认新增
      if (_form.id && !isFlow.value) {
        request = decorateRecordUpdate // 更新
      } else if (isFlow.value) {
        request = decorateRecordAccept // 验收
      }
      const { status, message } = await request(_form).finally(() => {
        loading.value = false
        _loading.close()
      })
      if (!status) {
        return ElMessage.error(message)
      }
      ElMessage.success('提交成功')
      dialogVisible.value = false
      emit('refresh')
    } else {
      console.error('表单校验失败', errors)
      ElMessage.error(`请检查表单，还有【${Object.keys(errors).length}个】字段未填或格式正确！`)
    }
  })
}

function showModal(row: any, type: string, _isEdit = true, _isFlow = false) {
  isFlow.value = _isFlow
  isEdit.value = _isEdit
  const titleText: Record<string, string> = {
    [STORE_RECTIFICATION_ADD]: '添加整改记录',
    [STORE_RECTIFICATION_CHECK]: '整改验收',
    [STORE_RECTIFICATION_EDIT]: '编辑整改记录',
    [STORE_RECTIFICATION_VIEW]: '查看整改记录',
  }
  title.value = titleText[type]
  Object.entries(form).forEach(([key, value]) => {
    if (row) {
      form[key] = row[key] || value
    } else {
      form[key] = ['decorateAreaContentVO', 'shopTotalAreaContentVO'].includes(key)
        ? JSON.parse(JSON.stringify(DecorateAreaContent))
        : key === 'departmentId'
          ? route.query.shopId
          : ''
    }
  })
  dialogVisible.value = true
}

async function fetchFieldData() {
  const { status, data } = await getShopBaseFormConfigDetail({
    belongMarketClassify: route.query.marketClassify,
    formType: 'decorate_record',
  })
  if (status) {
    try {
      FIELD_DATA.value = JSON.parse(data.formConfigJson)
    } catch {}
  }
}

const ELECTRICAL_PRODUCT_TYPE = ref<any[]>([])
const DECORATE_TYPE = ref<any[]>([])
const { getDictData } = useDictData()

onMounted(() => {
  getDictData(['ROOT_ELECTRICAL_PRODUCT_TYPE', 'ROOT_DECORATE_TYPE']).then(({ ROOT_ELECTRICAL_PRODUCT_TYPE, ROOT_DECORATE_TYPE }) => {
    ELECTRICAL_PRODUCT_TYPE.value = ROOT_ELECTRICAL_PRODUCT_TYPE.value
    DECORATE_TYPE.value = ROOT_DECORATE_TYPE.value
  })
  fetchFieldData()
})

defineExpose({
  showModal,
})
</script>

<template>
  <el-dialog v-model="dialogVisible" body-class="body-class" fullscreen style="margin-bottom: 0 !important" :title="title" width="100%">
    <el-form ref="formRef" label-width="220px" :model="form" style="height: calc(100vh - 150px); overflow-y: auto">
      <template v-if="isFlow">
        <el-form-item label="整改验收说明">
          <el-input v-model="form.shopDecordAcceptRemark" type="textarea" />
        </el-form-item>
        <el-form-item label="附件">
          <div class="block w-full" style="color: #666666; font-size: 12px">
            限制上传PDF、WORD、EXCEL、jpg、png、JPG、JPED、avi、xls、xlsl、zip、rar、doc、docx格式，大小不超过20M，数量不超过10个
          </div>
          <op-file-upload v-model:uploadListStr="form.attachment" accept="*" business-type="apply" :max-length="10">
            <i class="el-icon-plus" />
          </op-file-upload>
        </el-form-item>
      </template>
      <el-collapse v-model="activeNames">
        <el-collapse-item name="1" title="整改记录">
          <el-row>
            <decorate-form-item
              label="展示设计项目编号"
              prop="code"
              :rules="[
                { required: true, message: '请输入展示设计项目编号', trigger: 'blur' },
                { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' },
              ]"
            >
              <template #default="{ disabled }">
                <el-input v-model="form.code" :disabled="disabled || !isEdit" />
              </template>
            </decorate-form-item>
            <decorate-form-item label="整改类型" prop="decorateType" :rules="[{ required: true, message: '请选择整改类型' }]">
              <template #default="{ disabled, option }">
                <el-select v-model="form.decorateType" :disabled="disabled || !isEdit" placeholder="请选择">
                  <el-option
                    v-for="item in DECORATE_TYPE.filter((o) => option.includes(o.value))"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="资料实际提交时间" prop="dataCommitDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.dataCommitDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择资料实际提交时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="应验收时间" prop="shouldCheckAndAcceptDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.shouldCheckAndAcceptDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择应验收时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="首次验收时间" prop="firstCheckAndAcceptDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.firstCheckAndAcceptDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择首次验收时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="首次验收结果" prop="firstCheckAndAcceptResult">
              <template #default="{ disabled }">
                <el-select v-model="form.firstCheckAndAcceptResult" :disabled="disabled || !isEdit" placeholder="请选择首次验收结果">
                  <el-option label="合格" value="合格" />
                  <el-option label="不合格" value="不合格" />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="首验不合格整改期限" prop="firstUnqualifiedDecorateDeadlineDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.firstUnqualifiedDecorateDeadlineDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择首次验收时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="二次验收时间" prop="secondCheckAndAcceptDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.secondCheckAndAcceptDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择二次验收时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="二次验收结果" prop="secondCheckAndAcceptResult">
              <template #default="{ disabled }">
                <el-select v-model="form.secondCheckAndAcceptResult" :disabled="disabled || !isEdit" placeholder="请选择二次验收结果">
                  <el-option label="合格" value="合格" />
                  <el-option label="不合格" value="不合格" />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="最终验收合格时间" prop="lastCheckAndAcceptDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.lastCheckAndAcceptDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择最终验收合格时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="最终验收结果" prop="lastCheckAndAcceptResult">
              <template #default="{ disabled }">
                <el-select v-model="form.lastCheckAndAcceptResult" :disabled="disabled || !isEdit" placeholder="请选择二次验收结果">
                  <el-option label="合格" value="合格" />
                  <el-option label="不合格" value="不合格" />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="实际整改面积" prop="actualDecorateArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.actualDecorateArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="店面整体面积" prop="shopOverallArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopOverallArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="首套下样时间" prop="initialSampleOrderDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.initialSampleOrderDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择首套下样时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="最后一套下样时间" prop="lastSampleOrderDt">
              <template #default="{ disabled }">
                <el-date-picker
                  v-model="form.lastSampleOrderDt"
                  :disabled="disabled || !isEdit"
                  placeholder="请选择最后一套下样时间"
                  type="date"
                />
              </template>
            </decorate-form-item>
            <decorate-form-item label="店面整体面积" prop="changeSampleOrderRate" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.changeSampleOrderRate" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>%</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="下样达标率" prop="sampleOrderStandardRate" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.sampleOrderStandardRate" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>%</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="非标率" prop="noStandardRate" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.noStandardRate" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>%</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="要求下样间隔天数" prop="requestSampleOrderIntervalDays" :rules="[validates.validateNumber]">
              <template #default="{ disabled }">
                <el-input v-model="form.requestSampleOrderIntervalDays" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>天</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="实际下样间隔天数" prop="actualSampleOrderIntervalDays" :rules="[validates.validateNumber]">
              <template #default="{ disabled }">
                <el-input v-model="form.actualSampleOrderIntervalDays" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>天</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="下样总套数" prop="sampleOrderTotalNum" :rules="[validates.validateNumber]">
              <template #default="{ disabled }">
                <el-input v-model="form.sampleOrderTotalNum" clearable :disabled="disabled || !isEdit" type="number">
                  <template #append>套</template>
                </el-input>
              </template>
            </decorate-form-item>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="2" title="整改面积">
          <el-row>
            <decorate-form-item label="橱柜面积" prop="decorateAreaContentVO.cupboardArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.cupboardArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="衣柜面积" prop="decorateAreaContentVO.wardrobeArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.wardrobeArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="装甲门面积" prop="decorateAreaContentVO.armoredDoorArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.armoredDoorArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="木门面积" prop="decorateAreaContentVO.doorsArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.doorsArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="木门数量" prop="decorateAreaContentVO.woodenDoorNum" :rules="[validates.validateNumber]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.woodenDoorNum" clearable :disabled="disabled || !isEdit" type="number" />
              </template>
            </decorate-form-item>
            <decorate-form-item label="金属门窗面积" prop="decorateAreaContentVO.metalDoorsWindowsArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.metalDoorsWindowsArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="氟碳板阳台面积" prop="decorateAreaContentVO.futanbanBalconyArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.futanbanBalconyArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="卫浴总面积" prop="decorateAreaContentVO.bathroomArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.bathroomArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货产品类别" prop="decorateAreaContentVO.cupboardProductType">
              <template #default="{ disabled, option }">
                <el-select v-model="form.decorateAreaContentVO.cupboardProductType" :disabled="disabled || !isEdit">
                  <el-option
                    v-for="item in ELECTRICAL_PRODUCT_TYPE.filter((o) => option.includes(o.value))"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货专区米数" prop="decorateAreaContentVO.cupboardUseMeter" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.cupboardUseMeter" clearable :disabled="disabled || !isEdit">
                  <template #append>米</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货专区面积" prop="decorateAreaContentVO.cupboardUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.cupboardUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="家配/软装专区面积" prop="decorateAreaContentVO.wallDectUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.wallDectUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="优材专区面积" prop="decorateAreaContentVO.materialUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.materialUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="定制区面积" prop="decorateAreaContentVO.customizedArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.customizedArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="非定制区面积" prop="decorateAreaContentVO.noCustomizedArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.noCustomizedArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="门头面积" prop="decorateAreaContentVO.doorHeadArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.doorHeadArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="入户门专区面积" prop="decorateAreaContentVO.enterDoorsUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.enterDoorsUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="工法样板间面积" prop="decorateAreaContentVO.sampleRoomArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.sampleRoomArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="辅助功能区面积" prop="decorateAreaContentVO.auxiliaryFunctionArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.auxiliaryFunctionArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="设计/洽谈区面积" prop="decorateAreaContentVO.designArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.designArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="文化区面积" prop="decorateAreaContentVO.cultureArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.cultureArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="会销/前台区面积" prop="decorateAreaContentVO.receptionArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.receptionArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="公共面积" prop="decorateAreaContentVO.publicArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.publicArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="联通楼梯面积" prop="decorateAreaContentVO.stairArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.decorateAreaContentVO.stairArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="3" title="店面总面积">
          <el-row>
            <decorate-form-item label="橱柜面积" prop="shopTotalAreaContentVO.cupboardArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.cupboardArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="衣柜面积" prop="shopTotalAreaContentVO.wardrobeArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.wardrobeArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="装甲门面积" prop="shopTotalAreaContentVO.armoredDoorArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.armoredDoorArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="木门面积" prop="shopTotalAreaContentVO.doorsArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.doorsArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="木门数量" prop="shopTotalAreaContentVO.woodenDoorNum" :rules="[validates.validateNumber]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.woodenDoorNum" clearable :disabled="disabled || !isEdit" type="number" />
              </template>
            </decorate-form-item>
            <decorate-form-item label="金属门窗面积" prop="shopTotalAreaContentVO.metalDoorsWindowsArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.metalDoorsWindowsArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="氟碳板阳台面积" prop="shopTotalAreaContentVO.futanbanBalconyArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.futanbanBalconyArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="卫浴总面积" prop="shopTotalAreaContentVO.bathroomArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.bathroomArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货产品类别" prop="shopTotalAreaContentVO.cupboardProductType">
              <template #default="{ disabled, option }">
                <el-select v-model="form.shopTotalAreaContentVO.cupboardProductType" :disabled="disabled || !isEdit">
                  <el-option
                    v-for="item in ELECTRICAL_PRODUCT_TYPE.filter((o) => option.includes(o.value))"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货专区米数" prop="shopTotalAreaContentVO.cupboardUseMeter" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.cupboardUseMeter" clearable :disabled="disabled || !isEdit">
                  <template #append>米</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="电器百货专区面积" prop="shopTotalAreaContentVO.cupboardUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.cupboardUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="家配/软装专区面积" prop="shopTotalAreaContentVO.wallDectUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.wallDectUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="优材专区面积" prop="shopTotalAreaContentVO.materialUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.materialUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="定制区面积" prop="shopTotalAreaContentVO.customizedArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.customizedArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="非定制区面积" prop="shopTotalAreaContentVO.noCustomizedArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.noCustomizedArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="门头面积" prop="shopTotalAreaContentVO.doorHeadArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.doorHeadArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="入户门专区面积" prop="shopTotalAreaContentVO.enterDoorsUseArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.enterDoorsUseArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="工法样板间面积" prop="shopTotalAreaContentVO.sampleRoomArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.sampleRoomArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item
              label="辅助功能区面积"
              prop="shopTotalAreaContentVO.auxiliaryFunctionArea"
              :rules="[validates.validateArea]"
            >
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.auxiliaryFunctionArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="设计/洽谈区面积" prop="shopTotalAreaContentVO.designArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.designArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="文化区面积" prop="shopTotalAreaContentVO.cultureArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.cultureArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="会销/前台区面积" prop="shopTotalAreaContentVO.receptionArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.receptionArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="公共面积" prop="shopTotalAreaContentVO.publicArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.publicArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
            <decorate-form-item label="联通楼梯面积" prop="shopTotalAreaContentVO.stairArea" :rules="[validates.validateArea]">
              <template #default="{ disabled }">
                <el-input v-model="form.shopTotalAreaContentVO.stairArea" clearable :disabled="disabled || !isEdit">
                  <template #append>m²</template>
                </el-input>
              </template>
            </decorate-form-item>
          </el-row>
        </el-collapse-item>
      </el-collapse>
    </el-form>
    <template #footer>
      <div class="flex justify-center items-center w-full gap-2">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button v-if="isEdit" v-loading="loading" type="primary" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
:deep(.el-dialog) {
  margin: 0;
  height: 100vh !important;
}
.body-class {
  background: yellowgreen;
}
:deep(.el-dialog__body) {
  padding-top: 0 !important;
}
</style>
