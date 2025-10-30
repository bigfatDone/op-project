<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form>
          <!-- <el-col :span="6">
            <el-form-item>
              <el-input v-model="params.content" clearable></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="6" style="margin-bottom: 10px">
            <!-- <el-button plain type="primary" @click="search">搜索</el-button> -->
            <el-button plain type="primary" @click="testScript">测试脚本</el-button>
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
    <FlowHrScriptSelectorDialog ref="flowHrScriptSelector" />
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
import formCenterApi from '@/api/formCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
import { defineComponent } from 'vue'
import { FlowHrScriptSelectorDialog } from '@oppein/bpmn-component'
export default defineComponent({
  components: {
    OpTable,
    OpColumn,
    TableSearch,
    FlowHrScriptSelectorDialog,
  },
  setup(props) {
    const tableHeader = [
      { name: '脚本别名', key: 'methodName' },
      { name: '脚本描述', key: 'methodDesc' },
      {
        name: '脚本类型',
        key: 'type',
        template: () => {
          return '人员脚本'
        },
      },
      {
        name: '是否有效',
        key: 'enable',
        template: (h, props) => {
          return props.row.enable === 1 ? '有效' : '无效'
        },
      },
    ]
    const searchSetup = handleSearchSetup(
      {
        type: 'USER_SCRIPT',
      },
      formCenterApi.pageFindMultiScript
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    scriptSelectorConfirm(selection) {},
    testScript() {
      this.$refs.flowHrScriptSelector.showDialog({})
    },
  },
})
</script>
