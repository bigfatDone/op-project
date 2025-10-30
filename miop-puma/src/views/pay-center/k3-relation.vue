<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="营销线编码">
              <el-input v-model="params.classifyNo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="k3组织编码">
              <el-input v-model="params.k3OrgCode" clearable></el-input>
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
      <OpColumn label="操作" fixed="right" :width="100">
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
import payCenterApi from '@/api/payCneter'
import handleSearchSetup from '@/setup/views/handleSearch'
import { ref } from 'vue'
import { getLabelInOptions } from '@/helper/tool'
import { transferOrderTypeList, transferPayStatusList } from './components/config.js'
import AddK3Relation from '@/views/pay-center/components/AddK3Relation'
import AddSubMerchant from '@/views/pay-center/components/AddSubMerchant'

export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      transferOrderTypeList,
    }
  },
  setup(props, ctx) {
    const timeRange = ref([])
    const exportLoading = ref(false)
    const tableHeader = [
      { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
      { name: 'k3组织编码', key: 'k3OrgCode', width: 160 },
      { name: 'k3组织id', key: 'k3OrgId', width: 160 },
      { name: 'k3组织名称', key: 'k3OrgName' },
      { name: '营销线编码', key: 'classifyNo' },
      { name: '客户所属营销线', key: 'classifyName' },
      { name: '财务审核人工号', key: 'accPersonNo' },
      { name: '财务审核人名称', key: 'accPersonName' },
      { name: '线别所属OA部门编码', key: 'belongDepartmentCode' },
      { name: '线别所属OA部门名称', key: 'belongDepartmentName' },
    ]
    const searchSetup = handleSearchSetup(
      {
        classifyNo: '',
        k3OrgCode: '',
      },
      payCenterApi.getUcK3OaRelationList
    )
    searchSetup.search()
    return {
      tableHeader,
      timeRange,
      exportLoading,

      ...searchSetup,
    }
  },
  methods: {
    add() {
      AddK3Relation({
        title: '新增K3_UC_OA关系配置',
      }).then((form) => {
        payCenterApi.addUcK3OaRelation(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(row) {
      AddK3Relation({
        title: '修改K3_UC_OA关系配置',
        data: row,
      }).then((form) => {
        payCenterApi.updateUcK3OaRelation(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
  },
}
</script>
