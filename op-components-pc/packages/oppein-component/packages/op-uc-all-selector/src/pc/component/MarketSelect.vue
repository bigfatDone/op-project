<template>
  <div v-loading="loading" class="market-select">
    <el-row :gutter="10">
      <el-col :span="6">
        <el-input v-model="searchParams.orgNo" placeholder="请输入商场编码" clearable></el-input>
      </el-col>
      <el-col :span="6">
        <el-select v-model="searchParams.orgMarketRank" placeholder="请选择市场级别" style="width: 100%" clearable>
          <el-option v-for="item of ROOT_MARKETLEVEL" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-col>
      <el-col :span="6">
        <op-classify-select v-model="searchParams.orgBelongMarketClassify" @change="handleClassifyChange"></op-classify-select>
      </el-col>
      <el-col :span="6">
        <op-market-line-select ref="marketLineRef" v-model="searchParams.regexpLineId" :classify="searchParams.orgBelongMarketClassify[0]" />
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 4px 0">
      <el-col :span="6">
        <op-channel-select v-model="searchParams.channel" :multiple="true"></op-channel-select>
      </el-col>
      <el-col :span="4" style="display: flex">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <SearchDialogVue
          title="批量查询商场"
          placeholder="请输入商场编码"
          tips='多个查询，则换行或用","隔开。一次最多可搜索1000个商场'
          style="margin-left: 6px"
          @submit="getMultipleMarketData"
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
import { getMarketListData } from '~pkg/request-server/api/uc'
import { useDictData } from '@/hooks/useDictionary'
import SearchDialogVue from './SearchDialog.vue'
import { Message, MessageBox } from 'element-ui'
import OpClassifySelect from '~pkg/op-classify-select/src/pc/index.vue'
import OpChannelSelect from '~pkg/op-channel-select/src/pc/index.vue'
export default defineComponent({
  components: {
    SearchDialogVue,
    OpClassifySelect,
    OpChannelSelect
  },
  props: {
    classify: {
      // 用于判断当前可选事业部
      type: Array,
      default: () => []
    },
    outList: {
      type: Array,
      default: () => [] // 外部权限列表，优先获取
    },
    // 从父组件传入的已选列表
    selectList: {
      type: Array,
      default: () => []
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
      orgNo: '',
      orgMarketRank: '',
      orgBelongMarketClassify: [],
      regexpLineId: [],
      channel: []
    })
    const pagination = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    })

    // 搜索
    const loading = ref(false)
    const headerConfig = [
      { label: '商场编号', prop: 'orgNo', width: '80' },
      { label: '商场名称', prop: 'orgName', width: '120' },
      {
        label: '商场行政区划',
        prop: 'orgRegionPidsName',
        width: '160'
      }
    ]
    const multipleTable = ref(null)
    const tableData = ref([])

    async function getMarketData() {
      if (props.outList && props.outList.length > 0) {
        tableData.value = props.outList
        pagination.value.total = props.outList.length
        return
      }

      loading.value = true
      const res = await getMarketListData({
        leaved: 0,
        delFlag: 0,
        pageNo: pagination.value.pageNo,
        pageSize: pagination.value.pageSize,
        searchStr: searchParams.value.orgNo,
        orgBelongMarketClassify: searchParams.value.orgBelongMarketClassify[0],
        orgMarketRank: searchParams.value.orgMarketRank,
        regexpLineId: searchParams.value.regexpLineId[0],
        channelCodeList: searchParams.value.channel //TODO: 这个参数有问题
      }).finally(() => {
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
      await getMarketData()
    }
    async function handlePageChange(val) {
      pagination.value.pageNo = val
      await getMarketData()
    }
    async function handleSizeChange(val) {
      pagination.value.pageSize = val
      await getMarketData()
    }
    async function getMultipleMarketData(params, cb) {
      const str = params.replace(/[,，\s]/g, ',')
      // 过滤如果有人手贱输入多个逗号、空格符或者换行符产生的空值
      const list = str.split(',').filter((x) => !!x)
      if (list.length > 1000) {
        Message.error('商场搜索数量不能超过1000个')
        return
      }
      if (list.length === 0) {
        Message.error('请输入商场编码')
        return
      }
      cb()
      loading.value = true
      pagination.value.pageSize = 1000
      pagination.value.pageNo = 1
      const res = await getMarketListData({
        leaved: 0,
        delFlag: 0,
        pageNo: 1,
        pageSize: 1000,
        orgNoList: list
      }).finally(() => {
        loading.value = false
      })
      if (res.status) {
        // 过滤出未能成功搜索的商场编码
        tableData.value = res.data.records
        pagination.value.total = res.data.total
        const unSearchOrgNoList = []
        const resultOrgNoList = tableData.value.map((item) => item.orgNo.toLocaleUpperCase())
        list.forEach((no) => {
          if (!resultOrgNoList.includes(no.toLocaleUpperCase())) {
            unSearchOrgNoList.push(no)
          }
        })
        if (unSearchOrgNoList.length > 0) {
          MessageBox.confirm(`${unSearchOrgNoList.join(',')}无结果返回！`, '系统提示', {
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
        if (props.selectList.some((x) => x.orgId === item.orgId)) {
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
        if (val[i] && !currentSelectList.value.some((c) => c.orgId === val[i].orgId)) {
          selectedList.push(val[i])
        }
        if (currentSelectList.value[i] && !val.some((v) => v.orgId === currentSelectList.value[i].orgId)) {
          unSelectedList.push(currentSelectList.value[i])
        }
      }
      currentSelectList.value = [...val]
      const _selectList = props.selectList.filter((x) => !unSelectedList.some((i) => i.orgId === x.orgId)).concat(selectedList)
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
      getMultipleMarketData
    }
  }
})
</script>
<style lang="postcss" scoped>
.market-select {
  ::v-deep .table-header {
    line-height: 20px;
  }
  .pagination {
    float: right;
  }
}
</style>
