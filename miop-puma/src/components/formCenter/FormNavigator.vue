<template>
  <div class="navbar-default box-shadow flex">
    <el-page-header @back="$emit('close-dialog')">
      <template v-slot:content> {{ clientName }}表单设计({{ formData.name }}) </template>
    </el-page-header>
    <span>
      <el-button @click="relatedFormModule" v-if="formId && !isVersion && !isModule">关联表单模块</el-button>
      <el-button @click="previewJSON">配置JSON</el-button>
      <el-button icon="icon-technology" v-if="formId && !isVersion && !isModule" @click="includdingFile('html')"
        >表单html</el-button
      >
      <el-button icon="icon-technology" v-if="formId && !isModule" @click="includdingFile('diyjs')">引入脚本</el-button>
      <el-button type="primary" @click="save(getPostData())">保存并生效</el-button>
      <!-- <el-button @click="newVersion" v-if="formId">发布新版</el-button> -->
      <el-button v-if="formId && !isModule" @click="previewForm()">
        <el-tooltip content="先(保存|发布)再预览"> <i class="icon-question" style="margin-right: 8px" /> </el-tooltip
        >预览
      </el-button>
    </span>

    <!-- 脚本配置 -->
    <el-dialog title="引入脚本" :visible.sync="dialogDiyjs" append-to-body :close-on-click-modal="false" fullscreen>
      <el-form ref="form" label-width="80px">
        <el-row class="relative">
          <el-col :span="8">
            <div class="mb-2">
              <el-button @click="dialogHtml = true">查看html</el-button>
            </div>
            <BoDataSelectTree :boDefData="boDefData">
              <template v-slot:expand="{ expand: { data, node } }">
                <span class="text-right w-full" v-if="data.nodeType === 'field'">
                  <el-button type="text" @click="addFieldData(data, node)">数据</el-button>
                  <el-button type="text" @click="addFieldPermission(data, node)">权限</el-button>
                </span>
              </template>
            </BoDataSelectTree>
            <DiyJsFunction height="25vh" @node-click="addFunction"></DiyJsFunction>
          </el-col>
          <el-col :span="16" style="height: 80vh" class="py-1">
            <div class="text-commonRed">
              编辑的脚本内容会直接填充到【script】里面；如需使用到表单BO数据例：data.实体表名.实体表字段
            </div>
            <div style="height: 80vh">
              <MonacoEditor
                language="javascript"
                v-model="includeFiles.diyJs"
                :extra-lib="extraLibStr"
                ref="codeEditor"
              ></MonacoEditor>
            </div>
          </el-col>
        </el-row>
      </el-form>

      <div slot="footer" class="text-center">
        <el-button type="primary" @click="includeFilesOk">确 定</el-button>
        <el-button
          @click="
            dialogDiyjs = false
            includeFiles.diyJs = ''
          "
          >取 消</el-button
        >
      </div>
    </el-dialog>

    <!-- 配置template -->
    <el-dialog title="表单html" :visible.sync="dialogHtml" append-to-body :close-on-click-modal="false" fullscreen>
      <el-row class="relative">
        <el-col :span="24">
          <div style="height: 82vh">
            <MonacoEditor language="html" v-model="formHtml"></MonacoEditor>
          </div>
        </el-col>
      </el-row>
      <div slot="footer" class="text-center">
        <el-button type="primary" @click="includeFilesOk">确 定</el-button>
        <el-button @click="dialogHtml = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import controlsApi from '@/components/formCenter/controlsConfig'
import MonacoEditor from '@/components/common/MonocoEditor'
import { setPermissionPath } from './hander/setPermissionPath'
import BoDataSelectTree from '@/components/formCenter/compoments/BoDataSelectTree.vue'
import UpdateConfigJSON from './compoments/UpdateConfigJSON/index'
import RelatedFormModuleList from './compoments/RelatedFormModuleList/index'
import DiyJsFunction from './compoments/DiyJsFunction/index.vue'
import handleBoDataType from '@/components/common/MonocoEditor/codeCompletion/handler/bo-data-type'
import {
  handlePermissionType,
  handleTableControlPermissionType,
} from '@/components/common/MonocoEditor/codeCompletion/handler/permission-type'

