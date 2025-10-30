<template>
  <el-container class="h-full" v-loading="loading">
    <el-aside class="pr-2">
      <div class="pt-1 pb-3 text-base font-semibold">表单字段 - {{ formName }}</div>
      <div class="pb-3 pl-1">
        <span>当前表单版本：{{ version }}</span>
        <el-tag class="ml-1" type="danger" v-if="versionType === 'SLAVE'">非主版本</el-tag>
        <el-tag class="ml-1" type="danger" v-else>主版本</el-tag>
      </div>
      <div v-if="formFieldList.length" class="px-1">
        <div v-for="item of formFieldList" :key="item.label">
          <div class="font-medium">{{ item.label }}</div>
          <draggable
            :list="item.list"
            v-bind="{
              group: { name: 'form', pull: 'clone', put: false },
              sort: false,
              ghostClass: 'ghost',
              handle: '.moveable',
            }"
            class="my-2 grid grid-cols-3 gap-2"
          >
            <el-tooltip placement="top" :content="item2.desc" v-for="item2 of item.list" :key="item2.name">
              <el-tag class="moveable text-center cursor-pointer truncate" size="medium">{{ item2.desc }}</el-tag>
            </el-tooltip>
          </draggable>
        </div>
      </div>
    </el-aside>
    <!-- 规则配置区域 -->
    <el-main class="p-0 border-0 border-l border-gray-200 border-solid pl-2">
      <div class="py-1 flex items-center">
        <span class="text-base font-semibold flex-1">规则配置</span>
        <el-button type="primary" @click="viewRuleData()">查看规则数据</el-button>
        <el-button type="primary" @click="checkRule()">校验规则</el-button>
        <el-button class="ml-8" type="primary" @click="addRuleDefinition">新增定义</el-button>
        <el-button class="ml-8" type="primary" @click="saveDefinition">保存</el-button>
        <el-button class="ml-8" type="warning" @click="deployRule">部署</el-button>
      </div>
      <el-card v-for="(rule, index) of ruleList" :key="rule.name" class="mt-2">
        <div slot="header" class="font-medium flex items-center">
          <span class="flex-1">{{ `${rule.desc || ''}（${rule.name}）` }}</span>
          <el-button type="primary" @click="changeRuleDefinition(index, rule)">修改</el-button>
          <el-button type="danger" @click="deleteRuleDefinition(index, rule)">删除</el-button>
        </div>
        <div>
          <el-row :gutter="10" class="my-2" v-for="config of ruleTypeConfig" :key="config.key">
            <el-col :span="24" class="mb-2"> {{ config.name }}： </el-col>
            <el-col :span="24">
              <draggable
                v-model="rule.def[config.key]"
                v-bind="{
                  group: 'form',
                  ghostClass: 'ghost',
                  animation: 200,
                }"
                @add="handleAddRule($event, rule, rule.def[config.key])"
              >
                <div
                  class="inline-block mx-1 mb-1"
                  v-for="(item, index) in rule.def[config.key]"
                  :key="(item.name || item.field_name) + index"
                >
                  <el-tag
                    size="medium"
                    class="cursor-pointer"
                    closable
                    @click="handleEdit(item, config)"
                    @close="handleDeleteKey(rule.def[config.key], index)"
                    >{{ proxyGetRuleItemVal(item, 'desc') }}</el-tag
                  >
                </div>
              </draggable>
            </el-col>
          </el-row>
        </div>
      </el-card>
    </el-main>
  </el-container>
</template>
<script>
import formCenter from '@/api/formCenter'
import Draggable from 'vuedraggable'
import { deepClone } from '@/helper/util'
import RuleDatas from 'pkg/RuleCenter/RuleDatas/index.js'
import controlsConfig from '@/components/formCenter/controlsConfig'
import EditRuleDefinition from './components/EditRuleDefinition'
import { ruleTypeConfig, getRuleConfig, getRuleDefinitionList } from './js/handleFormJson'
import ModifyRuleDefinition from './components/ModifyRuleDefinition/index'
import ruleCenter from '@/api/ruleCenter'

