<template>
  <div>
    <el-row class="querySlor">
      <div class="query-wrap">
        <div class="left">
          <el-checkbox
            v-model="selectedDataChecked"
            :disabled="!selectedData.length"
            >已选({{ selectedData.length }})</el-checkbox
          >
        </div>
        <div class="right">
          <el-select
            v-model="query.classifyCode"
            size="mini"
            clearable
            filterable
            placeholder="所属事业线"
            class="mr1"
          >
            <el-option
              v-for="item in orgBelongMarketClassifys"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-select
            v-model="query.taskStatus"
            size="mini"
            clearable
            placeholder="任务状态"
            class="mr1"
          >
            <el-option
              v-for="item in statusList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-input
            size="mini"
            style="width:200px"
            clearable
            placeholder="输入编号/标题/商场名称/参与人员等关键词"
            v-model="query.searchKeyWord"
            class="input-with-select mr1"
          >
          </el-input>
          <el-button icon="el-icon-search" @click="loadData(true)" size="mini"
            >查询</el-button
          >
        </div>
      </div>
    </el-row>
    <el-table
      ref="multipleTable"
      :data="data"
      :height="500"
      v-loading="fullscreenLoading"
      size="mini"
      style="width: 100%"
      :row-key="getRowKeys"
      @select-all="handleSelectionChange"
      @select="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" :reserve-selection="true">
      </el-table-column>
      <el-table-column type="index" width="50"> </el-table-column>
      <template v-for="col in tableHead">
        <el-table-column
          v-if="col.value === '任务状态'"
          :key="col.key"
          :prop="col.key"
          :label="col.value"
          :width="col.width"
        >
          <template slot-scope="scope">
            {{ scope.row[col.key] == 1 ? '已发起' : '未发起' }}</template
          >
        </el-table-column>
        <el-table-column
          v-else
          :key="col.key"
          :prop="col.key"
          :label="col.value"
          :width="col.width"
        >
        </el-table-column>
      </template>
    </el-table>
    <div class="block">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="query.pageNum"
        :page-sizes="[10, 20, 50, 100, 500]"
        :page-size="query.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="query.total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { mapActions } from 'vuex'
import utils from '@/core/hotent-ui-util.js'
import Permission from '@/mixins/sub-permission-mixin.js'
import form from '@/api/form'
export default {
  name: 'instance-list',
  mixins: [Permission],
  props: {
    value: [String, Array],
  },
  components: {},
  data() {
    return {
      fullscreenLoading: false,
      orgBelongMarketClassifys: [],
      statusList: [
        {
          label: '已发起',
          value: 1,
        },
        {
          label: '未发起',
          value: 0,
        },
      ],
      data: [],
      selectedDataChecked: false,
      selectedData: [],
      // curSelectedRowIds: [],
      tableHead: [
        { key: 'instSubject', value: '标题' },
        { key: 'instId', value: '流程编号', width: 180 },
        { key: 'taskStatus', value: '任务状态', width: 90 },
        { key: 'orgName', value: '申请商场', width: 120 },
        { key: 'orgNo', value: '商场组织编码', width: 110 },
        { key: 'classifyName', value: '所属事业线', width: 120 },
        { key: 'instEndTime', value: '填报完成时间', width: 150 },
      ],
      query: {
        pageSize: 20,
        pageNum: 1,
        total: 0,
        activityType: 1,
        classifyCode: '', // 所属事业线
        taskStatus: '', // 任务状态
        searchKeyWord: '', // 关键字搜索
      },
    }
  },
  computed: {
    curSelectedRowIds() {
      return this.selectedData.extractByKey('instId')
    },
  },
  mounted() {
    this.loadInitData()
    this.loadData(true)
  },

  watch: {
    selectedDataChecked(newVal) {
      if (!newVal) {
        this.selectedData = []
        this.clearSelection()
        this.$emit('handleDialogSure', this.selectedData)
      }
      // this.curSelectedRowIds = [];
    },
    selectedData(data) {
      this.selectedDataChecked = !!data.length
      // this.curSelectedRowIds = this.selectedData.extractByKey("instId");
    },
  },
  methods: {
    ...mapActions({
      loadUcDic: 'webFormUcenterDic/actionLoadDic',
    }),
    getRowKeys(row) {
      return row.instId
    },
    handleSelectionChange(selection, changedRow) {
      this.selectedData = selection
      this.$emit('handleDialogSure', this.selectedData)
    },
    rowMultipleChecked() {
      if (
        this.curSelectedRowIds &&
        this.curSelectedRowIds.length &&
        this.data &&
        this.data.length
      ) {
        this.$nextTick(() => {
          // 触发一下是否选中
          this.data.forEach(row => {
            let selected = this.curSelectedRowIds.indexOf(row.instId) > -1
            this.$refs['multipleTable'].toggleRowSelection(row, selected)
          })
        })
      }
    },
    clearSelection() {
      if (this.$refs['multipleTable']) {
        this.$refs['multipleTable'].clearSelection()
      }
    },
    loadInitData() {
      this.getOrgBelongMarketClassifyByOrgId()
      if (this.value && this.value.length && typeof this.value === 'object') {
        this.selectedData = this.value
        this.rowMultipleChecked()
      } else {
        this.selectedData = []
        this.clearSelection()
      }
    },
    getOrgBelongMarketClassifyByOrgId() {
      this.loadUcDic().then(res => {
        let categoryList = res['ROOT_market_classify']
        this.orgBelongMarketClassifys = categoryList
      })
    },
    handleClose(done) {
      this.$confirm('确认关闭？')
        .then(_ => {
          done()
        })
        .catch(_ => {})
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.query.pageSize = size
      this.loadData()
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.query.pageNum = currentPage
      this.loadData()
    },
    loadData(resetPage) {
      this.fullscreenLoading = true
      if (resetPage) {
        this.query.pageNum = 1
        this.query.pageSize = 20
        // this.selectedDataChecked = false;
      }
      form
        .getInstanceList(this.query)
        .then(response => {
          this.data = response.rows
          this.query.total = response.total
          this.rowMultipleChecked()
        })
        .finally(() => {
          this.fullscreenLoading = false
        })
    },
  },
  filters: {},
}
</script>
<style scoped lang="scss">
.query-wrap {
  display: flex;
  justify-content: space-between;
}
.btnRight {
  float: right;
}

table,
table tr th,
table tr td {
  border: 1px solid #d8cece;
  text-align: left;
  padding: 10px;
}

table {
  width: 100%;
  min-height: 25px;
  line-height: 25px;
  text-align: center;
  border-collapse: collapse;
  padding: 2px;
}

th {
  width: 150px;
}

.el-tag {
  margin: 5px;
}

.block {
  float: right;
  margin: 20px;
}

.querySlor {
  margin-top: 15px;
  padding: 10px;
}

.orangeFont {
  color: #f08519;
}

.line {
  margin-right: 100px;
}

.user-djs {
  padding: 50px;
}

.fullname {
  font-size: 18px;
  font-weight: 500;
}

.dsj-container {
  .el-main {
    margin: 0;
    padding: 0 20px;
  }

  .deploy {
    text-align: center;
    padding-top: 1.2em;
  }
}

.dsj-container .el-form-item {
  margin: 0;
  margin-right: 30px;
}

.first-djs {
  margin-top: 20px;
}
.dsj-container ::v-deep .el-avatar > img {
  width: 100%;
}
.mr1 {
  margin-right: 10px;
}
</style>
