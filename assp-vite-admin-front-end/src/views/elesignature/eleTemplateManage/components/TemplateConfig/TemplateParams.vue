<script setup lang="ts">
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import { computed, inject, ref, watch } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { fetchEleParameterLibraryManageRecords, readEleParameterLibraryManageDetail } from '../../../eleParameterLibraryManage/api'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

const emit = defineEmits(['setCoordinateParams'])
const { paramsTypeList, getListName } = useElesignData()
const formData = inject('formData') as any
const copyFormData = ref<any>({})
const itemBox = ref(['参数名'])

const header = ref([
  {
    label: '序号',
    value: 'index',
    width: 60,
    type: 'index',
  },
  {
    label: '参数名',
    value: 'paramsName',
  },
  {
    label: '参数编码',
    value: 'paramsCode',
  },
  {
    label: '参数字段类型',
    value: 'paramsType',
    template: (h: any, props: any) => {
      const paramsTypeData = getListName(paramsTypeList.value, props.row.paramsType, 'value', 'label')
      return h('div', {}, paramsTypeData)
    },
  },
])
const paramsTableData = ref({
  allList: [],
  list: [],
  pageNo: 1,
  pageSize: 20,
  total: 0,
})
const currentparamsList = computed(() => {
  const startIndex = (paramsTableData.value.pageNo - 1) * paramsTableData.value.pageSize
  const endIndex = paramsTableData.value.pageNo * paramsTableData.value.pageSize
  const list = paramsTableData.value.list.slice(startIndex, endIndex)
  return list
})

watch(
  formData,
  () => {
    getParamsLibrary()
  },
  { immediate: true }
)

//拖拽结束的事件
const onEnd = (params: any, type: string) => {
  const emitParams = Object.assign({}, params, { type })
  emit('setCoordinateParams', emitParams)
}
async function getParamsLibrary() {
  if (!formData.belongMarketClassify || !formData.type) {
    return
  }
  if (formData.belongMarketClassify === copyFormData.value.belongMarketClassify && formData.type === copyFormData.value.type) {
    return
  }
  copyFormData.value = JSON.parse(JSON.stringify(formData))
  const res = await fetchEleParameterLibraryManageRecords({
    belongMarketClassify: formData.belongMarketClassify,
    type: formData.type,
  })
  if (res.status && res.data && res.data.records && res.data.records.length > 0) {
    const resList = await readEleParameterLibraryManageDetail(res.data.records[0].id)
    if (resList.status) {
      resList.data.paramList = resList.data.paramList.filter((x: any) => !x.forbid)
      let systemList = resList.data.paramList.filter((x: any) => x.paramsType === 'SYSTEM')
      systemList.sort((a: any, b: any) => {
        return b.paramsCode - a.paramsCode
      })
      let businessList = resList.data.paramList.filter((x: any) => x.paramsType === 'BUSINESS')
      businessList.sort((a: any, b: any) => {
        return b.paramsCode - a.paramsCode
      })
      paramsTableData.value.list = systemList.concat(businessList)
      paramsTableData.value.allList = systemList.concat(businessList)
      paramsTableData.value.total = paramsTableData.value.allList.length
    }
  }
}
</script>

<template>
  <div>
    <op-table ref="opTableRef" :bottom-offset="200" :data="currentparamsList">
      <op-column
        v-for="column in header"
        :key="column.value"
        align="center"
        :label="column.label"
        :prop="column.value"
        :template="column.template"
        :type="column.type"
        :width="column.width"
      >
        <template #default="scope">
          <div v-if="column.value === 'paramsName'">
            <vue-draggable v-model="itemBox" @end="onEnd(scope.row, 'params')">
              <div v-for="(item, index) in itemBox" :key="index" class="item">{{ scope.row[column.value] }}</div>
            </vue-draggable>
          </div>
          <span v-else-if="column.value === 'paramsType'">
            {{ getListName(paramsTypeList, scope.row.paramsType, 'value', 'label') }}
          </span>
          <span v-else>{{ scope.row[column.value] }}</span>
        </template>
      </op-column>
    </op-table>
    <div class="flex justify-end w-full pr-4">
      <el-pagination
        v-model:current-page="paramsTableData.pageNo"
        v-model:page-size="paramsTableData.pageSize"
        background
        class="mt-2"
        layout="total, prev, pager, next"
        :total="paramsTableData.list.length"
      />
    </div>
  </div>
</template>

<style scoped>
.item {
  padding: 6px 10px;
}

.item:hover {
  cursor: move;
}
</style>
