<script setup lang="ts">
import { OpColumn, OpFormItemWrap, OpTable } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { computed, ref } from 'vue'
import { getSealList } from '../../../eleTemplateManage/api'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'

const useElesignature = useElesignatureStore()
const { sealsList } = storeToRefs(useElesignature)

defineExpose({ showDialog })
const emit = defineEmits(['updataSign'])
const dialogVisible = ref<any>(false)
const formRef = ref<any>(null)
const addSign = ref<any>({
  qszt: '',
  qsztName: '',
  qzyhfl: '',
  qzyhflName: '',
  qsrq: '1',
  qsrqName: '无',
  qsf: '',
  qsfId: '',
})
const qsztList = [
  { name: '甲方签署', key: 'signedByPartyA', disabled: false },
  { name: '甲方签署-授权书', key: 'signedByPartyAAuth', disabled: false },
  { name: '乙方签署', key: 'signedByPartyB', disabled: false },
  { name: '丙方签署', key: 'signedByPartyC', disabled: false },
  { name: '丁方签署', key: 'signedByPartyD', disabled: false },
  { name: '戊方签署', key: 'signedByPartyE', disabled: false },
  { name: '己方签署', key: 'signedByPartyF', disabled: false },
  { name: '庚方签署', key: 'signedByPartyG', disabled: false },
]
const qzyhflList = [
  { name: '集团个人章', key: 'GROUP_PERSION' },
  { name: '集团公司章', key: 'GROUP_COMPANY' },
  { name: '经销商个人章', key: 'DISTRIBUTORS_PERSION' },
  { name: '经销商机构章', key: 'DISTRIBUTORS_COMPANY' },
]
const qsrqList = [
  { name: '无', key: '1' },
  { name: 'YYYY-MM-DD', key: '2' },
  { name: 'YYYY/MM/DD', key: '3' },
  { name: 'YYYY年MM月DD日', key: '4' },
]
const addSignRules = {
  qszt: [{ required: true, message: '请选择签署主体', trigger: 'change' }],
  qzyhfl: [{ required: true, message: '请选择签章用户分类', trigger: 'change' }],
  qsf: [{ required: true, message: '请选择签署方', trigger: 'change' }],
}

const qsfDialogVisible = ref(false)
const selectSignTableData = ref({
  allList: [],
  list: [],
  pageNo: 1,
  pageSize: 10,
  total: 0,
})
const selectSignTableHeader = [
  { name: '序号', type: 'index', width: '60' },
  { name: '印章名称', key: 'sealName' },
  { name: '印章类型', key: 'typeName' },
]
const searchSealName = ref('')
const currentSelectSignList = computed(() => {
  const startIndex = (selectSignTableData.value.pageNo - 1) * selectSignTableData.value.pageSize
  const endIndex = selectSignTableData.value.pageNo * selectSignTableData.value.pageSize
  const list = selectSignTableData.value.list.slice(startIndex, endIndex)
  return list
})

function getAddSignName(value: string, list: any, key: string) {
  let obj = list.find((item: any) => item.key == value)
  if (obj) {
    addSign.value[key] = obj.name
  } else {
    addSign.value[key] = ''
  }
}
function showDialog() {
  dialogVisible.value = true
  getQsztListDiabled()
}
function getQsztListDiabled() {
  qsztList.forEach((item: any) => {
    if (sealsList.value.find((x: any) => x.signMainBody === item.name)) {
      item.disabled = true
    } else {
      item.disabled = false
    }
  })
}
function handleFocus(event: any) {
  event.stopPropagation() // 阻止事件冒泡
  qsfDialogVisible.value = true // 打开弹窗
}
async function getSelectSignList() {
  const res = await getSealList({})
  if (res.status) {
    selectSignTableData.value.allList = res.data
    selectSignTableData.value.list = res.data
  }
}
function handleSelectSignList() {
  selectSignTableData.value.pageNo = 1
  selectSignTableData.value.list = selectSignTableData.value.allList.filter((x: any) => x.sealName.includes(searchSealName.value))
}
function handleSelectSign(row: any) {
  addSign.value.qsf = row.sealName
  addSign.value.qsfId = row.sealId
  qsfDialogVisible.value = false
}
const resetAddSign = () => {
  for (let key in addSign.value) {
    addSign.value[key] = ''
  }
  addSign.value.qsrq = '1'
  addSign.value.qsrqName = '无'
  formRef.value.resetFields()
}
function handleAddSign() {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      let copyAddSign = cloneDeep(addSign.value)
      resetAddSign()
      ElMessage.success('添加成功')
      dialogVisible.value = false
      const emitParams = Object.assign({}, copyAddSign, { type: 'sign' })
      emit('updataSign', emitParams)
    }
  })
}
getSelectSignList()
</script>

<template>
  <div>
    <el-dialog v-model="dialogVisible" title="添加签章信息" width="500">
      <el-form
        ref="formRef"
        class="formRef overflow-x-hidden"
        label-position="right"
        label-width="120px"
        :model="addSign"
        :rules="addSignRules"
        status-icon
      >
        <el-row :gutter="20">
          <op-form-item-wrap class="pb-2" label="签属主体" prop="qszt">
            <el-select
              v-model="addSign.qszt"
              clearable
              placeholder="请选择签属主体"
              style="width: 100%"
              @change="getAddSignName($event, qsztList, 'qsztName')"
            >
              <el-option v-for="item of qsztList" :key="item.key" :disabled="item.disabled" :label="item.name" :value="item.key" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap class="pb-2" label="签章用户分类" prop="qzyhfl">
            <el-select
              v-model="addSign.qzyhfl"
              clearable
              placeholder="请选择签章用户分类"
              style="width: 100%"
              @change="getAddSignName($event, qzyhflList, 'qzyhflName')"
            >
              <el-option v-for="item of qzyhflList" :key="item.key" :label="item.name" :value="item.key" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap class="pb-2" label="签属日期" prop="qsrq">
            <el-select
              v-model="addSign.qsrq"
              placeholder="请选择签属日期"
              style="width: 100%"
              @change="getAddSignName($event, qsrqList, 'qsrqName')"
            >
              <el-option v-for="item of qsrqList" :key="item.key" :label="item.name" :value="item.key" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap v-if="['GROUP_PERSION', 'GROUP_COMPANY'].includes(addSign.qzyhfl)" class="pb-2" label="签属方" prop="qsf">
            <el-input v-model="addSign.qsf" placeholder="请选择" @click="handleFocus" />
          </op-form-item-wrap>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAddSign">确认</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="qsfDialogVisible" title="选择签署方" width="800px">
      <div style="padding-bottom: 10px">
        <el-input
          v-model="searchSealName"
          class="input-with-select"
          clearable
          placeholder="为集团印章需输入印章关键词进行模糊搜索"
          style="width: 400px; margin-right: 10px"
        />
        <el-button type="primary" @click="handleSelectSignList">搜索</el-button>
      </div>
      <op-table :data="currentSelectSignList" :max-height="400">
        <op-column
          v-for="column in selectSignTableHeader"
          :key="column.key"
          align="center"
          :label="column.name"
          :prop="column.key"
          :type="column.type"
          :width="column.width"
        />
        <op-column align="center" fixed="right" label="操作" width="80">
          <template #default="scope">
            <el-button text type="primary" @click="handleSelectSign(scope.row)">选择</el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        v-model:current-page="selectSignTableData.pageNo"
        v-model:page-size="selectSignTableData.pageSize"
        class="pagination"
        layout="total, sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :total="selectSignTableData.list.length"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="qsfDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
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
.pagination {
  justify-content: flex-end;
  padding-top: 10px;
}
</style>
