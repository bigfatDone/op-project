<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="名称">
              <el-input clearable v-model="params.name"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="类型">
              <el-select v-model="params.pointsCategory" clearable filterable class="w-full">
                <el-option v-for="item in pointsCategoryList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="应用码">
              <el-select v-model="params.appCode" clearable filterable class="w-full">
                <el-option v-for="item in appCodeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2" class="text-right">
            <el-button plain type="primary" @click="search" class="mr-2">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #control>
        <div class="flex justify-end mr-4">
          <el-button el-button plain type="primary" @click="add">新增</el-button>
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
      <OpColumn label="操作" fixed="right" :width="180">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
            <el-button type="text" @click="addScore(scope.row)">充值</el-button>
            <el-button type="text" @click="AddScoreRecored(scope.row)">充值记录</el-button>
            <el-popconfirm :title="`确定删除吗？`" @confirm="handleDelete(scope.row)">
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
import appCenterApi from '@/api/appCenter'
import pointCenterApi from '@/api/pointCenter'
import { pointsCategoryList } from './components/config'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddPointPool from './components/AddPointPool'
import AddScore from './components/AddScore'
import AddScoreRecored from './components/AddScoreRecored'
import { getLabelInOptions } from '@/helper/tool'
import { ref } from 'vue'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    let appCodeList = ref([])
    const tableHeader = [
      { name: '名称', key: 'name' },
      {
        name: '类型',
        key: 'pointsCategory',
        template: (h, props) => {
          const value = getLabelInOptions(props.row.pointsCategory, pointsCategoryList)
          return value
        },
      },
      {
        name: '应用码',
        key: 'appCode',
        template: (h, props) => {
          const value = getLabelInOptions(props.row.appCode, appCodeList.value)
          return value
        },
      },
      { name: '总积分上限', key: 'totalPointLimit' },
      { name: '可发放积分总数上限', key: 'remainPoint' },
      { name: '描述', key: 'description' },
      { name: '创建时间', key: 'createDt', type: 'date' },
      { name: '最后更新时间', key: 'lastUpdateDt', type: 'date' },
    ]
    const getAppList = async () => {
      let allAppList = await appCenterApi.getAllAppList()
      appCodeList.value = allAppList.map((item) => ({
        label: `${item.appName}（${item.appCode}）`,
        value: item.appCode,
      }))
    }
    const searchSetup = handleSearchSetup(
      {
        name: '',
        pointsCategory: '',
        appCode: '',
      },
      pointCenterApi.pointsIssueRulePoolList
    )
    getAppList()
    searchSetup.search()
    return {
      tableHeader,
      appCodeList,
      pointsCategoryList,
      ...searchSetup,
    }
  },
  methods: {
    handleDelete(row) {
      pointCenterApi.deletePointsIssueRulePool(row.id).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    add() {
      AddPointPool({
        title: '新增规则积分池',
        appCodeList: this.appCodeList,
      }).then((form) => {
        pointCenterApi.createPointsIssueRulePool(form).then(() => {
          this.$message.success('新增规则积分池成功')
          this.search()
        })
      })
    },
    edit(row) {
      AddPointPool({
        title: '修改规则积分池',
        data: row,
        appCodeList: this.appCodeList,
      }).then((form) => {
        pointCenterApi.updatePointsIssueRulePool(form).then(() => {
          this.$message.success('修改规则积分池成功')
          this.pageFind()
        })
      })
    },
    addScore(row) {
      AddScore({
        title: '充值积分',
        data: row,
      }).then((form) => {
        pointCenterApi.addScorePointsIssueRulePool(form).then(() => {
          this.$message.success('充值积分成功')
          this.pageFind()
        })
      })
    },
    AddScoreRecored(row) {
      AddScoreRecored({
        title: '规则积分池充值记录',
        data: row,
      })
    },
  },
}
</script>
