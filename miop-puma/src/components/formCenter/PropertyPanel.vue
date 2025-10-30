<template>
  <el-form data-vv-scope="field" class="form" size="small" inline label-position="left">
    <el-tabs class="field__tabs" v-model="activeTabName" type="card">
      <el-tab-pane label="字段属性" name="field">
        <el-scrollbar class="scrollbar-fullheight">
          <el-collapse v-if="field && !field.isLayout" accordion v-model="avtiveCollapseName">
            <el-collapse-item title="基础属性" name="basic">
              <!-- iframe 配置项显示在基础属性中 -->
              <template v-if="!field.isLayout && field.ctrlType == 'contractPreview'">
                <BasicsProperty
                  :data="field"
                  :main-bo-fields="tableFields"
                  :all-bo-data="allBoData"
                  :bo-def-data="boDefData"
                  :formVarData="formVarData"
                  :returnData="returnData"
                  :formType="formData.formType"
                  :linkageNoAttrFieldList="noAttrFieldList"
                />
              </template>
              <template v-if="!field.isLayout && !field.noBasics">
                <ht-form-item label-width="100px" v-if="isNoAttrField()">
                  <template slot="label">
                    <el-tooltip content="请选择控件所绑定的业务对象属性">
                      <i class="property-tip icon-question" />
                    </el-tooltip>
                    <span>绑定对象</span>
                  </template>
                  <ht-select
                    validate="required"
                    v-model="field.tableName"
                    :options="tableFields"
                    :props="{ key: 'keyName', value: 'desc' }"
                    filterable
                    clearable
                    @change="changeNoAttrFile"
                  >
                    <template slot-scope="{ options }">
                      <el-option
                        v-for="group in options"
                        :key="group.name"
                        :label="group.desc"
                        :value="group.name"
                      ></el-option>
                    </template>
                  </ht-select>
                </ht-form-item>

                <ht-form-item v-show="false" label-width="100px" v-if="isNoAttrField()">
                  <template slot="label">
                    <span>控件别名</span>
                  </template>
                  <ht-input v-model="field.name" readonly></ht-input>
                </ht-form-item>
              </template>
              <template v-if="!field.isLayout && !field.noBasics">
                <ht-form-item label-width="100px" v-if="!field.options || !field.options.noBindModel">
                  <template slot="label">
                    <el-tooltip content="请选择字段所绑定的业务对象属性">
                      <i class="property-tip icon-question" />
                    </el-tooltip>
                    <span>绑定属性</span>
                  </template>
                  <ht-select
                    validate="required"
                    v-model="field.target"
                    :options="tableFields"
                    :props="{ key: 'keyName', value: 'desc' }"
                    filterable
                    clearable
                    @change="change"
                  >
                    <template slot-scope="{ options, propKey, propValue }">
                      <el-option-group v-for="group in options" :key="group.name" :label="group.desc">
                        <el-option
                          v-for="item in group.children.filter((obj) => {
                            return filterFields(obj)
                          })"
                          :key="item[propKey]"
                          :label="`${item[propValue]}(${item[propKey]})`"
                          :value="item[propKey]"
                        ></el-option>
                      </el-option-group>
                    </template>
                  </ht-select>
                </ht-form-item>
                <ht-form-item label="字段标题" label-width="100px" v-if="!field.noTitle">
                  <ht-input v-model="field.desc" style="width: 215px">
                    <el-button icon="el-icon-search" slot="append" style="width: 80px" @click="editI18nMessage('')"
                      >国际化</el-button
                    >
                  </ht-input>
                </ht-form-item>
                <ht-form-item v-if="field.ctrlType != 'divider'" label="控件类型" label-width="100px">
                  <el-select v-model="field.ctrlType" :filterable="true" @change="isChangeWatch">
                    <el-option-group label="基础字段">
                      <el-option
                        v-for="item in basicComponents.filter((obj) => {
                          return filterFieldsByCurrentField(obj)
                        })"
                        :key="item.ctrlType"
                        :label="item.desc"
                        :value="item.ctrlType"
                      />
                    </el-option-group>
                    <el-option-group label="高级字段">
                      <el-option
                        v-for="item in advanceComponents.filter((obj) => {
                          return filterAdvanceFields(obj)
                        })"
                        :key="item.ctrlType"
                        :label="item.desc"
                        :value="item.ctrlType"
                      />
                    </el-option-group>
                  </el-select>
                </ht-form-item>

                <ht-form-item label-width="100px" v-if="!field.noTitle && field.options">
                  <template slot="label">
                    <el-tooltip content="子孙表Table布局列宽请设置为：px">
                      <i class="property-tip icon-question" />
                    </el-tooltip>
                    <span>标题宽度</span>
                  </template>
                  <ht-input v-model="field.options.labelstyleWidth" placeholder="宽度：100%"></ht-input>
                </ht-form-item>
                <!-- 高德地图 -->
                <template v-if="field.ctrlType == 'amap'">
                  <ht-form-item label-width="100px">
                    <template slot="label">
                      <el-tooltip content="请选择地图返回的地址要绑定的字段">
                        <i class="property-tip icon-question" />
                      </el-tooltip>
                      <span>绑定字段</span>
                    </template>
                    <ht-select
                      validate="required"
                      v-model="field.options.addressName"
                      :options="tableFields"
                      :props="{ key: 'name', value: 'desc' }"
                      @change="changeMap"
                    >
                      <template slot-scope="{ options, propKey, propValue }">
                        <el-option-group v-for="group in options" :key="group.name" :label="group.desc">
                          <el-option
                            v-for="item in group.children.filter((obj) => {
                              return filterFields(obj)
                            })"
                            :key="item[propKey]"
                            :label="item[propValue]"
                            :value="item[propKey]"
                          ></el-option>
                        </el-option-group>
                      </template>
                    </ht-select>
                  </ht-form-item>
                  <ht-form-item label-width="100px">
                    <template slot="label">
                      <el-tooltip content="高德地图控件的高度，默认高度为：350px。">
                        <i class="property-tip icon-question" />
                      </el-tooltip>
                      <span>地图高度</span>
                    </template>
                    <ht-input type="number" v-model="field.options.heightMap" v-if="!field.noTitle" :min="0"></ht-input>
                  </ht-form-item>
                </template>
                <!-- 对应某些控件是基础属性 但又不是所有控件的基础属性放入BasicsProperty组件中 -->
                <BasicsProperty
                  :data="field"
                  :main-bo-fields="tableFields"
                  :all-bo-data="allBoData"
                  :bo-def-data="boDefData"
                  :formVarData="formVarData"
                  :returnData="returnData"
                  :formType="formData.formType"
                  :linkageNoAttrFieldList="noAttrFieldList"
                />
              </template>
            </el-collapse-item>
            <el-collapse-item title="高级属性" name="advanced" v-if="!field.noAdvanced">
              <advanced-property
                :data.sync="field"
                :main-bo-fields="tableFields"
                :all-bo-data="allBoData"
                :boDefData="boDefData"
                :fieldIndexData="fieldIndexData"
              />
            </el-collapse-item>
            <el-collapse-item title="业务属性" name="business">
              <business-property
                :data.sync="field"
                :main-bo-fields="tableFields"
                :all-bo-data="allBoData"
                :boDefData="boDefData"
                :fieldIndexData="fieldIndexData"
              />
            </el-collapse-item>
          </el-collapse>
          <template v-else-if="field && field.isLayout">
            <layout-property
              :data.sync="field"
              :sub-tables="subTables"
              :sun-tables="sunTables"
              :tablefields="tableFields"
              :bo-def-data="boDefData"
              :formType="formData.formType"
            />
          </template>
          <div v-else class="field-empty">选择一个字段进行属性设置</div>
        </el-scrollbar>
      </el-tab-pane>
      <el-tab-pane label="表单属性" name="form" style="padding: 0 10px 10px" data-vv-scope="editBpmForm">
        <el-scrollbar class="scrollbar-fullheight">
          <el-collapse v-model="formCollapseActiveNames">
            <el-collapse-item title="基础属性" name="formBasic">
              <el-form :model="formData" data-vv-scope="editBpmForm" class="form__property-content">
                <ht-form-item label="表单名称" label-width="100px">
                  <ht-input
                    v-model="formData.name"
                    autocomplete="off"
                    :validate="{ required: true }"
                    placeholder="请输入名称"
                    :maxlength="50"
                    :showWordLimit="true"
                  ></ht-input>
                </ht-form-item>
                <div style="display: flex">
                  <ht-form-item label="表单别名" label-width="100px">
                    <ht-input
                      v-model="formData.formKey"
                      :disabled="formData.id ? true : false"
                      autocomplete="off"
                      :validate="{
                        required: true,
                        isExist: '${form}/form/form/v1/checkKey?key=',
                        regex: {
                          exp: '^[a-zA-Z][a-zA-Z0-9_]*$',
                          message: '只能输入字母、数字、下划线，且以字母开头',
                        },
                      }"
                      :maxlength="50"
                      :showWordLimit="true"
                      placeholder="请输入别名"
                    ></ht-input>
                  </ht-form-item>
                  <el-tooltip
                    class="item"
                    effect="dark"
                    content="别名只能填写英文、数字、下划线"
                    placement="right-start"
                  >
                    <span class="el-icon-question" style="margin-left: -5px; margin-top: 10px"></span>
                  </el-tooltip>
                </div>
                <ht-form-item label="表单描述" label-width="80px">
                  <ht-input
                    type="textarea"
                    v-model="formData.desc"
                    :maxlength="200"
                    :showWordLimit="true"
                    placeholder="请输入描述"
                  />
                </ht-form-item>
              </el-form>
            </el-collapse-item>
            <el-collapse-item title="表单配置" name="formConfig">
              <el-form :model="formData" data-vv-scope="editStyleForm" class="form__property-content">
                <ht-form-item label="样式配置" label-width="80px">
                  <el-button @click="formSettingClick" type="primary" plain class="style__config-btn"
                    >设计样式</el-button
                  >
                </ht-form-item>
                <ht-form-item label="更新配置" label-width="85px">
                  <el-button icon="el-icon-setting" @click="syncConfig">更新</el-button>
                </ht-form-item>
              </el-form>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </el-tab-pane>
    </el-tabs>
    <el-dialog
      title="表单配置"
      :visible.sync="formSettingVisible"
      append-to-body
      class="urgent-text"
      :close-on-click-modal="false"
      width="60%"
    >
      <el-form :model="formSettingVal" label-position="right" label-width="150px" class="w-full relative">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="标题长度：">
              <el-input v-model="formSettingVal.labelWidth"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12"
            ><el-form-item label="是否隐藏冒号：">
              <el-switch v-model="formSettingVal.customColon" active-text="是" inactive-text="否">
              </el-switch> </el-form-item
          ></el-col>
          <el-col :span="12"
            ><el-form-item label="标题位置：">
              <el-select v-model="formSettingVal.align">
                <el-option key="right" label="居右" value="right"></el-option>
                <el-option key="center" label="居中" value="center"></el-option>
                <el-option key="left" label="居左" value="left"></el-option>
                <el-option key="justify" label="两端对齐" value="justify"></el-option>
              </el-select> </el-form-item
          ></el-col>
          <el-col :span="12">
            <el-form-item label="标题字体颜色：">
              <el-color-picker v-model="formSettingVal.fontColor" size="mini"></el-color-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="formSettingOk">确 定</el-button>
        <el-button type="danger" @click="formSettingReset">重 置</el-button>
        <el-button @click="formSettingVisible = false">取 消</el-button>
      </div>
    </el-dialog>
    <i18n-message-edit ref="i18nMessageEdit" :messageKey="i18nMessageKey" @after-save="afterSaveI18n" />
  </el-form>
