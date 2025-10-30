<template>
  <div>
    <el-dialog
      v-loading="loading"
      :title="`${title}(${nodeId})-表单授权`"
      :visible.sync="dialogVisible"
      width="60%"
      appendToBody
      :close-on-click-modal="false"
      :before-close="handleClose"
      top="8vh"
    >
      <el-container>
        <el-main style="padding: 10px;min-height: 200px;overflow:hidden;">
          <el-form :inline="true" :model="formObj" class="demo-form-inline">
            <el-form-item label="表单分类名称">
              <el-input
                v-model="formObj.table"
                placeholder="请输入表单分类名称进行搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="表单字段名称">
              <el-input
                v-model="formObj.key"
                placeholder="请输入表单字段名称进行搜索"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="formSearch">搜索</el-button>
              <el-button @click="clearSearch">
                <el-tooltip content="将搜索条件进行清空">
                  <i class="btn-tip icon-question" /> </el-tooltip
                >清空搜索
              </el-button>
            </el-form-item>
            <br />
            <el-form-item v-if="!isAsspEditPage">
              <el-button @click="getDefaultByFormKey()">
                <el-tooltip
                  content="将表单权限重置为初始化权限，点击确定按钮后生效。"
                >
                  <i class="btn-tip icon-question" /> </el-tooltip
                >重置
              </el-button>
              <el-popconfirm
                style="margin: 0 10px"
                title="确定清空吗？"
                @onConfirm="emptyAll"
                trigger="hover"
              >
                <el-button type="danger" slot="reference">
                  <el-tooltip
                    content="该功能将直接清空表单的权限设置，请谨慎使用。"
                  >
                    <i class="btn-tip icon-question" /> </el-tooltip
                  >清空
                </el-button>
              </el-popconfirm>
            </el-form-item>
            <el-form-item v-if="!isAsspEditPage" style="float: right">
              <el-button @click="addNewField()">
                <el-tooltip
                  content="该功能将获取新增字段，初始化新增字段的默认权限。"
                >
                  <i class="btn-tip icon-question" /> </el-tooltip
                >新增字段权限
              </el-button>
            </el-form-item>
            <el-form-item
              v-if="isAsspEditPage"
              style="width: -webkit-fill-available;text-align: right"
            >
              <el-button style="color: #999;border-color: #999">
                <el-tooltip content="系统字段不可进行授权操作！">
                  <i class="btn-tip icon-question" /> </el-tooltip
                >系统字段
              </el-button>
            </el-form-item>
          </el-form>
          <el-scrollbar
            class="scrollbar-fullheight"
            :wrapStyle="[{ maxHeight: '550px' }]"
          >
            <table
              class="table table-bordered form-auth__table"
              style="border-spacing: 0;width: 100%;max-height: 400px;overflow: initial;color: #333"
            >
              <thead>
                <tr>
                  <th width="16%" rowspan="2">字段</th>
                  <th width="14%">只读权限</th>
                  <th width="14%">编辑权限</th>
                  <th width="14%">必填权限</th>
                  <th width="14%">是否隐藏</th>
                  <th
                    width="14%"
                    v-if="pageParams.type == '1' && !isAsspEditPage"
                  >
                    用户是否可操作授权
                  </th>
                </tr>
                <tr>
                  <td style="text-align: right">
                    <el-button @click="clickAll('read', 'everyone')"
                      >所有人</el-button
                    >
                    <el-button @click="clickAll('read', 'none')"
                      >无权限</el-button
                    >
                  </td>
                  <td>
                    <el-button @click="clickAll('write', 'everyone')"
                      >所有人</el-button
                    >
                    <el-button @click="clickAll('write', 'none')"
                      >无权限</el-button
                    >
                  </td>
                  <td>
                    <el-button @click="clickAll('required', 'everyone')"
                      >所有人</el-button
                    >
                    <el-button @click="clickAll('required', 'none')"
                      >无权限</el-button
                    >
                  </td>
                  <td style="text-align: center">
                    <el-button @click="hideOrShowAll()">{{
                      checkIsAllhide() ? "隐藏" : "显示"
                    }}</el-button>
                  </td>
                  <td v-if="pageParams.type == '1' && !isAsspEditPage">
                    <el-button @click="clickAll('edit', 'everyone')"
                      >所有人</el-button
                    >
                    <el-button @click="clickAll('edit', 'none')"
                      >无权限</el-button
                    >
                  </td>
                </tr>
              </thead>
              <tbody
                v-for="table in subTableList"
                :key="table.tableName"
                class="filed_body"
              >
                <template v-if="!table.hide">
                  <tr>
                    <th
                      :colspan="
                        pageParams.type == '1' && !isAsspEditPage ? 6 : 5
                      "
                    >
                      <span style="float: left;">
                        <span v-if="table.main">主表</span>
                        <span v-if="!table.main">子表</span>
                        ——{{ table.description }} ({{ table.tableName }})
                      </span>
                      <span v-if="!table.main" class="sub-auth__span">
                        <el-checkbox v-model="table.rights.add"
                          >添加</el-checkbox
                        >
                        <el-checkbox v-model="table.rights.del"
                          >删除</el-checkbox
                        >
                        <el-checkbox v-model="table.rights.copy"
                          >复制</el-checkbox
                        >
                        <el-checkbox v-model="table.rights.hidden"
                          >隐藏</el-checkbox
                        >
                        <el-checkbox v-model="table.rights.required"
                          >必填</el-checkbox
                        >
                      </span>
                    </th>
                  </tr>
                  <tr v-for="field in table.fields" :key="field.fieldName">
                    <template v-if="!field.hide">
                      <td
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        <span
                          v-if="
                            indexOf(
                              field.title || field.description,
                              '固定文本'
                            )
                          "
                          >固定文本</span
                        >
                        <span v-else
                          >{{ field.title || field.description }} ({{ field.fieldName }})</span
                        >
                      </td>
                      <td
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        <div
                          style="display: flex;justify-content: space-around"
                        >
                          <div style="width: 3em">
                            {{ rightToDesc(field["read"]) }}
                          </div>
                          <el-switch
                            v-if="field.read[0] && field.read[0].type"
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            v-model="field.read[0].type"
                            active-value="everyone"
                            inactive-value="none"
                          >
                          </el-switch>
                          <el-button
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            icon="el-icon-edit-outline"
                            @click="fieldDialog(field, 'read')"
                          ></el-button>
                        </div>
                      </td>
                      <td
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        <div
                          style="display: flex;justify-content: space-around"
                        >
                          <div style="width: 3em">
                            {{ rightToDesc(field["write"]) }}
                          </div>
                          <el-switch
                            v-if="field.write[0] && field.write[0].type"
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            v-model="field.write[0].type"
                            active-value="everyone"
                            inactive-value="none"
                          >
                          </el-switch>
                          <el-button
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            icon="el-icon-edit-outline"
                            @click="fieldDialog(field, 'write')"
                          ></el-button>
                        </div>
                      </td>
                      <td
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        <div
                          style="display: flex;justify-content: space-around"
                        >
                          <div style="width: 3em">
                            {{ rightToDesc(field["required"]) }}
                          </div>
                          <el-switch
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            v-if="field.required[0] && field.required[0].type"
                            v-model="field.required[0].type"
                            active-value="everyone"
                            inactive-value="none"
                          >
                          </el-switch>
                          <el-button
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            icon="el-icon-edit-outline"
                            @click="fieldDialog(field, 'required')"
                          ></el-button>
                        </div>
                      </td>
                      <td
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        {{ checkIshide(field) }}
                        <el-button
                          :disabled="
                            isAsspEditPage &&
                              field.edit[0] &&
                              field.edit[0].type &&
                              field.edit[0].type === 'none'
                          "
                          @click="hideColumn(field)"
                          >{{
                            checkIshide(field) == "是" ? "显示" : "隐藏"
                          }}</el-button
                        >
                      </td>
                      <td
                        v-if="pageParams.type == '1' && !isAsspEditPage"
                        :class="{
                          noOperateClass:
                            isAsspEditPage &&
                            field.edit[0] &&
                            field.edit[0].type &&
                            field.edit[0].type === 'none'
                        }"
                      >
                        <div
                          style="display: flex;justify-content: space-around"
                        >
                          <div style="width: 3em">
                            {{ rightToDesc(field["edit"]) }}
                          </div>
                          <el-switch
                            v-if="field.edit[0] && field.edit[0].type"
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            v-model="field.edit[0].type"
                            active-value="everyone"
                            inactive-value="none"
                          >
                          </el-switch>
                          <el-button
                            :disabled="
                              isAsspEditPage &&
                                field.edit[0] &&
                                field.edit[0].type &&
                                field.edit[0].type === 'none'
                            "
                            icon="el-icon-edit-outline"
                            @click="fieldDialog(field, 'edit')"
                          ></el-button>
                        </div>
                      </td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </el-scrollbar>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveAuth" size="medium"
          >确 定</el-button
        >
        <el-button @click="dialogVisible = false" size="medium"
          >取 消</el-button
        >
      </span>
    </el-dialog>
    <eip-auth-dialog @onConfirm="filedAuthConfirm" ref="flowFormFiledAuth" />
  </div>
