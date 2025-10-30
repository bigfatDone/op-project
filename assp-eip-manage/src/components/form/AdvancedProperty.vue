<template>
  <el-form data-vv-scope="field" size="small" inline>
    <!-- 富文本 isEditor-->
    <template
      v-if="isAdvancedProperty(field.options.advancedProperty, 'isEditor')"
    >
      <ht-form-item label label-width>
        <template slot="label">
          <el-checkbox v-model="field.options.isEditor">富文本</el-checkbox>
        </template>
        <div v-if="field.options.isEditor">
          <el-input-number
            v-model="field.options.initialFrameHeight"
            value="150"
            placeholder="高度(px)"
            controls-position="right"
            :min="1"
            :max="1000"
            style="width:150px"
          ></el-input-number>
          <el-input-number
            v-model="field.options.initialFrameWidth"
            placeholder="宽度(px)"
            controls-position="right"
            :min="1"
            :max="1000"
            style="width:150px;float: left;"
          ></el-input-number>
        </div>
        <div v-if="!field.options.isEditor" style="width: 200px;"></div>
      </ht-form-item>
    </template>
    <template v-if="field.options.formulasDiyJs !== undefined">
      <ht-form-item label="公式编辑" label-width="100px">
        <el-button
          style="min-width: 215px;"
          type="primary"
          plain
          @click="formulasDialog"
          >编写公式</el-button
        >
      </ht-form-item>
      <formulas-dialog
        ref="formulasDialog"
        :boDefData="boDefData"
        :field="field"
      />
    </template>

    <template v-if="field.options.unit !== undefined">
      <ht-form-item label="单位设置" label-width="100px">
        <table
          class="form-table choiceType-table"
          cellspacing="0"
          cellpadding="0"
          border="0"
        >
          <tbody>
            <tr>
              <td style="width: 100px;">单位名</td>
              <td>条件</td>
              <td style="width: 60px;">
                操作
                <el-button
                  class="btn-padding"
                  icon="el-icon-plus"
                  @click="field.options.unit.push({ name: '', condition: '' })"
                ></el-button>
              </td>
            </tr>
            <tr v-for="(item, index) in field.options.unit" :key="index">
              <td>
                <el-input
                  size="mini"
                  placeholder="单位名"
                  v-model="item.name"
                ></el-input>
              </td>
              <td>
                <el-input
                  v-if="index != 0"
                  size="mini"
                  placeholder="条件"
                  v-model="item.condition"
                ></el-input>
              </td>
              <td style="text-align: center;">
                <el-button
                  class="btn-padding"
                  style="margin-left:0px;"
                  icon="el-icon-delete"
                  @click="field.options.unit.remove(item)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </ht-form-item>
    </template>
    <!-- 不可编辑 isInputEdit-->
    <template
      v-if="isAdvancedProperty(field.options.advancedProperty, 'isInputEdit')"
    >
      <ht-form-item label-width="100px">
        <el-checkbox v-model="field.options.isInputEdit">
          不可编辑
          <el-tooltip content="文本框不可编辑">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>
        <div style="width: 200px;"></div>
      </ht-form-item>
    </template>
    <!-- 复选单选 选项配置 choiceType -->
    <template
      v-if="isAdvancedProperty(field.options.advancedProperty, 'choiceType')"
    >
      <ht-form-item
        label="选项配置"
        label-width="100px"
        style="margin-bottom:0px;margin-right:0px;"
      >
        <el-checkbox v-model="field.options.inline">
          换行显示
          <el-tooltip content="是否换行显示">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>
        <el-radio-group
          @change="dynamicClick"
          v-model="field.options.choiceType"
          size="mini"
          class="btn-radio"
        >
          <el-radio-button label="static">固定选项</el-radio-button>
          <el-radio-button label="dynamic">动态选项</el-radio-button>
        </el-radio-group>
      </ht-form-item>
      <div v-if="field.options.choiceType == 'static'">
        <table
          class="form-table choiceType-table"
          cellspacing="0"
          cellpadding="0"
          border="0"
        >
          <tbody>
            <tr>
              <td style="width: 100px;">选项值</td>
              <td>选项标签</td>
              <td style="width: 60px;">
                操作
                <el-button
                  class="btn-padding"
                  icon="el-icon-plus"
                  @click="field.options.options.push({ key: '', value: '' })"
                ></el-button>
              </td>
            </tr>
            <tr v-for="(item, index) in field.options.options" :key="index">
              <td>
                <el-input
                  size="mini"
                  placeholder="选项值"
                  v-model="item.key"
                ></el-input>
              </td>
              <td>
                <el-input
                  size="mini"
                  placeholder="选项标签"
                  v-model="item.value"
                ></el-input>
              </td>
              <td style="text-align: center;">
                <el-button
                  class="btn-padding"
                  style="margin-left:0px;"
                  icon="el-icon-delete"
                  @click="field.options.options.remove(item)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        v-if="field.options.choiceType == 'dynamic'"
        class="customQuery-inputs"
      >
        <!-- 获取单选复选控件动态值选项 @change="setCurrentCustomQuery()"-->
        <ht-load-data
          url="/form/customQuery/v1/list"
          requestMethod="post"
          context="form"
          @after-load-data="afterCustomQueryLoadData"
        ></ht-load-data>
        <ht-select
          @change="setCurrentCustomQuery()"
          v-model="field.options.customQuery.alias"
          :options="customQuerys"
          :props="{ key: 'alias', value: 'name' }"
        />
        <ht-form-item
          label
          label-width
          v-if="field.options.bind && field.options.bind.length > 0"
          class="choiceType-bottom"
        >
          <template slot="label">
            <el-tooltip content="自定义查询需要的参数传入">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>参数绑定</span>
          </template>
          <ht-form-item
            :label="bind.comment"
            label-width="80px"
            class="customQuery-inputs"
            v-for="(bind, index) in field.options.bind"
            :key="index"
          >
            <ht-select
              v-model="bind.fieldPath"
              :options="allBoData"
              clearable
              :props="{ key: 'name', value: 'desc' }"
              filterable
            >
              <template slot-scope="{ options }">
                <el-option-group
                  v-for="(group, idenx) in options"
                  :key="idenx"
                  :label="group.desc"
                >
                  <el-option
                    v-for="item in group.children"
                    :key="item.id"
                    :label="item.desc"
                    :value="item.path + '.' + item.name"
                  ></el-option>
                </el-option-group>
              </template>
            </ht-select>
          </ht-form-item>
        </ht-form-item>
        <ht-form-item label label-width>
          <template slot="label">
            <el-tooltip content="返回值作为选项时的绑定">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>选项绑定</span>
          </template>
          <div>
            <ht-form-item label="值" label-width="60px">
              <ht-select
                v-model="field.options.customQuery.labelBind"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              />
            </ht-form-item>
            <ht-form-item
              label="标签"
              label-width="60px"
              class="customQuery-inputs"
            >
              <ht-select
                v-model="field.options.customQuery.valueBind"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              />
            </ht-form-item>
          </div>
        </ht-form-item>
      </div>
      <el-button
        v-if="
          field.options.choiceType == 'static' &&
            field.ctrlType != 'autocomplete' &&
            field.parentNodeType != 'sub'
        "
        class="el-icon-edit"
        @click="openLinkage"
        size="mini"
        >联动设置</el-button
      >
      <el-dialog
        title="字段联动设置"
        :visible.sync="dialogLinkageVisible"
        append-to-body
        class="urgent-text"
        :before-close="closeDialogLinkage"
        :close-on-click-modal="false"
        width="1000px"
      >
        <!-- width="500px" -->
        <el-button icon="el-icon-plus" size="mini" @click="addRows()" plain
          >添加</el-button
        >
        <table class="form-table" cellspacing="0" cellpadding="0" border="0">
          <tbody>
            <tr class="linkageTable-tr">
              <td width="190px">所选值</td>
              <td width="190px">变换字段</td>
              <td width="140px">变换类型</td>
              <td width="420px">字段验证</td>
              <td width="60px">操作</td>
            </tr>

            <tr v-for="(column, index) in linkage" :key="index">
              <td width="190px">
                <ht-select
                  filterable
                  v-model="column.value"
                  :options="field.options.options"
                />
              </td>
              <td colspan="3">
                <table class cellspacing="0" cellpadding="0" border="0">
                  <tr v-for="(effects, index1) in column.effect" :key="index1">
                    <td width="185px">
                      <!-- <pre>{{effects}}</pre> -->
                      <ht-select
                        filterable
                        v-model="effects.target"
                        :options="allBoData"
                        :props="{ key: 'name', value: 'desc' }"
                      >
                        <template slot-scope="{ options }">
                          <el-option-group
                            v-for="(group, idenx) in options"
                            :key="idenx"
                            :label="group.desc"
                          >
                            <el-option
                              v-for="item in group.children"
                              :key="item.id"
                              :label="item.desc"
                              :value="
                                item.path +
                                  '.' +
                                  item.name +
                                  '|' +
                                  group.name +
                                  '.' +
                                  item.name
                              "
                            ></el-option>
                          </el-option-group>
                        </template>
                      </ht-select>
                    </td>
                    <td width="160px">
                      <ht-select
                        v-model="effects.type"
                        :options="items"
                        style="margin-left:20px;"
                      />
                    </td>
                    <td width="450px">
                      <div
                        style="margin-left: 20px;"
                        class="linkage-div-bottom"
                      >
                        <ValidataProperty :data="effects.validateObj" />
                      </div>
                    </td>
                    <td width="50px" style="text-align: center;">
                      <el-button
                        class="btn-padding"
                        icon="el-icon-plus"
                        @click="column.effect.push(effectObj)"
                      ></el-button>
                      <el-button
                        class="btn-padding"
                        v-if="column.effect.length > 1"
                        style="margin-left:0px;"
                        icon="el-icon-delete"
                        @click="column.effect.remove(effects)"
                      ></el-button>
                    </td>
                  </tr>
                </table>
              </td>
              <td>
                <el-button
                  icon="el-icon-delete"
                  @click="linkage.remove(column)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>

        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="linkageOk">确 定</el-button>
          <el-button @click="closeDialogLinkage">取 消</el-button>
        </div>
      </el-dialog>
    </template>
    <!-- 绑定流水号 isBindIdentity-->
    <template
      v-if="
        isAdvancedProperty(field.options.advancedProperty, 'isBindIdentity')
      "
    >
      <ht-form-item label-width="100px">
        <el-checkbox
          @change="identityCheck"
          v-model="field.options.isBindIdentity"
        >
          绑定流水号
          <el-tooltip content="流程启动时生成流水号">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>
        <ht-form-item
          v-if="field.options.isBindIdentity"
          label="选择流水号"
          label-width="90px"
        >
          <ht-select
            v-model="field.options.bindIdentityjson.alias"
            :options="identitys"
            :props="{ key: 'alias', value: 'name' }"
          />
        </ht-form-item>
      </ht-form-item>
      <!-- 获取单选复选控件动态值选项 @change="setCurrentCustomQuery()"-->
      <ht-load-data
        :url="identityUrl"
        requestMethod="post"
        context="portal"
        @after-load-data="afterLoadIdentityData"
      ></ht-load-data>
    </template>
    <!-- 是否密码框 inputType-->
    <template
      v-if="
        isAdvancedProperty(field.options.advancedProperty, 'inputType') &&
          field.ctrlType !== 'number'
      "
    >
      <ht-form-item label-width="100px">
        <el-checkbox v-model="field.options.inputType">
          是否密码框
          <el-tooltip content="文本框内容是否已密码的形式显示">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>
        <div style="width: 300px;"></div>
      </ht-form-item>
    </template>
    <!--日期计算-->
    <template
      v-if="isAdvancedProperty(field.options.advancedProperty, 'dateCount')"
    >
      <ht-form-item label-width="100px">
        <el-checkbox v-model="field.options.isCountDate">
          日期计算
          <el-tooltip content="文本框内容是否由日期计算得出">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>

        <ht-form-item
          v-if="field.options.isCountDate"
          label="开始时间"
          label-width="90px"
        >
          <ht-select
            validate="required"
            v-model="field.options.isStartDate"
            :options="mainBoFields"
            :props="{ key: 'name', value: 'desc' }"
          >
            <template slot-scope="{ options, propKey, propValue }">
              <el-option-group
                v-for="group in options"
                :key="group.name"
                :label="group.desc"
              >
                <template v-if="field.parentNodeType == 'sub'">
                  <el-option
                    v-for="obj in group.children.filter(item => {
                      return item.dataType == 'date';
                    })"
                    :key="'item.' + obj[propKey]"
                    :label="obj[propValue]"
                    :value="'item.' + obj[propKey]"
                  ></el-option>
                </template>
                <template v-else>
                  <el-option
                    v-for="obj in group.children.filter(item => {
                      return item.dataType == 'date';
                    })"
                    :key="'data.' + group.path + '.' + obj[propKey]"
                    :label="obj[propValue]"
                    :value="'data.' + group.path + '.' + obj[propKey]"
                  ></el-option>
                </template>
              </el-option-group>
            </template>
          </ht-select>
        </ht-form-item>

        <ht-form-item
          v-if="field.options.isCountDate"
          label="结束时间"
          label-width="90px"
        >
          <ht-select
            validate="required"
            v-model="field.options.isEndDate"
            :options="mainBoFields"
            :props="{ key: 'name', value: 'desc' }"
          >
            <template slot-scope="{ options, propKey, propValue }">
              <el-option-group
                v-for="group in options"
                :key="group.name"
                :label="group.desc"
              >
                <template v-if="field.parentNodeType == 'sub'">
                  <el-option
                    v-for="obj in group.children.filter(item => {
                      return item.dataType == 'date';
                    })"
                    :key="'item.' + obj[propKey]"
                    :label="obj[propValue]"
                    :value="'item.' + obj[propKey]"
                  ></el-option>
                </template>
                <template v-else>
                  <el-option
                    v-for="obj in group.children.filter(item => {
                      return item.dataType == 'date';
                    })"
                    :key="'data.' + group.path + '.' + obj[propKey]"
                    :label="obj[propValue]"
                    :value="'data.' + group.path + '.' + obj[propKey]"
                  ></el-option>
                </template>
              </el-option-group>
            </template>
          </ht-select>
        </ht-form-item>
        <ht-form-item
          v-if="field.options.isCountDate"
          label="计算周期"
          label-width="90px"
        >
          <ht-radio
            v-model="field.options.countFormat"
            :options="[
              { key: 'year', value: '年' },
              { key: 'month', value: '月份' },
              { key: 'day', value: '天数' },
              { key: 'hour', value: '小时' },
              { key: 'minute', value: '分钟' },
              { key: 'second', value: '秒' }
            ]"
          />
        </ht-form-item>
        <div style="width: 200px;"></div>
      </ht-form-item>
    </template>
  </el-form>
