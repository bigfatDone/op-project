<template>
  <div>
    <div class="flex items-center justify-center cursor-pointer" @click="openDialog">
      <div class="flex-1">
        <el-tag type="info" class="ml-2" v-for="item in showSelected" :key="item.id || item">{{ item.name }}</el-tag>
      </div>
      <el-button type="primary">选择建模</el-button>
    </div>

    <el-dialog
      title="选择建模"
      :visible.sync="dialogVisible"
      width="800px"
      v-el-drag-dialog
      :close-on-click-modal="false"
      append-to-body
    >
      <TableSearch>
        <template #simple>
          <el-form label-width="100px">
            <el-col :span="16">
              <el-form-item label="关键字">
                <el-input v-model="params.name" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
          </el-form>
        </template>
      </TableSearch>
      <div class="mb-2">
        已选：<el-tag type="info" class="ml-2" v-for="item in showSelected" :key="item.id || item">{{
          item.name
        }}</el-tag>
      </div>
      <OpTable
        :data="tableData"
        :loading="loading"
        :maxHeight="400"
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
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { computed, ref, defineComponent } from 'vue'
import { isArray } from '@/helper/util'
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import tableSelectSetupFactory from '@/setup/views/handleTableSelect'
import handleSearchSetup from '@/setup/views/handleSearch'
import formCenter from '@/api/formCenter'
export default defineComponent({
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  setup(props) {
    const dialogVisible = ref(false)

    const showSelected = computed(() => {
      let _val = []
      if (isArray(selectData.value)) {
        _val = selectData.value
        return _val
      } else {
        return _val
      }
    })

    const searchSetup = handleSearchSetup({ subAppName: '', pageSize: 20 }, formCenter.getModeList)
    const tableHeader = [
      { type: 'selection', width: 60 },
      { name: '描述', key: 'description' },
      { name: '数据源', key: 'dataBase' },
    ]

    const { selectTable, selectData, handleSelect, setSeletedData } = tableSelectSetupFactory(searchSetup.tableData)

    if (props.value && Array.isArray(props.value)) {
      setSeletedData(props.value)
    }

    return {
      dialogVisible,
      showSelected,

      tableHeader,
      selectData,
      selectTable,

      setSeletedData,
      handleSelect,
      ...searchSetup,
    }
  },
  methods: {
    openDialog() {
      this.dialogVisible = true
      this.search()
      this.setSeletedData(this.value)
    },
    submit() {
      this.$emit('input', this.selectData)
      this.dialogVisible = false
    },
    cancel() {
      this.dialogVisible = false
    },
  },
})
</script>
