<template>
  <div class="rule-view-list">
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane
        :label="`${rule.desc || '制度规则表配置'}`"
        :name="rule.name"
        v-for="rule of ruleDefinationTable"
        :key="rule.name"
        :lazy="true"
      >
        <div class="control-area">
          <el-button type="primary" size="mini" @click="search()">查询规则</el-button>
          <el-button type="primary" size="mini" @click="exportData()" :loading="exportLoading">导出</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="pageFind()"></el-button>
        </div>
        <OpTable :data="ruleData" :loading="loading" :bottomOffset="150" :headerCellClassName="headerClass">
          <OpColumn
            v-for="column in rule.config"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :label="column.name"
            :template="column.template"
            :tooltipTemplate="column.tooltipTemplate"
            :prop="column.key"
            :showTooltip="column.showTooltip"
            :ctrlType="column.ctrlType"
            :mutiple="column.mutiple"
          ></OpColumn>
        </OpTable>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap/index'
import AddRuleData from 'pkg/RuleCenter/AddRuleData/index'
import { CreateVueFuncSearch, CreateVueFuncImport } from 'pkg/RuleCenter/RuleDatas/components/index'
import { signList } from 'pkg/RuleCenter/sign'
import { getRuleData, deletedRuleData, importRuleData, exportRuleData, getDicfromUc } from '@/api/ruleCenter'
import { getRuleDetailById, getFormMainVersion } from '@/api/formCenter'
import componentBaseUrl from '@/services/component-request'
import { getToken } from '@/services/utils'
import { downloadBlob } from '@/helper/tool'
import dataFilter from '@/filters/date'
import { generateTableFieldName } from 'pkg/RuleCenter/control'
export default {
  name: 'rule-viwe-list',
  components: { OpTable, OpColumn },
  data() {
    return {
      formInstanceId: '',
      activeName: '',
      definition: [],
      allRuleData: [],
      dictTypeList: [], // uc字典
      loading: false,
      exportLoading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      total: 0,
    }
  },
  computed: {
    ruleDefinationTable({ definition }) {
      const tableList = definition
        .map((item) => {
          const _header = {}
          _header.name = item.name
          _header.desc = item.desc
          _header.config = [
            { name: '序号', type: 'index', fixed: 'left' },
            ...(item.def.condition_fields || []).map((item) => {
              return {
                ctrlType: item.ctrl_type,
                name: this.handleName(item),
                key: generateTableFieldName(item),
                width: 120,
                fixed: 'left',
                mutiple: item.mutiple,
                template: this.handleSelect(item),
              }
            }),
            ...(item.def.callback_fields || []).map((item) => {
              return {
                ctrlType: item.ctrl_type,
                name: this.handleName(item),
                key: generateTableFieldName(item),
                mutiple: item.mutiple,
                template: this.handleSelect(item),
              }
            }),
            ...(item.def.compare_fields || []).map((item) => {
              return {
                ctrlType: item.ctrl_type,
                name: this.handleName(item),
                key: generateTableFieldName(item),
                width: 120,
                template: (h, props) => {
                  const { row } = props
                  if (
                    row[generateTableFieldName(item)] &&
                    row[generateTableFieldName(item)].val &&
                    row[generateTableFieldName(item)].type
                  ) {
                    const { val, type } = row[generateTableFieldName(item)]
                    if (type === 'between') {
                      return h(
                        'div',
                        {
                          style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                        },
                        `${val[0]} ≤ x ≤ ${val[1]} `
                      )
                    } else {
                      const _sign = signList.filter((x) => x.value === type)
                      return h(
                        'div',
                        { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                        `${_sign[0] ? _sign[0].label : ''}${val[0]}`
                      )
                    }
                  } else {
                    return ''
                  }
                },
              }
            }),
          ]
          return _header
        })
        .filter((i) => {
          // 只显示includeRule包含规则名
          if (this.$route.query.includeRule) {
            let includeRule = this.$route.query.includeRule.split(',')
            return includeRule.includes(i.name)
          }
          return true
        })
      return tableList
    },
    currentDef({ definition, activeName }) {
      const _item = definition.filter((x) => x.name === activeName)
      if (_item.length > 0) {
        return _item[0].def
      } else {
        return null
      }
    },
    ruleData({ allRuleData, activeName }) {
      const _list = allRuleData.filter((item) => item.name === activeName)
      return _list.map((item) => item.rule)
    },
    apiType() {
      if (this.projectId) {
        return 'assp'
      } else {
        return 'rule'
      }
    },
  },
  created() {
    this.formInstanceId = this.$route.query.formInstanceId
    this.getDefinition()
    this.pageFind()
  },
  methods: {
    // 处理表头名称
    handleName(item) {
      return `${item.required ? '*' : ''}${item.field_desc}${item.append ? item.append : ''}`
    },
    exportData() {
      this.exportLoading = true
      let params
      if (this.apiType === 'assp') {
        params = {
          id: this.projectId,
          // id: '1471282298786209792',
        }
      } else {
        params = {
          formInstanceId: this.formInstanceId,
        }
      }
      exportRuleData(
        {
          ...params,
        },
        this.apiType
        // 'assp'
      )
        .then((res) => {
          const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
          const fileName = '规则数据' + date + '.xlsx'
          downloadBlob(res, fileName)
        })
        .finally(() => {
          this.exportLoading = false
        })
    },
    // 处理下拉框数据显示
    handleSelect(item) {
      let template
      if (item.ctrl_type === 'select') {
        template = (h, props) => {
          const { row } = props
          let originText = row[generateTableFieldName(item)]
          // 判断配置字典
          if (item.dict_type && Array.isArray(originText)) {
            let dicText = []
            this.dictTypeList.forEach((item) => {
              if (originText.some((i) => item.value === i)) {
                dicText.push(item.label)
              }
            })
            originText = dicText
          }
          return h('span', {}, Array.isArray(originText) ? originText.join(',') : originText)
        }
      } else if (item.ctrl_type.indexOf('range') !== -1) {
        template = (h, props) => {
          const { row } = props
          if (
            row[generateTableFieldName(item)] &&
            row[generateTableFieldName(item)].val &&
            row[generateTableFieldName(item)].type
          ) {
            const { val, type } = row[generateTableFieldName(item)]
            const _sign = signList.filter((x) => x.value === type)
            if (type && type.length > 3) {
              return h(
                'div',
                {
                  style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                },
                item.ctrl_type === 'range'
                  ? `${val[0]}${_sign[0] ? _sign[0].label : ''}${val[1]} `
                  : `${dataFilter(val[0], 'YYYY-MM-DD HH:mm:ss')}${_sign[0] ? _sign[0].label : ''}${dataFilter(
                      val[1],
                      'YYYY-MM-DD HH:mm:ss'
                    )} `
              )
            } else {
              return h(
                'div',
                { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                `${_sign[0] ? _sign[0].label : ''}${
                  item.ctrl_type === 'range' ? val[0] : dataFilter(val[0], 'YYYY-MM-DD HH:mm:ss')
                }`
              )
            }
          } else {
            return ''
          }
        }
      }
      return template
    },
    /**
     * 处理单选下拉框的数据不为数组
     * @param {*} rule 提交表单
     * @param {*} key key值
     * @param {*} form 原始数据
     */
    handlerSelectData(rule, key, form) {
      rule[key] = form[key]
      // 出来单选下拉框的数据为字符串
      let ruleKeyList = [...this.currentDef.condition_fields, ...this.currentDef.callback_fields]
      ruleKeyList.map((item) => {
        // 不是多选，数据为字符串，需要转为数组存储形式
        if (
          generateTableFieldName(item) === key &&
          item.ctrl_type === 'select' &&
          !item.mutiple &&
          !Array.isArray(form[key])
        ) {
          rule[key] = form[key] === '' || form[key] === null ? [] : [].concat(form[key])
        }
      })
    },
    // 获取规则定义数据
    async getDefinition() {
      const res = await getRuleDetailById({
        id: this.formInstanceId,
      })
      if (res.extendData) {
        this.definition = JSON.parse(res.extendData)
        this.activeName = this.ruleDefinationTable[0].name
      }
      let dictTypeList = []
      for (const rule of this.definition) {
        // 适配uc字典选项
        for (const index in rule.def) {
          Array.isArray(rule.def[index]) &&
            rule.def[index].forEach((it) => {
              if (it.ctrl_type === 'select' && it.dict_type) {
                let dic = it.dict_type.split(',')
                dictTypeList = dictTypeList.concat(dic)
              }
            })
        }
      }
      this.$emit('get-current-def', this.currentDef)
      this.getDicFromUc(dictTypeList)
    },
    // 获取uc字典数据
    async getDicFromUc(dictTypeList) {
      if (dictTypeList.length === 0) return
      const res = await getDicfromUc({
        dictTypeList,
      })
      this.dictTypeList = Array.isArray(res)
        ? res.map((item) => {
            return {
              label: item.label,
              value: item.value,
              code: item.code,
            }
          })
        : []
    },
    // 修改条件字段的表头样式
    headerClass(val) {
      const { columnIndex } = val
      if (this.currentDef) {
        if (columnIndex < this.currentDef.condition_fields.length + 1) return 'condition-header'
      }
    },
    // 搜索
    search() {
      CreateVueFuncSearch({
        ruleKeyList: [...this.currentDef.condition_fields],
        dictTypeList: this.dictTypeList,
      }).then((form) => {
        this.pageFind(form)
      })
    },
    // 获取规则数据
    pageFind(form = {}) {
      this.loading = true
      getRuleData(
        {
          formInstanceId: this.formInstanceId,
          pageSize: 300,
          pageNo: 1,
          ruleContent: form,
          ruleName: this.activeName,
        },
        this.apiType
      )
        .then((res) => {
          if (res) {
            this.allRuleData = (res.records || res.rows).map((item) => {
              const newItem = JSON.parse(item.content)
              newItem.id = item.id
              newItem.rule.id = item.id
              return newItem
            })
          }
        })
        .finally(() => {
          this.loading = false
        })
    },
    // tab点击处理
    handleTabClick() {
      this.pageFind()
      this.$emit('get-current-def', this.currentDef)
    },
  },
}
</script>
<style lang="postcss">
.rule-view-list {
  padding: 20px;
  .condition-header {
    background-color: #fdf6ed !important;
  }
  .control-area {
    text-align: right;
    margin-bottom: 8px;
  }
}
</style>
