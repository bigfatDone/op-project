<script lang="ts" setup>
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { potentialCustomerFlowInsList, potentialCustomerFlowInsModify, processInstanceStop } from '../api'
import type * as formAll from '../composables/form'
import { brandCategories, flowStatus, flowType, investmentChannels, isTrue } from '../constract/dic'
import { useUserStore } from '/@/store/modules/user.ts'
defineOptions({
  name: 'RelateProcess',
})
const props = defineProps({
  currentProgress: {
    type: String,
    default: '',
  },
})
const router = useRouter()
const route = useRoute()
const { userInfo } = useUserStore()

const tableHeader = ref<formAll.OpColumn[]>([
  {
    type: 'index',
    label: '序号',
    width: 80,
  },
  {
    prop: 'flowInstanceId',
    label: '流程编号',
    width: 150,
  },
  {
    prop: 'flowTitle',
    label: '标题',
    width: 250,
  },
  {
    prop: 'flowType',
    label: '流程类型',
    width: 150,
    template: (h: any, props: any) => {
      const peek = flowType.find((item) => item.value == props.row.flowType)
      return h('span', peek ? peek.label : '')
    },
  },
  {
    prop: 'flowStatus',
    label: '状态',
    width: 150,
    template: (h: any, props: any) => {
      const peek = flowStatus.find((item) => item.value == props.row.flowStatus)
      return h('span', peek ? peek.label : '')
    },
  },
  {
    prop: 'hasCancel',
    label: '是否废弃',
    width: 150,
    template: (h: any, props: any) => {
      const peek = isTrue.find((item) => item.value == props.row.hasCancel)
      return h('span', peek ? peek.label : '')
    },
  },
  {
    prop: 'customerName',
    label: '客户姓名',
    width: 150,
  },
  {
    prop: 'customerMobile',
    label: '客户手机号码',
    width: 150,
  },
  {
    prop: 'belongMarketClassifyName',
    label: '所属事业部',
    width: 150,
  },
  {
    prop: 'channel',
    label: '招商渠道',
    width: 150,
    template: (h: any, props: any) => {
      const peek = investmentChannels.find((item) => item.value == props.row.channel)
      return h('span', peek ? peek.label : '')
    },
  },
  {
    prop: 'brandCategoryName',
    label: '品牌-品类',
    width: 150,
  },
  {
    prop: 'belongLineName',
    label: '所属线别',
    width: 150,
  },
  {
    prop: 'marketLevelName',
    label: '市场级别',
    width: 150,
  },
  {
    prop: 'province',
    label: '所属省级',
    width: 150,
  },
  {
    prop: 'city',
    label: '所属地级市',
    width: 150,
  },
  {
    prop: 'county',
    label: '所属县级',
    width: 150,
  },
  {
    prop: 'currNodeName',
    label: '当前节点',
    width: 150,
  },
  {
    prop: 'currUserName',
    label: '当前节点处理人',
    width: 150,
  },
  {
    prop: 'applicant',
    label: '申请人',
    width: 150,
  },
  {
    prop: 'applicantTime',
    label: '申请时间',
    width: 180,
    template: (h: any, props: any) => {
      return h('span', props.row.applicantTime && dayjs(props.row.applicantTime).format('YYYY-MM-DD HH:mm:ss'))
    },
  },
])
const loading = ref(false)
const tableData = ref([])
const searchParams = ref<any>({
  potentialCustomerId: '',
})
const optionsList = ref({
  brandCategories,
})
function handleClick(type: string, row: { flowInstanceId: any; currTaskId: any; id: any }) {
  if (type == 'view') {
    router.push({
      name: 'groupInvestmentApplyDetaildone',
      query: {
        type: 'view',
        instId: row.flowInstanceId,
      },
    })
  } else if (type == 'deal') {
    router.push({
      name: 'flowTask',
      query: {
        taskId: row.currTaskId,
        instId: row.flowInstanceId,
      },
    })
  } else if (type == 'abort') {
    ElMessageBox.confirm('是否确认要终止流程，终止后不可再恢复！', '终止确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      loading.value = true
      processInstanceStop(row.flowInstanceId)
        .then((res: { status: any }) => {
          if (res.status) {
            ElMessage.success('终止成功！')
            setTimeout(() => {
              search()
            }, 1000)
          }
        })
        .finally(() => {
          loading.value = false
        })
    })
  } else if (type == 'abandon') {
    ElMessageBox.confirm('是否确认要废弃该流程，废弃后不可再恢复！', '废弃确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      loading.value = true
      potentialCustomerFlowInsModify({ id: row.id, hasCancel: '1' })
        .then((res: { status: any }) => {
          if (res.status) {
            ElMessage.success('废弃成功')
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
  loading.value = true
  potentialCustomerFlowInsList(searchParams.value)
    .then((res: { data: never[] }) => {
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
    <div style="margin-top: 15px">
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
        <op-column align="center" fixed="right" label="操作" width="250">
          <template #default="scope">
            <el-button size="small" type="text" @click="handleClick('view', scope.row)">查看</el-button>
            <el-button
              v-if="scope.row.currUserId == userInfo?.userId && (scope.row.flowStatus == 'APPLYING' || scope.row.flowStatus == 'REJECT')"
              size="small"
              type="text"
              @click="handleClick('deal', scope.row)"
            >
              处理
            </el-button>
            <el-button
              v-if="(scope.row.flowStatus == 'APPLYING' || scope.row.flowStatus == 'REJECT') && route.query.type == 'edit'"
              size="small"
              type="text"
              @click="handleClick('abort', scope.row)"
            >
              终止
            </el-button>
            <el-button
              v-if="
                scope.row.flowStatus == 'END' &&
                scope.row.hasCancel == 0 &&
                scope.row.flowType == 'QUALIFICATION_APPROVAL_PROCESS' &&
                props.currentProgress != 'COMPLETED' &&
                route.query.type == 'edit'
              "
              size="small"
              type="text"
              @click="handleClick('abandon', scope.row)"
            >
              废弃
            </el-button>
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<style lang="scss" scoped></style>
