<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { potentialCustomerDataRecord, registerCustomerDelete } from '../api'
import type * as formAll from '../composables/form'
import * as optionsListAll from '../constract/dic'
defineOptions({
  name: 'DataCollection',
})

const router = useRouter()
const route = useRoute()
const tableHeader = ref<formAll.OpColumn[]>([
  {
    type: 'index',
    label: '序号',
    width: 50,
  },
  {
    prop: 'type',
    label: '资料类型',
    template: (h: any, props: any) => {
      const peek = optionsListAll.dataType.find((item) => item.value == props.row.type)
      return h('span', peek ? peek.label : '')
    },
  },
  {
    prop: 'writeDt',
    label: '客户填写时间',
    template: (
      h: (arg0: string, arg1: any) => any,
      props: { row: { writeDt: string | number | Date | dayjs.Dayjs | null | undefined } }
    ) => {
      return h('span', props.row.writeDt && dayjs(props.row.writeDt).format('YYYY-MM-DD HH:mm:ss'))
    },
  },
  {
    prop: 'customerName',
    label: '客户姓名',
  },
  {
    prop: 'customerMobile',
    label: '客户手机号码',
  },
  {
    prop: 'initiator',
    label: '发起人',
  },
  {
    prop: 'id',
    label: '编号',
  },
])
const loading = ref(false)
const tableData = ref([])
const searchParams = ref<any>({
  type: '',
  potentialCustomerId: '',
})
// 搜索逻辑
const pageParams = ref({
  pageSize: 200,
  pageNo: 1,
  total: 0,
})
const optionsList = ref({
  dataType: optionsListAll.dataType,
})
function handleClick(type: any, row: { id: string; type: string }) {
  if (type == 'view') {
    router.push({
      name: 'groupInvestmentDataCollectionDetail',
      query: {
        id: row.id,
        type: row.type == 'JOIN_INFO_COLLECTION' ? 'join' : 'qualify',
      },
    })
  } else if (type == 'delete') {
    ElMessageBox.confirm('删除后不可恢复，请确认是否继续删除？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      loading.value = true
      registerCustomerDelete({ id: row.id })
        .then((res) => {
          if (res.status) {
            ElMessage.success('删除成功')
            search()
          }
        })
        .finally(() => {
          loading.value = false
        })
    })
  }
}
function search() {
  const params = {
    ...searchParams.value,
    pageNo: pageParams.value.pageNo,
    pageSize: pageParams.value.pageSize,
  }
  loading.value = true
  potentialCustomerDataRecord(params)
    .then((res) => {
      tableData.value = res.data
    })
    .finally(() => {
      loading.value = false
    })
}

onMounted(async () => {
  searchParams.value.potentialCustomerId = route.query.id
  search()
})
</script>
<template>
  <div v-loading="loading">
    <el-row>
      <el-col :span="6">
        <el-form-item label="资料类型">
          <el-select v-model="searchParams.type" clearable placeholder="请选择" style="width: 100%">
            <el-option v-for="item in optionsList.dataType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="" label-width="40px">
          <el-button :icon="Search" type="primary" @click="search()">搜索</el-button>
        </el-form-item>
      </el-col>
    </el-row>
    <div style="margin: 20px">
      <op-table v-loading="loading" :data="tableData">
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          align="center"
          :fixed="column.fixed"
          :label="column.label"
          :nested="column.nested"
          :prop="column.prop"
          :show-tooltip="column.showTooltip"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :type="column.type"
          :width="column.width"
        />
        <op-column align="center" fixed="right" label="操作" width="200">
          <template #default="scope">
            <el-button size="small" type="text" @click="handleClick('view', scope.row)">查看</el-button>
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.table-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  margin-left: 42px;
  margin-top: 15px;
}
::v-deep {
  .column-row .column-cell .cell {
    padding-bottom: 5px;
  }
  .el-table th div {
    line-height: 20px;
    height: 20px;
  }
}
</style>
