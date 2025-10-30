<template>
  <SelectorDialog
    v-model="userVals"
    title="选择角色"
    placeholder="请输入编码、角色名搜索"
    :single="single"
    :data.sync="tableData"
    :config="config"
    :loading="loading"
    checked-status-key="id"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    quick-search-props="name,code"
    @load="loadData"
    @reset="reset"
    @onConfirm="onConfirm"
  ></SelectorDialog>
</template>
<script>
import { getRolePageListByConToPost } from '~pkg/request-server/api/uc'
import { isPCWidth } from '@/helper/env'
import SelectorDialog from '@/components/common/SelectorDialog'
import { defineComponent, ref, computed } from 'vue-demi'
export default defineComponent({
  name: 'OpRoleSelector',
  components: {
    SelectorDialog
  },
  props: {
    value: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    },
    platformType: {
      type: String,
      default: 'ASSP'
    }
  },
  setup(props, { emit }) {
    const tableData = ref([])
    const loading = ref(false)
    const pagination = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0,
      showTotal: true
    })
    const userVals = computed({
      get() {
        return props.value
      },
      set(newValue) {
        emit('input', newValue)
      }
    })
    const tableColumns = ref([
      { prop: 'name', label: '名称', width: '260' },
      { prop: 'code', label: '编码' }
    ])

    const reset = async (param) => {
      loadData(param)
    }
    const loadData = async (param) => {
      loading.value = true
      let searchStr = ''
      if (param && param.querys && param.querys.name) {
        searchStr = param.querys['name']
      }
      if (param) {
        pagination.value.pageNo = param.pageNo || 1
        pagination.value.pageSize = param.pageSize || 20
      }
      let _params = {
        searchStr: searchStr,
        rolePlatformType: props.platformType,
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize
      }
      const { status, data } = await getRolePageListByConToPost(_params)
      loading.value = false
      if (status) {
        // return data
        if (!isPCWidth() && data.current > 1) {
          tableData.value = [...tableData.value, ...data.records]
        } else {
          tableData.value = data.records
        }
        pagination.value.pageSize = data.size
        pagination.value.total = data.total
      }
    }

    const onConfirm = (users) => {
      emit('onConfirm', users)
    }
    // TODO: 增加系统选择组件
    // getDictPowerPlatformListToUser()

    return {
      tableData,
      loading,
      pagination,
      tableColumns,
      userVals,
      loadData,
      onConfirm,
      reset
    }
  }
})
</script>
