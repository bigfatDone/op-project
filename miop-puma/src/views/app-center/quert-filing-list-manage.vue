<template>
  <div>
    <div class="my-2 text-sm absolute">{{ $route.query.name }}</div>
    <TableSearch>
      <template #control>
        <div>
          <el-button type="primary" @click="modify">修改</el-button>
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
    </OpTable>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import appCenterApi from '@/api/appCenter'
import addFiling from './components/AddFiling'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        subAppId: this.$route.query.id,
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        { name: '客户来源渠道', key: 'customerSource' },
        {
          name: '是否请求抢单池',
          key: 'requestGrabOrderPool',
          template: (h, props) => {
            return h('span', props.row.requestGrabOrderPool ? '是' : '否')
          },
        },
        {
          name: '客户来源渠道编码',
          key: 'sourceChannel',
        },
      ],
    }
  },
  created() {
    this.pageFind()
  },
  methods: {
    modify() {
      addFiling({
        id: this.$route.query.id,
        data: this.tableData,
      }).then((form) => {
        // FIXME: 接口不对，有bug
        appCenterApi.modifySubAppArchive(form).then(() => {
          this.$message.success('更新成功')
          this.pageFind()
        })
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getArchiveDictList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res || []
          this.total = res.total
        })
        .catch(() => {
          this.loading = false
        })
    },
  },
}
</script>
