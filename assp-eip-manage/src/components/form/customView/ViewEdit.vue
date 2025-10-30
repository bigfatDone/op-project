<template>
  <el-dialog
    title="编辑自定义视图"
    :visible="dialogVisible"
    :before-close="beforeClose"
    width="80%"
  >
    <el-tabs>
      <el-tab-pane label="基本信息">
        <el-form data-vv-scope="viewEdit">
          <ht-form-item label="名称" validate="required">
            <ht-input v-model="data.name" :validate="{ required: true }" />
          </ht-form-item>
          <ht-form-item label="别名" validate="required">
            <ht-input
              v-model="data.alias"
              v-pinyin="data.name"
              :disabled="data.id ? true : false"
              :validate="{ required: true }"
            />
          </ht-form-item>
          <ht-form-item label="是否分页" validate="required">
            <el-switch
              v-model="data.needPage"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="1"
              :inactive-value="0"
            />
            &nbsp;
            <ht-select
              :options="[
                { key: '10', value: 10 },
                { key: '20', value: 20 },
                { key: '30', value: 30 },
                { key: '50', value: 50 },
                { key: '100', value: 100 }
              ]"
              :props="{ key: 'key', value: 'value' }"
              v-model="data.pageSize"
              v-if="data.needPage === 1"
            />
          </ht-form-item>
          <ht-form-item label="是否初始查询" validate="required">
            <el-switch
              v-model="data.initQuery"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="1"
              :inactive-value="0"
            />
          </ht-form-item>
          <ht-form-item label="是否显示行号" validate="required">
            <el-switch
              v-model="data.showRowsNum"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="1"
              :inactive-value="0"
            />
          </ht-form-item>
          <ht-form-item label="数据模板" validate="required">
            <ht-select
              :options="templateList"
              v-model="data.templateAlias"
              :props="{ key: 'alias', value: 'templateName' }"
              :validate="{ required: true }"
            />
          </ht-form-item>
          <ht-form-item label="重新生成模板" validate="required">
            <el-switch
              v-model="data.rebuildTemp"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-value="1"
              :inactive-value="0"
            />
          </ht-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="显示字段">
        <el-table :data="data.shows" height="400" border>
          <el-table-column prop="fieldName" label="列名" />
          <el-table-column label="注释">
            <template slot-scope="scope">
              <ht-input v-model="scope.row.fieldDesc" />
            </template>
          </el-table-column>
          <el-table-column label="支持排序" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.sortable"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
                v-if="scope.row.isVirtual !== 1"
              />
            </template>
          </el-table-column>
          <el-table-column label="排序方向" width="100">
            <template slot-scope="scope">
              <ht-select
                :options="[{ key: 'asc' }, { key: 'desc' }]"
                :props="{ key: 'key', value: 'key' }"
                v-model="scope.row.sortSeq"
                clearable
                v-if="scope.row.defaultSort === 1"
              />
            </template>
          </el-table-column>
          <el-table-column label="默认排序">
            <template slot-scope="scope">
              <el-button
                @click="defaultSortChange(scope.row)"
                :type="scope.row.defaultSort !== 1 ? 'info' : 'success'"
                >{{ scope.row.defaultSort !== 1 ? "否" : "是" }}</el-button
              >
            </template>
          </el-table-column>
          <el-table-column label="是否冻结" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.frozen"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="是否隐藏" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.hidden"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="对齐方式" width="100">
            <template slot-scope="scope">
              <ht-select
                :options="[
                  { key: 'left', value: '居左' },
                  { key: 'center', value: '居中' },
                  { key: 'right', value: '居右' }
                ]"
                :props="{ key: 'key', value: 'value' }"
                v-model="scope.row.align"
              />
            </template>
          </el-table-column>
          <el-table-column label="宽度">
            <template slot-scope="scope">
              <ht-input v-model="scope.row.width" />
            </template>
          </el-table-column>
          <el-table-column label="统计类型">
            <template slot-scope="scope">
              <ht-select
                :options="[
                  { key: '', value: '请选择' },
                  { key: 'sum', value: '求和' }
                ]"
                :props="{ key: 'key', value: 'value' }"
                v-model="scope.row.summaryType"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="条件字段">
        <el-table :data="data.conditions" height="400" border>
          <el-table-column prop="fieldName" label="列名" />
          <el-table-column label="描述">
            <template slot-scope="scope">
              <ht-input v-model="scope.row.fieldDesc" />
            </template>
          </el-table-column>
          <el-table-column prop="dataType" label="数据类型" />
          <el-table-column prop="controlTypeDesc" label="控件类型">
          </el-table-column>
          <el-table-column label="操作符">
            <template slot-scope="scope">
              <ht-select
                :options="[
                  { key: 'EQ', value: '等于' },
                  { key: 'NE', value: '不等于' },
                  { key: 'LK', value: '相似' },
                  { key: 'LFK', value: '左相似' },
                  { key: 'RHK', value: '右相似' }
                ]"
                :props="{ key: 'key', value: 'value' }"
                v-model="scope.row.operate"
              />
            </template>
          </el-table-column>
          <el-table-column label="值来源">
            <template>
              <span>表单输入</span>
            </template>
          </el-table-column>
          <el-table-column label="是否隐藏">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.hidden"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理" width="120">
            <template slot-scope="scope">
              <el-button
                icon="el-icon-arrow-up"
                @click="arrayMove('conditions', scope.row, 'up')"
              />
              <el-button
                icon="el-icon-arrow-down"
                @click="arrayMove('conditions', scope.row, 'down')"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="数据过滤">
        <el-button @click="addFilter()">添加脚本</el-button>
        <el-table :data="filterFields" height="400" border>
          <el-table-column prop="name" label="名称" />
          <el-table-column label="Key" prop="key"> </el-table-column>
          <el-table-column label="类型">
            <template slot-scope="scope">
              <el-tag type="primary" v-if="scope.row.type === '1'"
                >条件类型</el-tag
              >
              <el-tag type="danger" v-if="scope.row.type === '2'">SQL</el-tag>
              <el-tag type="warning" v-if="scope.row.type === '3'"
                >追加SQL</el-tag
              >
              <el-tag type="success" v-if="scope.row.type === '4'"
                >数据权限</el-tag
              >
            </template>
          </el-table-column>
          <el-table-column prop="controlTypeDesc" label="权限">
            <template slot-scope="scope">
              <el-tag
                type="info"
                v-for="(item, index) in scope.row.right"
                :key="index"
                v-show="item.checked !== false"
                >{{ item.title }}:{{ item.name }}</el-tag
              >
              <el-button
                icon="el-icon-edit"
                @click="editAuth(scope.row, scope.$index)"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理" width="240">
            <template slot-scope="scope">
              <el-button
                icon="el-icon-arrow-up"
                @click="arrayMove('filterFields', scope.row, 'up')"
              />
              <el-button
                icon="el-icon-arrow-down"
                @click="arrayMove('filterFields', scope.row, 'down')"
              />
              <el-button
                icon="el-icon-edit"
                @click="addFilter(scope.row, scope.$index)"
              />
              <el-button
                icon="el-icon-delete"
                @click="filterFields.splice(scope.$index, 1)"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="功能按钮">
        <el-table :data="data.buttons" height="400" border>
          <el-table-column prop="name" label="名称" />
          <el-table-column label="类型">
            <template slot-scope="scope">
              <el-tag type="primary" v-if="scope.row.inRow">页头</el-tag>
              <el-tag type="warning" v-if="!scope.row.inRow">行内</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="icon" label="按钮图标">
            <template slot-scope="scope">
              <span :class="scope.row.icon" />
            </template>
          </el-table-column>
          <el-table-column prop="urlPath" label="URL路径"> </el-table-column>
          <el-table-column label="隐藏">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.hidden"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理" width="120">
            <template slot-scope="scope">
              <el-button
                icon="el-icon-arrow-up"
                @click="arrayMove('buttons', scope.row, 'up')"
              />
              <el-button
                icon="el-icon-arrow-down"
                @click="arrayMove('buttons', scope.row, 'up')"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <div slot="footer" class="dialog-footer">
      <ht-submit-button
        :url="saveUrl"
        :model="submitData"
        scope-name="viewEdit"
        @before-save-data="beforeSaveData"
        @after-save-data="afterSaveData"
      >
        {{ $t("eip.common.save") }}
      </ht-submit-button>
      <el-button @click="editTemplate" v-if="id">编辑模板</el-button>
      <el-button @click="initDefaultData(true)" v-if="id">重置字段</el-button>
      <el-button @click="addToMenu" v-if="id">添加为菜单</el-button>
      <el-button @click="close">返回</el-button>
    </div>
    <template-edit ref="templateEdit" :id="this.id" />
    <menus-add
      ref="menusAdd"
      :url="'/statement/querySql/queryView/' + data.sqlAlias + '/' + data.alias"
    />
    <filter-dialog
      ref="filterDialog"
      :metafields="data.shows"
      :conditionfields="data.conditions"
      :filterData="selectedData"
      :keys="filterFields"
      @after-save="afterSave"
    />
    <auth-edit ref="authEdit" :condition="selectedData" @confirm="afterSave" />
  </el-dialog>
