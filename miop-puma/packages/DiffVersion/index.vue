<template>
  <div class="rule-data-view">
    <el-tabs v-model="versionName" type="card" @tab-click="handleTabClick">
      <template v-for="item of versionTypeList">
        <el-tab-pane
          :label="item.desc"
          :name="item.name"
          :key="item.name"
          :lazy="true"
          v-if="!(item.name == 'oldVersion' && !oldProjectId)"
        >
        </el-tab-pane>
      </template>
    </el-tabs>
    <el-tabs v-model="activeName" v-if="tableShow" @tab-click="handleTabClick" class="active-tabs">
      <el-tab-pane
        :label="`${rule.desc || '制度规则表配置'}`"
        :name="rule.name"
        v-for="rule of ruleDefinationTable"
        :key="rule.name"
      >
        <div class="control-area" v-if="versionName == 'currentVersion' || versionName == 'oldVersion'">
          <el-button type="primary" size="mini" @click="exports()" :loading="exportLoading">导出</el-button>
        </div>
        <OpTable
          :data="ruleData"
          ref="ruleTable"
          :loading="loading"
          :bottomOffset="150"
          :headerCellClassName="headerClass"
        >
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
    <div class="text-right pt-2" v-if="versionName !== 'changeVersion'">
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
import { signList } from '../RuleCenter/sign'
import { getRuleDataByProjectId, getDicfromUc, exportRuleData } from '@/api/ruleCenter'
import { getFormDefinitionByKey, getFormMainVersion } from '@/api/formCenter'
import dataFilter from '@/filters/date'
import { generateTableFieldName } from '..//RuleCenter/control'
import { downloadBlob } from '@/helper/tool'
export default {
  name: 'diff-version',
  props: ['formKey', 'projectId', 'oldProjectId'],
  components: {
    OpTable,
    OpColumn,
  },
  data() {
    return {
      // formKey: 'opcg_zxypbtform_2023',
      // projectId: '1688769471922806784',
      // oldProjectId: '1676477774765113344',
      tableShow: true,
      activeName: '',
      versionName: '',
      formInstId: '',
      definition: [],
      dictTypeList: [], // uc字典
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      total: 0,
      form: {},
      exportLoading: false,
      versionTypeList: [
        {
          name: 'changeVersion',
          desc: '改动部分',
        },
        {
          name: 'currentVersion',
          desc: '本次版本',
        },
        {
          name: 'oldVersion',
          desc: '上一版本',
        },
      ],
      ruleData: [],
      oringinData: {
        current: [],
        old: [],
        change: [],
      },
    }
  },
  computed: {
    ruleDefinationTable({ definition, versionName }) {
      const tableList = definition.map((item) => {
        const _header = {}
        _header.name = item.name
        _header.desc = item.desc
        let indexTemp =
          versionName == 'changeVersion'
            ? {
                name: '修改状态',
                width: 120,
                fixed: 'left',
                template: (h, props) => {
                  const { row } = props
                  return h(
                    'span',
                    {
                      style: {
                        color: 'red',
                        'text-align': 'center',
                      },
                    },
                    row.ruleType == 'add' ? '新增' : row.ruleType == 'edit' ? '有改动' : '被删除'
                  )
                },
              }
            : { name: '序号', type: 'index', fixed: 'left' }
        _header.config = [
          indexTemp,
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
    apiType() {
      if (this.projectId) {
        return 'assp'
      } else {
        return 'rule'
      }
    },
  },
  async created() {
    // 通过formKey换取主版本的表单配置实例id
    getFormMainVersion(this.formKey).then(async (res) => {
      this.formInstId = res.id
      this.versionName = 'changeVersion'
      await this.getDefinition()
      this.handleGetData()
    })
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
      const res = await getFormDefinitionByKey({
        formKey: this.formKey,
        clientType: 'PC',
      })
      if (res.extendData) {
        this.definition = JSON.parse(res.extendData)
        this.activeName = this.definition[0].name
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
    // 重置刷新
    resetSeach() {
      this.oringinData = {
        current: [],
        old: [],
        change: [],
      }
      this.params.pageNo = 1
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.handleGetData()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.handleGetData()
    },
    // 获取规则数据
    async pageFind(id, pages = {}) {
      let listData
      this.loading = true
      listData = await getRuleDataByProjectId({
        projectId: id,
        pageSize: pages.pageSize || this.params.pageSize,
        pageNo: pages.pageNo || this.params.pageNo,
        ruleName: this.activeName,
      })
      this.loading = false
      if (listData) {
        const resData = {
          list: (listData.records || listData.rows).map((item) => {
            const newItem = JSON.parse(item.content)
            newItem.id = item.id
            // newItem.rule.id = item.id
            return newItem.rule
          }),
          total: listData.total,
        }
        return resData
      }
    },
    // 处理对比数据
    async pageFindChange() {
      let currentData, oldData
      const currentMapValue = new Map()
      const oldMapValue = new Map()
      const currentMapId = new Map()
      const oldMapId = new Map()
      this.loading = true
      let pageSize = 600
      // 当前版本
      const { list: currentList, total: currentTotal } = await this.pageFind(this.projectId, {
        pageSize: pageSize,
        pageNo: 1,
      })
      this.oringinData.current = currentList
      // FIXME: 这里接口有问题，如果pageSize大于600，返回的数据存在length 小于total的情况
      if (currentList.length < currentTotal) {
        const { list: currentList2, total: currentTotal2 } = await this.pageFind(this.projectId, {
          pageSize: pageSize,
          pageNo: 2,
        })
        this.oringinData.current = this.oringinData.current.concat(currentList2)
      }
      // 上一版本
      if (this.oldProjectId) {
        const { list: oldList, total: oldTotal } = await this.pageFind(this.oldProjectId, {
          pageSize: pageSize,
          pageNo: 1,
        })
        this.oringinData.old = oldList
        if (oldList.length < oldTotal) {
          const { list: oldList2, total: oldTotal2 } = await this.pageFind(this.oldProjectId, {
            pageSize: pageSize,
            pageNo: 2,
          })
          this.oringinData.old = this.oringinData.old.concat(oldList2)
        }
      }
      this.loading = false

      // 当前转成map结构
      for (const item of this.oringinData.current) {
        currentMapValue.set(JSON.stringify(item), item)
        // currentMapId.set(item.id, item)
      }
      // 旧转成map结构
      for (const item of this.oringinData.old) {
        oldMapValue.set(JSON.stringify(item), item)
        // oldMapId.set(item.id, item)
        // 删除
        if (!currentMapValue.has(JSON.stringify(item))) {
          this.oringinData.change.push({
            ...item,
            ruleType: 'delete',
          })
        }
      }
      for (const ary of currentMapValue) {
        // 新增
        if (!oldMapValue.has(ary[0])) {
          this.oringinData.change.push({
            ...ary[1],
            ruleType: 'add',
          })
        }
      }
      this.ruleData = this.oringinData.change
    },
    // 获取当前版本规则数据
    async pageFindCurrent() {
      const { total, list } = await this.pageFind(this.projectId)
      this.total = total
      this.ruleData = list
    },

    // 获取上一版本规则数据
    async pageFindOld() {
      if (this.oldProjectId) {
        const { list, total } = await this.pageFind(this.oldProjectId)
        this.total = total
        this.ruleData = list
      }
    },
    // tab点击处理
    async handleTabClick() {
      this.tableShow = false
      this.resetSeach()
      await this.handleGetData()
      this.$nextTick(() => {
        this.tableShow = true
      })
    },
    async handleGetData() {
      if (this.versionName == 'currentVersion') {
        await this.pageFindCurrent()
      } else if (this.versionName == 'oldVersion') {
        await this.pageFindOld()
      } else {
        await this.pageFindChange()
      }
    },
    // 导出
    exports() {
      this.exportLoading = true
      let params = {
        id: this.versionName == 'currentVersion' ? this.projectId : this.oldProjectId,
      }
      exportRuleData(
        {
          ...params,
        },
        'assp'
      )
        .then((res) => {
          const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
          const fileName = `规则数据${date}-${
            this.versionName == 'currentVersion' ? this.projectId : this.oldProjectId
          }.xlsx`
          downloadBlob(res, fileName)
        })
        .finally(() => {
          this.exportLoading = false
        })
    },
  },
}
</script>
<style lang="postcss">
.rule-data-view {
  padding: 10px;
  .active-tabs {
    padding: 0 20px;
  }
  .condition-header {
    background-color: #fdf6ed !important;
  }
  .control-area {
    text-align: right;
    margin-bottom: 8px;
  }
}
</style>
