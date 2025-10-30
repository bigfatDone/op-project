<template>
  <el-dialog
    title="分组配置"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <TableSearch>
      <template #control>
        <div>
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :maxHeight="300" :bottomOffset="10">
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
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import eventTrackApi from '@/api/eventTrack'
import AddModel from '../AddModel'
import handleSearchSetup from '@/setup/views/handleSearch'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: {
    projectId: {
      type: String,
      default: '',
    },
    subAppId: {
      type: String,
      defualt: '',
    },
    groupId: {
      type: String,
      default: '',
    },
    row: {
      type: Object,
      default: () => {},
    },
  },
  setup(props) {
    const searchSetup = handleSearchSetup({ groupId: props.groupId }, eventTrackApi.getGroupItemList)

    searchSetup.search()
    return {
      ...searchSetup,
    }
  },
  data() {
    return {
      tableHeader: [
        { width: 50, type: 'index', name: '序号' },
        { name: '名称', width: 150, key: 'name' },
        { name: 'id', key: 'uniqueKey' },
      ],
      dialogVisible: true,
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    add() {
      AddModel({
        type: 'edit',
        projectId: this.projectId,
        subAppId: this.subAppId,
        row: this.row,
      }).then((form) => {
        const params = {
          groupId: this.groupId,
          businessId: form.ids[0],
          businessType: form.groupType,
        }
        const createFunc = form.ids.map((id) => {
          const params = {
            groupId: this.groupId,
            businessId: id,
            businessType: form.groupType,
          }
          return eventTrackApi.addGroupItem(params)
        })
        Promise.all(createFunc).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    handleDelete(row) {
      eventTrackApi
        .deleteGroupItem({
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
  },
}
</script>
