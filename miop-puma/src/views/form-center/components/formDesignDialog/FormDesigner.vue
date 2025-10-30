<template>
  <el-dialog
    fullscreen
    destroy-on-close
    :visible="formEditorDialogVisible"
    @close="handleClose"
    :close-on-press-escape="false"
  >
    <el-container class="h-full">
      <el-header class="header fixed w-full" height="48px">
        <FormNavigator
          @close-dialog="close"
          :widgetForm="widgetForm"
          :bo-def-data="boDefData"
          :form-data="formData"
          :form-id="formId"
          :form-key="formKey"
          :version-id="versionId"
          :is-version="isVersion"
        />
      </el-header>
      <el-container class="pt-12">
        <el-aside class="controler-container" width="230px">
          <field-panel :widgetForm="widgetForm" :form-id="formId" />
        </el-aside>
        <el-main class="widget-form-container">
          <widget-panel
            ref="widgetForm"
            :data="widgetForm"
            :select.sync="widgetFormSelect"
            :selectWidgetList.sync="selectWidgetList"
          />
        </el-main>
        <el-aside width="350px" class="property-container">
          <property-panel
            :data.sync="widgetFormSelect"
            :bo-def-data="boDefData"
            :main-bo-fields.sync="mainBoFields"
            :sub-tables="subTables"
            :form-data.sync="formData"
            :sunTablesMap="sunTablesMap"
            :form-setting.sync="widgetForm.config"
            :widgetForm="widgetForm"
          />
        </el-aside>
      </el-container>
    </el-container>
  </el-dialog>
</template>
<script>
import formCenterApi from '@/api/formCenter'
import FormNavigator from '@/components/formCenter/FormNavigator.vue'
import FieldPanel from '@/components/formCenter/FieldPanel.vue'
import WidgetPanel from '@/components/formCenter/WidgetPanel.vue'
import PropertyPanel from '@/components/formCenter/PropertyPanel.vue'
import { formSetting } from '@/components/formCenter/controlsConfig'
export default {
  props: ['formId', 'formDefId', 'addBpmForm', 'formKey', 'isVersion'],
  components: { FormNavigator, FieldPanel, WidgetPanel, PropertyPanel },
  data() {
    return {
      formEditorDialogVisible: false,
      widgetForm: {
        list: [],
        config: formSetting,
      },
      versionId: '',
      selectWidgetList: [],
      // 用户提交和获取表单id回显使用
      formData: this.addBpmForm,
      boDefData: null,
      widgetFormSelect: { options: { validateType: '' } },
      mainBoFields: [],
      subTables: [],
      sunTablesMap: {},
    }
  },
  provide() {
    return {
      getFormSetting: () => this.widgetForm.config,
    }
  },
  created() {
    this.formEditorDialogVisible = true
    this.initData(this.formId, this.addBpmForm)
  },
  computed: {
    formType() {
      return this.addBpmForm.formType
    },
  },
  methods: {
    close(value) {
      if (value) {
        this.$emit('update:formId', value.id)
        this.formData.id = value.id
        // this.formData.rev = value.rev
      } else {
        this.handleClose()
      }
    },
    handleClose() {
      this.$emit('returnValue')
      this.formEditorDialogVisible = false
      this.$emit('close')
    },
    async initData(formId, addBpmForm) {
      if (addBpmForm.bizDefinitionIdList && addBpmForm.bizDefinitionIdList.length > 0) {
        formCenterApi.getModelDefinition(addBpmForm.bizDefinitionIdList).then((res) => {
          const _data = res.reduce((prev, next) => {
            prev.push(...next.bizEntityList)
            return prev
          }, [])
          this.handleBoDefData(_data)
        })
        this.widgetForm.boDefList = addBpmForm.bos
        return
      }

      if (formId) {
        let res
        if (this.isVersion) {
          res = await formCenterApi.getByIdForm({
            id: formId,
            clientType: this.formType.toLocaleUpperCase(),
          })
        } else {
          res = await formCenterApi.getFormDefinition({
            id: formId,
            clientType: this.formType.toLocaleUpperCase(),
          })
        }
        this.widgetForm = JSON.parse(res.content)
        this.versionId = res.version
        this.formData.id = formId
        this.formData.bos = this.widgetForm.boDefList
        this.formData.appCode = res.appCode
        this.formData.description = res.description
        this.formData.category = res.category
        this.formData.name = res.name
        this.formData.formKey = res.formKey
        this.formData.formType = res.clientType.toLocaleLowerCase()
        this.formData.bizDefinitionIdList = this.formData.bos.map((item) => item.id)
        formCenterApi.getFormBoList(this.isVersion ? this.formDefId : formId).then((res) => {
          this.handleBoDefData(res)
        })
      }
    },
    handleBoDefData(data) {
      const boList = data.map((item) => {
        if (!item.relation || item.relation === 'MAIN') {
          item.nodeType = 'main'
          item.path = item.name
          item.tableName = `W_${item.name}`
          item.boDefAlias = item.name // 这里没有表单key了
        } else {
          item.nodeType = 'sub'
          item.tableName = `W_${item.name}`
          const parent = data.filter((x) => x.id === item.parentId)[0]
          item.boDefAlias = parent.name
          item.path = `${parent.name}.sub_${item.name}`
        }
        // 替换成children字段
        item.children = item.bizEntityFieldList
        item.comment = item.description
        item.desc = item.description
        delete item.bizEntityFieldList
        item.children.forEach((boKey) => {
          boKey.path = item.path
          boKey.nodeType = 'field'
          boKey.comment = boKey.desc = boKey.description
          boKey.dataType = boKey.columnType = boKey.dataType.toLocaleLowerCase()
        })
        return item
      })
      this.boDefData = {
        children: boList,
      }
      this.getMainBoFields()
    },
    getMainBoFields() {
      this.mainBoFields = []
      // 多个BO   一个Bo 对应一个主表
      this.boDefData.children.forEach((element) => {
        let boData = { ...element }
        // 删除表字段
        boData.children = boData.children.filter((field) => {
          return field.nodeType != 'sub' && field.status != 'hide'
        })
        // 获取子表字段
        if (boData.nodeType === 'main') {
          this.mainBoFields.push(boData)
        } else {
          this.subTables.push(boData)
        }
      })
    },
  },
}
</script>
<style scoped lang="scss">
::v-deep .el-dialog__header {
  display: none;
}
::v-deep .el-dialog__body {
  padding: 0;
  height: 100vh;
}
.header {
  padding: 0;
  background: #fff;
  z-index: 10;
}

.controler-container {
  margin-right: 3px;
  box-shadow: 2px 0 5px #ededed;
}

.property-container {
  margin-left: 3px;
  box-shadow: -2px 0 5px #ededed;
}

.widget-form-container {
  background: #fafafa;
  position: relative;
  padding: 0 5px;
  margin-top: 1px;
}

.footer-container {
  border-top: 1px solid #ededed;
}
</style>
