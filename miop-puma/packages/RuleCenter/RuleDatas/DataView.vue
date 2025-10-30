<template>
  <div class="rule-data-view">
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane
        :label="`${rule.desc || '制度规则表配置'}`"
        :name="rule.name"
        v-for="rule of ruleDefinationTable"
        :key="rule.name"
        :lazy="true"
      >
        <div class="control-area">
          <el-button type="primary" size="mini" v-if="!disabled" @click="downTemplate()">下载导入模板</el-button>
          <el-button type="primary" size="mini" v-if="!disabled" @click="importData()">导入</el-button>
          <el-button type="primary" size="mini" @click="exportUc()" :loading="exportLoading"
            >导出集团字典值释义</el-button
          >
          <el-button type="primary" size="mini" @click="exports()" :loading="exportLoading">导出</el-button>
          <el-button type="primary" size="mini" @click="search()">查询规则</el-button>
          <el-button type="primary" size="mini" @click="addRule()" v-if="!disabled">添加规则</el-button>
          <el-button type="primary" size="mini" @click="batchDel()" v-if="!disabled">清空</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetSeach()"></el-button>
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
            :header-tooltip="column.headerTooltip"
            :prop="column.key"
            :showTooltip="column.showTooltip"
            :ctrlType="column.ctrlType"
            :mutiple="column.mutiple"
          >
            <template slot="header" v-if="handleHeaderTooltip(column, 'tip')">
              <el-popover placement="top-start" width="200" trigger="hover">
                <div v-html="handleHeaderTooltip(column, 'tip')"></div>
                <el-button slot="reference" size="small" type="text" class="tips" icon="el-icon-question">
                  {{ handleHeaderTooltip(column, 'field') }}
                </el-button>
              </el-popover>
            </template>
          </OpColumn>
          <OpColumn label="操作" fixed="right" :width="100" v-if="!disabled">
            <template slot-scope="scope">
              <div>
                <el-button type="text" style="margin-right: 8px" size="mini" @click="updateRule(scope.row)"
                  >修改</el-button
                >
                <el-popconfirm :title="`删除后无法恢复，是否继续删除？`" @confirm="handleDeleted(scope.row)">
                  <el-button slot="reference" type="text" size="mini">删除</el-button>
                </el-popconfirm>
              </div>
            </template>
          </OpColumn>
        </OpTable>
      </el-tab-pane>
    </el-tabs>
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
import { OpTable, OpColumn } from '@/components/common/TableWrap/index'
import AddRuleData from '../AddRuleData/index'
import { CreateVueFuncSearch, CreateVueFuncImport } from './components/index'
import { signList } from '../sign'
import {
  getRuleData,
  deletedRuleData,
  importRuleData,
  exportRuleData,
  getDicfromUc,
  batchdelRuleData,
  exportUcMap,
} from '@/api/ruleCenter'
import { getFormDefinitionByKey, getFormMainVersion } from '@/api/formCenter'
import componentBaseUrl from '@/services/component-request'
import { getToken } from '@/services/utils'
import { downloadBlob } from '@/helper/tool'
import dataFilter from '@/filters/date'
import { generateTableFieldName } from '../control'
import { encode } from '@/libs/gzip'
export default {
  name: 'rule-data-view',
  props: ['ruleDef', 'formKey', 'formInstanceId', 'projectId', 'disabled', 'fieldOptions', 'exceptRuleViews'],
  components: {
    OpTable,
    OpColumn,
  },
  data() {
    return {
      activeName: '',
      formInstId: '',
      definition: [],
      allRuleData: [],
      dictTypeList: [], // uc字典
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      form: {},
      total: 0,
      exportLoading: false,
      fieldList: [],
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
                width: 130,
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
                          style: {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          },
                        },
                        `${val[0]} ≤ x ≤ ${val[1]} `
                      )
                    } else {
                      const _sign = signList.filter((x) => x.value === type)
                      return h(
                        'div',
                        {
                          style: {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          },
                        },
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
          // 隐藏规则tab
          if (this.exceptRuleViews && this.exceptRuleViews.length > 0) {
            return !this.exceptRuleViews.includes(i.name)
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
  async created() {
    if (this.formInstanceId) {
      this.formInstId = this.formInstanceId
      await this.getDefinition()
      this.pageFind()
    } else {
      // 如果外部没有传表单实例id，则通过formKey换取主版本的表单配置实例id
      getFormMainVersion(this.formKey).then(async (res) => {
        this.formInstId = res.id
        await this.getDefinition()
        this.pageFind()
      })
    }
  },
  methods: {
    // 处理表头名称
    handleName(item) {
      return `${item.required ? '*' : ''}${item.field_desc}${item.append ? item.append : ''}`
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
                  style: {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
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
                {
                  style: {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                },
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
      if (!this.formKey && this.ruleDef) {
        this.definition = this.ruleDef
      } else {
        const res = await getFormDefinitionByKey({
          formKey: this.formKey,
          clientType: 'PC',
        })
        if (res.content) this.initFields(res.content)
        if (res.extendData) {
          this.definition = JSON.parse(res.extendData)
          this.activeName = this.ruleDefinationTable[0].name
        }
        console.log(this.fieldList)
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
    // 更新规则
    updateRule(row) {
      const keyList = [...this.currentDef.condition_fields, ...this.currentDef.callback_fields]
      AddRuleData({
        ruleKeyList: keyList,
        compareKey: [...this.currentDef.compare_fields],
        data: row,
        type: 'edit',
        fieldOptions: this.fieldOptions,
        dictTypeList: this.dictTypeList,
        ruleId: this.activeName,
        projectId: this.projectId,
        currentDef: this.currentDef,
      }).then(() => {
        this.resetSeach()
        this.$message.success('更新规则数据成功')
      })
    },
    // 下载导入模板
    downTemplate() {
      let token = getToken('Oauth2-AccessToken')
      if (this.apiType === 'assp') {
        window.open(
          `${componentBaseUrl.getBaseUrl().apigateway}/assp-portal-eureka/assp/subsidiesFormRule/v1/exportTemplate?id=${
            this.projectId
          }&AppCode=PUMA&SubAppCode=PUMAPC001&Oauth2-AccessToken=${token}`
        )
      } else {
        window.open(
          `${componentBaseUrl.getBaseUrl().apigateway}/dynamicform/rule/dlDynamicHeadExcelTpl?formKey=${
            this.formKey
          }&AppCode=PUMA&SubAppCode=PUMAPC001&Oauth2-AccessToken=${token}`
        )
      }
    },
    // 导入
    importData() {
      let params
      if (this.apiType === 'assp') {
        params = {
          projectId: this.projectId,
        }
        if (this.fieldOptions && this.fieldOptions.length > 0) {
          params.dataColumns = encode(JSON.stringify(this.fieldOptions))
        } else {
          params.dataColumns = 'H4sIAAAAAAAAA4uOBQApu0wNAgAAAA=='
        }
        if (Array.isArray(this.exceptRuleViews) && this.exceptRuleViews.length > 0)
          params.excludeRuleNames = this.exceptRuleViews
      } else {
        params = {
          formInstanceId: this.formInstId,
        }
      }
      CreateVueFuncImport({}).then((form) => {
        importRuleData(
          {
            ...params,
            file: form.fileList[0].file,
          },
          this.apiType
        ).then(() => {
          this.$message.success('导入规则数据成功')
          this.resetSeach()
        })
      })
    },
    // 导出
    exportUc() {
      this.exportLoading = true
      const url = 'https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/PUMA/dynamicForm/1106925129374855168.xlsx'
      const fileName = '集团字典值释义.xlsx'

      fetch(url)
        .then((response) => response.blob())
        .then((res) => {
          downloadBlob(res, fileName)
        })
        .catch((err) => {
          this.$message.error('下载失败')
          console.error('下载失败:', err)
        })
        .finally(() => {
          this.exportLoading = false
        })
    },
    // 导出
    exports() {
      this.exportLoading = true
      let params
      if (this.apiType === 'assp') {
        params = {
          id: this.projectId,
          // id: '1471282298786209792',
        }
      } else {
        params = {
          formInstanceId: this.formInstId,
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
    // 搜索
    search() {
      CreateVueFuncSearch({
        ruleKeyList: [...this.currentDef.condition_fields],
        dictTypeList: this.dictTypeList,
      }).then((form) => {
        this.params.pageNo = 1
        this.form = form
        this.pageFind()
      })
    },
    // 增加规则数据
    addRule() {
      const keyList = [...this.currentDef.condition_fields, ...this.currentDef.callback_fields]
      AddRuleData({
        ruleKeyList: keyList,
        compareKey: [...this.currentDef.compare_fields],
        fieldOptions: this.fieldOptions,
        dictTypeList: this.dictTypeList,
        formInstId: this.formInstId,
        currentDef: this.currentDef,
        ruleId: this.activeName,
        projectId: this.projectId,
        type: 'add',
      }).then(() => {
        this.$message.success('新增规则数据成功')
        this.resetSeach()
      })
    },
    // 删除规则
    handleDeleted(row) {
      deletedRuleData({ id: row.id }, this.apiType).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    batchDel() {
      this.$confirm('删除后无法恢复，是否继续清空数据？', this.apiType).then(() => {
        batchdelRuleData(
          {
            id: this.projectId,
            formInstanceId: this.formInstId,
            ruleName: this.activeName,
          },
          this.apiType
        ).then((res) => {
          if (res.status) {
            this.$message.success('清空成功')
            this.resetSeach()
          }
        })
      })
    },
    // 重置刷新
    resetSeach() {
      this.form = {}
      this.params.pageNo = 1
      this.pageFind()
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
    // 获取规则数据
    pageFind() {
      this.loading = true
      getRuleData(
        {
          projectId: this.projectId,
          formInstanceId: this.formInstId,
          pageSize: this.params.pageSize,
          pageNo: this.params.pageNo,
          ruleContent: this.form,
          ruleName: this.activeName,
        },
        this.apiType
      )
        .then((res) => {
          if (res) {
            this.total = res.total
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
      this.form = {}
      this.resetSeach()
      this.$emit('get-current-def', this.currentDef)
    },
    initFields(contentStr) {
      const content = JSON.parse(contentStr)
      content.list.forEach((item) => {
        if (!item.columns) {
          return
        }
        getList(item.columns, this)
      })
      function getList(list, _me) {
        list.forEach((item) => {
          if (item.list && item.list.length) {
            getList(item.list, _me)
          } else if (item.options && item.options.tip) {
            _me.fieldList.push({
              name: `${item.tableName}#${item.name}`,
              tip: item.options.tip,
            })
          }
        })
      }
    },
    handleHeaderTooltip(item, type) {
      if (type === 'field') {
        return item.name
      }
      if (!this.fieldList) return null
      const peek = this.fieldList.filter((i) => i.name === item.key)
      if (peek && peek.length) {
        return peek[0].tip
      }
      return null
    },
  },
}
</script>
<style lang="postcss">
.rule-data-view {
  .condition-header {
    background-color: #fdf6ed !important;
  }
  .control-area {
    text-align: right;
    margin-bottom: 8px;
  }
  .tips {
    color: black;
    font-weight: 500;
  }
}
</style>
