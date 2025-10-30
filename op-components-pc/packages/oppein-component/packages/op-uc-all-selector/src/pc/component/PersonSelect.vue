<template>
  <div v-loading="loading" class="person-select">
    <el-row :gutter="10" style="margin-bottom: 8px">
      <el-col :span="6">
        <el-input v-model="searchParams.searchStr" placeholder="请输入名称或工号" clearable></el-input>
      </el-col>
      <el-col v-if="type === 'agent'" :span="6">
        <el-input v-model="searchParams.orgNo" placeholder="请输入组织编码" clearable></el-input>
      </el-col>
      <el-col v-if="type === 'agent'" :span="6">
        <el-input v-model="searchParams.searchOrgName" placeholder="请输入商场名称" clearable></el-input>
      </el-col>
      <el-col v-if="type === 'oppein'" :span="6">
        <el-input v-model="searchParams.searchDepartmentName" placeholder="请输入部门" clearable></el-input>
      </el-col>
      <el-col :span="4" style="display: flex">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <SearchDialogVue
          v-if="type === 'oppein'"
          title="批量查询人员"
          placeholder="请输入员工号"
          tips="多个工号查询，则换行或用“,”隔开，一次最多可搜索1000个人员，工号不区分大小写，如op.111111"
          style="margin-left: 6px"
          @submit="getMultipleData"
        ></SearchDialogVue>
      </el-col>
    </el-row>

    <el-table
      ref="multipleTable"
      :data="tableData"
      style="width: 100%"
      height="45vh"
      border
      header-row-class-name="table-header"
      @select="selectChange"
      @select-all="selectChange"
    >
      <el-table-column align="center" type="selection" min-width="55"></el-table-column>
      <el-table-column
        v-for="item in headerConfig"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        align="center"
        :min-width="item.width || 55"
      ></el-table-column>
    </el-table>
    <el-pagination
      class="pagination"
      :page-size.sync="pagination.pageSize"
      :page-sizes="[20, 50, 100, 200]"
      :current-page.sync="pagination.pageNo"
      :pager-count="5"
      layout="total, prev, pager, next, jumper, sizes"
      :total="pagination.total"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    ></el-pagination>
  </div>
