<script lang="ts" setup>
import { ElMessage } from 'element-plus'
import { ref } from 'vue'
import { instanceCancel } from '../api'

defineExpose({ openDialog })
const emit = defineEmits(['showLoading', 'updateList'])
const cancelDialogObj = ref({
  isShow: false,
  id: '',
  cancelReason: '',
})
const loading = ref(false)
function openDialog(row: any) {
  cancelDialogObj.value.isShow = true
  cancelDialogObj.value.id = row.id
  cancelDialogObj.value.cancelReason = ''
}
async function toCancelSignFiles() {
  loading.value = true
  const res = await instanceCancel({
    id: cancelDialogObj.value.id,
    cancelReason: cancelDialogObj.value.cancelReason,
  })
  loading.value = false
  if (res.status) {
    cancelDialogObj.value.isShow = false
    ElMessage.success(`当前明细已作废！`)
    emit('updateList')
  }
}
</script>
<template>
  <el-dialog v-model="cancelDialogObj.isShow" title="发起作废" width="600px">
    <el-form v-loading="loading" label-width="80px">
      <el-form-item label="作废原因">
        <el-input
          v-model="cancelDialogObj.cancelReason"
          :autosize="{ minRows: 2, maxRows: 4 }"
          maxlength="200"
          show-word-limit
          type="textarea"
        />
      </el-form-item>
      <el-form-item>
        <div style="line-height: 1.4; color: #999">
          温馨提示：点击确定后，无人签署则直接作废，有人签署则需发起作废签署流程，已签署过的用户加盖作废章，才可作废，发起作废不可撤销，请您谨慎操作！
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancelDialogObj.isShow = false">取 消</el-button>
        <el-button type="primary" @click="toCancelSignFiles">确 定</el-button>
      </span>
    </template>
  </el-dialog>
</template>