</template>

<script>
import deepmerge from 'deepmerge'
import {
  advanceComponents,
  basicComponents,
  layoutComponents,
  formSetting,
} from '@/components/formCenter/controlsConfig'
import LayoutProperty from '@/components/formCenter/LayoutProperty.vue'
import AdvancedProperty from '@/components/formCenter/AdvancedProperty.vue'
import BusinessProperty from '@/components/formCenter/BusinessProperty.vue'
import BasicsProperty from '@/components/formCenter/BasicsProperty.vue'
import i18nMessageEdit from '@/components/system/I18nMessageEdit.vue'
import WidgetFormBus from '@/components/formCenter/bus/WidgetFormBus.js'
import { assignControl } from '@/helper/util'

// const EipSysTypeSelector = () => import('@/components/selector/EipSysTypeSelector.vue')
export default {
  name: 'property-panel',
  props: ['data', 'boDefData', 'formData', 'mainBoFields', 'subTables', 'sunTablesMap', 'formSetting', 'widgetForm'],
  components: {
    LayoutProperty,
    AdvancedProperty,
    BusinessProperty,
    BasicsProperty,
    i18nMessageEdit,
    // EipSysTypeSelector,
  },
  data() {
    return {
      formCollapseActiveNames: ['formBasic', 'formConfig'],
      basicComponents,
      layoutComponents,
      advanceComponents,
      copyAdvanceComponents: '',
      activeTabName: 'field',
      avtiveCollapseName: 'basic',
      field: this.data,
      formObj: this.formData,
      dialogincluddingFileVisible: false, //引入脚本dialog
      formSettingVisible: false, //表单配置dialog
      formHtmlUrl: '', //获取表单HTML url
      formHtml: '', //表单html数据
      formExpand: '', //表单json数据
      isWatch: false,
      tableFields: [],
      filterListType: ['number', 'currency', 'date', 'amap'],
      clobFieldList: [
        'textarea',
        'dialog',
        'imageViewer',
        'related-process',
        'signature',
        'button',
        'immediate-single',
        'immediate-textarea',
        'milepost',
        'eip-cascader',
        'dataView',
        'text',
        'QRcode',
        'iframe',
        'image',
      ], //大文本类型字段允许绑定的控件
      allBoData: [],
      formVarData: [],
      returnData: [],
      i18nMessageKey: '',
      createKeyMap: {
        text: true,
        image: true,
        'immediate-single': true,
        'immediate-textarea': true,
      },
      sunTables: [],
      currentBoSubEntity: '',
      fieldIndexData: {},
      noAttrFieldList: [],
    }
  },
  created() {
    const me_ = this
    //表单初始化时收集无属性控件字段
    WidgetFormBus.$on('initNoAttrField', (obj) => {
      if (this.isNoAttrField(obj) && obj.tableName) {
        me_.noAttrFieldListChange(obj, true)
      }
    })
  },
  computed: {
    formSettingVal: {
      get() {
        return this.formSetting
      },
      set(val) {
        this.$emit('update:formSetting', val)
      },
    },
  },
  methods: {
    // 同步配置
    syncConfig() {
      this.widgetForm.list.forEach((item) => {
        this.cirPanel(item)
      })
    },
    cirPanel(data) {
      if (data.ctrlType) {
        // 布局
        if (data.isLayout) {
          for (let i = 0; i < layoutComponents.length; i++) {
            if (data.ctrlType === layoutComponents[i].ctrlType) {
              assignControl(layoutComponents[i], data)
              break
            }
          }
          Array.isArray(data.columns) &&
            data.columns.forEach((itc) => {
              Array.isArray(itc.list) &&
                itc.list.forEach((itl) => {
                  this.cirPanel(itl)
                })
            })
        } else {
          // 基本属性
          for (let i = 0; i < basicComponents.length; i++) {
            if (data.ctrlType === basicComponents[i].ctrlType) {
              assignControl(basicComponents[i], data)
              break
            }
          }
        }
      }
    },
    //重置表单配置信息
    formSettingReset() {
      this.formSettingVal = formSetting
    },
    //打开表单配置弹框
    formSettingClick() {
      this.formSettingVisible = true
    },
    //保存表单配置信息
    formSettingOk() {
      this.formSettingVisible = false
    },
    filterFields(obj) {
      if (
        (obj.columnType == 'clob' || obj.dataType == 'clob') &&
        this.clobFieldList.indexOf(this.field.ctrlType) == -1
      ) {
        return false
      }
      if (this.filterListType.indexOf(this.field.ctrlType) > -1) {
        if (this.field.ctrlType == 'date' && this.field.options.dataType != 'date') {
          this.field.options.dataType = 'date'
        }
        return obj.dataType == this.field.options.dataType
      } else if (obj.nodeType == 'sub') {
        return false
      } else {
        return true
      }
    },
    //高级控件
    filterAdvanceFields(obj) {
      //子/孙表不能选择的控件类型 返回false 不能选择
      let types = ['dataView', 'QRcode', 'milepost']
      if (this.field.boSubEntity && types.includes(obj.ctrlType)) {
        return false
      }
      return true
    },
    //常用控件
    filterFieldsByCurrentField(obj) {
      //子/孙表不能选择的控件类型 返回false 不能选择
      let types = ['related-process', 'amap']
      if (this.field.boSubEntity && types.includes(obj.ctrlType)) {
        return false
      }
      if (!obj.options.dataType) {
        return true
      }
      if (!this.field.options) {
        return true
      }
      if (!this.field.options.dataType) {
        return true
      }
      if (this.field.options.dataType == obj.options.dataType) {
        return true
      }
      let dataTypes = obj.options.dataType.split('|')
      if (dataTypes.indexOf('string') != -1) {
        dataTypes.push('varchar')
        dataTypes.push('nvarchar')
      }
      // 数字控件不能绑定日期控件
      if (this.field.options.dataType == 'number') {
        return obj.options.dataType != 'date'
      }
      // 日期控件不能绑定数字控件
      if (this.field.options.dataType == 'date') {
        return obj.options.dataType != 'number'
      }
      // 大文本类型默认多行文本
      if (this.field.options.dataType == 'clob') {
        if (obj.ctrlType == 'textarea') {
          return true
        }
      }
      // 字符串类型可以选择所有字段
      let charArr = ['string', 'varchar', 'nvarchar']
      // 需要兼容以前的代码  this.field.options.dataType == ""
      let result = this.field.options.dataType.split('|').filter((item) => {
        return dataTypes.indexOf(item) != -1 || charArr.indexOf(item) != -1
      })

      if (result && result.length >= 1) {
        return true
      }
      return false
    },
    /**
     * 新旧属性的替换,并保留原有的双向绑定,
     * 具体逻辑为:
     * 1.新属性有值的,旧属性没有的,新增
     * 2.新属性没有的,旧属性有的,删除
     * 3.新属性有的,旧属性也有,,则保留旧属性(desc等一些特殊key 需要特殊逻辑处理)
     */
    attributeToReplace(oldV, newV) {
      for (let key in oldV) {
        //2.新属性没有的,旧属性有的,删除
        if (key != 'key' && newV[key] === undefined && (oldV[key] || oldV[key] === '')) {
          delete oldV[key]
        }
      }
      for (let key in newV) {
        let value = newV[key]
        //1.新属性有值的,旧属性没有的,新增
        if (oldV[key] === undefined || oldV[key] === '') {
          this.$set(oldV, key, value)
          //3.新属性有的,旧属性也有,,则保留旧属性(options等一些特殊key 需要特殊逻辑处理)
        } else {
          if (key === 'options') {
            // 保留绑定的dataType
            let boDataType = oldV[key].dataType
            oldV[key] = value
            if (boDataType) {
              oldV[key].dataType = boDataType
            }
          }
        }
      }
      //旧属性有值 和新属性的值不一样 要重置
      for (let keys in oldV) {
        if (!(oldV[keys] instanceof Object)) {
          if (oldV[keys] != newV[keys] && newV[keys] != undefined) {
            oldV[keys] = newV[keys]
          }
        }
      }
    },
    //切换控件类型对应改变属性
    changeCtrlType(isClean) {
      const me_ = this
      const selectObj = deepmerge({}, me_.field, { clone: true })
      basicComponents.forEach((item) => {
        if (me_.field.ctrlType == item.ctrlType) {
          // me_.field = deepmerge({}, item, { clone: true });
          let i = deepmerge({}, item, { clone: true })
          i.parentNodeType = me_.data.parentNodeType
          i.boSubEntity = me_.data.boSubEntity
          me_.attributeToReplace(me_.field, i)

          me_.field.key = me_.data.key
          if (!isClean) {
            me_.field.boDefId = selectObj.boDefId
            me_.field.target = selectObj.target
            me_.field.boAttrId = selectObj.boAttrId
            me_.field.fieldPath = selectObj.fieldPath
            me_.field.name = selectObj.name
            me_.field.desc = selectObj.desc
            me_.field.title = selectObj.desc
            me_.field.entId = selectObj.entId
            me_.field.boDefAlias = selectObj.boDefAlias
            me_.field.tableName = selectObj.tableName
            me_.field.columnType = selectObj.columnType
            me_.field.options.format = selectObj.options.format
            me_.field.options.inputFormat = selectObj.options.format
            me_.field.options.decimalDigits = selectObj.decimalLen
            me_.field.options.maxDecimalDigits = selectObj.decimalLen
          }
          if (item.ctrlType == 'amap') {
            me_.field.options.dataType = 'varchar'
          }
          //me_.$emit("data:update",  me_.field);
          //WidgetFormBus.$emit("changeCtrlType", me_.field);
        }
      })
      advanceComponents.forEach((item) => {
        if (me_.field.ctrlType == item.ctrlType) {
          // me_.field = deepmerge({}, item, { clone: true });
          let e = deepmerge({}, item, { clone: true })
          e.parentNodeType = me_.data.parentNodeType
          e.boSubEntity = me_.data.boSubEntity
          me_.attributeToReplace(me_.field, e)
          me_.field.key = me_.data.key
          if (!isClean) {
            me_.field.boDefId = selectObj.boDefId
            me_.field.target = selectObj.target
            me_.field.boAttrId = selectObj.boAttrId
            me_.field.fieldPath = selectObj.fieldPath
            me_.field.name = selectObj.name
            me_.field.desc = selectObj.desc
            me_.field.title = selectObj.desc
            me_.field.entId = selectObj.entId
            me_.field.boDefAlias = selectObj.boDefAlias
            me_.field.tableName = selectObj.tableName
            me_.field.columnType = selectObj.columnType
            me_.field.options.format = selectObj.format
            me_.field.options.inputFormat = selectObj.format
            me_.field.options.decimalDigits = selectObj.decimalLen
            me_.field.options.maxDecimalDigits = selectObj.decimalLen
          }
          // WidgetFormBus.$emit("changeCtrlType", me_.field);
        }
      })
      me_.$nextTick(() => {
        me_.$emit('update:data', me_.field)
      })
    },
    // 改变地图地址绑定的字段 设置fieldPath
    changeMap(value) {
      let selectObj = null
      this.tableFields.forEach((boData) => {
        if (!selectObj) {
          selectObj = boData.children.find((opt) => opt.name === value)
          if (selectObj) {
            selectObj.boDefAlias = boData.boDefAlias || boData.fieldPath.split('.')[0]
            selectObj.tableName = boData.name
          }
        }
      })
      this.field.options.addressMap = selectObj.path + '.' + selectObj.name
    },
    // 改变绑定的字段 设置fieldPath
    change(value) {
      let selectObj = null
      this.fieldIndexData = {}
      this.tableFields.forEach((boData) => {
        boData.children.forEach((v, i) => {
          let keyName = v.name
          if (value.indexOf('.') != -1) {
            keyName = v.path + '.' + v.name
          }
          if (v.isRequired && keyName == value) {
            if (!this.fieldIndexData.fieldName) {
              this.fieldIndexData.fieldName = v.fieldName
              this.fieldIndexData.index = i
            }
          }
        })
        if (!selectObj) {
          selectObj = boData.children.find((opt) => opt.name === value)
          if (value.indexOf('.') != -1) {
            selectObj = boData.children.find((opt) => opt.path + '.' + opt.name === value)
          }

          if (selectObj) {
            selectObj.boDefAlias = boData.boDefAlias || boData.path.split('.')[0]
            selectObj.tableName = boData.name
          }
        }
      })

      if (!selectObj) {
        if (this.field.parentNodeType == 'sub') {
          this.field.fieldPath = 'item.' + value
          this.field.name = 'item.' + value
        } else {
          this.$message.warning('只允许子表绑定虚拟字段')
        }
        return
      }

      this.field.boDefId = selectObj.boDefId
      this.field.boAttrId = selectObj.id
      if (this.field.parentNodeType == 'sub') {
        this.field.fieldPath = 'item.' + selectObj.name
      } else {
        this.field.fieldPath = selectObj.path + '.' + selectObj.name
      }

      this.field.options.dataType = selectObj.dataType

      this.field.name = selectObj.name
      this.field.desc = selectObj.desc
      this.field.title = selectObj.desc
      this.field.entId = selectObj.entId
      this.field.boDefAlias = selectObj.boDefAlias
      this.field.tableName = selectObj.tableName
      this.field.columnType = selectObj.columnType
      if (selectObj.dataType == 'date') {
        this.field.options.format = selectObj.format
        this.field.options.inputFormat = selectObj.format
      } else if (selectObj.dataType == 'number') {
        this.field.options.maxDecimalDigits = selectObj.decimalLen
        this.field.options.decimalDigits = selectObj.decimalLen
      }
    },
    //给无属性控件设置关联ent属性
    changeNoAttrFile(value) {
      let _this = this
      this.tableFields.forEach((ent) => {
        if (ent.name == value) {
          _this.$set(_this.field, 'entId', ent.id)
          _this.$set(_this.field, 'boDefId', ent.boDefId)
        }
      })
    },
    isChangeWatch() {
      this.isWatch = true
    },
    editI18nMessage(after) {
      this.i18nMessageKey = this.field.fieldPath || this.field.path
      if (this.createKeyMap[this.field.ctrlType]) {
        this.i18nMessageKey = this.formData.formKey + '.' + this.field.ctrlType + Math.random() * 5000
      }
      if (this.i18nMessageKey && after) {
        this.i18nMessageKey += after
      }
      this.$refs.i18nMessageEdit.handleOpen()
    },
    afterSaveI18n(data) {
      data.key = data.key.replace('$', '#')
      if (data.prop.endsWith('placeholder')) {
        this.field.options.placeholder = data.key
        this.field.options.placeholder_zh = data.desc
      } else if (data.prop.endsWith('tip')) {
        this.tooltip = data.key
      } else {
        this.field.desc = data.key
        this.field.desc_zh = data.desc
      }
    },
    isNoAttrField(field) {
      if (!field) {
        field = this.field
      }
      if (
        field.ctrlType == 'text' ||
        field.ctrlType == 'immediate-single' ||
        field.ctrlType == 'immediate-textarea' ||
        field.ctrlType == 'iframe' ||
        (field.ctrlType == 'button' && !field.options.bindEventjson.isShowInput)
      ) {
        return true
      }
      return false
    },
    noAttrFieldListChange(field, isAdd) {
      //无属性控件的变化实时其更新联动列表
      let inList = false
      this.noAttrFieldList.forEach((item) => {
        if (item.key === field.key) {
          if (isAdd) {
            inList = true
          } else {
            this.noAttrFieldList.remove(item)
            return
          }
        }
      })
      if (isAdd && !inList) {
        if (field.ctrlType == 'button') {
          field.desc = field.options.bindEventjson.name
        }
        this.noAttrFieldList.push(field)
      }
    },
  },
  watch: {
    data(val) {
      this.field = val
    },
    field: {
      handler(val) {
        // 下拉框 多选isMultiple 属性废弃 使用options.multiple属性 为了兼容以前的代码 将isMultiple true 值赋值给 options.multiple属性
        if (val.ctrlType == 'select' && val.isMultiple) {
          val.options.multiple = true
          val.isMultiple = false
        }

        if (val.parentNodeType == 'sub' || val.parentNodeType == 'sun') {
          if (val.boSubEntity) {
            this.currentBoSubEntity = val.boSubEntity
            this.tableFields = this.subTables.filter((item) => item.name === val.boSubEntity)
            if (this.tableFields.length > 0) {
              for (let e = 0; e < this.tableFields.length; e++) {
                if (this.tableFields[e].children.length > 0) {
                  for (let w = 0; w < this.tableFields[e].children.length; w++) {
                    this.tableFields[e].children[w].keyName = this.tableFields[e].children[w].name
                  }
                }
              }
            }
          }

          //如果是孙表，则选取子表里的孙表供选择绑定
          if ((val.ctrlType == 'suntable' || val.ctrlType == 'sunDiv') && this.currentBoSubEntity) {
            this.sunTables = this.sunTablesMap[this.currentBoSubEntity] || []
          }
          //如果是孙表里的控件，则找到这个一个孙表供其选择属性
          if (val.parentNodeType == 'sun') {
            for (const subName in this.sunTablesMap) {
              let sunTabs = this.sunTablesMap[subName]
              if (sunTabs) {
                sunTabs.forEach((sunTab) => {
                  if (sunTab.name == this.currentBoSubEntity) {
                    this.tableFields = [sunTab]
                  }
                })
                if (this.tableFields.length > 0) {
                  for (let o = 0; o < this.tableFields.length; o++) {
                    if (this.tableFields[o].children.length > 0) {
                      for (let h = 0; h < this.tableFields[o].children.length; h++) {
                        this.tableFields[o].children[h].keyName = this.tableFields[o].children[h].name
                      }
                    }
                  }
                }
              }
            }
          }
        } else {
          if (this.mainBoFields.length > 0) {
            for (let y = 0; y < this.mainBoFields.length; y++) {
              if (this.mainBoFields[y].children.length > 0) {
                for (let t = 0; t < this.mainBoFields[y].children.length; t++) {
                  this.mainBoFields[y].children[t].keyName =
                    this.mainBoFields[y].children[t].path + '.' + this.mainBoFields[y].children[t].name
                }
              }
            }
          }
          if (val && val.ctrlType == 'time') {
            this.tableFields = JSON.parse(JSON.stringify(this.mainBoFields))
            this.tableFields.forEach((table) => {
              if (table.children) {
                let newFileds = []
                table.children = table.children.filter((f) => f.dataType != 'date' && f.dataType != 'number')
              }
            })
          } else {
            this.mainBoFields.forEach((item) => {
              for (let q = 0; q < item.children.length; q++) {
                for (let i = 0; i < item.children.length - 1 - q; i++) {
                  if (item.children[i].index > item.children[i + 1].index) {
                    let temp = item.children[i]
                    item.children[i] = item.children[i + 1]
                    item.children[i + 1] = temp
                  }
                }
              }
            })
            this.tableFields = this.mainBoFields
          }
        }
        //合并数组对象
        let allBoData = []
        let formVarData = []
        let returnData = [] //对话框返回值选择的字段信息 主表对应主表，子表对应子表，孙表对应孙表。
        let returnTypes = ['select', 'dropdown', 'dialog']
        if (
          ((val.ctrlType == 'suntable' || val.ctrlType == 'sunDiv') && this.currentBoSubEntity) ||
          val.parentNodeType == 'sun'
        ) {
          this.mainBoFields.forEach((mainBoField) => {
            formVarData.push({ ...mainBoField })
            allBoData.push({ ...mainBoField })
          })
          if (this.sunTables && this.sunTables.length > 0) {
            this.sunTables.forEach((sunTable) => {
              if (val.parentNodeType == 'sun') {
                if (sunTable.name == val.boSubEntity) {
                  allBoData.push({ ...sunTable })
                  formVarData.push({ ...sunTable })
                  returnData.push({ ...sunTable })
                }
              } else {
                allBoData.push({ ...sunTable })
                formVarData.push({ ...sunTable })
                returnData.push({ ...sunTable })
              }
            })
          }
        } else {
          if (val.parentNodeType != 'sub' && returnTypes.includes(val.ctrlType)) {
            //添加主表字段
            this.mainBoFields.forEach((mainBoField) => {
              returnData.push({ ...mainBoField })
            })
          } else if (val.parentNodeType == 'sub' && returnTypes.includes(val.ctrlType)) {
            //添加子表字段
            this.mainBoFields.forEach((mainBoField) => {
              returnData.push({ ...mainBoField })
            })
            this.subTables.forEach((subTable) => {
              returnData.push({ ...subTable })
            })
          }
          //添加主表字段
          this.mainBoFields.forEach((mainBoField) => {
            allBoData.push({ ...mainBoField })
          })
          this.subTables.forEach((subTable) => {
            allBoData.push({ ...subTable })
            let sunTabs = this.sunTablesMap[subTable.name]
            if (sunTabs) {
              sunTabs.forEach((sunTab) => {
                allBoData.push({ ...sunTab })
              })
            }
          })
          formVarData = allBoData
        }
        //判断无属性控件 按钮
        if (this.isNoAttrField() && this.tableFields && this.tableFields.length > 0) {
          if (!val.name) {
            this.$set(val, 'name', 'c_' + val.key)
          }
          if (!val.boDefAlias) {
            this.$set(val, 'boDefAlias', this.tableFields[0].boDefAlias)
          }
          if (!val.tableName) {
            this.$set(val, 'tableName', this.tableFields[0].name)
            this.changeNoAttrFile(this.tableFields[0].name)
          }
          this.noAttrFieldListChange(val, true)
        } else if (val.ctrlType == 'button' && val.options.bindEventjson.isShowInput) {
          this.noAttrFieldListChange(val, false)
        }

        this.allBoData = allBoData
        this.formVarData = formVarData
        this.returnData = returnData
        this.$emit('update:data', val)
        //通过模板生成的表单字段需更改为 建模别名.字段名 （解决2个不同的建模，但主表建模字段一样）
        if (val.target && val.parentNodeType != 'sub' && val.parentNodeType != 'sun') {
          val.target = val.boDefAlias + '.' + val.name
        }
      },
      deep: true,
    },
    'field.ctrlType': {
      handler(newVal, oldVal) {
        if (oldVal == undefined || newVal == undefined || newVal == oldVal) {
          return
        }
        if (!this.isWatch) {
          return
        }
        if (oldVal == 'number' || oldVal == 'currency') {
          if (newVal == 'date' || newVal == 'time') {
            this.changeCtrlType(true)
          } else {
            this.changeCtrlType(false)
          }
        } else if (oldVal == 'date' || oldVal == 'time') {
          if (newVal == 'number' || newVal == 'currency') {
            this.changeCtrlType(true)
          } else {
            this.changeCtrlType(false)
          }
        } else if (newVal == 'select') {
          this.changeCtrlType(false)
        } else {
          if (newVal == 'number' || newVal == 'currency') {
            if (this.field.columnType == 'number') {
              this.changeCtrlType(false)
            } else {
              this.changeCtrlType(true)
            }
          } else if (newVal == 'date' || newVal == 'time') {
            if (this.field.columnType == 'date') {
              this.changeCtrlType(false)
            } else {
              this.changeCtrlType(true)
            }
          } else {
            this.changeCtrlType(false)
          }
        }
        this.isWatch = false
      },
    },
  },
  mounted() {
    // 声明
    this.$validator = this.$root.$validator
    // 复制高级字段列表
    this.copyAdvanceComponents = this.advanceComponents.slice()
  },
  destroyed() {},
}
</script>
<style lang="scss" scoped>
.form {
  height: 100%;
  .field__tabs {
    height: calc(100vh - 50px);
    min-width: 300px;
    ::v-deep .el-tabs__nav-scroll {
      padding: 10px 0 0 10px;
    }
    ::v-deep .el-tabs__content {
      height: calc(100% - 65px);
    }
    ::v-deep .el-collapse-item__header {
      font-weight: bold;
      color: #999;
      padding-left: 10px;
    }
    ::v-deep .el-tab-pane {
      height: 100%;
    }
    ::v-deep .el-collapse-item__header:hover {
      color: $main;
    }
    ::v-deep .el-collapse-item__content {
      padding: 0 10px 10px;
    }
  }

  ::v-deep .el-form-item__content {
    margin-left: 0px !important;
  }
  ::v-deep .el-dialog__body {
    padding: 5px !important;
    color: #606266;
    font-size: 14px;
    word-break: break-all;
  }
  ::v-deep .el-dialog__footer {
    padding: 10px !important;
    text-align: right;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }
  .scrollbar-fullheight {
    height: 100%;
  }
  .field-empty {
    text-align: center;
    width: 100%;
    margin-top: 150px;
    font-size: 16px;
    color: #ccc;
  }
  i.property-tip {
    color: #999;
    font-size: 14px;
    margin-right: 3px;
  }
  i.property-tip:hover {
    color: $main;
  }
  .el-aside {
    padding-top: 0px;
  }
  .el-main {
    padding-top: 0px;
    overflow: hidden;
  }
}
.style__config-btn {
  min-width: 215px;
  margin-left: 5px;
}
::v-deep.form__property-content {
  ::v-deep.el-form-item__content {
    width: 215px;
    .el-textarea__inner {
      margin-left: 5px;
    }
  }
  ::v-deep.el-form-item--small.el-form-item {
    display: flex;
    flex-wrap: nowrap;
    .el-form-item__label {
      text-align: right;
    }
  }
}
</style>
