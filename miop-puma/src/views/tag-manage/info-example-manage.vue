<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="5">
            <el-form-item label="标签值名称">
              <el-input v-model="params.value" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="标签值编码">
              <el-input v-model="params.valueCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="文章ID">
              <el-input v-model="params.infoId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain class="op-margin-right-10" type="primary" @click="search">搜索</el-button>
            <el-button plain type="primary" @click="reset">重置</el-button>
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
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        value: '',
        valueCode: '',
        infoId: '',
      },
      total: 0,
      columns: [
        {
          name: '序号',
          type: 'index',
          width: 50,
        },
        {
          name: '词条实例ID',
          key: 'id',
          width: 250,
        },
        {
          name: '标签值名称',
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
            return h('span', props.row.value)
          },
          tooltipTemplate: (h, props) => {
            const $columns = [
              { label: '标签名称', key: 'tagName', width: 170 },
              { label: '标签编码', key: 'tagCode', width: 170 },
              { label: '标签值名称', key: 'value', width: 170 },
              { label: '标签值编码', key: 'valueCode', width: 170 },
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
                  data: [props.row],
                  maxHeight: 300,
                },
              },
              $columns
            )
            return $table
          },
        },
        {
          name: '标签值编码',
          key: 'valueCode',
          width: 180,
          template: (h, props) => {
            return h('span', props.row.valueCode)
          },
        },
        {
          name: '文章ID',
          key: 'infoId',
          width: 180,
        },
        {
          name: '最后更新时间',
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
        .getInfoList({ ...this.params })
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
    reset() {
      this.params = {
        pageNo: 1,
        pageSize: 20,
        value: '',
        valueCode: '',
        infoId: '',
      }
    },
  },
}
</script>
