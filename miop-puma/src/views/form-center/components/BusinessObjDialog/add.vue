<template>
  <el-dialog
    class="model-dialog"
    :visible.sync="dialogVisible"
    :before-close="handleDialogClose"
    :show-close="false"
    width="100%"
    append-to-body
    fullscreen
    v-loading="loading"
  >
    <template slot="title">
      <div class="flex" style="justify-content: space-between">
        <el-page-header @back="handleDialogClose" :content="title"></el-page-header>
        <el-button-group>
          <el-button type="primary" @click="validatorForm('save')">{{
            formData.statusDesc !== 'PUBLISHED' ? '保 存' : '发布字段'
          }}</el-button>
          <el-button
            v-if="formData.statusDesc !== 'PUBLISHED' && formData.definitionType == 'SOLID_MODELING'"
            @click="validatorForm('deployed')"
            >发 布</el-button
          >
          <el-button @click="handleDialogClose">取 消</el-button>
        </el-button-group>
      </div>
    </template>
    <el-form :model="formData" data-vv-scope="form" label-width="110px" inline>
      <el-container>
        <el-header class="mb-4" height="110px">
          <el-row>
            <div style="height: 38px">
              <div
                style="
                  width: 5px;
                  height: 15px;
                  background-color: #5b9dff;
                  border-radius: 2px;
                  float: left;
                  margin-top: 2px;
                "
              ></div>
              <div
                style="
                  font-size: 16px;
                  font-weight: bold;
                  float: left;
                  padding-left: 20px;
                  color: rgba(28, 28, 28, 1);
                  font-family: Microsoft YaHei;
                "
              >
                业务对象
              </div>
            </div>
          </el-row>
          <el-row>
            <el-form-item label="业务对象名称">
              <ht-input
                v-model="formData.name"
                :validate="{ required: true }"
                :disabled="dataView.type !== 'add' && formData.statusDesc === 'PUBLISHED'"
              ></ht-input>
            </el-form-item>

            <el-form-item label="描述">
              <ht-input
                v-model="formData.description"
                :validate="{ required: true }"
                :disabled="dataView.type !== 'add' && formData.statusDesc === 'PUBLISHED'"
              ></ht-input>
            </el-form-item>
            <template v-if="dataView.id && formData.definitionType == 'SOLID_MODELING'">
              <el-form-item label="实例">
                <ht-select
                  v-model="formData.infoschemasInstanceId"
                  :options="sourceInstList"
                  @change="sourceInstChange"
                  :props="{ key: 'label', value: 'value' }"
                  validate="required"
                  :disabled="formData.statusDesc == 'PUBLISHED'"
                />
              </el-form-item>
              <el-form-item label="数据源">
                <ht-select
                  v-model="formData.dataBase"
                  :options="dataSourceList"
                  :props="{ key: 'label', value: 'value' }"
                  validate="required"
                  :disabled="formData.statusDesc == 'PUBLISHED'"
                />
              </el-form-item>
            </template>

            <el-form-item label="应用码">
              <el-select
                v-model="formData.appCode"
                placeholder="请选择应用"
                v-validate="'required'"
                filterable
                :disabled="formData.statusDesc == 'PUBLISHED'"
              >
                <el-option v-for="item in appListAll" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="分类">
              <TagSelector v-model="formData.category"></TagSelector>
            </el-form-item>
            <el-form-item label="建模类型">
              <el-select
                v-model="formData.definitionType"
                placeholder="请选择建模类型"
                v-validate="'required'"
                :disabled="formData.statusDesc == 'PUBLISHED'"
              >
                <el-option label="实体建模" value="SOLID_MODELING" />
                <el-option label="虚拟建模" value="VIRTUAL_MODELING" />
              </el-select>
            </el-form-item>
          </el-row>
        </el-header>
        <el-container>
          <el-aside width="320px">
            <div style="height: 41px">
              <el-tooltip
                class="item"
                effect="dark"
                content="一个业务对象有且仅有一个主实体，可以添加任意个子实体"
                placement="right-start"
              >
                <span class="el-icon-question" style="margin-left: 10px"
                  ><strong class="labelTitle" style="margin-left: 1px">实体列表</strong></span
                >
              </el-tooltip>
              <el-button class="ml-7" @click="addEntRows()" type="primary">添加实体</el-button>
              <el-button type="primary" @click="addOutside()">添加外部表</el-button>
            </div>
            <el-divider></el-divider>
            <div class="overflow-y-scroll" :style="'max-height:' + winHeight + 'px;'">
              <div
                v-for="(item, index) in formData.bizEntityList"
                @click="getEntsByIndex(index)"
                :key="index"
                :class="item.isCheck ? 'checkBorder' : 'defaultBorder'"
              >
                <div :class="item.isCheck ? 'checkTitle' : 'defaultTitle'" class="mb-3">
                  <span
                    class="font-semibold ml-2 align-middle"
                    :class="item.isCheck ? 'text-white' : 'text-gray-400'"
                    >{{ item.relation === 'MAIN' ? '主实体' : '子实体' }}</span
                  >
                  <span
                    :class="item.isCheck ? 'el-icon-delete-solid2' : 'el-icon-delete-solid'"
                    style="cursor: pointer; margin-left: 70%"
                    v-if="!item.id"
                    @click="deleteEntRows(index)"
                  ></span>
                </div>
                <div class="flex mb-4 items-center">
                  <div class="flex-shrink mx-2">实体描述</div>
                  <div class="h-8">
                    <el-form-item>
                      <ht-input
                        :disabled="item.id && formData.statusDesc === 'PUBLISHED' ? true : false"
                        v-model="item.description"
                        placeholder="请输入内容"
                        :id="'changeEntsDesc' + index"
                        @blur="entBlur()"
                        :validate="{ required: true }"
                      ></ht-input>
                    </el-form-item>
                  </div>
                </div>
                <div class="flex mb-4 items-center">
                  <div class="flex-shrink mx-2">实体名称</div>
                  <div class="h-8">
                    <el-form-item>
                      <ht-input
                        :disabled="item.id && formData.statusDesc === 'PUBLISHED' ? true : false"
                        @change="checkIsChinese()"
                        v-model="item.name"
                        placeholder="请输入内容"
                        :id="'entName' + index"
                        :name="'entName' + index"
                        @blur="entBlur"
                        :validate="'required: true|regex:^[a-zA-Z][a-zA-Z0-9_]*$,只能输入字母、数字、下划线，且以字母开头'"
                      ></ht-input>
                    </el-form-item>
                  </div>
                </div>
                <div v-if="item.relation !== 'MAIN'" class="flex mb-4 items-center">
                  <div class="flex-shrink mx-2">关系</div>
                  <div class="h-8">
                    <el-form-item>
                      <el-radio-group v-model="item.relation">
                        <el-radio :label="option.value" v-for="option in relationData" :key="option.value">{{
                          option.label
                        }}</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </div>
          </el-aside>
          <el-main style="padding-top: 0px; padding-right: 0px; padding-left: 10px; position: relative">
            <div style="height: 41px; line-height: 41px">
              <el-button
                @click="addAttrRows"
                :disabled="
                  formData.bizEntityList[entIndex] && formData.bizEntityList[entIndex].isExternal != '1' ? false : true
                "
                type="primary"
                style="margin-top: 9px"
              >
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="在实体列表中选中某个实体时，可以查看/编辑该实体下的字段信息"
                  placement="top"
                >
                  <i class="icon-question" style="margin-right: 8px" />
                </el-tooltip>
                添加字段</el-button
              >
              <el-button type="primary" v-if="this.dataView.id" @click="syncDbMetaData">刷新元数据</el-button>
            </div>
            <el-divider></el-divider>

            <div v-if="formData.bizEntityList.length != 0">
              <el-table
                :data="formData.bizEntityList[entIndex].bizEntityFieldList"
                v-if="
                  formData.bizEntityList[entIndex].bizEntityFieldList &&
                  formData.bizEntityList[entIndex].bizEntityFieldList.length > 0
                "
                style="width: 100%"
                :max-height="winHeight"
              >
                <el-table-column label="序号" fixed align="center" width="60" type="index"></el-table-column>
                <el-table-column label="字段key" fixed width="300" align="center"
                  ><template slot-scope="scope">
                    <el-form-item>
                      <span v-if="scope.row.id && formData.statusDesc === 'PUBLISHED'">{{ scope.row.name }}</span>
                      <ht-input
                        v-else
                        @change="checkIsChinese()"
                        :id="'attrName' + scope.$index"
                        :name="formData.bizEntityList[entIndex].bizEntityFieldList[scope.$index].name + scope.$index"
                        v-model="formData.bizEntityList[entIndex].bizEntityFieldList[scope.$index].name"
                        :validate="'required: true|regex:^[a-zA-Z][a-zA-Z0-9_]*$,名称不规范'"
                        @blur="entBlur"
                        placeholder="请输入内容"
                      ></ht-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column prop="date" label="字段名称" width="300" align="center"
                  ><template slot-scope="scope">
                    <el-form-item>
                      <span v-if="scope.row.id && formData.statusDesc === 'PUBLISHED'">{{
                        scope.row.description
                      }}</span>
                      <ht-input
                        v-else
                        v-model="scope.row.description"
                        :id="'changeAttrDesc' + scope.$index"
                        :name="'changeAttrDesc' + scope.$index"
                        placeholder="请输入内容"
                        @blur="entBlur()"
                        :validate="{ required: true }"
                      ></ht-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="数据类型" align="center">
                  <el-table-column prop="name" label="类型" width="120" align="center">
                    <template slot-scope="scope">
                      <el-form-item>
                        <span v-if="scope.row.id && formData.statusDesc === 'PUBLISHED'">{{ scope.row.dataType }}</span>
                        <el-select v-model="scope.row.dataType" v-else>
                          <el-option
                            v-for="item in dataType"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                            @change="defaultDataFormat(scope.row, scope.$index)"
                          >
                          </el-option>
                        </el-select>
                      </el-form-item>
                    </template>
                  </el-table-column>
                </el-table-column>
                <el-table-column label="属性长度" align="center">
                  <el-table-column prop="name" label="整数长度" width="90" align="center">
                    <template slot-scope="scope">
                      <el-form-item>
                        <span v-if="scope.row.id">{{ scope.row.length }}</span>
                        <el-input
                          v-else-if="scope.row.dataType != 'date' && scope.row.dataType != 'clob'"
                          @blur="entBlur"
                          :id="'attrLen' + scope.$index"
                          v-model="scope.row.length"
                        ></el-input>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="小数长度" width="100" align="center">
                    <template slot-scope="scope">
                      <el-form-item>
                        <span
                          v-if="
                            (scope.row.id && formData.statusDesc === 'PUBLISHED' && scope.row.dataType == 'number') ||
                            scope.row.dataType == 'number'
                          "
                          >{{ scope.row.dataDecimal }}</span
                        >
                        <!-- <el-input
                          v-else-if="scope.row.dataType == 'number'"
                          @blur="entBlur"
                          :id="'decima' + scope.$index"
                          v-model="scope.row.dataDecimal"
                        ></el-input> -->
                      </el-form-item>
                    </template>
                  </el-table-column>
                </el-table-column>
                <el-table-column label="默认值" align="center">
                  <template slot-scope="scope">
                    <el-form-item>
                      <span
                        v-if="
                          (scope.row.defaultValue != '' &&
                            scope.row.dataType != 'date' &&
                            scope.row.id &&
                            formData.statusDesc === 'PUBLISHED') ||
                          scope.row.status == 'hide'
                        "
                        >{{ scope.row.defaultValue }}</span
                      >
                      <ht-input
                        v-else-if="scope.row.dataType != 'clob' && scope.row.dataType != 'date'"
                        v-model="scope.row.defaultValue"
                        placeholder="请输入内容"
                        :name="'defaultValue' + scope.$index"
                        @blur="entBlur"
                      ></ht-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="操作" fixed="right" align="center" width="100">
                  <template slot-scope="scope">
                    <el-form-item>
                      <el-button
                        icon="el-icon-delete"
                        type="error"
                        @click="deleteAttrRows(scope.row, scope.$index)"
                      ></el-button>
                    </el-form-item>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-main>
        </el-container>
      </el-container>
    </el-form>
  </el-dialog>
