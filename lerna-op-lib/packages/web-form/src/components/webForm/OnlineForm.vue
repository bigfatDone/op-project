<template>
  <div name="online-form" v-form>
    <ht-runtime-template
      v-if="!loadedFail"
      ref="onlineForm"
      :data="data"
      :permission="permission"
      :isView="isView"
      :isPrint="isPrint"
      :nodeId="nodeId"
      :customerParams="customerParams"
      :formEventHandler="formEventHandler"
      @loadSuccess="loadSuccess"
      @click.native="handleFormClick"
      class="online-form-wrap form-table__wrap"
    />
    <div class="loaded-fail__div" v-if="loadedFail">表单加载失败,可能是表单配置发生了变化,请联系管理员...</div>
  </div>
</template>
<script>
// 基础组件
import VRuntimeTemplate from '@/components/vRuntimeTemplate/index'
import EipInput from '../../../packages/EipInput/index'
import EipCheckbox from '../../../packages/EipCheckbox/index'
import EipSelect from '../../../packages/EipSelect/index'
import EipShopSelector from '../../../packages/EipShopSelector/index'
import EipRadio from '../../../packages/EipRadio/index'
import EipTextarea from '../../../packages/EipTextarea/index'
import EipFont from '../../../packages/EipFont/index'
import EipAutocomplete from '../../../packages/EipAutocomplete/index'
import EipButton from '../../../packages/EipButton/index'
import EipSwitch from '../../../packages/EipSwitch/index'
import EipRealtimeInput from '../../../packages/EipRealtimeInput/index'
import EipRealtimeTextarea from '../../../packages/EipRealtimeTextarea/index'
import EipStep from '../../../packages/EipStep/index'
import EipDivider from '../../../packages/EipDivider/index'
import EipFontUeditor from '../../../packages/EipFontUeditor/index'
// import EipQrcode from '@/components/eipControl/EipQrcode.vue'
// import EipSubtableBackfill from '../../../packages/EipSubtableBackfill/index'

// 选择器组件
import EipUserSelector from '../../../packages/EipUserSelector/index'
import EipOrgRightSelector from '../../../packages/EipOrgRightSelector/index'
import EipDepartmentSelector from '../../../packages/EipDepartmentSelector/index'
import EipIframe from '../../../packages/EipIframe/index'

// 布局layout
import EipTabs from '../../../packages/EipTabs/index'
import EipSubPagination from '../../../packages/EipSubPagination/index'
import EipSubImportDialog from '../../../packages/EipSubImportDialog/index'
import EipSubExportDialog from '../../../packages/EipSubExportDialog/index'
import EipPaginationLayout from '../../../packages/EipPaginationLayout/index'
import EipPagination from '../../../packages/EipPagination/index'
import EipCollapse from '../../../packages/EipCollapse/index'
import EipPaginationSteps from '../../../packages/EipPaginationSteps/index'

import { EipDialogComp } from '../../../packages/EipDialog/index'
import EipSubDialog from '../../../packages/EipSubDialog/src/EipSubDialog.vue'
// import EipSunDialog from '../../../packages/EipSunDialog/index'
// import EipHotSubDialog from '../../../packages/EipHotSubDialog/index'

// TODO: 要更换查询数据的接口
import EipDate from '../../../packages/EipDate/index'
import EipTreeselect from '../../../packages/EipTreeselect/index'
import EipImg from '../../../packages/EipImg/index'
import EipAttachment from '../../../packages/EipAttachment/index'
import { EipCascaderComp } from '../../../packages/EipCascader/index'
import EipDic from '../../../packages/EipDic/index'
import EipFlowAttachments from '../../../packages/EipFlowAttachments/index'
import EipInstanceSelector from '../../../packages/EipInstanceSelector/index'
import EipRecordInstanceSelector from '../../../packages/EipRecordInstanceSelector/index' // TODO: 除了要更换接口，还需要更换《查看实例详情》路由
import EipSpecialApprovalOrderSelector from '../../../packages/EipSpecialApprovalOrderSelector/index'
import EipOrgAreaSelector from '../../../packages/EipOrgAreaSelector/index'
import EipRegion from '../../../packages/EipRegionSelector/index'
// TODO: 需要增加配置的组件
import EipViewer from '../../../packages/EipViewer/index'
import EipRelFlow from '../../../packages/EipRelFlow/index'
import EipTag from '../../../packages/EipTag/index'
// import EipMap from '../../../packages/EipMap/index'

