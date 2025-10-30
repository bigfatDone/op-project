<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="配置描述">
              <el-input v-model="params.configDesc" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="配置类型">
              <el-select v-model="params.configType" clearable class="w-full">
                <el-option v-for="item in configTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="是否启用">
              <el-select v-model="params.enable" clearable class="w-full">
                <el-option label="是" value="1"> </el-option>
                <el-option label="否" value="0"> </el-option>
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
    <OpTable :data="tableData" :loading="loading" row-key="moduleKey" tableId="commonConfigManage">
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
import addCommonConfig from './components/AddCommonConfig'
import { getLabelInOptions } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      configTypeList: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        configType: '',
        configDesc: '',
        enable: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        { name: '配置参数', key: 'configParams', showTooltip: true },
        { name: '拓展参数', key: 'expandParams', showTooltip: true },
        {
          name: '配置类型',
          key: 'configType',
          width: 200,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.configType, this.configTypeList)
            return h('span', value)
          },
        },
        {
          name: '是否启用',
          key: 'enable',
          width: 100,
          template: (h, props) => {
            return h('span', props.row.enable ? '是' : '否')
          },
        },
        { name: '配置描述', key: 'configDesc', width: 200 },
      ],
    }
  },
  created() {
    this.initOptions()
    this.search()
  },
  methods: {
    initOptions() {
      this.$store.dispatch('appCenter/getConfigTypeList').then((res) => {
        this.configTypeList = res
      })
    },
    add() {
      addCommonConfig({
        title: '新增配置',
      }).then((form) => {
        appCenterApi.createCommonConfig(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(val) {
      addCommonConfig({
        title: '修改配置',
        data: val,
      }).then((res) => {
        appCenterApi.modifyCommonConfig(res).then(() => {
          this.$message.success('编辑成功')
          this.pageFind()
        })
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getAppCommonConfigList({ ...this.params })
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