</template>

<script>
import flow from "@/api/flow.js";
import req from "@/request.js";
import { mapState, mapActions } from "vuex";
import deepmerge from "deepmerge";

const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");

export default {
  props: ["defId", "topDefKey", "version", "title", "nodeId"],
  components: { eipAuthDialog },
  data() {
    return {
      dialogVisible: false,
      _oldPermission: {},
      subTableList: [],
      permissionList: [],
      pageParams: {},
      curAuthieldObj: {},
      loading: false,
      formObj: {
        table: "",
        key: ""
      },
      defaultFormAuth: {}
    };
  },
  computed: mapState({
    isAsspEditPage: function() {
      return this.$route.name === "asspFlowDesign";
    }
  }),
  methods: {
    getDefaultFormAuth(quParam) {
      let ajaxParams = deepmerge({}, quParam, { clone: true });
      ajaxParams.type = "1";
      delete ajaxParams.nodeId;
      return new Promise(resolve => {
        req
          .post(
            req.getContext().form + "/form/rights/v1/getPermission",
            ajaxParams
          )
          .then(response => {
            let data = response.data;
            for (let key in data.json.table) {
              for (let field in data.json.table[key].fields) {
                if (!data.json.table[key].fields[field].edit) {
                  data.json.table[key].fields[field].edit = [
                    { type: "everyone" }
                  ];
                }
              }
            }
            this.defaultFormAuth = data.json.table;
            resolve(true);
          });
      });
    },
    async showDialog(param) {
      this.dialogVisible = true;
      this.loading = true;
      let this_ = this;
      this.pageParams = param;
      let quParam = JSON.parse(JSON.stringify(param));
      if (!param.version) quParam.version = this.version;
      quParam.needTitle = "1";
      if (this.isAsspEditPage) {
        await this.getDefaultFormAuth(quParam);
      }
      req
        .post(req.getContext().form + "/form/rights/v1/getPermission", quParam)
        .then(response => {
          let data = response.data;
          if (param.type == "1") {
            for (let key in data.json.table) {
              for (let field in data.json.table[key].fields) {
                if (!data.json.table[key].fields[field].edit) {
                  data.json.table[key].fields[field].edit = [
                    { type: "everyone" }
                  ];
                }
              }
            }
          } else if (param.type == "2") {
            for (let key in data.json.table) {
              for (let field in data.json.table[key].fields) {
                if (!data.json.table[key].fields[field].edit) {
                  data.json.table[key].fields[field].edit = [
                    { type: "everyone" }
                  ];
                }
                if (!data.json.table[key].fields[field].write) {
                  data.json.table[key].fields[field].write = [
                    { type: "everyone" }
                  ];
                }
                if (!data.json.table[key].fields[field].required) {
                  data.json.table[key].fields[field].required = [
                    { type: "everyone" }
                  ];
                }
              }
            }
          }
          if (this.isAsspEditPage) {
            for (let key in data.json.table) {
              for (let field in data.json.table[key].fields) {
                if (!this.defaultFormAuth[key].fields[field]) {
                  data.json.table[key].fields[field].edit = [
                    { type: "everyone" }
                  ];
                } else {
                  data.json.table[key].fields[
                    field
                  ].edit = this.defaultFormAuth[key].fields[field].edit;
                }
              }
            }
          }
          data.permissionList.push({ type: "none", title: "无" });
          this_._oldPermission = JSON.parse(JSON.stringify(data));
          this_.handleData(data);
          let permissionObj = {};
          for (var i = 0, p; (p = data.permissionList[i++]); ) {
            permissionObj[p.type] = p.title;
          }
          this_.permissionList = permissionObj;
          this.clearSearch();
          this.loading = false;
        });
    },
    handleClose: function() {
      this.dialogVisible = false;
    },
    addNewField: function() {
      let this_ = this;
      req
        .post(
          req.getContext().form +
            "/form/rights/v1/getDefaultByFormKey?type=1&needTitle=1&formKey=" +
            this.pageParams.formKey,
          this.pageParams
        )
        .then(response => {
          let data = response.data;
          for (let key in data.json.table) {
            for (let field in data.json.table[key].fields) {
              if (!data.json.table[key].fields[field].edit) {
                data.json.table[key].fields[field].edit = [
                  { type: "everyone" }
                ];
              }
            }
          }
          if (this_._oldPermission) {
            // 不存在的字段，添加进来
            this.deepMerge(data, this_._oldPermission);
          }
          this_.handleData(data);
        });
    },
    deepMerge: function(obj1, obj2) {
      var key;
      for (key in obj2) {
        if (!obj1.hasOwnProperty(key) && key !== "permissionList") {
          delete obj2[key];
        }
        // 如果target(也就是obj1[key])存在，且是对象的话再去调用deepMerge，否则就是obj1[key]里面没这个对象，需要与obj2[key]合并
        if (!obj2.hasOwnProperty(key)) continue;
        obj1[key] =
          obj1[key] && obj1[key].toString() === "[object Object]"
            ? this.deepMerge(obj1[key], obj2[key])
            : (obj1[key] = obj2[key]);
      }
      return obj1;
    },
    emptyAll: function() {
      let this_ = this;
      req
        .get(
          req.getContext().form +
            "/form/rights/v1/emptyAll?flowKey=" +
            this.pageParams.flowKey +
            "&version=" +
            this.version
        )
        .then(response => {
          let data = response.data;
          if (data.state) {
            this_.$message.success(data.message);
            this_.showDialog(this.pageParams);
          } else {
            this_.$message.fail(data.message);
          }
        });
    },
    getDefaultByFormKey: function() {
      let this_ = this;
      req
        .post(
          req.getContext().form +
            "/form/rights/v1/getDefaultByFormKey?type=1&needTitle=1&formKey=" +
            this.pageParams.formKey,
          this.pageParams
        )
        .then(response => {
          let data = response.data;
          for (let key in data.json.table) {
            for (let field in data.json.table[key].fields) {
              if (!data.json.table[key].fields[field].edit) {
                data.json.table[key].fields[field].edit = [
                  { type: "everyone" }
                ];
              }
            }
          }
          this_.handleData(data);
        });
    },
    hideOrShowAll: function() {
      if (this.checkIsAllhide()) {
        this.hiddenAll();
      } else {
        this.editAll();
      }
    },
    hiddenAll: function() {
      this.clickAll("read", "none");
      this.clickAll("write", "none");
      this.clickAll("required", "none");
      // this.clickAll("edit", "none");
    },
    editAll: function() {
      this.clickAll("read", "everyone");
      this.clickAll("write", "none");
      this.clickAll("required", "none");
      // this.clickAll("edit", "everyone");
    },
    /**
     * 批量权限选择 rightType：权限类型 只读-"read" 编辑-"write" 必填-"required"
     */
    clickAll: function(rightType, type) {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].fields;
        for (let j = 0, f; (f = fields[j++]); ) {
          if (this.isAsspEditPage) {
            if (
              !f.hide &&
              f.edit &&
              f.edit[0] &&
              f.edit[0].type &&
              f.edit[0].type === "everyone"
            ) {
              f[rightType] = [{ type: type }];
            }
          } else {
            if (!f.hide) {
              f[rightType] = [{ type: type }];
            }
          }
        }
      }
    },
    checkIsAllhide: function() {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].fields;
        if (fields && fields.constructor == Array) {
          for (var j = 0; j < fields.length; j++) {
            var file = fields[j];
            if (this.checkIshide(file) == "否") {
              return true;
            }
          }
        }
      }
      return false;
    },
    checkIshide: function(file) {
      let desc = "是";
      if (file && file.read && file.read.length > 0) {
        if (file.read[0].type != "none") {
          desc = "否";
          return desc;
        }
      }
      if (file && file.required && file.required.length > 0) {
        if (file.required[0].type != "none") {
          desc = "否";
          return desc;
        }
      }
      if (file && file.write && file.write.length > 0) {
        if (file.write[0].type != "none") {
          desc = "否";
          return desc;
        }
      }
      return desc;
    },
    hideColumn: function(field) {
      if (this.checkIshide(field) == "否") {
        field.read = [{ type: "none" }];
        field.required = [{ type: "none" }];
        field.write = [{ type: "none" }];
        // field.edit = [{ type: "none" }];
      } else {
        field.read = [{ type: "everyone" }];
        field.required = [{ type: "none" }];
        field.write = [{ type: "everyone" }];
        // field.edit = [{ type: "everyone" }];
      }
    },
    fieldDialog: function(field, rightType) {
      this.curAuthieldObj["f"] = field;
      this.curAuthieldObj["t"] = rightType;
      let tmp = JSON.parse(JSON.stringify(field[rightType]));
      let conf = {
        right: tmp,
        permissionList: this._oldPermission.permissionList
      };
      this.$refs.flowFormFiledAuth.showDialog(conf);
    },
    filedAuthConfirm: function(conf) {
      this.curAuthieldObj["f"][this.curAuthieldObj["t"]] = conf;
    },
    rightToDesc: function(right) {
      let desc = "";
      right.forEach(element => {
        if (desc) {
          desc += " 和 ";
        }
        let str = this.permissionList[element.type];
        if (element.name) {
          str += ":" + element.name;
        } else if (element.id) {
          str += ":" + element.id;
        }
        desc += str;
      });
      return desc;
    },
    indexOf: function(data, val) {
      if (data.indexOf(val) != -1) {
        return true;
      }
      return false;
    },
    saveAuth: function() {
      let param = JSON.parse(JSON.stringify(this.pageParams));
      // 提交前拼装回json
      param.permission = {};
      param.permission.table = {};
      var tmp = JSON.parse(JSON.stringify(this.subTableList));
      for (const iterator of tmp) {
        let _fields = {};
        for (const f of iterator.fields) {
          _fields[f.fieldName] = f;
        }
        iterator.fields = _fields;
        param.permission.table[iterator.tableName] = iterator;
      }
      //如果为实例情况，清除读写权限。//放开实例可编辑权限
      // if (param.type == "2") {
      //   this.handPermissionData(param.permission);
      // }
      param.permission = JSON.stringify(param.permission);
      if (!param.version) param.version = this.version;
      let this_ = this;
      req
        .post(req.getContext().form + "/form/rights/v1/save", param)
        .then(response => {
          let data = response.data;
          if (data.state) {
            this_.$message.success(data.message);
            this_.dialogVisible = false;
          } else {
            this_.$message.fail(data.message);
          }
        });
    },
    handPermissionData: function(json) {
      //param.permission
      let tableJson = json.table;
      //遍历表
      for (let key in tableJson) {
        //获取字段
        let fields = tableJson[key].fields;
        //遍历字段
        for (let fieleName in fields) {
          //字段信息
          let field = fields[fieleName];
          delete field.write;
          delete field.required;
        }
      }
      let opinions = json.opinion;
      if (!opinions) return;

      for (var key in opinions) {
        let opinion = opinions[key];
        delete opinion.write;
        delete opinion.required;
      }
    },
    handleData: function(data) {
      let tableSn = data.tableSn;
      data = data.json;
      this.subTableList = [];
      tableSn.forEach(obj => {
        let temp = data.table[obj.name_];
        if (temp) {
          temp.tableName = obj.name_;
          let tempArr = [];
          for (let fieldName in temp.fields) {
            let fieldTemp = temp.fields[fieldName];
            fieldTemp.fieldName = fieldName;
            tempArr.push(fieldTemp);
          }
          tempArr.sort(function(a, b) {
            return a.sn - b.sn;
          });
          temp.fields = tempArr;
          this.subTableList.push(temp);
        }
      });
    },
    formSearch() {
      if (!this.formObj.table && !this.formObj.key) {
        this.subTableList.forEach(table => {
          table.hide = false;
          table.fields.forEach(field => {
            field.hide = false;
          });
        });
        this.$forceUpdate();
        return;
      }
      if (this.formObj.table && this.formObj.key) {
        this.subTableList.forEach(table => {
          if (!table.description.includes(this.formObj.table)) {
            table.hide = true;
          } else {
            table.hide = false;
            table.fields.forEach(field => {
              if (!field.title.includes(this.formObj.key)) {
                field.hide = true;
              } else {
                field.hide = false;
              }
            });
          }
        });
        this.$forceUpdate();
        return;
      }
      if (this.formObj.table) {
        this.subTableList.forEach(table => {
          if (!table.description.includes(this.formObj.table)) {
            table.hide = true;
          } else {
            table.hide = false;
          }
        });
        this.$forceUpdate();
        return;
      }
      if (this.formObj.key) {
        this.subTableList.forEach(table => {
          table.fields.forEach(field => {
            if (!field.title.includes(this.formObj.key)) {
              field.hide = true;
            } else {
              field.hide = false;
            }
          });
          const fieldHideLength = table.fields.filter(x => x.hide);
          if (fieldHideLength.length === table.fields.length) {
            table.hide = true;
          } else {
            table.hide = false;
          }
        });
        this.$forceUpdate();
        return;
      }
    },
    clearSearch() {
      this.formObj.table = "";
      this.formObj.key = "";
      this.formSearch();
    }
  }
};
</script>

<style scoped>
div >>> .el-dialog__body {
  padding: 10px;
}

i.btn-tip {
  margin-right: 5px;
}

.form-auth__table th,
.form-auth__table td {
  border-top: 1px solid #e7eaec;
  border-left: 1px solid #e7eaec;
  line-height: 1.4em;
  padding: 8px;
  vertical-align: middle;
}

.form-auth__table > thead > tr > th,
.form-auth__table > tbody > tr > th {
  background: #fafafa;
}

.table {
  border-bottom: 1px solid #e7eaec;
  border-right: 1px solid #e7eaec;
}

.filed_body >>> .el-button {
  float: right;
  padding: 4px 6px;
}

.sub-auth__span {
  float: left;
  margin-left: 20px;
}

.sub-auth__span >>> .el-checkbox__label {
  font-size: 12px;
}
.noOperateClass {
  color: #999;
}
</style>
