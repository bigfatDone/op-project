<template>
  <el-dialog
    :visible="dialogVisible"
    class="cv-edit__dialog"
    :before-close="beforeClose"
    :show-close="false"
    fullscreen
  >
    <template v-slot:title>
      <div class="flex" style="justify-content: space-between">
        <el-page-header @back="close" :content="title"></el-page-header>
        <el-button-group>
          <el-button type="primary" @click="saveData">{{
            $t("eip.common.save")
          }}</el-button>
          <el-button @click="refresh" v-if="id">刷新字段</el-button>
        </el-button-group>
      </div>
    </template>

    <el-tabs>
      <el-tab-pane label="sql配置">
        <el-form data-vv-scope="customViewEdit">
          <ht-form-item label="名称">
            <ht-input v-model="data.name" :validate="{ required: true }" />
          </ht-form-item>
          <ht-form-item label="别名">
            <ht-input
              v-model="data.alias"
              @change="changeAlias"
              name="dataAlias"
              :validate="{ required: true }"
              v-pinyin="data.name"
            />
          </ht-form-item>
          <ht-form-item label="数据源">
            <ht-select
              v-model="data.dsName"
              :options="dataSources"
              :props="{ key: 'alias', value: 'name' }"
            />
          </ht-form-item>
          <ht-form-item label="sql语句">
            <ht-input
              type="textarea"
              v-model="data.sql"
              :disabled="this.id !== ''"
              :autosize="{ minRows: 10, maxRows: 10 }"
            />

            <el-button type="primary" @click="checkSql" v-if="this.id === ''"
              >验证SQL</el-button
            >
          </ht-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="按钮配置">
        <el-button type="primary" @click="addButton" style="margin: 5px 0;"
          >添加</el-button
        >
        <el-table border :data="buttonDef" ref="table">
          <el-table-column label="名称">
            <template slot-scope="scope">
              <ht-input
                v-model="scope.row.name"
                :disabled="scope.row.isDefault === '1'"
              />
            </template>
          </el-table-column>
          <el-table-column prop="inRow" label="行内按钮">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.inRow"
                active-color="#13ce66"
                inactive-color="#ff4949"
              />
            </template>
          </el-table-column>
          <el-table-column label="按钮图标">
            <template slot-scope="scope">
              <span :class="'cv-icon icon iconfont ' + scope.row.icon" />
              <icon-dialog
                @selected="selectIcon($event, scope.$index, scope.row)"
                v-if="!scope.row.inRow"
                class="cv-icon__dialog"
              />
            </template>
          </el-table-column>
          <el-table-column label="事件类型">
            <template slot-scope="scope">
              <ht-select
                v-model="scope.row.triggerType"
                :props="{ key: 'key', value: 'value' }"
                :options="[
                  { key: 'onclick', value: 'onclick' },
                  { key: 'href', value: 'href' }
                ]"
                :disabled="scope.row.isDefault === '1'"
              />
            </template>
          </el-table-column>
          <el-table-column prop="urlPath" label="url路径">
            <template slot-scope="scope">
              <ht-input
                v-model="scope.row.urlPath"
                :disabled="scope.row.isDefault === '1'"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理">
            <template slot-scope="scope">
              <el-button
                type="info"
                icon="el-icon-arrow-up"
                @click="arrayMove('buttonDef', scope.row, 'up')"
              />
              <el-button
                type="info"
                icon="el-icon-arrow-down"
                @click="arrayMove('buttonDef', scope.row, 'down')"
              />
              <el-button
                type="danger"
                icon="el-icon-delete"
                @click="deleteRow(scope.$index, buttonDef)"
                v-if="scope.row.isDefault !== '1'"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="字段设置" v-if="id !== ''">
        <el-table :data="data.metafields" border>
          <el-table-column prop="name" label="列名" width="120" />
          <el-table-column prop="dataType" label="类型" width="80" />
          <el-table-column label="实际列名" width="150">
            <template slot-scope="scope">
              <ht-input v-model="scope.row.fieldName" />
            </template>
          </el-table-column>
          <el-table-column label="描述" width="150">
            <template slot-scope="scope">
              <ht-input v-model="scope.row.fieldDesc" />
            </template>
          </el-table-column>
          <el-tooltip
            class="item"
            effect="dark"
            content="Top Right 提示文字"
            placement="top-end"
          >
            <el-table-column width="100">
              <template slot="header">
                宽度(px)
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="为0表示自适应"
                  placement="top-start"
                >
                  <i class="el-icon-warning"></i>
                </el-tooltip>
              </template>
              <template slot-scope="scope">
                <ht-input v-model="scope.row.width" />
              </template>
            </el-table-column>
          </el-tooltip>
          <el-table-column prop="controlTypeDesc" label="控件类型" width="90" />
          <el-table-column label="URL" width="150">
            <template slot="header">
              URL
              <el-tooltip class="item" effect="dark" placement="top-start">
                <div slot="content">
                  url 写法规则如下(写法遵循JS规范,使用前请自行检查语句):
                  <br />1.打开新窗口:onclick="window.open('http://www.hotent.com')"
                  <br />2.本页面VUE路由跳转: @click="routerPush('/home')"
                  <br />3.可写自定义简易函数
                  <br />4.使用行数据的方式为:scope.row.列名
                  <br />
                </div>
                <i class="el-icon-warning"></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <ht-input v-model="scope.row.url" />
            </template>
          </el-table-column>
          <el-table-column label="显示" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.isShow"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="查询" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.isSearch"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="合并查询" width="80">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.isCombine"
                active-color="#13ce66"
                inactive-color="#ff4949"
                :active-value="1"
                :inactive-value="0"
                v-if="scope.row.isSearch"
              />
            </template>
          </el-table-column>
          <el-table-column label="虚拟列" width="80">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.isVirtual">是</el-tag>
              <el-tag type="danger" v-if="!scope.row.isVirtual">否</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="排序" width="120">
            <template slot-scope="scope">
              <el-button
                type="info"
                icon="el-icon-arrow-up"
                @click="arrayMove('metafields', scope.row, 'up')"
              />
              <el-button
                type="info"
                icon="el-icon-arrow-down"
                @click="arrayMove('metafields', scope.row, 'down')"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理" width="180">
            <template slot-scope="scope">
              <el-button
                v-if="scope.row.isVirtual === 0"
                :type="scope.row.controlType === 'onetext' ? 'info' : 'warning'"
                @click="fieldDialog('K', scope.row)"
                >控</el-button
              >
              <el-button
                :type="
                  (scope.row.alarmSetting != null &&
                    scope.row.alarmSetting.length > 0) ||
                  (scope.row.formater != null && scope.row.formater !== '')
                    ? 'warning'
                    : 'info'
                "
                @click="fieldDialog('B', scope.row)"
                >报</el-button
              >
              <el-button
                v-if="scope.row.isVirtual === 0"
                :type="checkHasX(scope.row) ? 'warning' : 'info'"
                @click="fieldDialog('X', scope.row)"
                >虚</el-button
              >
              <el-button
                v-if="scope.row.isVirtual === 1"
                type="danger"
                @click="fieldDialog('P', scope.row)"
                >配</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <div slot="footer" class="dialog-footer"></div>
    <field-dialog
      :type="type"
      :item="item"
      ref="fieldDialog"
      @select="select"
      @after-save="fieldSaveX"
    />
  </el-dialog>
