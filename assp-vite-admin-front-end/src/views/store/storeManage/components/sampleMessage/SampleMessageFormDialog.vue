<script setup lang="ts">
import { ElLoading, ElMessage } from 'element-plus'
import { validates } from '../../composables/constant.ts'
import SampleFormItem from './SampleFormItem.vue'
import { getBaseFormConfigDetail, sampleCreate, sampleUpdate } from '/@/views/store/storeManage/api.ts'

const route = useRoute()
const FIELD_DATA = ref<any>()
provide('FIELD_DATA', FIELD_DATA)
// const detail = inject('detail')
const dialogVisible = ref(false)
const loading = ref(false)
const form = reactive<{ [key: string]: any }>({
  id: null, //id
  departmentId: route.query.shopId || '', //门店id
  productionOrderContractNo: '', // 非必须, 工厂合同自编号
  spaceProductName: '', // 非必须, 空间产品名
  num: null, // 非必须, 数量
  orderMainStatus: '', // 非必须, 订单主状态
  orderCategory: '', // 非必须, 订单类别
  orderType: '', // 非必须, 订单类型
  productType: '', // 非必须, 产品类别
  productChannel: '', // 非必须, 产品渠道
  brand: '', // 非必须, 品牌
  category: '', // 非必须, 品类
  financialDeductionTime: '', // 非必须, 财务扣减时间
  standardSample: null, // 非必须, 是否标准样品
  settleUnitPrice: null, // 非必须, 结算单价
  tableMaterial: '', // 非必须, 台面材料
  doorPanelMaterial: '', // 非必须, 门板材料
  cabinetBodyMaterial: '', // 非必须, 柜身材料
  settlePrice: null, // 非必须, 结算价(元)
})

onMounted(() => {
  fetchFieldData()
})

async function showDialog(row: any = null) {
  dialogVisible.value = true
  Object.entries(form).forEach(([key, value]) => {
    if (row) {
      form[key] = row[key] || value
    } else {
      form[key] = ''
    }
  })
  form.departmentId = (row && row.departmentId) || route.query.shopId || ''
}
async function fetchFieldData() {
  const { status, data } = await getBaseFormConfigDetail({
    belongMarketClassify: route.query.marketClassify,
    formType: 'sample_info',
  })
  if (status) {
    try {
      FIELD_DATA.value = JSON.parse(data.formConfigJson)
    } catch {}
  }
}

const emits = defineEmits(['refresh'])
const formRef = ref()
function handleSubmit(addMore = false) {
  formRef.value &&
    formRef.value.validate(async (valid: boolean, errors: any[]) => {
      if (valid) {
        const _loading = ElLoading.service({
          lock: true,
          text: '正在提交中...',
          background: 'rgba(0, 0, 0, 0.1)',
        })
        const request = form.id ? sampleUpdate : sampleCreate
        const { status, message } = await request(form).finally(() => _loading.close())
        if (status) {
          ElMessage.success(message)
          dialogVisible.value = false
          // await this.search()
          emits('refresh')
          if (addMore) {
            await showDialog(null)
            nextTick(() => {
              formRef.value.resetFields()
            })
          }
        }
      } else {
        ElMessage.error('请检查输入项')
      }
    })
}

defineExpose({
  showDialog,
})
</script>

<template>
  <el-dialog v-model="dialogVisible" :close-on-click-modal="false" destroy-on-close :title="form.id ? '编辑' : '添加'" top="10vh">
    <el-form ref="formRef" label-width="140px" :model="form">
      <el-row>
        <sample-form-item
          label="工厂合同自编号"
          prop="productionOrderContractNo"
          :rules="[{ required: true, message: '请输入工厂合同自编号' }]"
        >
          <el-input v-model="form.productionOrderContractNo" :disabled="!!form.id" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="空间产品名" prop="spaceProductName" :rules="[{ required: true, message: '请输入空间产品名' }]">
          <el-input v-model="form.spaceProductName" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="订单主状态" prop="orderMainStatus" :rules="[{ required: true, message: '请输入订单主状态' }]">
          <el-input v-model="form.orderMainStatus" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="订单类别" prop="orderCategory" :rules="[{ required: true, message: '请输入订单类别' }]">
          <el-input v-model="form.orderCategory" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="订单类型" prop="orderType" :rules="[{ required: true, message: '请输入订单类型' }]">
          <el-input v-model="form.orderType" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="产品类别" prop="productType" :rules="[{ required: true, message: '请输入产品类别' }]">
          <el-input v-model="form.productType" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="产品渠道" prop="productChannel" :rules="[{ required: true, message: '请输入产品渠道' }]">
          <el-input v-model="form.productChannel" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="品牌" prop="brand" :rules="[{ required: true, message: '请输入品牌' }]">
          <el-input v-model="form.brand" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="品类" prop="category" :rules="[{ required: true, message: '请输入品类' }]">
          <el-input v-model="form.category" style="width: 100%" />
        </sample-form-item>
        <sample-form-item label="是否标准样品" prop="standardSample" :rules="[{ required: true, message: '请选择是否标准样品' }]">
          <el-radio-group v-model="form.standardSample">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </sample-form-item>
        <sample-form-item label="数量" prop="num" :rules="[{ required: true, message: '请输入数量' }, validates.validateNumber]">
          <el-input v-model="form.num" />
        </sample-form-item>
        <sample-form-item label="结算价(元)" prop="settlePrice" :rules="[validates.validateArea]">
          <el-input v-model="form.settlePrice">
            <template #append>元</template>
          </el-input>
        </sample-form-item>
        <sample-form-item label="财务扣款时间" prop="financialDeductionTime" :rules="[{ required: true, message: '请选择财务扣款时间' }]">
          <el-date-picker v-model="form.financialDeductionTime" placeholder="选择日期" type="date" />
        </sample-form-item>
        <sample-form-item label="柜身材料" prop="cabinetBodyMaterial" :rules="[{ required: true, message: '请输柜身材料' }]">
          <el-input v-model="form.cabinetBodyMaterial" />
        </sample-form-item>

        <sample-form-item label="门板材料" prop="doorPanelMaterial" :rules="[{ required: true, message: '请输入门板材料' }]">
          <el-input v-model="form.doorPanelMaterial" />
        </sample-form-item>
        <sample-form-item label="台面材料" prop="tableMaterial" :rules="[{ required: true, message: '请输入台面材料' }]">
          <el-input v-model="form.tableMaterial" />
        </sample-form-item>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit(true)">继续添加</el-button>
        <el-button type="primary" @click="handleSubmit(false)">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
