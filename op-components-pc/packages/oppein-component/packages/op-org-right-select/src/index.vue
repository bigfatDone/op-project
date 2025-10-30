<template>
  <SelectorDialog
    v-model="orgRightVals"
    title="选择经营权"
    placeholder="输入商场名称、组织编码"
    :single="single"
    :data.sync="tableData"
    :config="config"
    :loading="loading"
    checked-status-key="id"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    :name-config="nameConfig"
    width="80%"
    quick-search-props="name,account"
    @load="loadData"
    @reset="reset"
    @onConfirm="onConfirm"
  >
    <template #search>
      <el-row :gutter="10" style="margin: 10px 0">
        <el-col :span="4"><el-input v-model="searchParams.k3Code" style="width: 100%" clearable size="small" placeholder="请输入k3编码"></el-input></el-col>
        <el-col :span="4">
          <el-input v-model="searchParams.k3Name" style="width: 100%" placeholder="请输入k3名称"></el-input>
        </el-col>
        <el-col :span="4">
          <el-input v-model="searchParams.orgLegalPersonName" style="width: 100%" placeholder="请输入法人名称"></el-input>
        </el-col>
        <el-col :span="4">
          <el-select v-model="searchParams.orgMarketRank" placeholder="请选择市场级别" clearable>
            <el-option v-for="item in ROOT_MARKETLEVEL" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <op-market-line-select v-model="searchParams.lineIdList" :classify="classify" multiple></op-market-line-select>
        </el-col>
      </el-row>
    </template>
  </SelectorDialog>
</template>
<script>
import { getOrgRightList } from '~pkg/request-server/api/uc'
import SelectorDialog from '@/components/common/SelectorDialog'
import { useDictData } from '@/hooks/useDictionary'
import { isPCWidth } from '@/helper/env'
import { defineComponent, ref, computed, reactive } from 'vue-demi'
import { Message } from 'element-ui'
export default defineComponent({
  name: 'OpOrgRightSelect',
  components: {
    SelectorDialog
  },
  props: {
    value: String,
    single: {
      type: Boolean,
      default: true
    },
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    },
    nameConfig: {
      type: Array,
      default: () => []
    },
    defaultParams: {
      type: Object,
      default: () => {}
    },
    classify: {
      type: String,
      default: 'OP-YG0'
    }
  },
  setup(props, { emit }) {
    const { ROOT_MARKETLEVEL, getDictData } = useDictData(['ROOT_MARKETLEVEL'])
    getDictData()

    const tableData = ref([])
    const loading = ref(false)
    const pagination = ref({
      pageNo: 1,
      pageSize: 10,
      total: 0,
      showTotal: true
    })
    const searchParams = reactive({
      k3Code: '',
      k3Name: '',
      orgLegalPersonName: '',
      lineIdList: [],
      orgMarketRank: ''
    })
    const orgRightVals = computed({
      get() {
        return props.value
      },
      set(newValue) {
        emit('input', newValue)
      }
    })
    const tableColumns = ref([
      { prop: 'orgK3Name', label: 'k3客户名称', width: '200' },
      { prop: 'orgK3Code', label: 'k3客户编码', width: '140' },
      { prop: 'orgName', label: '商场名称', width: '120' },
      { prop: 'orgNo', label: '组织编码', width: '120' },
      { prop: 'orgBelongMarketClassifyName', label: '所属事业线', width: '150' },
      { prop: 'orgMarketRank', label: '市场级别', width: '80' },
      { prop: 'orgBelongClassifyName', label: '所属线别', width: '120' },
      { prop: 'orgBelongClassifySalesName', label: '所属经销部', width: '150' },
      { prop: 'orgLegalPersonName', label: '法人', width: '80' },
      { prop: 'orgStoreAdminName', label: '商场管理员', width: '120' }
    ])

    const reset = async () => {
      tableData.value = []
      searchParams.k3Code = ''
      searchParams.k3Name = ''
      searchParams.lineIdList = []
      searchParams.orgLegalPersonName = ''
      searchParams.orgMarketRank = ''
    }

    const loadData = async (param) => {
      let searchStr = ''
      if (param.querys && param.querys.name) {
        searchStr = param.querys['name']
      }
      if (param) {
        // 列表展示，默认屏蔽UC第一页的领导用户
        pagination.value.pageNo = param.pageNo || 1
        pagination.value.pageSize = param.pageSize || 10
      }
      const defaultParams = props.defaultParams || {}
      let _params = {
        searchStr: searchStr,
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize,
        ...searchParams,
        ...defaultParams
      }
      loading.value = true
      const { status, data } = await getOrgRightList(_params)
      loading.value = false
      tableData.value = data.records.map((item) => {
        item.id = item.orgMarketManageRightCode
        item.name = item.orgName
        // nameConfig是一个数组，用来配置回显时要用哪几个字段拼接
        // if (props.nameConfig && Array.isArray(props.nameConfig) && props.nameConfig.length > 0) {
        //   item.name = props.nameConfig.reduce((prev, next) => {
        //     prev += `${prev ? '-' : ''}${item[next]}`
        //     return prev
        //   }, '')
        // }
        return item
      })
      pagination.value.total = data.total
    }

    const onConfirm = (users) => {
      emit('onConfirm', users)
    }

    return {
      tableData,
      loading,
      searchParams,
      pagination,
      tableColumns,
      orgRightVals,

      ROOT_MARKETLEVEL,

      loadData,
      reset,
      onConfirm
    }
  }
})
</script>