</template>

<script>
import ValidataProperty from "@/components/form/ValidataProperty.vue";
import FormulasDialog from "@/components/form/customView/FormulasDialog.vue";

export default {
  name: "advabced-property",
  props: ["data", "mainBoFields", "allBoData", "boDefData"],
  components: { ValidataProperty, FormulasDialog },
  data() {
    return {
      effectObj: {
        validateObj: {
          fieldPath: this.data.fieldPath,
          options: {
            validateList: [],
            validate: "",
            validateType:
              "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
          }
        }
      },
      field: this.data,
      customQuerys: [],
      customQueryUrl: "",
      fields: [],
      dialogLinkageVisible: false, //联动设置对话框
      linkage: [
        {
          value: "",
          effect: [
            {
              validateObj: {
                fieldPath: this.data.fieldPath,
                options: {
                  validateList: [],
                  validate: "",
                  validateType:
                    "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
                }
              }
            }
          ]
        }
      ], //联动表达式
      items: [
        //联动校验显示隐藏
        { key: "n", value: "隐藏" },
        { key: "w", value: "显示" },
        { key: "b", value: "必填" }
      ],
      identityUrl: "", //获取流水号数据url
      identitys: [] //流水号数据
    };
  },
  mounted() {
    if (this.field.options.bindIdentityjson) {
      if (this.field.options.bindIdentityjson.alias) {
        this.identityCheck();
      }
    }
  },
  methods: {
    formulasDialog() {
      if (!this.field.fieldPath) {
        this.$message("请选择需要修改的组件或绑定属性");
        return;
      }
      this.$refs.formulasDialog.handleOpen();
    },
    bindPreAndSufFixChange(model) {
      if (!model) {
        this.field.options.bindPreAndSufFixjson = {};
      }
    },
    //关闭联动设置对话框
    closeDialogLinkage() {
      this.dialogLinkageVisible = false;
      this.linkage.length = 0;
    },
    linkageOk() {
      this.dialogLinkageVisible = false;
      this.field.options.linkage = Object.assign([], this.linkage);
    },
    addRows() {
      this.linkage.push({
        value: "",
        effect: [
          {
            validateObj: {
              fieldPath: this.field.fieldPath,
              options: {
                validateList: [],
                validate: "",
                validateType:
                  "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
              }
            }
          }
        ]
      });
    },
    openLinkage() {
      if (this.field.options.linkage && this.field.options.linkage.length > 0) {
        Object.assign(this.linkage, this.field.options.linkage);
      } else {
        if (this.linkage.length == 1) {
          this.linkage.length = 0;
        }
      }
      this.dialogLinkageVisible = true;
    },

    //选择单选或复选的动态选项
    setCurrentCustomQuery() {
      const _this = this;
      this.customQuerys.forEach(item => {
        if (this.field.options.customQuery.alias == item.alias) {
          if (typeof item.conditionfield == "string") {
            item.conditionfield = JSON.parse(item.conditionfield); //parseToJson(item.customQuery.conditionfield);
            item.resultfield = JSON.parse(item.resultfield); // parseToJson(item.customQuery.resultfield);
          }
          //把当前对象克隆一份到控件属性配置
          Object.assign(_this.field.options.customQuery, item);
        }
      });
      //删除掉无效的参数
      var bind = [];
      this.field.options.customQuery.conditionfield.forEach(item => {
        if (item.defaultType == 1) {
          bind.push(item);
        }
      });
      this.field.options.bind = bind;
    },
    dynamicClick() {
      this.customQueryUrl = "/form/customQuery/v1/list";
      this.field.options.customQuery = {};
      this.field.options.bind = [];
      this.field.options.options = [];
      if (this.field.options.choiceType == "dynamic") {
        this.field.options.linkage = [];
      }
    },
    afterCustomQueryLoadData(data) {
      this.customQuerys = data.rows;
    },
    afterLoadIdentityData(data) {
      this.identitys = data;
    },
    identityCheck() {
      if (this.field.options.isBindIdentity) {
        this.identityUrl = "/sys/identity/v1/getAll";
      } else {
        this.identityUrl = "";
      }
    },
    isAdvancedProperty(advabcedAttr, alias) {
      if (advabcedAttr && alias) {
        const advabcedAttrs = advabcedAttr.split("|");
        if (advabcedAttrs.includes(alias)) {
          return true;
        } else {
          return false;
        }
      }
      return false;
    }
  },
  watch: {
    data: {
      handler(val) {
        this.field = val;
      },
      deep: true,
      immediate: true
    },
    field: {
      handler(val) {
        this.$emit("update:data", val);
      },
      deep: true,
      immediate: true
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
@import "@/assets/css/form-editor.scss";
.btn-radio >>> .el-radio-button__inner {
  padding: 5px 5px;
}
.btn-padding {
  padding: 5px 5px;
}
.btn-radio {
  margin-left: 14px;
}
.btn-radio >>> .el-radio-button__inner {
  padding: 5px 5px;
}
.choiceType-table td {
  padding: 3px;
}
.customQuery-inputs >>> .inputs,
.customQuery-inputs >>> .inputs .el-select {
  width: 100%;
}
.choiceType-bottom .el-form-item {
  margin-bottom: 0px;
}
.linkageTable-tr td {
  text-align: center;
}
.linkage-div-bottom >>> .el-form-item {
  margin-bottom: 0px;
}
</style>