import { isIOS } from '@/helper/env'
import SubPagination from '../../bus/SubPagination'
import CustomEvent from '../../bus/CustomEvent'
import { getRuleDataByForm } from '../../core/rule'
import Vue from 'vue'
Vue.use(EipRecordInstanceSelector)
Vue.use(EipSpecialApprovalOrderSelector)
Vue.use(EipOrgAreaSelector)
const EipDialog = EipDialogComp()
const EipCascader = EipCascaderComp()
export default {
  name: 'online-form',
  props: [
    'html',
    'data',
    'permission',
    'isView',
    'isPrint',
    'initFillData',
    'flowKey',
    'formId',
    'isLook',
    'nodeId',
    'customerParams',
    'formEventHandler',
  ],
  data() {
    return {
      loadedFail: false, //表单加载html是否失败
      subBackfill: new Map(),
      hotTableFillback: String,
    }
  },
  created() {
    this.init()
  },
  mounted() {
    this.handleResize()
    window.addEventListener('resize', this.handleResize)
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize)
  },
  watch: {
    data: {
      handler: function (newVal, oldValue) {
        this.$root.$emit('updateData', newVal)
      },
      deep: true,
      immediate: true,
    },
    html: function (newVal) {
      if (newVal) {
        this.init()
      }
    },
    hotTableFillback: function (newVal) {
      if (newVal) {
        let newValArray = newVal.split('_timestamp_')
        let boPathArray = newValArray[0].split('.')
        let hotTableRef = 'hottable.' + boPathArray[0] + '.' + boPathArray[1]
        let subBo = this.data[boPathArray[0]][boPathArray[1]]
        this.$refs.onlineForm.$refs[hotTableRef].fillbackHotTableData(subBo)
      }
    },
  },
  methods: {
    // 监听页面宽度，如果小于800px，则将所有formItemList增加一个class: small-view
    handleResize() {
      // 找出所有el-form-item ht-form-item el-form-item--small  ht-form-item-colon的元素
      const formItemList = document.querySelectorAll(
        '.el-form-item, .ht-form-item, .el-form-item--small, .ht-form-item-colon'
      )
      // 如果页面宽度小于800px，则将所有formItemList增加一个class: small-view
      // 这里的判断可能要拿当前onlineForm的宽度来判断
      const onlineForm = document.querySelector('.online-form-wrap')
      if (onlineForm.offsetWidth < 800) {
        for (const formItem of formItemList) {
          formItem.classList.add('small-view')
        }
      } else {
        for (const formItem of formItemList) {
          formItem.classList.remove('small-view')
          formItem.classList.add('print-iframe-view')
        }
      }
    },
    handleFormClick(event) {
      const target = event.target
      if (isIOS()) {
        let hasClass = false
        let _classList = target.classList || []
        for (let className of _classList) {
          if (className === 'el-tooltip') {
            hasClass = true
          }
        }
        if (!hasClass) {
          const tooltipsNodeList = document.querySelectorAll('[role=tooltip]')
          const length = tooltipsNodeList.length
          if (length > 0) {
            tooltipsNodeList[length - 1].style.display = 'none'
          }
        }
      }
    },

    loadSuccess(res) {
      this.$emit('loadSuccess', res)
      this.$nextTick(() => {
        getRuleDataByForm(this.data)
      })
    },
    init() {
      let initFillData = this.initFillData
      let permission = this.permission
      Vue.component('ht-runtime-template', {
        name: 'ht-runtime-template',
        props: ['html', 'data', 'permission', 'isView', 'isPrint', 'nodeId', 'customerParams', 'formEventHandler'],
        template: this.html,
        data() {
          return {
            left_image: '',
            right_image: '',
            transitionIndex: -1,
            curTabIndex: 'tabe_check_0',
            errMesg: '',
            fillOrg: {},
            fillOrgConfMap: {},
          }
        },
        computed: {
          // 子表前端分页过滤器
          pagingSubData() {
            const me = this
            return function (datapath) {
              // 通过子表数据路径获取分页数据
              return SubPagination.pagingByPath(datapath, me)
            }
          },
        },
        mounted() {
          // 如果当前表单的element为Comment说明表单加载失败了。
          if (this.$el && this.$el.constructor == Comment) {
            this.$parent.loadedFail = true
          }
          CustomEvent.$on('formEvent', params => {
            if (this.formEventHandler) {
              this.formEventHandler(params)
            }
          })
          this.$validator = this.$root.$validator
          if (this.permission.table) {
            for (let subTableName in this.permission.table) {
              if (this.permission.table[subTableName].required) {
                this.addSubTableByName(subTableName)
              }
            }
          }
          this.$emit('loadSuccess', true)
          //初始化handsontable数据
          if (this.data) {
            const formId = this.formId
            let _this = this
            if (!formId) {
              this.toInitTemolateData(initFillData)
            } else {
              const loading = this.$loading({
                lock: true,
                text: '正在获取初始化信息...',
                spinner: 'el-icon-loading',
                background: 'rgba(0, 0, 0, 0.7)',
              })
              this.$http.get('${form}/form/form/v1/previewDesignVue?formId=' + formId).then(
                resp => {
                  if (resp.data) {
                    const formData = resp.data.data
                    for (const key in formData) {
                      if (formData.hasOwnProperty(key)) {
                        if (!_this.data[key]) {
                          _this.data[key] = formData[key]
                        }
                      }
                    }
                    loading.close()
                    _this.toInitTemolateData(initFillData)
                  } else {
                    loading.close()
                    _this.toInitTemolateData(initFillData)
                  }
                },
                () => {
                  loading.close()
                  _this.toInitTemolateData(initFillData)
                }
              )
            }
          }
          if (this.isPrint) {
            this.printDetail()
          }
        },
        //改v-runtime-template.es.js的源码，或者改v-runtime-template的版本改成1.5.2
        methods: {
          getPagationPage(path, index) {
            const pagation = window.__SUB_PAGINATION__.getPagingObj(path)
            if (pagation) {
              return index + pagation.pageSize * (pagation.currentPage - 1)
            } else {
              return index
            }
          },
          // params: {type:"",inst: "",options: ""}
          eventEmit(params) {
            if (this.formEventHandler) {
              this.formEventHandler(params)
            }
          },
          toInitTemolateData(initFillData) {
            if (!this.data) {
              return
            }
            const formData = this.data
            let refs = this.$refs
            for (const def in formData) {
              if (formData.hasOwnProperty(def)) {
                const boDef = formData[def]
                for (const bo in boDef) {
                  if (boDef.hasOwnProperty(bo) && bo.indexOf('sub_') == 0) {
                    const ref = 'hottable.' + def + '.' + bo
                    if (refs[ref]) {
                      try {
                        refs[ref].fillbackHotTableData(formData[def][bo], permission)
                        if (initFillData) {
                          refs[ref].initTemplateData()
                        }
                      } catch (error) {
                        console.log(error)
                      }
                    }
                  }
                }
              }
            }
          },
          printDetail() {
            let a = document.getElementsByName('online-form')[0].innerHTML
            window.print()
            if (this.isPrint) {
              this.$router.go(-1)
            }
            setTimeout(function () {
              location.reload()
            }, 200)
          },
          async leaveTabVerify(activeName, oldActiveName) {
            let erritems = []
            let formElementAry = document.getElementsByName('online-form')
            let frmInst = formElementAry[0].__vue__
            let childrens = frmInst.$refs.onlineForm.$refs
            let result = await frmInst.$root.$validator.validateAll('custom-form')
            if (!result) {
              let curEl = childrens[oldActiveName].$el
              this.$validator.errors.items.forEach(item => {
                if (curEl.contains(document.getElementsByName(item.field)[0])) {
                  erritems.push(item)
                }
              })
            }
            //拼接提示消息
            let msg = ''
            for (let item of erritems) {
              let fieldLabel = ''
              if (item.field) {
                fieldLabel = item.field
              }
              if (item.field && item.field.indexOf('-') != -1) {
                fieldLabel = item.field.substr(item.field.indexOf('-') + 1)
              }
              msg += fieldLabel + ' ' + item.msg + '<br/>'
            }
            if (msg) {
              this.$notify.error({
                title: this.$t('common.errTip'),
                dangerouslyUseHTMLString: true,
                message: msg,
              })
              reject()
            }
          },
          //子表上移
          up(index, data) {
            if (index === 0) {
              this.$message({
                message: '已经是列表中第一位',
                type: 'warning',
              })
            } else {
              let temp = data[index - 1]
              this.$parent.loadedFail = true
              this.$set(data, index - 1, data[index])
              this.$set(data, index, temp)
              this.$parent.loadedFail = false
            }
          },
          //子表下移
          down(index, data) {
            if (index === data.length - 1) {
              this.$message({
                message: '已经是列表中最后一位',
                type: 'warning',
              })
            } else {
              this.isTransition = true
              let i = data[index + 1]
              this.$parent.loadedFail = true
              this.$set(data, index + 1, data[index])
              this.$set(data, index, i)
              this.$parent.loadedFail = false
            }
          },
          //子表复制数据
          copy(obj, item) {
            let newOne = JSON.parse(JSON.stringify(item))
            //把id置空以免走的修改方法
            if (newOne.id_) {
              delete newOne.id_
            }
            if (newOne.id) {
              delete newOne.id
            }
            if (newOne.sub_row_readonly) {
              delete newOne.sub_row_readonly
            }
            // newOne.sub_guid = this.guid()
            obj.push(newOne)
          },
          //子表默认值回填
          addSubTab(subTabPath) {
            let pathArr = subTabPath.split('.')
            if (pathArr.length < 3) {
              this.$message({
                message: '子表路径有误',
                type: 'warning',
              })
            } else {
              let subTabName = pathArr[2].replace('sub_', '')
              let subInitData = this.data[pathArr[1]].initData[subTabName] || {}
              //判断当前子表是否存有回显值
              if (this.$parent.subBackfill && this.$parent.subBackfill.has(subTabPath)) {
                //this.data[pathArr[1]][pathArr[2]].push(this.$parent.subBackfill.get(subTabPath));
                subInitData = this.$parent.subBackfill.get(subTabPath)
              }
              //把数组里面的值为 null 转换为空字符串
              // let str = JSON.stringify(subInitData).replace(/null/g, '""')
              let str = JSON.stringify(subInitData)
              let subData = JSON.parse(str)
              for (var key in subData) {
                //点添加时判断要新增子表记录中的孙表是否有值
                if (key.indexOf('sub_') == 0 && subData[key].length > 0) {
                  subData[key] = [] //有则清空
                }
                // //点添加时判断要新增子表记录中的字段是否有值
                // if(subData[key]){
                //     subData[key] = "";//有则清空
                // }
              }
              let fillObj = this.toFillOrg(pathArr[1] + '.' + pathArr[2], subData)
              // fillObj.sub_guid = this.guid()
              // const newVal = [...this.data[pathArr[1]][pathArr[2]]]
              // newVal.push(fillObj)
              // this.$set(this.data[pathArr[1]], pathArr[2], newVal)
              this.data[pathArr[1]][pathArr[2]].push(fillObj)
            }
          },
          guid() {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
              var r = (Math.random() * 16) | 0,
                v = c == 'x' ? r : (r & 0x3) | 0x8
              return v.toString(16)
            })
          },
          //孙表默认值回填
          addSunTab(subTabPath, subIndex) {
            let pathArr = subTabPath.split('.')
            if (pathArr.length < 4) {
              this.$message({
                message: '孙表路径有误',
                type: 'warning',
              })
            } else {
              let subTabName = pathArr[2].replace('sub_', '')
              let sunTabName = pathArr[3].replace('sub_', '')
              let subTable = this.data[pathArr[1]][pathArr[2]][subIndex]
              if (!subTable.hasOwnProperty(pathArr[3])) {
                this.$set(subTable, pathArr[3], new Array())
              }
              let subInitData = this.data[pathArr[1]].initData[subTabName].initData[sunTabName] || {}
              //判断当前孙表是否存有回显值
              if (this.$parent.subBackfill && this.$parent.subBackfill.has(subTabPath)) {
                //this.data[pathArr[1]][pathArr[2]].push(this.$parent.subBackfill.get(subTabPath));
                subInitData = this.$parent.subBackfill.get(subTabPath)
              }
              //把数组里面的值为 null 转换为空字符串
              let str = JSON.stringify(subInitData).replace(/null/g, '""')
              if (!this.data[pathArr[1]][pathArr[2]][subIndex][pathArr[3]]) {
                let key = [pathArr[3]]
                let value = new Array()
                this.data[pathArr[1]][pathArr[2]][subIndex][key] = value
              }
              let sunBodata = JSON.parse(str)
              // sunBodata.sub_guid = this.guid()
              this.data[pathArr[1]][pathArr[2]][subIndex][pathArr[3]].push(sunBodata)
              this.$forceUpdate() //迫使 Vue 实例重新渲染

              // this.permission.table[sunTabName].required = "false";
            }
          },
          addSubTableByName(subTableName) {
            for (let boAlias in this.data) {
              let subInitData = this.data[boAlias].initData[subTableName] || {}
              if (this.data[boAlias]['sub_' + subTableName] && this.data[boAlias]['sub_' + subTableName].length < 1) {
                this.data[boAlias]['sub_' + subTableName].push(JSON.parse(JSON.stringify(subInitData)))
                // 孙表必填 默认添加一条
                if (this.permission.table) {
                  for (let tableName in this.permission.table) {
                    if (this.permission.table[tableName].required) {
                      if (
                        this.data[boAlias]['sub_' + subTableName][0].hasOwnProperty('sub_' + tableName) &&
                        this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName] &&
                        this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName].length < 1
                      ) {
                        this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName].push(
                          JSON.parse(JSON.stringify(subInitData.initData[tableName]))
                        )
                      } else if (
                        this.data[boAlias]['sub_' + subTableName][0].hasOwnProperty('sub_' + tableName) &&
                        !this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName]
                      ) {
                        this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName] = []
                        this.data[boAlias]['sub_' + subTableName][0]['sub_' + tableName].push(
                          subInitData.initData[tableName]
                        )
                      }
                    }
                  }
                }
              }
            }
          },
          deleteRow(subTablePath, item) {
            let pathArr = subTablePath.split('.')
            if (pathArr.length < 2) {
              this.$message({
                message: '子表路径有误',
                type: 'warning',
              })
            } else {
              let subTabName = pathArr[1].replace('sub_', '')
              if (
                this.data[pathArr[0]][pathArr[1]].length == 1 &&
                (this.permission.table[subTabName].required == true ||
                  this.permission.table[subTabName].required == 'true')
              ) {
                this.$message({
                  message: '子表必填一条记录',
                  type: 'warning',
                })
                return
              }
              if (item.id) {
                Array.isArray(this.data.deleteIds)
                  ? this.data.deleteIds.push(item.id)
                  : (this.data.deleteIds = [item.id])
              }
              this.data[pathArr[0]][pathArr[1]].remove(item)
            }
          },
          deleteSunRow(subTablePath, item, subIndex) {
            let pathArr = subTablePath.split('.')
            if (pathArr.length < 3) {
              this.$message({
                message: '孙表路径有误',
                type: 'warning',
              })
            } else {
              let subTabName = pathArr[1].replace('sub_', '')
              let sunTabName = pathArr[2].replace('sub_', '')
              if (
                this.data[pathArr[0]][pathArr[1]][subIndex][pathArr[2]].length == 1 &&
                (this.permission.table[sunTabName].required == true ||
                  this.permission.table[subTabName].required == 'true')
              ) {
                this.$message({
                  message: '孙表必填一条记录',
                  type: 'warning',
                })
                return
              }
              this.data[pathArr[0]][pathArr[1]][subIndex][pathArr[2]].remove(item)
            }
          },
          clearAll(subTablePath, isHot, index) {
            this.$confirm('是否清空数据？').then(() => {
              let pathArr = subTablePath.split('.')
              if (pathArr.length < 2) {
                this.$message({
                  message: '子表路径有误',
                  type: 'warning',
                })
                //孙表
              } else if ((index || index === 0) && pathArr.length == 3) {
                this.data[pathArr[0]][pathArr[1]][index][pathArr[2]].empty()
              } else {
                const subTabName = pathArr[1].replace('sub_', '')
                if (
                  this.data[pathArr[0]][pathArr[1]].length == 1 &&
                  (this.permission.table[subTabName].required == true ||
                    this.permission.table[subTabName].required == 'true')
                ) {
                  this.$message({
                    message: '子表必填一条记录',
                    type: 'warning',
                  })
                  return
                }
                if (!Array.isArray(this.data.deleteIds)) {
                  this.data.deleteIds = []
                }
                // 删除的子表ids
                this.data[pathArr[0]][pathArr[1]].forEach(item => {
                  if (item.id) {
                    this.data.deleteIds.push(item.id)
                  }
                })
                this.data[pathArr[0]][pathArr[1]].empty()
                if (isHot) {
                  const hotTableRef = 'hottable.' + subTablePath
                  this.$refs[hotTableRef].fillbackHotTableData(null)
                }
                SubPagination.set(`data.${subTablePath}`, {
                  rows: this.data[pathArr[0]][pathArr[1]],
                  currentPage: 1,
                  pageSize: 10,
                })
              }
            })
          },
          addInitTemplateData(subTablePath) {
            const hotTableRef = 'hottable.' + subTablePath
            this.$refs[hotTableRef].toAddInitTemplateData()
          },
          mergeCellRefresh(subTablePath) {
            const hotTableRef = 'hottable.' + subTablePath
            this.$refs[hotTableRef].mergeCellRefresh()
          },
          execCellMathExp(subTablePath) {
            const hotTableRef = 'hottable.' + subTablePath
            this.$refs[hotTableRef].execCellMathExp()
          },
          execCrossMapping(subTablePath) {
            const hotTableRef = 'hottable.' + subTablePath
            this.$refs[hotTableRef].execCrossMapping()
          },
          getHotTableData(subTablePath) {
            const hotTableRef = 'hottable.' + subTablePath
            this.$refs[hotTableRef].getHotTableData()
          },
          //点击分页校验按钮触发事件
          nextStepClick(isCheck, index, way) {
            let childrens = this.$refs.onlineForm.$children[0].$refs
            let nextIndex = way == 'back' ? index - 1 : index + 1
            //进入下一个页签并且需要校验当前页签。则进行校验
            if (way == 'next' && isCheck == 'y') {
              this.$validator.validateAll('custom-form').then(result => {
                let curTabHasError = false
                if (!result) {
                  let curEl = childrens['next_step_check_' + index].$el
                  this.$validator.errors.items.forEach(item => {
                    if (curEl.contains(document.getElementsByName(item.field)[0])) {
                      curTabHasError = true
                      return
                    }
                  })
                }
                if (result || !curTabHasError) {
                  childrens.el_table_check.currentName = nextIndex + ''
                  var childrensArray = Object.getOwnPropertyNames(childrens)
                  childrensArray.remove('collapse')
                  if (index == childrensArray.length - 3 && way == 'next') {
                    this.$root.$emit('startFlowBtnChange', true)
                  }
                }
              })
            } else {
              childrens.el_table_check.currentName = nextIndex + ''
              var childrensArray = Object.getOwnPropertyNames(childrens)
              childrensArray.remove('collapse')
              if (index == childrensArray.length - 3 && way == 'next') {
                this.$root.$emit('startFlowBtnChange', true)
              }
            }
          },
          toFillOrg(path, row) {
            const fillOrgConf = this.fillOrgConfMap[path]
            let fillObj = {}
            if (fillOrgConf && this.fillOrg) {
              if (fillOrgConf.name) {
                const namePath = fillOrgConf.name.split('.')
                fillObj[namePath[namePath.length - 1]] = this.fillOrg.name
              }
              if (fillOrgConf.id) {
                const idPath = fillOrgConf.id.split('.')
                fillObj[idPath[idPath.length - 1]] = this.fillOrg.id
              }
              if (fillOrgConf.code) {
                const codePath = fillOrgConf.code.split('.')
                fillObj[codePath[codePath.length - 1]] = this.fillOrg.code
              }
              if (fillOrgConf.instId) {
                const instIdPath = fillOrgConf.instId.split('.')
                fillObj[instIdPath[instIdPath.length - 1]] = this.$parent.$parent.instId
                  ? this.$parent.$parent.instId
                  : ''
              }
              return { ...row, ...fillObj }
            }
            return row
          },
          initFill(path, conf) {
            //收集自动回填信息
            if (path && conf) {
              try {
                const confJson = this.fillOrgConfMap[path] ? this.fillOrgConfMap[path] : JSON.parse(conf)
                if (confJson.id || confJson.code || confJson.name || confJson.instId) {
                  this.fillOrgConfMap[path] = confJson
                  this.initFirstFill(path, confJson)
                }
              } catch (error) {
                console.error(error)
              }
            }
          },
          initFirstFill(path, conf) {
            //处理第一行的回填
            const paths = path.split('.')
            if (this.data[paths[0]][paths[1]] && this.data[paths[0]][paths[1]].length == 1 && this.fillOrg.id) {
              if (conf.id) {
                const idPath = conf.id.split('.')
                if (!this.data[paths[0]][paths[1]][0][idPath[2]]) {
                  this.data[paths[0]][paths[1]][0][idPath[2]] = this.fillOrg.id
                  if (conf.code) {
                    const codePath = conf.code.split('.')
                    if (!this.data[paths[0]][paths[1]][0][codePath[2]]) {
                      this.data[paths[0]][paths[1]][0][codePath[2]] = this.fillOrg.code
                    }
                  }
                  if (conf.name) {
                    const namePath = conf.name.split('.')
                    if (!this.data[paths[0]][paths[1]][0][namePath[2]]) {
                      this.data[paths[0]][paths[1]][0][namePath[2]] = this.fillOrg.name
                    }
                  }
                }
              }
              if (conf.instId) {
                const instIdPath = conf.instId.split('.')
                if (!this.data[paths[0]][paths[1]][0][instIdPath[2]]) {
                  this.data[paths[0]][paths[1]][0][instIdPath[2]] = this.$parent.$parent.instId
                    ? this.$parent.$parent.instId
                    : ''
                }
              }
            }
          },
          isShowAddButton(path, maxRow, subIndex) {
            if (maxRow === 0) return false
            let pathArr = path.split('.')
            if (subIndex >= 0) {
              if (pathArr.length < 4) {
                this.$message({
                  message: '子表路径有误',
                  type: 'warning',
                })
              } else {
                let data = this.data[pathArr[1]][pathArr[2]][subIndex][pathArr[3]]
                return data.length >= maxRow
              }
            } else {
              if (pathArr.length < 3) {
                this.$message({
                  message: '子表路径有误',
                  type: 'warning',
                })
              } else {
                let data = this.data[pathArr[1]][pathArr[2]]
                return data.length >= maxRow
              }
            }
            return false
          },
        },
        components: {
          // TODO: 待开发组件
          // EipSubtableBackfill,
          // EipQrcode
          // EipSignature,
          EipFontUeditor,

          // HtLabel,
          // HtGangedSelect,
          // HtDigital,
          // HtCurrency,
          // HtInputAutocomplete,
          // HtTreeselect,
          // HtCascader,
          // HtTree,
          // HtFile,

          VRuntimeTemplate,
          EipInput,
          EipCheckbox,
          EipSelect,
          EipShopSelector,
          EipOrgRightSelector,
          EipUserSelector,
          EipDepartmentSelector,
          EipIframe,
          EipCascader,
          EipRegion,
          // EipDemensionSelector,
          // EipJobSelector,
          // EipOrgSelector,
          // EipPostSelector,
          // EipRoleSelector,
          EipRadio,
          EipTextarea,
          EipFont,
          EipButton,
          EipDate,
          EipImg,
          EipViewer,
          EipSwitch,
          EipRelFlow,
          EipDialog,
          EipSubDialog,
          // EipSunDialog,
          EipTag,
          EipRealtimeInput,
          EipRealtimeTextarea,
          EipStep,
          EipAttachment,
          EipDic,
          EipFlowAttachments,
          EipInstanceSelector,
          EipAutocomplete,
          EipTreeselect,
          // EipMap,
          // EipHotSubDialog,
          EipDivider,
          // layout
          EipTabs,
          EipSubPagination,
          EipSubImportDialog,
          EipSubExportDialog,
          EipPaginationLayout,
          EipPagination,
          EipCollapse,
          EipPaginationSteps,
        },
        beforeDestroy() {
          CustomEvent.$off('formEvent')
        },
      })
    },
  },
}
</script>
<style lang="scss">
.small-view {
  width: 100% !important;
}
.inputs.ht-component {
  display: inline-block;
  position: relative;
}
.transition {
  outline: 1px dotted #85a5ff;
  outline-width: 2px;
  outline-offset: -1px;
}
.el-tabs--border-card {
  border: 1px solid #ebeef5;
  -webkit-box-shadow: none;
  box-shadow: none;
}

