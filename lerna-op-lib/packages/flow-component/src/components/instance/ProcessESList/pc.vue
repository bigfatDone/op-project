<template>
  <div id="applyRecord">
    <div class="text" v-if="showTitle">
      <div>商场申报记录</div>
    </div>
    <el-row :gutter="20" style="padding: 10px 10px 20px" v-if="showSearch">
      <el-col :span="4">
        <el-select v-model="originSearch.business_year" size="small" placeholder="制度所属年份" clearable>
          <el-option v-for="item in yearsList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select v-model="originSearch.status" size="small" placeholder="状态" clearable>
          <el-option v-for="item in flowCenterStatus" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select v-model="originSearch.business_type" size="small" placeholder="补贴类型" clearable>
          <el-option v-for="item in businessTypeList" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-button type="primary" size="small" @click="handleCurrentChange(1)">搜索</el-button>
        <el-button type="primary" size="small" @click="exportOut">导出</el-button>
      </el-col>
    </el-row>
    <op-table :data="tableData" :maxHeight="maxHeight" :loading="loading">
      <op-column type="expand">
        <!-- TODO: 这里后续要做成slot，提供给外部对接灵活调用 -->
        <template slot-scope="props">
          <div class="expand-area">
            <ProcessSummary :data="props.row">
              <template v-slot:buttons>
                <slot name="summaryButtons" v-bind:data="props.row"></slot>
              </template>
            </ProcessSummary>
            <slot name="footer" v-bind:data="props.row"></slot>
          </div>
        </template>
      </op-column>
      <op-column
        v-for="item of tableHeader"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        :type="item.type"
        :width="item.width"
        :nested="item.nested"
      ></op-column>
      <!-- TODO: 增加支持按钮slot拓展 -->
    </op-table>
    <div class="pages" v-if="isPagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="searchParams.pageNo"
        :page-sizes="[5, 20, 50, 100]"
        :page-size="searchParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
  </div>
</template>
<script>
import defaultsDeep from 'lodash/defaultsDeep'
import processInstance from '../../../api/processInstance'
import { setValue, SIGN } from './utils'
import ProcessSummary from './components/ProcessSummary.vue'
import FLOW_STATUS, { BPM_STATUS, FLOW_CENTER_STATUS } from '../../flow/FlowDiagram/constant'
import { downloadBlob, getAsspApiParams } from '@/helper/utils'

