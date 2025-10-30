<template>
  <SelectorDialog
    v-model="userVals"
    title="选择岗位"
    search-placeholder="岗位名称"
    :placeholder="placeholder"
    :single="single"
    :data.sync="tableData"
    :config="config"
    :loading="loading"
    width="80%"
    checked-status-key="id"
    right-text="选择部门"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    quick-search-props="name,account,email"
    @load="loadData"
    @click-right="$refs.opOrgsTree.showPopup()"
    @onConfirm="onConfirm"
  >
    <template #modal>
      <op-orgs-tree ref="opOrgsTree" @node-click="handleNodeClick"></op-orgs-tree>
    </template>
  </SelectorDialog>
</template>
<script>
import { getPositionPageListByConToPost } from '~pkg/request-server/api/uc'
import SelectorDialog from '@/components/common/SelectorDialog'
import { isPCWidth } from '@/helper/env'
import { defineComponent, ref, computed } from 'vue-demi'

export default defineComponent({
  name: 'OpPositionSelector',
  components: {
    SelectorDialog
  },
  props: {
    value: String,
    placeholder: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const tableData = ref([])
    const loading = ref(false)
    const departmentIdList = ref([])
    const opOrgsTree = ref(null)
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
      { prop: 'name', label: '名称' },
      { prop: 'no', label: '编码' },
      { prop: 'orgName', label: '所属组织' }
    ])

    function getChildrenIds(data) {
      if (data.children) {
        data.children.forEach((element) => {
          departmentIdList.value.push(element.id)
          getChildrenIds(element)
        })
      }
    }

    const loadData = async (param) => {
      loading.value = true
      let searchStr = ''
      if (param.querys && param.querys.name) {
        searchStr = param.querys['name']
      }
      let _params = {
        searchStr: searchStr,
        orgId: '1',
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize
      }

      if (departmentIdList.value.length > 0 && departmentIdList.value[0] !== '-1') {
        _params.departmentId = departmentIdList.value[0]
      }
      const { status, data } = await getPositionPageListByConToPost(_params)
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

    const handleNodeClick = (org) => {
      pagination.value.pageNo = 1
      departmentIdList.value = [org.id]
      getChildrenIds(org)
      loadData(pagination.value)
    }

    const onConfirm = (users) => {
      emit('onConfirm', users)
    }

    return {
      tableData,
      loading,
      pagination,
      tableColumns,
      userVals,
      opOrgsTree,
      loadData,
      handleNodeClick,
      onConfirm
    }
  }
})
</script>
