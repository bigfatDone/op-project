<template>
  <SelectorDialog
    v-model="userVals"
    title="选择用户"
    placeholder="请输入工号、姓名搜索"
    :single="single"
    :data.sync="tableData"
    :config="config"
    :loading="loading"
    :checked-status-key="checkedStatusKey"
    right-text="选择部门"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    width="80%"
    quick-search-props="name,account"
    @load="loadData"
    @reset="reset"
    @click-right="openOrgsTree"
    @onConfirm="onConfirm"
  >
    <template #modal>
      <op-orgs-tree ref="opOrgsTree" v-loading="loading" @node-click="handleNodeClick"></op-orgs-tree>
    </template>
    <template #search>
      <el-select v-model="positionId" placeholder="请选择岗位" size="small" clearable filterable @change="handleSelectPosition">
        <el-option v-for="item in positionList" :key="item.value" :label="item.label" :value="item.value"></el-option>
      </el-select>
    </template>
    <template v-if="showLeaveBtn" #rightAction="{ params }">
      <el-button size="small" @click="searchLeave(params)">离职人员查询</el-button>
    </template>
    <!-- <template v-if="showLeaveBtn" #empty="{ params }">
      <div style="line-height: 24px">
        <p>查找不到用户</p>
        <p>如需查找离职人员，请在搜索框输入工号或者姓名查询</p>
        <div>
          <el-button @click="searchLeave(params)">离职人员查询</el-button>
        </div>
      </div>
    </template> -->
  </SelectorDialog>
</template>
<script>
import { getUserPageListByConToPost, getUserByConPost, getPositionPageListByConToPost } from '~pkg/request-server/api/uc'
import SelectorDialog from '@/components/common/SelectorDialog'
import { isPCWidth } from '@/helper/env'
import { defineComponent, ref, computed } from 'vue-demi'
import { Message } from 'element-ui'
export default defineComponent({
  name: 'OpUserSelector',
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
    leave: {
      type: Boolean,
      default: false
    },
    excludeUserNoList: {
      type: Array,
      default: () => ['op.00001']
    },
    checkedStatusKey: {
      type: String,
      default: 'id'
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
      { prop: 'name', label: '名称', width: '100' },
      { prop: 'account', label: '账号', width: '120' },
      { prop: 'departmentName', label: '部门名称' },
      { prop: 'positionName', label: '岗位名称', width: '200' }
    ])

    // 离职人员搜索
    const showLeaveBtn = computed(() => {
      return props.leave
    })
    const noRequestData = ref(false)
    const searchLeave = async (param) => {
      loading.value = true
      const { querys } = param
      let searchStr = ''
      if (querys) {
        searchStr = querys.name
      }
      if (!searchStr) {
        return
      }
      const _params = {
        searchStr: searchStr,
        accountStatus: 5,
        orgId: '1'
      }
      const res = await getUserByConPost(_params)
      tableData.value = res.data
      pagination.value.total = res.data.length
      loading.value = false
    }

    function getChildrenIds(data) {
      if (data.children) {
        data.children.forEach((element) => {
          departmentIdList.value.push(element.id)
          getChildrenIds(element)
        })
      }
    }
    const reset = async () => {
      departmentIdList.value = []
      tableData.value = []
      noRequestData.value = false
      positionId.value = ''
      positionList.value = []
    }

    const loadData = async (param) => {
      let filterBoss = true
      let searchStr = ''
      if (param && param.querys && param.querys.name) {
        searchStr = param.querys['name']
      }
      if (param) {
        // 列表展示，默认屏蔽UC第一页的领导用户
        pagination.value.pageNo = param.pageNo || 1
        pagination.value.pageSize = param.pageSize || 20
      }
      let _params = {
        searchStr: searchStr,
        excludeUserNoList: props.excludeUserNoList,
        orgId: '1',
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize
      }
      if (departmentIdList.value.length > 0 && departmentIdList.value[0] !== '-1') {
        _params.regexpDepartmentId = departmentIdList.value[0]
      }
      if (positionId.value) {
        _params.positionId = positionId.value
      }
      if (!searchStr && departmentIdList.value.length === 0) {
        Message.warning('请输入工号、姓名或选择组织架构后搜索')
        return
      }
      loading.value = true
      const { status, data } = await getUserPageListByConToPost(_params)
      loading.value = false
      if (status) {
        // return data
        noRequestData.value = data.records.length === 0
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
      if (loading.value) {
        return
      }
      positionId.value = ''
      pagination.value.pageNo = 1
      departmentIdList.value = [org.id]
      getPositionList(org.id)
      // getChildrenIds(org)
      loadData()
    }

    // 岗位相关
    const positionList = ref([])
    const positionId = ref('')
    async function getPositionList(id) {
      const params = {
        orgId: '1',
        departmentId: id,
        pageNo: 1,
        pageSize: 30
      }
      const { status, data } = await getPositionPageListByConToPost(params)
      if (status) {
        positionList.value = data.records.map((item) => {
          return {
            label: item.name,
            value: item.id
          }
        })
      }
    }
    function handleSelectPosition() {
      pagination.value.pageNo = 1
      loadData()
    }

    const onConfirm = (users) => {
      emit('onConfirm', users)
    }

    function openOrgsTree() {
      opOrgsTree.value.showPopup()
    }
    return {
      tableData,
      loading,
      pagination,
      tableColumns,
      positionList,
      positionId,
      handleSelectPosition,
      userVals,
      opOrgsTree,
      openOrgsTree,
      showLeaveBtn,
      loadData,
      searchLeave,
      reset,
      handleNodeClick,
      onConfirm
    }
  }
})
</script>