export default {
  name: 'process-es-list',
  components: {
    ProcessSummary,
  },
  props: {
    modelKey: {
      type: String,
      default: '',
    },
    businessYear: {
      type: String,
      default: '',
    },
    businessType: {
      type: String,
      default: '',
    },
    params: {
      type: [Object, null],
      default: null,
    },
    // TODO: 增加自定义表头
    header: {
      type: [Array, null],
      default: null,
    },
    exportData: {
      type: [Object, null],
      default: null,
    },
    isPagination: {
      type: Boolean,
      default: true,
    },
    maxHeight: {
      type: Number,
      default: 400,
    },
    showTitle: {
      type: Boolean,
      default: false,
    },
    showSearch: {
      type: Boolean,
      default: false,
    },
    immediated: {
      type: Boolean,
      default: true,
    },
    taskDetail: {
      type: [Object, null],
      default: null,
    },
  },
  data() {
    return {
      tableData: [],
      searchParams: {
        processInstanceParam: {},
        formTableParam: [],
        pageSize: 20,
        pageNo: 1,
      },
      originSearch: {
        business_year: '',
        business_type: '',
      },
      loading: false,
      total: 0,
      businessTypeList: [],
      tableHeader: [
        {
          label: '流程标题',
          prop: 'name',
        },
        {
          label: '发起人',
          prop: 'starterUserName',
          width: '150',
        },
        {
          label: '发起人',
          prop: 'startTime',
          width: '180',
          type: 'date',
        },
      ],
    }
  },
  computed: {
    flowCenterStatus() {
      return Object.keys(FLOW_CENTER_STATUS).map(key => {
        key = {
          value: key,
          label: FLOW_CENTER_STATUS[key],
        }
        return key
      })
    },
    yearsList() {
      const years = []
      let date = new Date()
      let year = date.getFullYear() - 2
      for (let i = 0; i < 4; i++) {
        if (i == 2) {
          years.push({
            label: '今年',
            value: String(year + i),
          })
        } else {
          years.push({
            label: year + i,
            value: String(year + i),
          })
        }
      }
      return years
    },
  },
  watch: {
    params: {
      deep: true,
      handler: function () {
        if (this.params) {
          this.searchParams = defaultsDeep(JSON.parse(JSON.stringify(this.params)), this.searchParams)
        }
        this.originSearch.business_year = this.businessYear
        this.originSearch.business_type = this.businessType
        this.loadData()
        this.maintainRelationship()
      },
    },
  },
  created() {
    if (this.header) {
      this.tableHeader = this.header
    }
    if (this.immediated) {
      if (this.params) {
        this.searchParams = defaultsDeep(JSON.parse(JSON.stringify(this.params)), this.searchParams)
      }
      this.originSearch.business_year = this.businessYear
      this.originSearch.business_type = this.businessType
      // 默认立即加载
      this.loadData()
      this.maintainRelationship()
    }
  },
  methods: {
    setParams() {
      if (this.modelKey) {
        this.searchParams.processInstanceParam.modelKey = setValue(this.modelKey, SIGN.IN)
      }
      if (this.originSearch.status) {
        this.searchParams.processInstanceParam.status = {
          value: [this.originSearch.status],
          queryType: SIGN.IN,
        }
      } else {
        this.searchParams.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => {
            return key
          }),
          queryType: SIGN.IN,
        }
      }
      if (this.originSearch.business_year || this.originSearch.business_type) {
        let hasBasic = false
        this.searchParams.formTableParam.forEach(item => {
          // 判断是否有基础表单
          if (item.formTableName === 'dyfo_ad_subsidy_assp_ba') {
            hasBasic = true
          }
        })
        if (!hasBasic) {
          this.searchParams.formTableParam.push({
            formTableName: 'dyfo_ad_subsidy_assp_ba',
            selectFieldList: [],
          })
        }
      }
      this.searchParams.formTableParam.forEach(item => {
        if (item.formTableName === 'dyfo_ad_subsidy_assp_ba') {
          let hasType = true
          let hasYear = true
          item.selectFieldList.forEach(it => {
            if (it.fieldName === 'business_type') {
              it.value = this.originSearch.business_type ? [this.originSearch.business_type] : []
              hasType = false
            }
            if (it.fieldName === 'business_year') {
              it.value = this.originSearch.business_year ? [String(this.originSearch.business_year)] : []
              hasYear = false
            }
          })
          if (hasType) {
            item.selectFieldList.push({
              fieldName: 'business_type',
              value: this.originSearch.business_type ? [this.originSearch.business_type] : [],
              queryType: 'LIKE',
            })
          }
          if (hasYear) {
            item.selectFieldList.push({
              fieldName: 'business_year',
              value: this.originSearch.business_year ? [this.originSearch.business_year] : [],
              queryType: 'LIKE',
            })
          }
        }
      })
    },
    loadData() {
      this.$emit('paramsChange', this.originSearch)
      this.setParams()
      this.loading = true
      processInstance
        .getFlowInstListByEs(this.searchParams)
        .then(res => {
          if (res.status) {
            this.tableData = res.data.records.map(item => {
              item.statusName = FLOW_STATUS[item.status]
              if (item && item.dyfo_subsidy_bpm && item.dyfo_subsidy_bpm.bpmStatus) {
                item.dyfo_subsidy_bpm['bpmStatusName'] = BPM_STATUS[item.dyfo_subsidy_bpm.bpmStatus]
              }
              this.sorterBpmItme(item)
              return item
            })
            this.total = res.data.total
          }
        })
        .finally(() => {
          this.loading = false
        })
    },
    sorterBpmItme(data) {
      if (
        data.dyfo_ad_subsidy_assp_ba &&
        data.dyfo_ad_subsidy_assp_ba.business_type_code == '9' &&
        data.dyfo_subsidy_bpm_item
      ) {
        const bpmItem = [],
          typeList = ['yf_YXBT_YP', 'hx_YXBT_YP', 'yf_YXBT_ZX', 'hx_YXBT_ZX']
        typeList.forEach(item => {
          let bpm = data.dyfo_subsidy_bpm_item.filter(i => i.costType == item)
          bpmItem.push(...bpm)
        })
        data.dyfo_subsidy_bpm_item = bpmItem
      }
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: 'AND',
        params: {},
        querys: [
          {
            property: 'TYPE',
            value: 1,
            group: 'main',
            operation: 'EQUAL',
            relation: 'AND',
          },
        ],
        sorter: [
          {
            direction: 'ASC',
            property: 'id',
          },
        ],
      }
      let belong_classify_type = ''
      this.params.formTableParam.forEach(item => {
        if (item.formTableName === 'dyfo_ad_subsidy_assp_ba') {
          item.selectFieldList.forEach(it => {
            if (it.fieldName === 'belong_classify_type') {
              belong_classify_type = it.value[0]
            }
          })
        }
      })
      if (belong_classify_type) {
        postData.querys.push(getAsspApiParams('businessOnlineId', belong_classify_type, 'main', 'EQUAL', 'AND'))
      }
      processInstance.shopFlowSelectList(postData).then(res => {
        this.businessTypeList = res.rows.reduce((prev, cur) => {
          const value = cur.businessTypeName
          // isNotExist 判断去重
          const isNotExist = !prev.some(item => {
            return item.value.includes(value)
          })
          if (isNotExist) {
            prev.push({
              value: value,
              label: value,
            })
          }
          return prev
        }, [])
        this.businessTypeList.push({
          value: '调整补贴',
          label: '调整补贴',
        })
      })
    },
    openDetail(id) {
      // TODO: 后续要换成新的通用工作流页面
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      window.open(flowUrl + '/work-flow/instance-flow?instId=' + id)
    },
    handleSizeChange(size) {
      this.searchParams.pageSize = size
      this.loadData()
    },
    handleCurrentChange(pageNo) {
      this.searchParams.pageNo = pageNo
      this.loadData()
    },
    // 导出
    exportOut() {
      let params = Object.assign(this.exportData, {
        formTableParam: this.searchParams.formTableParam,
        processInstanceParam: this.searchParams.processInstanceParam,
      })
      processInstance.exportProcessInstance(params).then(file => {
        downloadBlob(file, `${this.exportData.exportFileName}.xlsx`)
      })
    },
  },
}
</script>
<style lang="postcss" scoped>
.pages {
  text-align: center;
  margin-top: 8px;
}
.expand-area {
  padding-left: 60px;
}
.text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  border-bottom: 1px solid #eee;
  font-size: 14px;
  margin-bottom: 10px;
  padding: 0.5em 1em;
}
</style>