import { Base64 } from 'js-base64'
import formCenterApi from '@/api/formCenter'
export default {
  components: {
    MonacoEditor,
    BoDataSelectTree,
    DiyJsFunction,
  },
  props: ['widgetForm', 'formData', 'formId', 'formKey', 'versionId', 'boDefData', 'isVersion', 'isModule'],
  data() {
    return {
      dialogDiyjs: false,
      dialogHtml: false,
      formHtml: '',
      includeFiles: { diyFile: '', diyCss: '', diyJs: '' }, //引入脚本和样式对象
      btnActions: '',
      configJSONStr: '',
      extraLibStr: '',
    }
  },
  computed: {
    clientName() {
      return this.formData.formType.toLocaleUpperCase() == 'PC' ? 'PC端' : '移动端'
    },
  },
  watch: {
    boDefData: {
      handler(val) {
        if (val) {
          const dataTypeStr = handleBoDataType(this.boDefData.children)
          const permissionStr = handlePermissionType(this.boDefData.children)
          const tablePermissionStr = handleTableControlPermissionType(this.boDefData.children)
          this.extraLibStr = [dataTypeStr, permissionStr, tablePermissionStr].join('\n')
        }
      },
      deep: true,
    },
  },
  methods: {
    //布局字段中嵌入了布局字段的情况
    isSave(list) {
      //不需要绑定表单属性的控件
      let ctrlTypeList = [
        'grid',
        'text',
        'accordion',
        'tab',
        'immediate-single',
        'immediate-textarea',
        'image',
        'iframe',
      ]
      for (let i = 0; i < list.length; i++) {
        if (list[i].ctrlType == 'grid' || list[i].ctrlType == 'accordion' || list[i].ctrlType == 'tab') {
          for (let j = 0; j < list[i].columns.length; j++) {
            if (list[i].columns[j].list.length > 0) {
              for (let k = 0; k < list[i].columns[j].list.length; k++) {
                if (
                  list[i].columns[j].list[k].name == '' &&
                  ctrlTypeList.indexOf(list[i].columns[j].list[k].ctrlType) == -1
                ) {
                  this.$message.error(
                    '【' + list[i].desc + '中的' + list[i].columns[j].list[k].desc + '】未绑定表单属性'
                  )
                  return
                }
              }
            }
          }
        }
      }
    },
    // 关联表单模块
    relatedFormModule() {
      RelatedFormModuleList().then(async (res) => {
        let params = {
          cmdList: [],
        }
        res.forEach((item) => {
          let content = JSON.parse(item.content)
          this.widgetForm.list.push({ ...content.list[0], formModuleKey: item.moduleKey })
          params.cmdList.push({
            formKey: this.formData.formKey,
            formVersion: this.versionId,
            formModuleKey: item.moduleKey,
          })
        })
        await formCenterApi.saveOrUpdateModuleForm(params)
        this.save(this.getPostData())
      })
    },
    // 预览配置json
    previewJSON() {
      this.configJSONStr = this.getPostData().bpmFormDef.expand
      UpdateConfigJSON({
        configJSON: this.configJSONStr,
        name: `${this.formData.name}_${this.versionId}`,
      }).then((json) => {
        this.$set(this.widgetForm, 'list', JSON.parse(json).list)
        this.$message.success('配置json更新成功')
      })
    },
    getPostData() {
      if (this.widgetForm.list.length == 0) {
        this.$message.error('请拖拽表单控件')
        return
      }
      // 表单模块
      if (this.isModule) {
        this.widgetForm.list[0].formModuleKey = this.formKey
      }
      //不需要绑定表单属性的控件
      let ctrlTypeList = [
        'flex',
        'grid',
        'text',
        'accordion',
        'tab',
        'immediate-single',
        'immediate-textarea',
        'image',
        'iframe',
        'amap',
        'dataView',
        'table',
      ]
      let amap = 0
      for (let i = 0; i < this.widgetForm.list.length; i++) {
        if (this.widgetForm.list[i].ctrlType == 'amap') {
          amap++
          if (amap > 1) {
            this.$message({
              type: 'error',
              message: '表单中只能存在一个地图控件!',
            })
            return
          }
        }
        if (
          this.widgetForm.list[i].ctrlType == 'grid' ||
          this.widgetForm.list[i].ctrlType == 'accordion' ||
          this.widgetForm.list[i].ctrlType == 'tab'
        ) {
          for (let j = 0; j < this.widgetForm.list[i].columns.length; j++) {
            if (this.widgetForm.list[i].columns[j].span.length > 20) {
              this.$message({
                message: 'tab布局控件第' + (j + 1) + '个标签配置项字符长度超出20！',
                type: 'error',
              })
              return
            }
            if (this.widgetForm.list[i].columns[j].list.length > 0) {
              for (let k = 0; k < this.widgetForm.list[i].columns[j].list.length; k++) {
                if (this.widgetForm.list[i].columns[j].list[k].ctrlType == 'amap') {
                  amap++
                  if (amap > 1) {
                    this.widgetForm.list[i].columns[j].list.splice(k, 1)
                    this.$message({
                      type: 'error',
                      message: '已存在高德地图控件!',
                    })
                    return
                  }
                }
                //判断布局字段中是否嵌入了布局字段
                if (
                  this.widgetForm.list[i].columns[j].list[k].name == '' &&
                  (this.widgetForm.list[i].columns[j].list[k].ctrlType == 'grid' ||
                    this.widgetForm.list[i].columns[j].list[k].ctrlType == 'accordion' ||
                    this.widgetForm.list[i].columns[j].list[k].ctrlType == 'tab')
                ) {
                  let flag = this.isSave(this.widgetForm.list[i].columns[j].list) //布局字段中嵌入了布局字段
                  if (flag) {
                    return
                  }
                } else if (
                  this.widgetForm.list[i].columns[j].list[k].name == '' &&
                  ctrlTypeList.indexOf(this.widgetForm.list[i].columns[j].list[k].ctrlType) == -1 &&
                  !this.widgetForm.list[i].columns[j].list[k].options.noBindModel
                ) {
                  this.$message.error(
                    '【' +
                      this.widgetForm.list[i].desc +
                      '中的' +
                      this.widgetForm.list[i].columns[j].list[k].desc +
                      '】未绑定属性值'
                  )
                  return
                }
              }
            }
          }
        }
      }
      let resp = this.judgeWidgetFormList(this.widgetForm.list)
      if (resp) {
        const formDef = {
          expand: JSON.stringify(this.widgetForm),
          rev: this.formData.rev,
        }
        formDef.name = this.formData.name
        formDef.key = this.formData.formKey
        formDef.type = this.formData.typeName
        formDef.typeId = this.formData.typeId
        if (this.formData.defId) {
          formDef.id = this.formData.defId
        }
        let bpmFormVo = {
          bpmFormDef: formDef,
          bpmForm: this.formData,
        }
        if (this.newVersionConfig) {
          bpmFormVo.newForm = 'newForm'
        }
        return bpmFormVo
      }
    },
    async newVersion() {
      let bpmFormVo = this.getPostData()
      bpmFormVo.newForm = 'newForm'
      const _loading = this.$loading()
      try {
        const saveData = await this.save(bpmFormVo)
        if (saveData) {
          await formCenterApi.pushlishForm(saveData.id)
          this.$message.success('发布成功')
        }
        _loading.close()
      } catch (error) {
        _loading.close()
      }
    },
    async save(params) {
      if (params) {
        const { bpmForm, bpmFormDef } = params
        // const a = setPermissionPath(JSON.parse(bpmFormDef.expand))
        // const b = JSON.parse(a)
        const _params = {
          appCode: bpmForm.appCode,
          category: bpmForm.category,
          bizDefinitionIdList: bpmForm.bizDefinitionIdList,
          content: setPermissionPath(JSON.parse(bpmFormDef.expand)),
          description: bpmForm.name,
          formKey: bpmForm.formKey,
          name: bpmForm.name,
        }
        const _loading = this.$loading()
        try {
          let res
          if (this.isModule) {
            _params.moduleKey = bpmForm.formKey
            // 表单模块设计
            if (bpmForm.id) {
              _params.id = bpmForm.id
              _params.version = this.versionId
              _params.clientType = bpmForm.formType.toLocaleUpperCase()
              res = await formCenterApi.modifyFormFormModule(_params)
              this.$message.success('表单保存成功')
            } else {
              await formCenterApi.createFormFormModule(_params)
              this.$message.success('新增成功')
            }
          } else {
            // 表单设计
            if (bpmForm.id) {
              _params.id = bpmForm.id
              _params.version = this.versionId
              _params.clientType = bpmForm.formType.toLocaleUpperCase()
              if (this.isVersion) {
                res = await formCenterApi.updateFmInstance({
                  id: _params.id,
                  content: _params.content,
                  clientType: _params.clientType,
                })
              } else {
                res = await formCenterApi.modifyFormDefinition(_params)
              }
              this.$message.success('表单保存成功')
            } else {
              res = await formCenterApi.createFormDefinition(_params)
              this.$message.success('新增成功')
              // formCenterApi.pushlishForm(res.id).then(() => {
              //   this.$message.success('发布成功')
              // })
            }
          }
          this.$emit('close-dialog', res)
          _loading.close()
          return res
        } catch (error) {
          _loading.close()
          this.$message.error('表单保存失败！请检查表单模板是否正确')
          return null
        }
      }
    },
    previewForm() {
      const routerData = this.$router.resolve({
        name: 'formPreview',
        params: {
          formKey: this.formKey,
        },
        query: {
          formType: this.formData.formType,
        },
      })
      window.open(routerData.href, '_blank')
    },
    validateRowFields(field) {
      let resultVal = true
      for (var k = 0; k < field.rows.length; k++) {
        let cols = field.rows[k].cols
        for (var c = 0; c < cols.length; c++) {
          for (let l = 0; l < cols[c].list.length; l++) {
            resultVal = this.validateField(cols[c].list[l])
            if (!resultVal) {
              return false
            }
          }
        }
      }
      return true
    },
    judgeWidgetFormList(widgetFormList) {
      // 判断表单当中，有必须绑定属性的控件没有绑定属性
      let resultVal = true
      let fieldList = []
      for (var i = 0; i < widgetFormList.length; i++) {
        var listValue = this.widgetForm.list[i]
        if (listValue.columns) {
          this.addStyle(listValue)
          // 栅格布局的字段保存  tab 折叠
          for (var j = 0; j < listValue.columns.length; j++) {
            var listValue1 = []
            //非布局字段
            var fieldListValue1 = listValue.columns[j].list.filter((c) => {
              !controlsApi.isLayoutComponents(c.ctrlType) &&
                !c.options.noBindModel &&
                c.options.noBindModel != undefined
            })
            listValue1 = listValue1.concat(fieldListValue1)
            //栅格-折叠-tab布局/表格布局
            var gridListValue1 = listValue.columns[j].list.filter(
              (c) => c.ctrlType == 'grid' || c.ctrlType == 'table' || c.ctrlType == 'tab' || c.ctrlType == 'accordion'
            )
            for (let k = 0; k < gridListValue1.length; k++) {
              //栅格-折叠-tab布局
              var columnsObj = gridListValue1[k].columns
              if (columnsObj) {
                for (let l = 0; l < columnsObj.length; l++) {
                  var list = columnsObj[l].list
                  list = list.filter((c) => {
                    if (c.ctrlType == 'table') {
                      c.rows.forEach((item) => {
                        item.cols.forEach((obj) => {
                          listValue1 = listValue1.concat(obj.list)
                        })
                      })
                    } else {
                      var obj = c.columns
                      if (obj) {
                        for (let l = 0; l < obj.length; l++) {
                          var list = obj[l].list
                          list = list.filter((n) => {
                            return !n.options.noBindModel
                          })
                          listValue1 = listValue1.concat(list)
                        }
                      }
                    }
                  })
                  listValue1 = listValue1.concat(list)
                }
              }
              //表格布局
              if (!columnsObj) {
                columnsObj = gridListValue1[k].rows
                columnsObj.forEach((item) => {
                  item.cols.forEach((obj) => {
                    listValue1 = listValue1.concat(obj.list)
                  })
                })
              }
            }
            fieldList = fieldList.concat(listValue1)
            //子表布局
            var subtableListValue1 = listValue.columns[j].list.filter(
              (c) => c.ctrlType == 'subtable' || c.ctrlType == 'subDiv'
            )

            for (let k = 0; k < subtableListValue1.length; k++) {
              var subObj = subtableListValue1[k]
              if (subObj.list) {
                if (!this.subUnique(subObj)) {
                  return false
                }
              }
            }
            resultVal = this.validateFields(listValue1)
            if (!resultVal) {
              return false
            }

            //数据视图
            var dataViewListValue1 = listValue.columns[j].list.filter((c) => c.ctrlType == 'dataView')

            for (let h = 0; h < dataViewListValue1.length; h++) {
              var dataView = dataViewListValue1[h]
              if (dataView.templateKey == '') {
                this.$message.error('请绑定表单列表')
                return false
              }
            }

            for (let f = 0; f < fieldList.length; f++) {
              for (let v = 0; v < listValue.columns[j].list.length; v++) {
                if (listValue.columns[j].list[v].fieldPath == fieldList[f].fieldPath && fieldList[f].target) {
                  this.$message.error('字段属性【' + fieldList[f].title + '】,绑定了多个布局控件')
                  return false
                }
              }
            }
            if (listValue.ctrlType == 'grid') {
              fieldList = fieldList.concat(listValue.columns[j].list)
            }
          }
        } else if (listValue.list) {
          let _this = this
          let fieldNum = 0
          // flex布局校验
          if (listValue.ctrlType === 'flex') {
            return true
          } else {
            try {
              listValue.list.forEach((v, index) => {
                if ((listValue.ctrlType == 'subtable' || listValue.ctrlType == 'subDiv') && fieldNum == 0) {
                  if (v.ctrlType != 'sunDiv' && v.ctrlType != 'suntable') {
                    fieldNum++
                  } else if (listValue.list.length - 1 == index && fieldNum == 0) {
                    throw new Error('请给子表添加字段!')
                  }
                }
                if (v.ctrlType == 'grid') {
                  _this.addStyle(v)
                }
              })
            } catch (e) {
              this.$message({ type: 'error', message: e.message })
              return false
            }
          }

          var res = this.subUnique(listValue)
          if (!res) {
            return false
          }
        } else if ((!listValue.options || !listValue.options.noBindModel) && !listValue.rows) {
          fieldList.push(listValue)
          // 不使用布局
          resultVal = this.validateField(listValue)
          if (!resultVal) {
            break
          }
        } else if (listValue.rows && listValue.rows.length > 0) {
          listValue.rows.forEach((item) => {
            item.cols.forEach((obj) => {
              fieldList = fieldList.concat(obj.list)
            })
          })
          // 表格布局
          resultVal = this.validateRowFields(listValue)
          if (!resultVal) {
            break
          }
        } else if (listValue.templateKey) {
          if (listValue.templateKey == '') {
            //数据视图
            this.$message.error('请绑定表单列表')
            return false
          }
        }
      }
      let obj = this.unique(fieldList)
      if (this.unique(fieldList)) {
        let repeatArray = fieldList.filter((item) => {
          return item.fieldPath === obj.fieldPath
        })
        let desc = ''
        let title = repeatArray[0].title
        if (!title) {
          title = repeatArray[0].fieldPath
        }
        repeatArray.forEach((item) => {
          desc = desc + item.desc + ','
        })
        this.$message.error('属性【' + title + '】,绑定了多个控件')
        return false
      }
      return resultVal
    },
    addStyle(listValue) {
      if (listValue.columns.length > 2) {
        listValue.columns.forEach((v, i) => {
          if (v.style && v.style.includes('border')) {
            if (i < listValue.columns.length - 1 && !v.style.includes('border-right: none')) {
              v.style += ' border-right: none; '
            }
          }
        })
      }
    },
    subUnique(listValue) {
      let res = true
      if (!listValue.options.boSubEntity) {
        this.$message.error(listValue.desc + '请绑定实体')
        return false
      }
      if (listValue.list.length == 0) {
        this.$message.error(listValue.desc + '请至少绑定一个子表字段')
        return false
      }
      //获取孙表字段
      let sunList = listValue.list.filter((c) => c.ctrlType == 'suntable' || c.ctrlType == 'sunDiv')
      for (let k = 0; k < sunList.length; k++) {
        if (!sunList[k].options.boSubEntity) {
          this.$message.error(sunList[k].desc + '请绑定实体')
          return false
        }
        if (sunList[k].list.length == 0) {
          this.$message.error(sunList[k].desc + '请至少绑定一个孙表字段')
          return false
        }
        let sunFieldList = this.getField(sunList[k])
        if (this.unique(sunFieldList)) {
          let repeatArray = sunFieldList.filter((item) => {
            return item.fieldPath === obj.fieldPath
          })
          let desc = ''
          let title = repeatArray[0].title
          if (!title) {
            title = repeatArray[0].fieldPath
          }
          repeatArray.forEach((item) => {
            desc = desc + item.desc + ','
          })
          this.$message.error(
            listValue.desc + '孙表中属性【' + title + '】,绑定了多个控件【' + desc + '】,只能绑定一个'
          )
          return false
        }
        if (!this.validateFields(sunFieldList)) {
          return false
        }
      }

      let subFieldList = this.getField(listValue)
      let obj = this.unique(subFieldList)
      if (obj) {
        let repeatArray = subFieldList.filter((item) => {
          return item.fieldPath === obj.fieldPath
        })
        let desc = ''
        let title = repeatArray[0].title
        if (!title) {
          title = repeatArray[0].fieldPath
        }
        repeatArray.forEach((item) => {
          desc = desc + item.desc + ','
        })
        this.$message.error(listValue.desc + '子表中属性【' + title + '】,绑定了多个控件【' + desc + '】,只能绑定一个')
        return false
      }
      if (!this.validateFields(subFieldList)) {
        return false
      }
      return res
    },
    getField(listValue) {
      //获取布局中栅格布局
      let gridListValue1 = listValue.list.filter((c) => c.ctrlType == 'grid')
      //获取布局中基础字段
      let subFieldList = listValue.list.filter(
        (c) => c.ctrlType != 'grid' && (c.ctrlType != 'suntable' || c.ctrlType != 'sunDiv')
      )
      for (let k = 0; k < gridListValue1.length; k++) {
        let columnsObj = gridListValue1[k].columns
        for (let l = 0; l < columnsObj.length; l++) {
          let list = columnsObj[l].list
          subFieldList = subFieldList.concat(list)
        }
      }
      return subFieldList
    },
    unique(arr) {
      var hash = {}
      for (let i = 0; i < arr.length; i++) {
        if (hash[arr[i].fieldPath]) {
          return arr[i]
        }
        hash[arr[i].fieldPath] = true
      }
      return false
    },
    validateFields(fields) {
      let resultVal = true
      for (var k = 0; k < fields.length; k++) {
        resultVal = this.validateField(fields[k])
        if (!resultVal) {
          return false
        }
      }
      return true
    },
    validateField(field) {
      if (!field.options.noBindModel && field.name == '') {
        this.$message.error('请绑定表单属性')
        return false
      }
      if (field.ctrlType == 'selector' && !field.options.selector.type.alias) {
        this.$message.error('选择器控件请绑定选择器')
        return false
      }
      return true
    },
    //引入脚本和样式对象保存
    includeFilesOk() {
      if (!this.formHtml) {
        this.$message.warning('模板HTML不能为空！')
        return
      }
      this.dialogincluddingFileVisible = false
      if (this.isVersion) {
        formCenterApi
          .updateFmInstance({
            id: this.formData.id,
            diyJs: Base64.encode(this.includeFiles.diyJs, 'utf-8'),
            btnActions: JSON.stringify(this.btnActions),
            clientType: this.formData.formType.toLocaleUpperCase(),
          })
          .then(() => {
            this.$message.success('操作成功')
          })
      } else {
        formCenterApi
          .saveHtmlandJs({
            formKey: this.formData.formKey,
            diyJs: Base64.encode(this.includeFiles.diyJs, 'utf-8'),
            btnActions: JSON.stringify(this.btnActions),
            formHtml: Base64.encode(this.formHtml, 'utf-8'),
            clientType: this.formData.formType.toLocaleUpperCase(),
          })
          .then(() => {
            this.$message.success('操作成功')
          })
      }
    },
    async insert(myValue) {
      if (myValue) {
        this.$refs.codeEditor.insertText(myValue)
      }
    },
    async includdingFile(visibleKey) {
      let res
      if (this.isVersion) {
        res = await formCenterApi.getByIdForm({
          id: this.formData.id,
          clientType: this.formData.formType.toLocaleUpperCase(),
        })
      } else {
        res = await formCenterApi.getFormInstByKey(this.formData.formKey, this.formData.formType.toLocaleUpperCase())
      }
      if (visibleKey === 'html') {
        this.dialogHtml = true
      } else if (visibleKey === 'diyjs') {
        this.dialogDiyjs = true
      }
      this.includeFiles = this.formData.includeFiles
        ? Base64.decode(this.formData.includeFiles, 'utf-8')
        : { diyFile: ' ', diyCss: ' ', diyJs: ' ' }
      this.formHtml = res.formHtml
      this.includeFiles.diyJs = res.diyJs
      if (res.btnActions) {
        this.btnActions.add = Object.assign(this.btnActions.add, res.btnActions.add)
        this.btnActions.deleted = Object.assign(this.btnActions.deleted, res.btnActions.deleted)
        this.btnActions.modify = Object.assign(this.btnActions.modify, res.btnActions.modify)
      }
    },
    addFieldData(data, treeNode) {
      let isMain = treeNode.parent.data.nodeType == 'main'
      let path = '_me.data.' + data.path + '.' + data.name

      if (!isMain) {
        path = 'item.' + data.name
      }
      this.insert(path)
    },
    addFieldPermission(data, treeNode) {
      let isMain = treeNode.parent.data.nodeType == 'main'
      let path = ''
      if (isMain) {
        path = '_me.permission.fields.' + data.path + '.' + data.name
      } else {
        const subTable = data.path.split('.')[1].replace(/^sub_/, '')
        path = '_me.permission.fields.' + subTable + '.' + data.name
      }
      this.insert(path)
    },
    addFunction(data, treeNode) {
      this.insert(data.value)
    },
    addkey() {
      const key = Date.parse(new Date()) + '_' + Math.ceil(Math.random() * 99999)
      this.$refs.jsonEditor.insertText(key)
    },
  },
}
</script>
<style lang="scss" scoped>
.navbar-default {
  height: 100%;
  background-image: none;
  background-color: #fff;
  border-radius: 0px;
  box-shadow: 0px 2px 5px rgba(86, 96, 117, 0.15);
  border-bottom: 1px solid #ededed;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
}

.navbar-default span {
  color: #666;
  font-size: 14px;
  line-height: 48px;
  font-weight: bold;
  margin-left: 20px;
}

.navbar-default button {
  margin-right: 10px;
}
</style>