</template>
<script>
import { defineComponent, ref, nextTick, watch } from 'vue-demi'
import { getUserPageListByConToPost, getUserByConPost } from '~pkg/request-server/api/uc'
import { useDictData } from '@/hooks/useDictionary'
import SearchDialogVue from './SearchDialog.vue'
import { Message, MessageBox } from 'element-ui'
export default defineComponent({
  components: {
    SearchDialogVue
  },
  props: {
    type: {
      // 用于判断当前可选事业部
      type: String,
      default: 'oppein'
    },
    outList: {
      type: Array,
      default: () => [] // 外部权限列表，优先获取
    },
    // 从父组件传入的已选列表
    selectList: {
      type: Array,
      default: () => []
    },
    excludeUserNoList: {
      type: Array,
      default: () => ['op.00001']
    }
  },
  setup(props, { emit }) {
    // 控件逻辑
    const { ROOT_MARKETLEVEL, getDictData } = useDictData(['ROOT_MARKETLEVEL'])
    getDictData()
    const marketLineRef = ref(null)
    function handleClassifyChange(val) {
      searchParams.value.regexpLineId = []
      marketLineRef.value.getData(val[0])
    }

    const searchParams = ref({
      searchStr: '',
      orgNo: '',
      searchOrgName: '',
      searchDepartmentName: ''
    })
    const pagination = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    })

    // 搜索
    const loading = ref(false)
    const headerConfig = ref([])
    if (props.type === 'agent') {
      headerConfig.value = [
        { label: '姓名', prop: 'name' },
        { label: '账号', prop: 'no' },
        { label: '组织编码', prop: 'orgNo' },
        { label: '商场名称', prop: 'orgName' },
        { label: '岗位', prop: 'positionName' }
      ]
    } else {
      headerConfig.value = [
        { label: '姓名', prop: 'name' },
        { label: '工号', prop: 'no' },
        { label: '岗位', prop: 'positionName' },
        { label: '部门', prop: 'departmentName' }
      ]
    }
    const multipleTable = ref(null)
    const tableData = ref([])

    async function getPersonData() {
      if (props.outList && props.outList.length > 0) {
        tableData.value = props.outList
        pagination.value.total = props.outList.length
        return
      }

      loading.value = true
      const _params = {
        excludeUserNoList: props.excludeUserNoList,
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize,
        ...searchParams.value
      }
      // 集团账号orgId固定为1
      if (props.type === 'oppein') {
        _params.orgId = '1'
      }
      const res = await getUserPageListByConToPost(_params).finally(() => {
        loading.value = false
      })

      if (res.status) {
        tableData.value = res.data.records
        pagination.value.total = res.data.total
        initSelect()
      }
    }
    async function handleSearch() {
      pagination.value.pageNo = 1
      pagination.value.pageSize = 20
      await getPersonData()
    }
    async function handlePageChange(val) {
      pagination.value.pageNo = val
      await getPersonData()
    }
    async function handleSizeChange(val) {
      pagination.value.pageSize = val
      await getPersonData()
    }
    async function getMultipleData(params, cb) {
      const str = params.replace(/[,，\s]/g, ',')
      // 过滤如果有人手贱输入多个逗号、空格符或者换行符产生的空值
      let list = str.split(',').filter((x) => !!x)
      list = list.filter((x) => !props.excludeUserNoList.some((i) => i.toLocaleUpperCase() === x.toLocaleUpperCase()))
      if (list.length > 1000) {
        Message.error('搜索人员数量不能超过1000个')
        return
      }
      if (list.length === 0) {
        Message.error('请输入员工工号')
        return
      }
      cb()
      loading.value = true
      pagination.value.pageSize = 1000
      pagination.value.pageNo = 1
      const res = await getUserByConPost({
        pageNo: 1,
        pageSize: 1000,
        accountList: list,
        orgId: '1'
      }).finally(() => {
        loading.value = false
      })
      if (res.status) {
        // 过滤出未能成功搜索的商场编码
        tableData.value = res.data
        pagination.value.total = res.data.length
        const unSearchList = []
        const resultList = tableData.value.map((item) => item.account.toLocaleUpperCase())
        list.forEach((no) => {
          if (!resultList.includes(no.toLocaleUpperCase())) {
            unSearchList.push(no)
          }
        })
        if (unSearchList.length > 0) {
          MessageBox.confirm(`${unSearchList.join(',')}无结果返回！`, '系统提示', {
            closeOnClickModal: false
          })
        }
      }
    }

    // 选项选择逻辑
    function initSelect() {
      multipleTable.value.clearSelection()
      currentSelectList.value = []
      for (let item of tableData.value) {
        if (props.selectList.some((x) => x.id === item.id)) {
          nextTick(() => {
            multipleTable.value.toggleRowSelection(item, true)
            currentSelectList.value.push(item)
          })
        }
      }
    }
    // 监听外部传入的已选列表，刷新el-table的选中状态
    watch(
      () => props.selectList,
      (val) => {
        initSelect()
      }
    )
    const currentSelectList = ref([])
    function selectChange(val) {
      const selectedList = []
      const unSelectedList = []
      const maxLength = Math.max(val.length, currentSelectList.value.length)
      if (maxLength === 0) return
      for (let i = 0; i < maxLength; i++) {
        if (val[i] && !currentSelectList.value.some((c) => c.id === val[i].id)) {
          selectedList.push(val[i])
        }
        if (currentSelectList.value[i] && !val.some((v) => v.id === currentSelectList.value[i].id)) {
          unSelectedList.push(currentSelectList.value[i])
        }
      }
      currentSelectList.value = [...val]
      const _selectList = props.selectList.filter((x) => !unSelectedList.some((i) => i.id === x.id)).concat(selectedList)
      emit('update:selectList', _selectList)
    }

    return {
      handleClassifyChange,
      marketLineRef,
      searchParams,
      pagination,
      ROOT_MARKETLEVEL,

      loading,
      tableData,
      multipleTable,
      headerConfig,
      selectChange,
      handleSearch,
      handlePageChange,
      handleSizeChange,
      getMultipleData
    }
  }
})
</script>
<style lang="postcss" scoped>
.person-select {
  ::v-deep .table-header {
    line-height: 20px;
  }
  .pagination {
    float: right;
  }
}
</style>
