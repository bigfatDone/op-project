<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="错误码">
              <el-input v-model="params.errCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="配置类型">
              <el-select v-model="params.serviceName" clearable class="w-full" filterable>
                <el-option v-for="item in serviceList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #control>
        <div>
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" tableId="errorCodeManage">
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
      <OpColumn label="操作" fixed="right" :width="100" initDisplayedColumn>
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
          </div>
        </template>
      </OpColumn>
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
import appCenterApi from '@/api/appCenter'
import addErrorCode from './components/AddErrorCode'
export default {
  name: 'errorCodeManage',
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      serviceList: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        errCode: '',
        serviceName: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        { name: '错误描述', key: 'codeDesc' },
        { name: '错误编码', key: 'errCode', width: 100 },
        { name: '服务描述', key: 'serviceDesc', width: 100 },
        { name: '服务名称', key: 'serviceName', width: 100 },
        { name: '最后修改人', key: 'lastUpdator', width: 120 },
        { name: '最后修改时间', key: 'lastUpdateDt', width: 160, type: 'date' },
        { name: '创建人', key: 'creator', width: 80 },
        { name: '创建时间', key: 'createDt', width: 160, type: 'date' },
      ],
    }
  },
  created() {
    this.initOptions()
    this.search()
  },
  methods: {
    initOptions() {
      appCenterApi.getServerList().then((res) => {
        this.serviceList = res.map((item) => ({ label: item, value: item }))
      })
    },
    add() {
      addErrorCode({
        title: '新增配置',
      }).then((form) => {
        appCenterApi.addErrorCode(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(val) {
      addErrorCode({
        title: '修改配置',
        data: val,
      }).then((form) => {
        appCenterApi.modifyErrorCode(form).then(() => {
          this.$message.success('编辑成功')
          this.pageFind()
        })
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getErrorCodeList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
        })
        .catch(() => {
          this.loading = false
        })
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.pageFind()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.pageFind()
    },
    search() {
      this.params.pageNo = 1
      this.pageFind()
    },
  },
}
</script>
