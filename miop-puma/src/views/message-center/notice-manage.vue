<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="系统">
              <el-input v-model="params.sysPlatform" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="模块">
              <el-input v-model="params.sysModule" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="节点">
              <el-input v-model="params.sysNode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="traceId">
              <el-input v-model="params.traceId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="标题">
              <el-input v-model="params.title" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="内容">
              <el-input v-model="params.content" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :fixed="column.fixed"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import messageCenterApi from '@/api/messageCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: 'traceId', width: 180, key: 'traceId', showTooltip: true, fixed: 'left' },
      { name: '系统', width: 100, key: 'sysPlatform' },
      { name: '模块', width: 100, key: 'sysModule' },
      { name: '节点', width: 150, key: 'sysNode' },
      { name: '标题', width: 120, key: 'title' },
      {
        name: '内容',
        key: 'content',
        showTooltip: true,
        minWidth: 300,
        tooltipTemplate: (h, props) => {
          return h('div', { style: { width: '500px', maxHeight: '300px' } }, props.row.content)
        },
      },
      { name: '通道', width: 230, key: 'channel' },
      { name: '推送结果', width: 100, key: 'pushResult' },
      { name: '创建时间', width: 160, key: 'createDt', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        sysPlatform: '',
        sysModule: '',
        sysNode: '',
        traceId: '',
        title: '',
        content: '',
        orderDescs: [],
      },
      messageCenterApi.getNoticeList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {},
}
</script>