</template>

<script>
import form from "@/api/form.js";
import utils from "hotent-ui/src/utils.js";
import TemplateEdit from "./TemplateEdit";
import req from "@/request.js";
const fieldDialog = () =>
  import("@/components/form/customView/FieldDialog.vue");
const iconDialog = () => import("@/components/dialog/IconDialog.vue");

export default {
  components: {
    fieldDialog,
    iconDialog
  },
  props: {
    id: String
  },
  data() {
    return {
      dialogVisible: false,
      data: {},
      dataSources: [],
      turnToIndex: "",
      isCheckSql: false,
      item: {},
      type: "",
      buttonDef: [],
      saveUrl: window.context.form + "/form/query/querySqldef/save",
      title: "添加自定义视图"
    };
  },
  mounted() {
    form.getDataSource().then(resp => {
      this.dataSources = resp.data;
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
          this.title = "编辑自定义视图";
          form.getCustomViewById(this.id).then(response => {
            this.data = response;
            this.buttonDef = JSON.parse(this.data.buttonDef);
            for (let i = 0; i < this.data.metafields.length; i++) {
              if (this.data.metafields[i].alarmSetting) {
                this.data.metafields[i].alarmSetting = JSON.parse(
                  this.data.metafields[i].alarmSetting
                );
              }
              if (this.data.metafields[i].controlContent) {
                this.data.metafields[i].controlContent = JSON.parse(
                  this.data.metafields[i].controlContent
                );
              }
            }
          });
          this.isCheckSql = true;
        } else {
          this.title = "添加自定义视图";
          this.data = {
            metafields: [],
            buttonDef: [
              {
                inRow: "0",
                name: "导出",
                triggerType: "onclick",
                isDefault: "1",
                urlPath: "exports()"
              }
            ],
            dsName: "LOCAL",
            supportTab: "1",
            alias: ""
          };
          this.buttonDef = this.data.buttonDef;
          this.isCheckSql = false;
        }
      });
    },
    checkSql() {
      if (!this.data.sql) {
        this.$message({ type: "warning", message: "请输入sql语句" });
        return;
      }
      let param = { sql: this.data.sql, dsName: this.data.dsName };
      form.checkSql(param).then(response => {
        if (response.state) {
          this.$message({ type: "success", message: response.message });
          this.isCheckSql = true;
        }
      });
    },
    addButton() {
      let json = {};
      json.inRow = true;
      json.triggerType = "onclick";
      json.isDefault = "0";
      this.buttonDef.push(json);
    },
    deleteRow(index, rows) {
      rows.splice(index, 1);
    },
    changeAlias() {
      document.getElementsByName("dataAlias")[0].style.border = "";
    },
    saveData() {
      this.beforeSaveData();
      req.post(this.saveUrl, this.data).then(resp => {
        if (resp.data.state) {
          this.$message({ message: resp.data.message, type: "success" });
          this.afterSaveData();
        } else {
          document.getElementsByName("dataAlias")[0].focus();
          document.getElementsByName("dataAlias")[0].style.border =
            "1px solid red";
        }
      });
    },
    beforeSaveData() {
      for (let i = 0; i < this.data.metafields.length; i++) {
        this.sn = i + 1;
        if (this.data.metafields[i].alarmSetting) {
          this.data.metafields[i].alarmSetting = JSON.stringify(
            this.data.metafields[i].alarmSetting
          );
        }
        if (this.data.metafields[i].dialogAlarmSetting) {
          this.data.metafields[i].alarmSetting = JSON.stringify(
            this.data.metafields[i].dialogAlarmSetting
          );
        }
        if (this.data.metafields[i].controlContent) {
          if (this.data.metafields[i].controlContent.alias) {
            let controlContent = {};
            controlContent.alias = this.data.metafields[i].controlContent.alias;
            controlContent.resultfield = this.data.metafields[
              i
            ].controlContent.resultfield;
            this.data.metafields[i].controlContent = JSON.stringify(
              controlContent
            );
          } else {
            this.data.metafields[i].controlContent = JSON.stringify(
              this.data.metafields[i].controlContent
            );
          }
        }
        this.data.metafields[i].isShow = this.data.metafields[i].isShow ? 1 : 0;
        this.data.metafields[i].isSearch = this.data.metafields[i].isSearch
          ? 1
          : 0;
        this.data.metafields[i].isCombine = this.data.metafields[i].isCombine
          ? 1
          : 0;
      }
      if (this.buttonDef) {
        this.data.buttonDef = JSON.stringify(this.buttonDef);
      }
    },
    afterSaveData() {
      this.close();
      this.$emit("after-save");
    },
    refresh() {
      form.refreshFields(this.id).then(response => {
        this.data.metafields = response;
      });
    },
    close() {
      this.dialogVisible = false;
    },
    fieldDialog(type, item) {
      this.type = type;
      this.item = item;
      this.$refs.fieldDialog.handleOpen();
    },
    select(data) {
      for (let i = 0; i < this.data.metafields.length; i++) {
        if (this.data.metafields[i].id === data.id) {
          this.data.metafields.splice(i, 1);
          this.data.metafields.splice(i, 0, data);
          break;
        }
      }
    },
    fieldSaveX(data) {
      this.data.metafields.forEach((item, index) => {
        if (item.id === data.id && data.isVirtual) {
          if (this.type === "X") {
            this.data.metafields.push(data);
          } else if (item.isVirtual) {
            this.data.metafields.splice(index, 1, data);
          }
        }
      });
    },
    checkHasX(field) {
      let b = false;
      for (let i = 0; i < this.data.metafields.length; i++) {
        if (
          this.data.metafields[i].isVirtual === 1 &&
          this.data.metafields[i].virtualFrom === field.fieldName
        ) {
          b = true;
        }
      }
      return b;
    },
    arrayMove(group, item, direct) {
      if (group === "buttonDef") {
        this[group] = utils.arrayMove(this[group], item, direct);
      } else {
        this.data[group] = utils.arrayMove(this.data[group], item, direct);
      }
    },
    selectIcon(data, index, item) {
      item.icon = data;
      this.buttonDef.splice(index, 1);
      this.buttonDef.splice(index, 0, item);
    }
  }
};
</script>

<style lang="scss" scoped>
.cv-edit__dialog ::v-deep > .el-dialog > .el-dialog__header {
  padding: 8px 20px;
  border-bottom: 1px solid #ddd;
}

.cv-edit__dialog ::v-deep > .el-dialog > .el-dialog__body {
  padding: 0 20px;
}

.cv-edit__dialog >>> .cell {
  text-align: center;
}

.cv-edit__dialog >>> .cell > span.cv-icon {
  line-height: 32px;
}

.cv-icon__dialog {
  display: inline-block;
  float: right;
}
</style>