.tabcheck_btn {
  text-align: right;
  padding-top: 20px;
}
.loaded-fail__div {
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
}
.main-table {
  border-collapse: separate;
  margin-bottom: 20px;
  tr > td {
    &:empty {
      border: none !important;
    }
  }
}
@media print {
  .printHide {
    display: none;
  }
  // .form-table{
  //   border: none;
  // }
  // .main-title {
  //   min-width: 130px;
  // }
  .main-field {
    line-height: 1.5 !important;
  }
  .el-main {
    padding: 0px !important;
  }
  .sub-table-header ::v-deep th {
    min-width: 110px !important;
  }
  colgroup {
    display: none !important;
  }
  .el-table__header {
    width: 100% !important;
  }
  .el-table__body {
    width: 100% !important;
  }
  .el-table_1_column_1 {
    width: 60px !important;
  }
  .el-table_1_column_3 {
    width: 100px !important;
  }
  .el-table_1_column_4 {
    width: 100px !important;
  }
  .el-table_1_column_5 {
    display: none !important;
  }
  .gutter {
    display: none !important;
  }
  .form-table {
    border: 1px solid rgb(238, 235, 235) !important;
    // border-left: 1px solid rgb(238, 235, 235) !important;
  }
  .form-table > tbody > tr > th,
  .form-table > tbody > tr > td,
  .form-table > tfoot > tr > td,
  .form-table > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
    // border-bottom: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table__header {
    border: 1px solid rgb(238, 235, 235) !important;
    // border-left: 1px solid rgb(238, 235, 235) !important;
    // border-right: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table__header > tbody > tr > th,
  .el-table__header > tbody > tr > td,
  .el-table__header > tfoot > tr > td,
  .el-table__header > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  // .el-table__body {
  //   border-left: 1px solid rgb(238, 235, 235) !important;
  //   border-right: 1px solid rgb(238, 235, 235) !important;
  // }
  .el-table__body > tbody > tr > th,
  .el-table__body > tbody > tr > td,
  .el-table__body > tfoot > tr > td,
  .el-table__body > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  //  .el-table--group, .el-table--border {
  //   border-top: none;
  // }
  // .el-table--border th, .el-table--border td{
  //   border-right: 1px solid rgb(238, 235, 235) !important;
  // }
  .el-table th.is-leaf,
  .el-table td {
    border-bottom: 1px solid rgb(238, 235, 235) !important;
  }
}
.main-title {
  word-break: break-all;
  text-align: right;
  font-weight: 100;
  color: #545252;
  font-size: 12px;
  padding: 0px 10px !important;
  font-weight: bold;
  line-height: 28px;
}
.main-field {
  padding: 10px;
  line-height: 0;
  .unit {
    display: inline-block;
    // margin-top: 16px;
  }
}
.online-form-wrap {
  [name='online-form'] .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100%;
  }
  .el-input {
    width: 100% !important;
  }
  .amap-page-container {
    .amap-toolbar,
    .amap-geolocation-con,
    .amap-scalecontrol,
    .amap-logo,
    .amap-copyright {
      z-index: 1 !important;
    }
  }

  // .input_wrap{
  //   display: flex;
  //   flex-direction: row;
  //   /deep/.ht_inputs{
  //     width: 80% !important;
  //   }

  // }
}
.el-tooltip__popper {
  p {
    width: 300px;
  }
}
.xh_table tfoot td:empty {
  padding: 0 !important;
  border: none !important;
}
.online-form-wrap {
  .table_layout_wrap,
  .xh_table,
  .grandson_table_wrap {
    overflow: auto;
  }
}
.inputs {
  .file-list__wrap {
    padding-left: 0;
    .file-item {
      .file-icon,
      .file-close__icon {
        padding-top: 11px;
      }
    }
  }
}
.form-table__wrap {
  .form-table > thead > tr > th:last-child {
    min-width: 90px !important;
  }
}
.inputs {
  .edui-default .edui-editor {
    border: none;
  }
}
// 规则
.op-check-rule__error-message {
  color: red;
  padding-left: 4%;
  margin-top: 1em;
  margin-bottom: 4px;
  i {
    font-size: 16px;
    vertical-align: middle;
  }
  span {
    padding-left: 6px;
    vertical-align: middle;
  }
}
.op-check-rule__error-mask,
.op-check-diff__error-mask {
  position: absolute;
  width: 100%;
  background-color: rgba(255, 81, 0, 0.2);
  height: calc(100% + 10px);
  top: -10px;
  left: 2%;
  z-index: -1;
  border: 1px dashed orange;
}

.op-check-rule__condition {
  position: absolute;
  width: 100%;
  background-color: rgba(229, 198, 24, 0.2);
  height: calc(100% + 10px);
  top: -10px;
  left: 2%;
  z-index: -1;
  border: 1px dashed orange;
  padding-bottom: 4px;
}
</style>
<style lang="scss" scoped>
::v-deep {
  .el-form-item--small.el-form-item {
    margin-top: 6px !important;
    margin-bottom: 6px !important;
  }
}
</style>