export default {
  props: ['formDefinitionId'],
  components: {
    Draggable,
  },
  data() {
    return {
      formName: '',
      loading: false,
      formKey: '',
      formJson: {},
      version: 0,
      ruleList: [],
      ruleTypeConfig: ruleTypeConfig,
      controlsConfig: controlsConfig,
      versionType: '',
    }
  },
  computed: {
    formFieldList() {
      const _list = [
        // 默认没有分组或者字表的字段都统一放进主表单
        {
          label: '基础字段',
          list: [],
        },
      ]
      // TODO: 这里要改成递归方法
      getRuleDefinitionList(this.formJson.list || [], _list, _list)
      return _list
    },
  },
  methods: {
    // 处理初始化数据和后端返回数据的差异性
    proxyGetRuleItemVal(item, key) {
      if (key === 'name') {
        return item.name || item.field_name
      } else if (key === 'desc') {
        return item.desc || item.field_desc
      } else if (key === 'type') {
        return item.columnType || item.type
      } else if (key === 'ctrlType') {
        return item.ctrlType || item.ctrl_type
      } else if (key === 'tableName') {
        return item.tableName || item.table_name
      } else if (key === 'tableFieldName') {
        return item.tableName
          ? item.tableName + '#' + item.name
          : item.field_name.indexOf('#') == -1
          ? item.table_name + '#' + item.field_name
          : item.field_name
      } else if (key === 'options' && item.options) {
        if (Array.isArray(item.options)) {
          return item.options
        } else if (item.options.options) {
          return item.options.options.map((item) => item.key)
        }
      } else {
        return item[key]
      }
    },
    handleAddRule(event, rule, def) {
      let allKey = []
      Object.values(rule.def).forEach((item) => {
        if (item) {
          allKey.push(...item)
        }
      })
      const _addItem = event.item._underlying_vm_
      const newIndex = event.newIndex
      const filterKeys = allKey.filter((item) => {
        const _name1 = this.proxyGetRuleItemVal(item, item.name ? 'tableFieldName' : 'name')
        const _name2 = this.proxyGetRuleItemVal(_addItem, _addItem.name ? 'tableFieldName' : 'name')
        return _name1 === _name2
      })
      if (filterKeys.length > 1) {
        // 同一个规则定义内不允许出现相同的字段
        this.$message.error('规则中不允许出现相同的字段')
        def.splice(newIndex, 1)
      } else {
        // 处理数据结构，满足后端需要
        const oldItem = deepClone(def[newIndex])
        const newItem = {
          table_name: this.proxyGetRuleItemVal(oldItem, 'tableName'),
          field_name: this.proxyGetRuleItemVal(oldItem, 'tableFieldName'),
          field_desc: this.proxyGetRuleItemVal(oldItem, 'desc'),
          type: this.proxyGetRuleItemVal(oldItem, 'type'),
          alter_msg: '',
          ctrl_type: this.proxyGetRuleItemVal(oldItem, 'ctrlType'),
          options: this.proxyGetRuleItemVal(oldItem, 'options'),
          dict_type: '',
          required: this.proxyGetRuleItemVal(oldItem, 'required'),
          mutiple: !!this.proxyGetRuleItemVal(oldItem, 'mutiple'),
          append: this.proxyGetRuleItemVal(oldItem, 'append'),
        }
        // def[newIndex] = newItem
        // def.splice(newIndex, 0, newItem)
        // this.$nextTick(() => {
        // })
        this.$set(def, newIndex, newItem)
      }
    },
    addRuleDefinition() {
      const _length = this.ruleList.length
      const item = {
        name: `rule${_length + 1}`,
        desc: `规则${_length + 1}`,
        def: getRuleConfig(),
      }
      ModifyRuleDefinition({
        data: item,
        isEdited: true,
      }).then((form) => {
        this.ruleList.push(form)
      })
    },
    changeRuleDefinition(index, rule) {
      if (rule.desc == undefined) {
        this.$set(rule, 'desc', '')
      }
      // 判断def是否有name
      if (rule.def && !rule.def.name) {
        rule.def.name = rule.name
      }
      ModifyRuleDefinition({
        data: rule,
      }).then((form) => {
        rule.desc = form.desc
      })
    },
    deleteRuleDefinition(index, rule) {
      const allKey = Object.values(rule.def).reduce((prev, next) => {
        prev.push(...next)
        return prev
      }, [])
      if (allKey.length > 0) {
        this.$confirm('该规则定义已配置了字段，确定删除吗？', { type: 'warning' }).then((res) => {
          this.ruleList.splice(index, 1)
        })
      } else {
        this.ruleList.splice(index, 1)
      }
    },
    handleEdit(item, config) {
      EditRuleDefinition({ item, config }).then((form) => {
        item = Object.assign(item, form)
      })
    },
    handleDeleteKey(list, index) {
      list.splice(index, 1)
    },
    saveDefinition() {
      const formInstanceId = this.$route.query.formInstanceId
      let methods = formInstanceId ? 'updateFmInstance' : 'modifyFormDefinition'
      const _params = {
        id: formInstanceId ? formInstanceId : this.formDefinitionId,
        extendData: JSON.stringify(this.ruleList),
        version: this.version,
        clientType: 'PC',
      }
      formCenter[methods](_params).then((res) => {
        this.$message.success('保存成功')
      })
    },
    viewRuleData() {
      const formInstanceId = this.$route.query.formInstanceId || ''
      RuleDatas({
        formKey: this.formKey,
        formInstanceId,
      }).then((rules) => {
        console.log('rules', rules)
      })
    },
    deployRule() {
      this.loading = true
      const formInstanceId = this.$route.query.formInstanceId
      if (this.versionType === 'SLAVE') {
        ruleCenter
          .deployRuleVersion({
            formInstanceId,
          })
          .then(() => {
            this.$message.success('部署成功')
          })
          .finally(() => {
            this.loading = false
          })
      } else {
        ruleCenter
          .deployRuleData({
            formKey: this.formKey,
            version: this.version,
          })
          .then(() => {
            this.$message.success('部署成功')
          })
          .finally(() => {
            this.loading = false
          })
      }
    },
    checkRule() {
      this.$router.push({
        name: 'checkRule',
        params: {
          formKey: this.formKey,
        },
      })
    },
  },
  created() {
    const formInstanceId = this.$route.query.formInstanceId
    let methods = formInstanceId ? 'getByIdForm' : 'getFormDefinition'
    formCenter[methods]({
      id: formInstanceId ? formInstanceId : this.formDefinitionId,
      clientType: 'PC',
    }).then((res) => {
      this.formJson = JSON.parse(res.content)
      if (res.extendData) {
        this.ruleList = JSON.parse(res.extendData)
      }
      this.formKey = res.formKey
      this.formName = res.description
      this.version = res.version
      this.versionType = res.versionType
    })
  },
}
</script>