</template>

<script>
import form from "@/api/form.js";
import flow from "@/api/flow.js";
import utils from "hotent-ui/src/utils";
const templateEdit = () =>
  import("@/components/form/customView/TemplateEdit.vue");
const menusAdd = () => import("@/components/form/customView/MenusAdd.vue");
const filterDialog = () =>
  import("@/components/form/customView/FilterDialog.vue");
const authEdit = () => import("@/components/form/customView/AuthEdit.vue");
export default {
  components: {
    templateEdit,
    menusAdd,
    filterDialog,
    authEdit
  },
  props: {
    id: String,
    sqlAlias: String
  },
  data() {
    return {
      dialogVisible: false,
      data: {
        rebuildTemp: 1,
        sqlAlias: this.sqlAlias,
        filterType: "1",
        needPage: 1,
        pageSize: "30",
        initQuery: 1,
        showRowsNum: 0,
        supportGroup: 0,
        filterInitType: "1",
        filterInitSql: "",
        shows: [],
        conditions: [],
        alias: ""
      },
      templateList: [],
      sqlDef: {},
      fields: [],
      filterFields: [],
      permissionList: [],
      permissionMap: { none: "无" },
      saveUrl: window.context.form + "/form/query/queryView/save",
      submitData: {},
      selectedData: {},
      selectedIndex: 0
    };
  },
  mounted() {
    // 获取模板列表
    form.getTemplateList().then(response => {
      this.templateList = response;
    });
    // 获取权限列表
    flow.getPermissionList().then(result => {
      if (result) {
        this.permissionList = result;
        for (let i = 0; i < result.length; i++) {
          this.permissionMap[result[i].type] = result[i].title;
        }
      }
    });
  },
  methods: {
    beforeClose() {
      this.dialogVisible = false;
    },
    handleOpen() {
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.id) {
          form.getViewById(this.id).then(response => {
            this.data = response;
            this.afterLoadEvent();
            this.getSqlDef(this.sqlAlias);
          });
        } else {
          this.initData();
          this.initGroup();
          this.getSqlDef(this.sqlAlias);
        }
      });
    },
    initData() {
      this.data = {
        rebuildTemp: 1,
        sqlAlias: this.sqlAlias,
        filterType: "1",
        needPage: 1,
        pageSize: "30",
        initQuery: 1,
        showRowsNum: 0,
        supportGroup: 0,
        filterInitType: 1,
        filterInitSql: "",
        shows: [],
        conditions: [],
        alias: ""
      };
    },
    afterLoadEvent() {
      this.data.shows = JSON.parse(this.data.shows);
      this.data.conditions = JSON.parse(this.data.conditions);
      this.data.buttons = JSON.parse(this.data.buttons);
      this.data.groupSetting = JSON.parse(this.data.groupSetting);
      this.data.rebuildTemp = 1;
      this.filterFields = this.data.filter ? JSON.parse(this.data.filter) : [];
    },
    getSqlDef(sqlAlias) {
      form.getQuerySqlDef(sqlAlias).then(response => {
        this.sqldef = response;
        //新增时需要加载初始化默认的显示字段和条件字段的
        if (!this.id) {
          this.initDefaultData(false);
          this.initFields();
        } else {
          this.initFields();
        }
      });
    },
    initFields() {
      if (this.fields.length < 1) {
        for (let i = 0; i < this.data.shows.length; i++) {
          let field = this.data.shows[i];
          field.name = field.fieldName;
          field.type = field.controlType;
          field.desc = field.fieldDesc;
          this.fields.push(field);
        }
      }
    },
    defaultSortChange(obj) {
      for (let i = 0; i < this.data.shows.length; i++) {
        if (this.data.shows[i].id === obj.id) {
          this.data.shows[i].defaultSort = 1 - this.data.shows[i].defaultSort;
          continue;
        }
        this.data.shows[i].defaultSort = 0;
      }
    },
    close() {
      this.dialogVisible = false;
    },
    editTemplate() {
      this.$refs.templateEdit.handleOpen();
    },
    initDefaultData(isTip) {
      this.data.shows = [];
      this.data.conditions = [];
      for (let i = 0; i < this.sqldef.metafields.length; i++) {
        if (this.sqldef.metafields[i].isShow === 1) {
          let json = { ...this.sqldef.metafields[i] };
          json.sortable = 0;
          json.sortSeq = "asc";
          json.defaultSort = 0;
          json.frozen = 0;
          json.hidden = 0;
          json.align = "center";
          json.group = 0;
          this.data.shows.push(json);
        }
        if (this.sqldef.metafields[i].isSearch === 1) {
          // 条件字段
          let json1 = { ...this.sqldef.metafields[i] };
          json1.hidden = 0;
          json1.operate = "EQ";
          json1.valueFrom = "1";
          this.data.conditions.push(json1);
        }
      }
      // 默认的按钮
      this.data.buttons = JSON.parse(this.sqldef.buttonDef);
      if (isTip) {
        this.$message({ type: "success", message: "已重置字段" });
      }
    },
    addToMenu() {
      this.$refs.menusAdd.handleOpen();
    },
    addFilter(data, index) {
      if (data) {
        this.selectedData = data;
        this.selectedIndex = index;
      } else {
        this.selectedData = {};
        this.selectedIndex = -1;
      }

      this.$refs.filterDialog.handleOpen();
    },
    initGroup() {
      let groupSetting = {};
      groupSetting.groupField = [];
      groupSetting.groupColumnShow = [];
      groupSetting.groupText = [];
      groupSetting.groupOrder = [];
      groupSetting.groupSummary = [];
      this.data.groupSetting = groupSetting;
    },
    arrayMove(group, item, direct) {
      if (group === "filterFields") {
        this[group] = utils.arrayMove(this.data[group], item, direct);
      } else {
        this.data[group] = utils.arrayMove(this.data[group], item, direct);
      }
    },
    beforeSaveData() {
      this.submitData = { ...this.data };
      //处理合并查询
      let isIndistinct = "hide";
      let conditionAllName = "";
      let conditionAllDesc = "";
      for (let i = 0; i < this.submitData.conditions.length; i++) {
        if (
          this.submitData.conditions[i].isCombine === 1 &&
          this.submitData.conditions[i].isSearch === 1 &&
          this.submitData.conditions[i].hidden === 0
        ) {
          isIndistinct = "show";
          conditionAllName += this.submitData.conditions[i].fieldName + ",";
          conditionAllDesc += this.submitData.conditions[i].fieldDesc + "/";
        }
        if (this.submitData.conditions[i].controlType == "customdialog") {
          this.submitData.conditions[i].na = this.submitData.conditions[i].name;
          this.submitData.conditions[i].ty = this.submitData.conditions[
            i
          ].dataType;
          this.submitData.conditions[i].cm = this.submitData.conditions[
            i
          ].controlTypeDesc;
          this.submitData.conditions[i].ct = this.submitData.conditions[
            i
          ].controlType;
          this.submitData.conditions[i].op = "equal";
          this.submitData.conditions[
            i
          ].controlContent = this.submitData.conditions[i].controlContent;
          this.submitData.conditions[i].vf = "static";
          switch (this.submitData.conditions[i].operate) {
            case "EQ":
              this.submitData.conditions[i].qt = "EQUAL";
              break;
            case "NE":
              this.submitData.conditions[i].qt = "NOT_EQUAL";
              break;
            case "LK":
              this.submitData.conditions[i].qt = "LIKE";
              break;
            case "RHK":
              this.submitData.conditions[i].qt = "RIGHT_LIKE";
              break;
            case "LFK":
              this.submitData.conditions[i].qt = "LEFT_LIKE";
              break;
            default:
              this.submitData.conditions[i].qt = "EQUAL";
              break;
          }
        }
      }
      if (conditionAllName !== "") {
        conditionAllName = conditionAllName.substring(
          0,
          conditionAllName.length - 1
        );
      }
      if (conditionAllDesc !== "") {
        conditionAllDesc = conditionAllDesc.substring(
          0,
          conditionAllDesc.length - 1
        );
      }

      this.submitData.groupSetting = JSON.stringify(
        this.submitData.groupSetting
      );
      this.submitData.conditions = JSON.stringify(this.submitData.conditions);
      this.submitData.buttons = JSON.stringify(this.submitData.buttons);
      this.submitData.shows = JSON.stringify(this.submitData.shows);
      this.submitData.filter = JSON.stringify(this.filterFields);
      this.submitData.isIndistinct = isIndistinct;
      this.submitData.conditionAllName = conditionAllName;
      this.submitData.conditionAllDesc = conditionAllDesc;
    },
    afterSaveData() {
      this.close();
      this.$emit("after-save", {});
    },
    afterSave(data) {
      if (this.selectedIndex >= 0) {
        this.filterFields.splice(this.selectedIndex, 1);
        this.filterFields.splice(this.selectedIndex, 0, data);
      } else {
        this.filterFields.push(data);
      }
    },
    editAuth(data, index) {
      if (data) {
        this.selectedData = data;
        this.selectedIndex = index;
      }
      this.$refs.authEdit.handleOpen();
    }
  }
};
</script>

<style scoped></style>
