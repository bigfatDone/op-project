<template>
  <div>
    <TableSearch>
      <template #control>
        <el-button type="primary" @click="add">新增</el-button>
        <el-button icon="el-icon-refresh" @click="search"></el-button>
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
      <OpColumn label="操作" fixed="right" :width="120">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="setConfig(scope.row)">配置</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}吗？`" @confirm="handleDelete(scope.row)">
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
import eventTrackApi from '@/api/eventTrack'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddModel from './AddModel'
import GroupList from './GroupList'
import { groupType } from './config'
import { getLabelInOptions } from '@/helper/tool'
import { getCurrentInstance } from 'vue'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: ['projectId'],
  setup(props, ctx) {
    const vm = getCurrentInstance()
    const { $route } = vm.proxy
    const tableHeader = [
      { name: '序号', width: 50, type: 'index' },
      { name: '分组名称', key: 'name' },
      {
        name: '分组类型',
        key: 'groupType',
        template: (h, props) => {
          const value = getLabelInOptions(props.row.groupType, groupType)
          return h('span', value)
        },
      },
      { name: '分组id', key: 'id' },
    ]
    const searchSetup = handleSearchSetup(
      {
        subAppId: $route.query.subAppId,
        projectId: props.projectId,
      },
      eventTrackApi.getGroupList
    )
    searchSetup.search()
    return {
      tableHeader,

      ...searchSetup,
    }
  },
  methods: {
    handleDelete(row) {
      eventTrackApi
        .deletedGroup({
          id: row.id,
        })
        .then(() => {
          this.$message.success('删除成功')
          this.pageFind()
        })
        .catch(() => {
          this.$message.error('删除失败')
        })
    },
    add() {
      AddModel({
        type: 'add',
        projectId: this.projectId,
        subAppId: this.$route.query.subAppId,
      }).then((form) => {
        const params = {
          projectId: this.projectId,
          subAppId: this.$route.query.subAppId,
          ...form,
        }
        eventTrackApi.createGroup(params).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    setConfig(row) {
      GroupList({
        groupId: row.id,
        projectId: this.projectId,
        subAppId: this.$route.query.subAppId,
        row: row,
      })
    },
  },
}
</script>
