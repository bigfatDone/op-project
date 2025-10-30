<template>
  <el-dialog title="批量审批" :visible.sync="dialogVisible" append-to-body :width="dialogWidth">
    <op-table
      :data="tableData"
      style="width: 100%"
      :max-height="500"
      @selection-change="handleSelectionChange"
      :loading="loading"
      row-key="id"
    >
      <op-column type="selection" width="80" align="center" />
      <op-column prop="id" label="流程Id" width="200" align="center" />
      <op-column prop="name" label="流程标题" min-width="200" align="center" />
    </op-table>
    <div style="margin: 16px 0; text-align: right">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-size="searchParams.pageSize"
        :current-page="searchParams.pageNo"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :page-sizes="[10, 20, 50, 100]"
      />
    </div>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :disabled="!multipleSelection.length" @click="onBatchApprove">批量审批</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, watch, onMounted, onBeforeUnmount } from 'vue-demi'
import { Message, MessageBox } from 'element-ui'
import processInstanceApi from '@/api/processInstance'
import flowApi from '@/api/flow'

export default defineComponent({
  name: 'BatchTaskListDialog',
  props: {
    params: {
      type: Object,
      default: () => ({}),
    },
  },
  setup(props, { emit }) {
    const dialogVisible = ref(true)
    const tableData = ref([])
    const total = ref(0)
    const loading = ref(false)
    const multipleSelection = ref([])
    const searchParams = ref({
      ...props.params,
      pageNo: props.params.pageNo || 1,
      pageSize: props.params.pageSize || 10,
    })

    const dialogWidth = ref(getDialogWidth())

    function getDialogWidth() {
      return window.innerWidth < 1200 ? '90%' : '55%'
    }

    function handleResize() {
      dialogWidth.value = getDialogWidth()
    }

    onMounted(() => {
      window.addEventListener('resize', handleResize)
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', handleResize)
    })

    function loadData() {
      loading.value = true
      processInstanceApi
        .getFlowInstListByEsAndAuth(searchParams.value)
        .then(res => {
          if (res.status) {
            tableData.value = res.data.records || []
            total.value = res.data.total || 0
          }
        })
        .finally(() => {
          loading.value = false
        })
    }

    function handleSelectionChange(val) {
      multipleSelection.value = val
    }
    function handleSizeChange(size) {
      searchParams.value.pageSize = size
      searchParams.value.pageNo = 1
      loadData()
    }
    function handleCurrentChange(pageNo) {
      searchParams.value.pageNo = pageNo
      loadData()
    }
    function close() {
      dialogVisible.value = false
      emit('close')
    }
    async function onBatchApprove() {
      if (!multipleSelection.value.length) {
        return Message.warning('请至少选择一条数据')
      }
      try {
        await MessageBox.confirm('是否进行批量审批？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        })
      } catch {
        console.log('用户点了取消')
        // 用户点了取消
        return
      }

      const taskList = multipleSelection.value.map(item => ({
        processInstanceId: item.id,
        taskId: item.groupTaskId,
      }))
      try {
        loading.value = true
        const res = await flowApi.batchApprovalTaskList({
          taskList,
          comment: '同意',
        })
        if (res.status) {
          Message({
            message: '批量审批成功',
            type: 'success',
            customClass: 'my-message-info',
          })
          close()
          emit('returnValue', 'success')
        } else {
          Message({
            message: res.message,
            type: 'error',
            customClass: 'my-message-info',
          })
        }
      } catch (e) {
        Message({
          message: '批量审批失败',
          type: 'error',
          customClass: 'my-message-info',
        })
      } finally {
        loading.value = false
      }
    }

    // 首次加载
    loadData()

    return {
      dialogVisible,
      tableData,
      total,
      searchParams,
      loading,
      multipleSelection,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      close,
      onBatchApprove,
      dialogWidth,
    }
  },
})
</script>
<style>
.my-message-info {
  z-index: 9999 !important;
}
.el-message-box__wrapper {
  z-index: 99999 !important;
}
</style>
