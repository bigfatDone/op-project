<template>
  <SelectorDialog
    v-model="userVals"
    title="选择组织"
    placeholder="请输入名称、编码、路径搜索"
    :single="single"
    :data.sync="tableData"
    :config="config"
    :loading="loading"
    checked-status-key="id"
    right-text="选择部门"
    width="80%"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    quick-search-props="name,code"
    @load="loadData"
    @reset="reset"
    @click-right="$refs.opOrgsTree.showPopup()"
    @onConfirm="onConfirm"
  >
    <template #modal>
      <op-orgs-tree ref="opOrgsTree" @node-click="handleNodeClick"></op-orgs-tree>
    </template>
  </SelectorDialog>
</template>
<script>
import { getDepartmentPageListByConToPost } from '~pkg/request-server/api/uc'
import { isPCWidth } from '@/helper/env'
import SelectorDialog from '@/components/common/SelectorDialog'
import { defineComponent, ref, computed } from 'vue-demi'
import { Message } from 'element-ui'
export default defineComponent({
  name: 'OpOrgDialogSelector',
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
      total: 0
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
      { prop: 'name', label: '名称', width: 150 },
      { prop: 'no', label: '编码', width: 100 },
      { prop: 'parentIdsName', label: '路径' }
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
      let searchStr = ''
      if (param.querys && param.querys.name) {
        searchStr = param.querys['name']
      }
      if (param) {
        // 列表展示，默认屏蔽UC第一页的领导用户
        pagination.value.pageNo = param.pageNo || 1
        pagination.value.pageSize = param.pageSize || 20
      }
      let _params = {
        searchStr: searchStr,
        orgType: 'OPPEIN',
        type: 'oppein',
        pageNo: pagination.value.pageNo,
        orgId: '1',
        pageSize: pagination.value.pageSize
      }
      if (departmentIdList.value.length > 0 && departmentIdList.value[0] !== '-1') {
        _params.parentId = departmentIdList.value[0]
      }
      if (!searchStr && departmentIdList.value.length === 0) {
        Message.warning('请输入名称、编码、路径搜索或选择组织架构后搜索')
        return
      }
      loading.value = true
      const { status, data } = await getDepartmentPageListByConToPost(_params)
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
    const reset = (param) => {
      tableData.value = []
      departmentIdList.value = []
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
      onConfirm,
      reset
    }
  }
})
</script>
