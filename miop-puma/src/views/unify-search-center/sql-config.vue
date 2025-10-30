<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="sql名称">
              <el-input v-model="params.remark" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="执行频率">
              <el-select v-model="params.bizCro" class="w-full" clearable>
                <el-option v-for="item in dataCornItem" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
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
      <OpColumn label="操作" fixed="right" :width="160">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="view(scope.row)">查看</el-button>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
            <el-button type="text" @click="viewLog(scope.row)">日志</el-button>
            <el-popconfirm :title="`确定删除${scope.row.remark}吗？`" @confirm="handleDelete(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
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
import unifySearchCenterApi from '@/api/unifySearchCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
import { dataCornItem } from './components/config'
import AddSqlConfig from './components/AddSqlConfig'
import ViewLogs from './components/ViewLogs'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: 'sql名称', key: 'remark' },
      {
        name: 'sql',
        key: 'bizSql',
        showTooltip: true,
        tooltipTemplate: (h, props) => {
          return h('div', { style: { width: '500px', maxHeight: '300px' } }, props.row.bizSql)
        },
      },
      {
        name: '执行频率',
        key: 'bizCron',
        width: 150,
        template: (h, props) => {
          const rxg = new RegExp(/0 0 (\*\/\d+|\d+) (\*\/?\d?) \* \?/)
          const _match = props.row.bizCron.match(rxg)
          if (!_match) return ''
          if (_match[1]) {
            if (_match[1].indexOf('*') > -1) {
              const time = _match[1].split('*/')[1]
              return h('span', `每${time}小时执行一次`)
            } else {
              return h('span', `每天凌晨${_match[1]}点执行`)
            }
          }
        },
      },
      { name: '更新时间', width: 160, key: 'updateTime', type: 'date' },
      { name: '创建时间', width: 160, key: 'createTime', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        remark: '',
        bizCron: '',
        orderDescs: [
          {
            col: '',
            asc: true,
          },
        ],
      },
      unifySearchCenterApi.getSqlList
    )
    searchSetup.search()
    return {
      tableHeader,
      dataCornItem,
      ...searchSetup,
    }
  },
  methods: {
    viewLog(row) {
      ViewLogs({
        templateId: row.id,
      })
    },
    view(row) {
      AddSqlConfig({
        title: '查看模板',
        disabled: true,
        data: row,
      })
    },
    edit(row) {
      AddSqlConfig({
        title: '修改模板',
        data: row,
      }).then((form) => {
        unifySearchCenterApi.modifySqlTemplate(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
    handleDelete(row) {
      unifySearchCenterApi.deleteSqlTemplate({ id: row.id }).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    add() {
      AddSqlConfig({
        title: '新增模板',
      }).then((form) => {
        unifySearchCenterApi.addSqlTemplate(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
  },
}
</script>
