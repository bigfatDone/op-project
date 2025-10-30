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
            <el-form-item label="手机号码">
              <el-input v-model="params.phone" clearable></el-input>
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
        :label="column.name"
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
      { name: '系统', key: 'sysPlatform' },
      { name: '模块', key: 'sysModule' },
      { name: '节点', key: 'sysNode' },
      { name: 'traceId', key: 'traceId', showTooltip: true },
      { name: '手机号码', width: 150, key: 'phone' },
      {
        name: '内容',
        key: 'content',
        showTooltip: true,
        tooltipTemplate: (h, props) => {
          return h('div', { style: { width: '500px', maxHeight: '300px' } }, props.row.content)
        },
      },
      { name: '推送结果', key: 'pushResult' },
      { name: '创建时间', key: 'createDt', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        sysPlatform: '',
        sysModule: '',
        sysNode: '',
        traceId: '',
        phone: '',
        content: '',
        orderDescs: [],
      },
      messageCenterApi.getSmsNoticeList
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
