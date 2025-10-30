<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="5">
            <el-form-item label="业务对象类型">
              <el-input v-model="params.businessType" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="业务对象ID">
              <el-input v-model="params.businessId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="标签分类名">
              <el-input v-model="params.tagName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="更新时间">
              <el-date-picker
                style="width: 100%"
                v-model="params.updateDtEnd"
                type="datetime"
                placeholder="选择日期时间"
                value-format="timestamp"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :updateToFix="300">
      <OpColumn
        v-for="column in columns"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :toolTipPlacement="column.toolTipPlacement"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import tagManageApi from '@/api/tagManage'

export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      showAdvance: false,
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        name: '',
        orgId: '',
      },
      total: 0,
      columns: [
        {
          name: '序号',
          type: 'index',
          width: 50,
        },
        {
          name: '业务对象类型',
          key: 'businessType',
          width: 110,
        },
        {
          name: '业务对象ID',
          key: 'businessId',
          width: 170,
        },
        {
          name: '标签集合ID',
          key: 'id',
          width: 180,
        },
        {
          name: '标签集合',
          key: 'tagSetList',
          showTooltip: true,
          toolTipPlacement: (props) => {
            console.log(props.$index)
            if (props.$index > 5) {
              return 'top'
            } else {
              return 'bottom'
            }
          },
          template: (h, props) => {
            const list = props.row.tagSetList
            const valueCode = list ? list.map((item) => item.valueCode) : []
            return h('span', valueCode.join('，'))
          },
          tooltipTemplate: (h, props) => {
            const $columns = [
              { label: '标签分类名', key: 'tagName', width: 100 },
              { label: '标签值', key: 'value', width: 80 },
              { label: '创建时间', key: 'createDt', width: 160, type: 'date' },
              { label: '创建人', key: 'creator', width: 80 },
            ].map((item) =>
              h(OpColumn, {
                attrs: {
                  prop: item.key,
                  label: item.label,
                  width: item.width,
                  type: item.type,
                },
              })
            )
            const $table = h(
              OpTable,
              {
                props: {
                  data: props.row.tagSetList,
                  maxHeight: 300,
                },
              },
              $columns
            )
            return $table
          },
        },
        {
          name: '创建时间',
          key: 'createDt',
          width: 160,
          type: 'date',
        },
        {
          name: '更新时间',
          key: 'lastUpdateDt',
          width: 160,
          type: 'date',
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    pageFind() {
      this.loading = true
      tagManageApi
        .getTagObjList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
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
