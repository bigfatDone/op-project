<template>
  <el-dialog
    title="添加子应用"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="16">
            <el-form-item label="应用名称">
              <el-input v-model="params.subAppName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
    </TableSearch>
    <OpTable
      :data="tableData"
      :loading="loading"
      :maxHeight="300"
      :bottomOffset="10"
      ref="selectTable"
      @select="handleSelect"
      @select-all="handleSelect"
    >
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
        :selectable="column.selectable"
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
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import handleSearchSetup from '@/setup/views/handleSearch'
import eventTrackApi from '@/api/eventTrack'
import appCenterApi from '@/api/appCenter'
import tableSelectSetupFactory from '@/setup/views/handleTableSelect'
import { ref, watch, nextTick, onMounted } from 'vue'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: ['projectId'],
  data() {
    return {
      dialogVisible: true,
    }
  },
  setup(props) {
    // 搜索逻辑
    const searchSetup = handleSearchSetup({ subAppName: '', pageSize: 20 }, appCenterApi.getSubAppList)
    const tableHeader = [
      { type: 'selection', width: 60, selectable: (row) => !defaultSelectData.value.find((x) => x === row.id) },
      { name: '子应用编码', key: 'subAppCode' },
      { name: '子应用名称', key: 'subAppName' },
    ]

    const { selectTable, selectData, handleSelect, defaultSelectData, setSeletedData } = tableSelectSetupFactory(
      searchSetup.tableData
    )
    onMounted(() => {
      eventTrackApi
        .getProjectRelateIds({
          projectId: props.projectId,
        })
        .then((res) => {
          setSeletedData(res)
        })
      searchSetup.search()
    })

    return {
      tableHeader,
      selectData,
      selectTable,

      handleSelect,
      ...searchSetup,
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit(
        'returnValue',
        this.selectData.map((item) => item.id || item)
      )
      this.handleClose()
    },
  },
}
</script>
