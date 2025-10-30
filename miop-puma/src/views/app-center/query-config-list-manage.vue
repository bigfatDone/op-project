<template>
  <div>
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
          <el-popconfirm
            :title="`确定删除该（序号：${scope.$index + 1}）关联配置吗？`"
            @confirm="deletedConfig(scope.row)"
          >
            <el-button slot="reference" type="text">删除关联</el-button>
          </el-popconfirm>
          <div></div>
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
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import appCenterApi from '@/api/appCenter'
export default {
  components: {
    OpTable,
    OpColumn,
  },
  data() {
    return {
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        configType: '',
        subAppId: this.$route.query.id,
      },
      configTypeList: [],
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        { name: '配置参数', key: 'configParams', showTooltip: true },
        {
          name: '配置类型',
          key: 'configType',
          template: (h, props) => {
            let value = props.row.configType
            for (const i of this.configTypeList) {
              if (i.value === props.row.configType) {
                value = i.label
              }
            }
            return h('span', value)
          },
        },
        {
          name: '是否启用',
          key: 'enable',
          template: (h, props) => {
            return h('span', props.row.enable ? '是' : '否')
          },
        },
        { name: '配置描述', key: 'configDesc' },
      ],
    }
  },
  created() {
    this.search()
    this.$store.dispatch('appCenter/getConfigTypeList').then((res) => {
      this.configTypeList = res
    })
  },
  methods: {
    deletedConfig(val) {
      const params = {
        configId: val.id,
        subAppId: this.$route.query.id,
        operation: 'REMOVE',
      }
      appCenterApi.modifySubAppConfig(params).then(() => {
        this.$message.success('删除关联成功')
        this.pageFind()
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getSubAppConfig({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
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