</template>

<script>
import formCenter from '@/api/formCenter'
import { mapActions } from 'vuex'
import { tableRelation, dataType } from '../config'
import TagSelector from '@/components/selector/TagSelector'
import AddOutside from '../AddOutside'
const relationData = tableRelation.slice(1)
export default {
  props: ['dataView'],
  components: {
    TagSelector,
  },
  data() {
    return {
      loading: false,
      appListAll: [],
      dataSourceList: [],
      sourceInstList: [], // 实例列表
      sourceInst: '', // 数据源对应的实例
      title: '',
      // entExtsTableHeight: 0,
      relationData: relationData,
      dataType: dataType,
      entIndex: 0, //选中实体下标
      isHide: true,
      formData: {
        //表单
        appCode: '',
        definitionType: 'SOLID_MODELING',
        category: '',
        description: '',
        dataBase: '',
        infoschemasInstanceId: '',
        name: '',
        statusDesc: 'PUBLISHED',
        bizEntityList: [],
      },
      dialogVisible: false,
      winHeight: 969,
    }
  },
  created() {
    this.handleOpen()
    this.getAppListAll()
    this.getDataSource()
  },
  mounted() {
    setInterval(this.maxHeight, 1000)
  },
  methods: {
    ...mapActions({
      getAppCodeList: 'appCenter/getAppCodeList',
    }),
    async getAppListAll() {
      this.appListAll = await this.getAppCodeList()
    },
    sourceInstChange(val) {
      this.formData.dataBase = ''
      formCenter.getDataSource(val).then((res) => {
        this.dataSourceList = res.map((item) => ({ label: item, value: item }))
      })
    },
    getDataSource() {
      formCenter.getDataSourceInst().then((res) => {
        this.sourceInstList = res.map((item) => ({ label: item, value: item }))
      })
    },
    maxHeight() {
      let height = this.winHeight - 280
      if (this.winHeight == height) {
        return
      }
      if (window.innerHeight) {
        this.winHeight = window.innerHeight
      } else if (document.body && document.body.clientHeight) {
        this.winHeight = document.body.clientHeight
      }
      this.winHeight = this.winHeight - 280
    },
    //输入检测
    checkIsChinese(param) {
      var check = new RegExp('[\u4e00-\u9fa5]')
      var pattern = new RegExp("[%--`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——| {}【】‘；：”“'。，、？]")
      if (check.test(param) || pattern.test(param)) {
        this.$message({ message: '请勿输入中文或特殊字符', type: 'warning' })
        return true
      }
    },
    //输入检测
    checkInSpecialCharacters(param) {
      var pattern = new RegExp("[%--`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——| {}【】‘；：”“'。，、？]")
      if (pattern.test(param)) {
        this.$message({
          message: '请勿输入中文字符以及特殊字符',
          type: 'warning',
        })
        return true
      }
    },
    //数据类型切换设置默认值
    defaultDataFormat(row, index) {
      this.formData.bizEntityList[this.entIndex].bizEntityFieldList[index].length = 0
      this.formData.bizEntityList[this.entIndex].bizEntityFieldList[index].decimalLen = 0
      if (row.dataType == 'DATE') {
        // do nothing
      } else if (row.dataType == 'VARCHAR') {
        this.formData.bizEntityList[this.entIndex].bizEntityFieldList[index].length = 50
      } else if (row.dataType == 'NUMBER') {
        this.formData.bizEntityList[this.entIndex].bizEntityFieldList[index].length = 10
        this.formData.bizEntityList[this.entIndex].bizEntityFieldList[index].decimalLen = 0
      }
    },
    //获取选中实体
    getEntsByIndex(index) {
      if (this.formData.bizEntityList[index] && !this.formData.bizEntityList[index].isCheck) {
        let resultValidate = this.validatorForm()
        if (!(resultValidate == true)) {
          // return
        }
      }
      if (this.formData.bizEntityList[index]) {
        this.entIndex = index
        this.formData.bizEntityList.forEach((data) => {
          data.isCheck = false
        })
        this.formData.bizEntityList[index].isCheck = true
      }
    },
    //获取当前建模数据
    getFormData() {
      formCenter
        .getModelById({
          id: this.dataView.id,
        })
        .then((res) => {
          res.bizEntityList.forEach((entData, index) => {
            if (index === 0) {
              entData.isCheck = true
            }
          })
          this.formData = res
        })
    },
    // 建模对话框
    handleOpen() {
      this.dialogVisible = true
      this.title = '新建建模'
      if (!this.dataView.id) {
        this.formData.statusDesc = 'UNPUBLISHED'
      }
      if (this.dataView.entIndex != undefined) {
        this.entIndex = this.dataView.entIndex
      }
      if (this.dataView.id) {
        this.title = '编辑建模'
        this.getFormData()
      }
    },
    // 关闭建模对话框
    handleDialogClose() {
      this.$emit('close')
    },
    //新增实体
    addEntRows(data) {
      let resultValidate = this.validatorForm()
      if (!(resultValidate == true)) {
        return
      }
      this.formData.bizEntityList.forEach((data) => {
        data.isCheck = false
      })

      this.entIndex = this.formData.bizEntityList.length
      let row = {
        appCode: this.formData.appCode,
        description: data ? data.description : '',
        index: this.entIndex,
        name: data ? data.name : '',
        // packageId: '',
        // show: '子实体',
        relation: 'ONETOONE',
        // status: '',
        bizEntityFieldList: data ? data.bizEntityFieldList : [],
        isCheck: true,
      }
      if (this.formData.bizEntityList.length == 0) {
        this.entIndex = 0
        row = {
          appCode: this.formData.appCode,
          description: data ? data.description : '',
          index: 0,
          name: data ? data.name : '',
          // packageId: '',
          // show: '主实体',
          relation: 'MAIN',
          // status: '',
          bizEntityFieldList: data ? data.bizEntityFieldList : [],
          isCheck: true,
        }
      }
      this.formData.bizEntityList.push(Object.assign(row, { entitySource: data ? 'EXTERIOR' : undefined }))
    },
    // 添加外部表
    addOutside() {
      let resultValidate = this.validatorForm()
      if (!(resultValidate == true)) {
        return
      }
      AddOutside({}).then((data) => {
        this.addEntRows(data)
      })
    },
    // 刷新元数据
    syncDbMetaData() {
      formCenter.syncDbMetaData(this.dataView.id).then((res) => {
        this.$message.success('刷新元数据成功')
        this.getFormData()
      })
    },
    //新增字段
    addAttrRows() {
      let row = {
        dataDecimal: '0', // 浮点数精度，0~11，默认0
        dataNotNull: 'N', // 数据是否可为Null，默认Y
        dataType: 'VARCHAR', // 数据类型
        defaultValue: '', // 默认值，限制255个字符
        description: '', // 备注，限制200个字符
        length: 50, // 数据长度，0~1000
        name: '', // 实体字段名称(只能输入由数字、26个英文字母或者下划线组成的字符串)

        // comment: '',
        // name: '',
        // isRequired: '0',
        // dataType: 'VARCHAR',
        // format: '',
        // intLen: '',
        // length: 50,
        // decimalLen: 0,
        isNew: true,
        // defaultValue: '',
        // description: '',
        // index:
        //   this.formData.bizEntityList[this.entIndex].bizEntityFieldList.length + 1
      }
      this.formData.bizEntityList[this.entIndex].bizEntityFieldList.push(row)
    },
    //删除实体
    deleteEntRows(index) {
      this.entIndex = index
      if (!this.formData.bizEntityList[this.entIndex].bizEntityFieldList) {
        this.formData.bizEntityList[this.entIndex].bizEntityFieldList = []
      }
      this.formData.bizEntityList.splice(index, 1)
      if (this.entIndex >= this.formData.bizEntityList.length) {
        this.entIndex = this.formData.bizEntityList.length - 1
        this.getEntsByIndex(this.entIndex)
      }
    },
    //删除字段
    deleteAttrRows(row, index) {
      this.formData.bizEntityList[this.entIndex].bizEntityFieldList.splice(index, 1)
      this.formData.bizEntityList[this.entIndex].bizEntityFieldList.forEach((item, attrIndex) => {
        if (attrIndex == index) {
          item.index = item.index - 1
          ++index
        }
      })
    },
    validatorForm(param) {
      this.checkEnt = true
      this.checkAttr = true
      this.checkDefaultValue = true
      var regPos = new RegExp('^[0-9]+[0-9]*]*$')
      if (this.checkIsChinese(this.formData.alias) || this.checkInSpecialCharacters(this.formData.description)) {
        return
      }
      if (this.formData.description == '') {
        this.$message({ message: '请输入描述', type: 'warning' })
        return false
      } else if (this.formData.alias == '') {
        // this.$message({ message: '请输入别名', type: 'warning' })
        // return false
      } else if (this.formData.category == '') {
        this.$message({ message: '请选择分类', type: 'warning' })
        return false
      }
      let entVal = {}
      for (let i = 0; i < this.formData.bizEntityList.length; i++) {
        if (!entVal['description' + this.formData.bizEntityList[i].description]) {
          entVal['description' + this.formData.bizEntityList[i].description] =
            this.formData.bizEntityList[i].description
        } else {
          this.$message({ message: '实体描述重复', type: 'warning' })
          this.entBlurDescRepeatIndex = i
          document
            .getElementById('changeEntsDesc' + i)
            .getElementsByTagName('div')[0]
            .lastElementChild.focus()
          document.getElementById('changeEntsDesc' + i).getElementsByTagName('div')[0].lastElementChild.style.border =
            '1px solid red'
          return false
        }
        if (!entVal['name' + this.formData.bizEntityList[i].name]) {
          entVal['name' + this.formData.bizEntityList[i].name] = this.formData.bizEntityList[i].name
        } else {
          this.entBlurNameRepeatIndex = i
          this.$message({ message: '实体名称重复', type: 'warning' })
          document
            .getElementById('entName' + i)
            .getElementsByTagName('div')[0]
            .lastElementChild.focus()
          document.getElementById('entName' + i).getElementsByTagName('div')[0].lastElementChild.style.border =
            '1px solid red'
          return false
        }
        if (this.checkIsChinese(this.formData.bizEntityList[i].name)) {
          this.checkEnt = false
          this.checkEntIndex = i
          document
            .getElementById('entName' + i)
            .getElementsByTagName('div')[0]
            .firstElementChild.focus()
          document.getElementById('entName' + i).getElementsByTagName('div')[0].firstElementChild.style.border =
            '1px solid red'
          return
        }
        if (this.formData.bizEntityList[i].description == '') {
          this.$message({ message: '请输入描述', type: 'warning' })
          return false
        } else if (this.formData.bizEntityList[i].name == '') {
          this.$message({ message: '请输入实体名', type: 'warning' })
          return false
        } else if (this.formData.bizEntityList[i].bizEntityFieldList.length > 0) {
          let attrVal = {}
          for (let j = 0; j < this.formData.bizEntityList[i].bizEntityFieldList.length; j++) {
            if (!attrVal['name' + this.formData.bizEntityList[i].bizEntityFieldList[j].name]) {
              attrVal['name' + this.formData.bizEntityList[i].bizEntityFieldList[j].name] =
                this.formData.bizEntityList[i].bizEntityFieldList[j].name
            } else {
              this.entAttrIndex = i
              this.attrNameIndex = j
              this.attrNameRepeatIndex = j
              if (document.getElementById('attrName' + j)) {
                document.getElementById('attrName' + j).focus()
                document.getElementById('attrName' + j).getElementsByTagName('div')[0].firstElementChild.style.border =
                  '1px solid red'
              }
              this.$message({ message: '字段名重复', type: 'warning' })
              return false
            }
            if (this.checkIsChinese(this.formData.bizEntityList[i].bizEntityFieldList[j].name)) {
              this.entAttrIndex = i
              this.checkAttr = false
              this.checkAttrNameIndex = j
              document
                .getElementById(this.formData.bizEntityList[i].bizEntityFieldList[j].name + j)
                .getElementsByTagName('div')[0]
                .firstElementChild.focus()
              document
                .getElementById(this.formData.bizEntityList[i].bizEntityFieldList[j].name + j)
                .getElementsByTagName('div')[0].firstElementChild.style.border = '1px solid red'
              return false
            }
            if (
              this.formData.bizEntityList[i].bizEntityFieldList[j].length === '' &&
              this.formData.bizEntityList[i].bizEntityFieldList[j].length !== 0
            ) {
              if (!regPos.test(this.formData.bizEntityList[i].bizEntityFieldList[j].length)) {
                this.entAttrIndex = i
                this.attrLenIndex = j
                document.getElementById('attrLen' + j).focus()
                document.getElementById('attrLen' + j).style.border = '1px solid red'
                this.$message({ message: '请输入正确数字', type: 'warning' })
                return false
              }
            }
            if (
              this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen === '' &&
              this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen !== 0
            ) {
              if (!regPos.test(this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen)) {
                this.entAttrIndex = i
                this.attrDecimaIndex = j
                document.getElementById('decima' + j).focus()
                document.getElementById('decima' + j).style.border = '1px solid red'
                this.$message({ message: '请输入正确数字', type: 'warning' })
                return false
              }
            }
            if (this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen) {
              if (this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen.length > 1) {
                let decimalLen = this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen.substr(0, 1)
                if (decimalLen == '0') {
                  this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen = this.formData.bizEntityList[
                    i
                  ].bizEntityFieldList[j].decimalLen.substr(
                    1,
                    this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen.length
                  )
                }
              }
              if (
                this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen < 0 ||
                this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen > 30
              ) {
                this.entAttrIndex = i
                this.attrDecimaIndex = j
                document.getElementById('decima' + j).focus()
                document.getElementById('decima' + j).style.border = '1px solid red'
                this.$message({
                  message: '小数长度不能小于0或者大于30',
                  type: 'warning',
                })
                return false
              }
            }
            if (this.formData.bizEntityList[i].bizEntityFieldList[j].length) {
              if (this.formData.bizEntityList[i].bizEntityFieldList[j].length.length > 1) {
                let length = this.formData.bizEntityList[i].bizEntityFieldList[j].length.substr(0, 1)
                if (length == '0') {
                  this.formData.bizEntityList[i].bizEntityFieldList[j].length = this.formData.bizEntityList[
                    i
                  ].bizEntityFieldList[j].length.substr(
                    1,
                    this.formData.bizEntityList[i].bizEntityFieldList[j].length.length
                  )
                }
              }
              if (this.formData.bizEntityList[i].bizEntityFieldList[j].dataType === 'VARCHAR') {
                if (this.formData.bizEntityList[i].bizEntityFieldList[j].length < 0) {
                  this.entAttrIndex = i
                  this.attrLenIndex = j
                  document.getElementById('attrLen' + j).focus()
                  document.getElementById('attrLen' + j).style.border = '1px solid red'
                  this.$message({
                    message: '整数长度不能小于0',
                    type: 'warning',
                  })
                  return false
                }
              }
              if (this.formData.bizEntityList[i].bizEntityFieldList[j].dataType === 'number') {
                let defaultVal = this.formData.bizEntityList[i].bizEntityFieldList[j].defaultValue.split('.')
                if (Number(this.formData.bizEntityList[i].bizEntityFieldList[j].length) > 65) {
                  this.entAttrIndex = i
                  this.attrLenIndex = j
                  document.getElementById('attrLen' + j).focus()
                  document.getElementById('attrLen' + j).style.border = '1px solid red'
                  this.$message({
                    message: '整数长度最大值为65',
                    type: 'warning',
                  })
                  return false
                }
                if (
                  defaultVal[1] &&
                  Number(defaultVal[1].length) > Number(this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen)
                ) {
                  this.defaultValueIndex = j
                  this.defaultValueType = 'number'
                  this.checkDefaultValue = false
                  document.getElementsByName('defaultValue' + j)[0].focus()
                  document.getElementsByName('defaultValue' + j)[0].style.border = '1px solid red'
                  this.$message({
                    message: '默认值中小数长度超出设置值',
                    type: 'warning',
                  })
                  return false
                }
                if (
                  !regPos.test(Number(this.formData.bizEntityList[i].bizEntityFieldList[j].defaultValue)) &&
                  Number(this.formData.bizEntityList[i].bizEntityFieldList[j].decimalLen) == 0
                ) {
                  this.defaultValueIndex = j
                  this.defaultValueType = 'number'
                  this.checkDefaultValue = false
                  document.getElementsByName('defaultValue' + j)[0].focus()
                  document.getElementsByName('defaultValue' + j)[0].style.border = '1px solid red'
                  this.$message({ message: '默认值应为数字', type: 'warning' })
                  return false
                }
              }
              if (
                this.formData.bizEntityList[i].bizEntityFieldList[j].defaultValue &&
                this.formData.bizEntityList[i].bizEntityFieldList[j].defaultValue.length >
                  this.formData.bizEntityList[i].bizEntityFieldList[j].length
              ) {
                this.defaultValueIndex = j
                this.defaultValueType = 'VARCHAR'
                this.checkDefaultValue = false
                document.getElementsByName('defaultValue' + j)[0].focus()
                document.getElementsByName('defaultValue' + j)[0].style.border = '1px solid red'
                this.$message({
                  message: '默认值长度需小于整数长度',
                  type: 'warning',
                })
                return false
              }
            }
            if (this.formData.bizEntityList[i].bizEntityFieldList[j].name == '') {
              this.$message({ message: '请输入字段名', type: 'warning' })
              return false
            } else if (this.formData.bizEntityList[i].bizEntityFieldList[j].comment == '') {
              this.$message({ message: '请输入描述', type: 'warning' })
              return false
            }
          }
        } else {
          this.$message({ message: '请添加字段', type: 'warning' })
          return false
        }
      }
      if (param == 'deployed') {
        this.deployedEntData()
        return true
      } else if (param == 'save') {
        this.saveEntData()
        return true
      }
      return true
    },
    entBlur() {
      if (typeof this.entBlurDescRepeatIndex == 'number') {
        document
          .getElementById('changeEntsDesc' + this.entBlurDescRepeatIndex)
          .getElementsByTagName('div')[0].firstElementChild.style.border = ''
      }
      if (typeof this.entBlurNameRepeatIndex == 'number') {
        document
          .getElementById('entName' + this.entBlurNameRepeatIndex)
          .getElementsByTagName('div')[0].firstElementChild.style.border = ''
      }
      if (this.checkEnt && typeof this.checkEntIndex == 'number') {
        document
          .getElementById('entName' + this.checkEntIndex)
          .getElementsByTagName('div')[0].firstElementChild.style.border = ''
        this.checkEnt = true
      }
      if (typeof this.attrNameIndex == 'number') {
        document
          .getElementById('attrName' + this.attrNameRepeatIndex)
          .getElementsByTagName('div')[0].firstElementChild.style.border = ''
      }
      if (this.checkAttr && typeof this.checkAttrNameIndex == 'number') {
        document
          .getElementById(
            this.formData.bizEntityList[this.entAttrIndex].bizEntityFieldList[this.checkAttrNameIndex].name +
              this.checkAttrNameIndex
          )
          .getElementsByTagName('div')[0].firstElementChild.style.border = ''
        this.checkAttr = true
      }
      if (this.checkDefaultValue && this.defaultValueType) {
        document.getElementsByName('defaultValue' + this.defaultValueIndex)[0].style.border = ''
        this.checkAttr = true
      }
      if (typeof this.attrLenIndex == 'number') {
        document.getElementById('attrLen' + this.entAttrIndex).style.border = ''
      }
      if (typeof this.attrDecimaIndex == 'number') {
        document.getElementById('decima' + this.entAttrIndex).style.border = ''
      }
    },
    //发布并保存实体
    async deployedEntData() {
      // await this.saveEntData()
      this.loading = true
      formCenter
        .publishModel({
          database: this.formData.dataBase,
          infoschemasInstanceId: this.formData.infoschemasInstanceId,
          id: this.dataView.id,
        })
        .then(() => {
          this.$message({ message: '发布成功', type: 'success' })
          this.formData.statusDesc = 'PUBLISHED'
          this.$emit('returnValue')
          this.handleDialogClose()
        })
        .catch((error) => {
          this.$message({ message: error.message, type: 'error' })
        })
        .finally(() => {
          this.loading = false
        })
    },
    //保存实体
    saveEntData() {
      let saveFunc = null
      this.loading = true
      if (this.dataView.type === 'edit') {
        saveFunc = formCenter.updateModel
      } else {
        saveFunc = formCenter.createModel
      }
      saveFunc(this.formData)
        .then((res) => {
          this.$message({ message: '保存成功', type: 'success' })
          this.dataView.type = 'edit'
          this.dataView.id = res.id
          this.handleDialogClose()
          // this.$emit('submit', this.dataView)
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-aside {
  overflow: hidden;
}
.model-dialog ::v-deep .el-dialog__header {
  background-color: #ffffff;
}
.labelTitle {
  width: 56px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(28, 28, 28, 1);
  line-height: 48px;
}
.labelTitle2 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(145, 145, 145, 1);
  line-height: 30px;
}
.labelTitle3 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(255, 255, 255, 1);
  line-height: 24px;
}
.checkTitle {
  width: 280px;
  height: 30px;
  background: rgba(91, 157, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
}
.defaultTitle {
  width: 280px;
  height: 30px;
  background: rgba(244, 244, 245, 1);
  border: 1px solid rgba(236, 237, 241, 1);
}
.el-icon-delete-solid2 {
  color: white;
  width: 12px;
  height: 12px;
}
.el-icon-delete-solid2:before {
  content: '\E7C9';
}
.checkBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.defaultBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(236, 237, 241, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.el-scrollbar__wrap {
  overflow-x: hidden;
}
.el-divider--horizontal {
  margin-bottom: 15px;
  margin-top: 10px;
}
::v-deep td .el-form-item__error {
  top: 100%;
}
::v-deep .el-dialog__body {
  overflow-y: hidden;
}
</style>
