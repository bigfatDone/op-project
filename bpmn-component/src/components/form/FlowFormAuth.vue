<template>
  <div>
    <el-dialog
      title="表单授权"
      :visible.sync="dialogVisible"
      width="60%"
      appendToBody
      :close-on-click-modal="false"
      :before-close="handleClose"
      top="8vh"
    >
      <el-container>
        <el-header style="padding: 0;margin-bottom: 10px;height:30px">
          <el-button @click="getDefaultByFormKey()" style="margin-left: 10px;float:left">
            <el-tooltip content="将表单权限重置为初始化权限，点击确定按钮后生效。">
              <i class="btn-tip icon-question" /> </el-tooltip
            >重置
          </el-button>
          <el-popconfirm
            title="确定清空吗？"
            @onConfirm="emptyAll"
            trigger="hover"
            style="margin-left: 10px;float:left"
          >
            <el-button type="danger" slot="reference">
              <el-tooltip content="该功能将直接清空表单的权限设置，请谨慎使用。">
                <i class="btn-tip icon-question" /> </el-tooltip
              >清空
            </el-button>
          </el-popconfirm>
          <!--          <el-button @click="addNewField()" style="float:right;margin-right: 10px;">-->
          <!--            <el-tooltip content="该功能将获取新增字段，初始化新增字段的默认权限。">-->
          <!--              <i class="btn-tip icon-question" /> </el-tooltip-->
          <!--            >新增字段权限-->
          <!--          </el-button>-->
        </el-header>
        <el-main style="padding: 10px;max-height: 500px;min-height: 200px;overflow:hidden;">
          <el-scrollbar class="scrollbar-fullheight" :wrapStyle="[{ maxHeight: '500px' }]">
            <table
              class="table table-bordered form-auth__table"
              style="border-spacing: 0;width: 100%;max-height: 400px;overflow: initial;"
            >
              <thead>
                <tr>
                  <th width="15%" rowspan="2">字段</th>
                  <th width="20%" v-if="pageParams.type != '2'">只读权限</th>
                  <th width="80%" v-if="pageParams.type == '2'">只读权限</th>
                  <th width="20%" v-if="pageParams.type != '2'">编辑权限</th>
                  <th width="20%" v-if="pageParams.type != '2'">必填权限</th>
                  <th width="20%" v-if="pageParams.type != '2'">是否隐藏</th>
                </tr>
                <tr>
                  <td style="text-align: right">
                    <el-button @click="clickAll('read', 'everyone')">所有人</el-button>
                    <el-button @click="clickAll('read', 'none')">无权限</el-button>
                  </td>
                  <td v-if="pageParams.type != '2'">
                    <el-button @click="clickAll('write', 'everyone')">所有人</el-button>
                    <el-button @click="clickAll('write', 'none')">无权限</el-button>
                  </td>
                  <td v-if="pageParams.type != '2'">
                    <el-button @click="clickAll('required', 'everyone')">所有人</el-button>
                    <el-button @click="clickAll('required', 'none')">无权限</el-button>
                  </td>
                  <td style="text-align: center" v-if="pageParams.type != '2'">
                    <el-button @click="hideOrShowAll()">{{
                      checkIsAllhide() ? '隐藏' : '显示'
                    }}</el-button>
                  </td>
                </tr>
              </thead>
              <tbody v-for="(table, idx) in subTableList" :key="idx" class="filed_body">
                <tr>
                  <th colspan="5">
                    <span style="float: left;">
                      <!--                      <span v-if="table.main">主表</span>-->
                      <!--                      <span v-if="!table.main">子表</span>-->
                      <!--                      ——-->
                      表名：{{ table.name }}
                    </span>
                    <span v-if="pageParams.type != '2' && !table.main" class="sub-auth__span">
                      <!--                      <el-checkbox v-model="table.rights.add">添加</el-checkbox>-->
                      <!--                      <el-checkbox v-model="table.rights.del">删除</el-checkbox>-->
                      <!--                      <el-checkbox v-model="table.rights.copy">复制</el-checkbox>-->
                      <!--                      <el-checkbox v-model="table.rights.hidden">隐藏</el-checkbox>-->
                      <!--                      <el-checkbox v-model="table.rights.required">必填</el-checkbox>-->
                    </span>
                  </th>
                </tr>
                <tr v-for="field in table.entityFieldList" :key="field.name">
                  <td>
                    <span v-if="indexOf(field.description, '固定文本')">固定文本</span>
                    <span v-if="!indexOf(field.description, '固定文本')" class="font-semibold">{{
                      field.description
                    }}</span>
                  </td>
                  <td>
                    {{ rightToDesc(field['read']) }}
                    <el-button
                      icon="el-icon-edit-outline"
                      @click="fieldDialog(field, 'read')"
                    ></el-button>
                  </td>
                  <td v-if="pageParams.type != '2'">
                    {{ rightToDesc(field['write']) }}
                    <el-button
                      icon="el-icon-edit-outline"
                      @click="fieldDialog(field, 'write')"
                    ></el-button>
                  </td>
                  <td v-if="pageParams.type != '2'">
                    {{ rightToDesc(field['required']) }}
                    <el-button
                      icon="el-icon-edit-outline"
                      @click="fieldDialog(field, 'required')"
                    ></el-button>
                  </td>
                  <td v-if="pageParams.type != '2'">
                    {{ checkIshide(field) }}
                    <el-button @click="hideColumn(field)">{{
                      checkIshide(field) == '是' ? '显示' : '隐藏'
                    }}</el-button>
                  </td>
                </tr>
              </tbody>
            </table>
          </el-scrollbar>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveAuth" size="medium">确 定</el-button>
        <el-button @click="dialogVisible = false" size="medium">取 消</el-button>
      </span>
    </el-dialog>
    <eip-auth-dialog @onConfirm="filedAuthConfirm" ref="flowFormFiledAuth" />
  </div>
</template>

<script>
import { Form } from '@/api';
import merge from 'lodash/merge';
const eipAuthDialog = () => import('./EipAuthDialog.vue');

export default {
  props: ['defId', 'topDefKey'],
  components: { eipAuthDialog },
  data() {
    return {
      dialogVisible: false,
      oldPermission: {},
      subTableList: [],
      permissionList: [],
      pageParams: {},
      curAuthieldObj: {},
      currentFormKey: '',
      elementId: ''
    };
  },
  methods: {
    showDialog(param) {
      this.dialogVisible = true;
      this.pageParams = param;
      this.currentFormKey = param.formKey;
      this.elementId = param.elementId;
      param.formKey && this.getPermissionStructureByFormKey();
    },
    // 根据formKey获取权限列表
    async getPermissionStructureByFormKey() {
      let this_ = this;
      const loading = this.$loading();
      const { status, data } = await this.$request()
        .get(Form.getPermissionStructureByFormKey.replace(`{formKey}`, this.currentFormKey))
        .finally(() => loading.close());

      const { configData } = window.bpmnInstances;
      let permission = [];
      if (
        configData &&
        configData.defConfigData &&
        configData.defConfigData[this.elementId] &&
        configData.defConfigData[this.elementId].permission
      ) {
        permission = configData.defConfigData[this.elementId].permission;
      }
      if (status) {
        this.subTableList = merge(data.table, permission);
        console.log(this.subTableList);
        this.oldPermission = JSON.parse(JSON.stringify(data));
      }
      let permissionObj = {};
      for (var i = 0, p; (p = data.permissionList[i++]); ) {
        permissionObj[p.type] = p.title;
      }
      this_.permissionList = permissionObj;
    },
    handleClose: function() {
      this.dialogVisible = false;
    },
    addNewField: function() {
      let this_ = this;
      this.$request
        .post(
          '/assp-portal-eureka/form/rights/v1/getDefaultByFormKey?type=1&formKey=' +
            this.pageParams.formKey,
          this.pageParams
        )
        .then(response => {
          let data = response.data;
          if (this_.oldPermission) {
            // 不存在的字段，添加进来
            this.deepMerge(data, this_.oldPermission);
          }
          this_.handleData(data);
        });
    },
    deepMerge: function(obj1, obj2) {
      var key;
      for (key in obj2) {
        // 如果target(也就是obj1[key])存在，且是对象的话再去调用deepMerge，否则就是obj1[key]里面没这个对象，需要与obj2[key]合并
        // eslint-disable-next-line no-prototype-builtins
        if (!obj2.hasOwnProperty(key)) continue;
        obj1[key] =
          obj1[key] && obj1[key].toString() === '[object Object]'
            ? this.deepMerge(obj1[key], obj2[key])
            : (obj1[key] = obj2[key]);
      }
      return obj1;
    },
    emptyAll: function() {
      let this_ = this;
      this.$request
        .get('/form/rights/v1/emptyAll?flowKey=' + this.pageParams.flowKey)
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
      this.$request
        .post(
          '/form/rights/v1/getDefaultByFormKey?type=1&formKey=' + this.pageParams.formKey,
          this.pageParams
        )
        .then(response => {
          let data = response.data;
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
      this.clickAll('read', 'none');
      this.clickAll('write', 'none');
      this.clickAll('required', 'none');
    },
    editAll: function() {
      this.clickAll('read', 'everyone');
      this.clickAll('write', 'none');
      this.clickAll('required', 'none');
    },
    /**
     * 批量权限选择 rightType：权限类型 只读-"read" 编辑-"write" 必填-"required"
     */
    clickAll: function(rightType, type) {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].entityFieldList;
        for (let j = 0, f; (f = fields[j++]); ) {
          f[rightType] = [{ type: type }];
        }
      }
    },
    checkIsAllhide: function() {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].entityFieldList;
        if (fields && fields.constructor == Array) {
          for (var j = 0; j < fields.length; j++) {
            var file = fields[j];
            if (this.checkIshide(file) == '否') {
              return true;
            }
          }
        }
      }
      return false;
    },
    checkIshide: function(file) {
      let desc = '是';
      if (file && file.read && file.read.length > 0) {
        if (file.read[0].type != 'none') {
          desc = '否';
          return desc;
        }
      }
      if (file && file.required && file.required.length > 0) {
        if (file.required[0].type != 'none') {
          desc = '否';
          return desc;
        }
      }
      if (file && file.write && file.write.length > 0) {
        if (file.write[0].type != 'none') {
          desc = '否';
          return desc;
        }
      }
      return desc;
    },
    hideColumn: function(field) {
      if (this.checkIshide(field) == '否') {
        field.read = [{ type: 'none' }];
        field.required = [{ type: 'none' }];
        field.write = [{ type: 'none' }];
      } else {
        field.read = [{ type: 'everyone' }];
        field.required = [{ type: 'none' }];
        field.write = [{ type: 'everyone' }];
      }
    },
    fieldDialog: function(field, rightType) {
      this.curAuthieldObj['f'] = field;
      this.curAuthieldObj['t'] = rightType;
      let tmp = JSON.parse(JSON.stringify(field[rightType]));
      // TODO 暂时仅支持【everyone/none】所有人/无

      const permissionList = this.oldPermission.permissionList.filter(
        item => item.type == 'everyone'
      );
      permissionList.push({ type: 'none', title: '无' });
      let conf = {
        right: tmp,
        permissionList
      };
      this.$refs.flowFormFiledAuth.showDialog(conf);
    },
    filedAuthConfirm(conf) {
      this.curAuthieldObj['f'][this.curAuthieldObj['t']] = conf;
    },
    rightToDesc(right) {
      let desc = '';
      right.forEach(element => {
        if (desc) {
          desc += ' 和 ';
        }
        let str = this.permissionList[element.type];
        if (element.name) {
          str += ':' + element.name;
        } else if (element.id) {
          str += ':' + element.id;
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
      let permission = JSON.parse(JSON.stringify(this.subTableList));
      this.$emit('on-form-auth', { ...param, permission });
      this.dialogVisible = false;
      // // 提交前拼装回json
      // param.permission = {};
      // param.permission.table = {};
      // var tmp = JSON.parse(JSON.stringify(this.subTableList));
      // console.log(tmp);
      // for (const iterator of tmp) {
      //   let _fields = {};
      //   for (const f of iterator.fields) {
      //     _fields[f.fieldName] = f;
      //   }
      //   iterator.fields = _fields;
      //   param.permission.table[iterator.tableName] = iterator;
      // }
      // //如果为实例情况，清除读写权限。
      // if (param.type == '2') {
      //   this.handPermissionData(param.permission);
      // }
      // param.permission = JSON.stringify(param.permission);
      // let this_ = this;
      // this.$request.post('/form/rights/v1/save', param).then(response => {
      //   let data = response.data;
      //   if (data.state) {
      //     this_.$message.success(data.message);
      //     this_.dialogVisible = false;
      //   } else {
      //     this_.$message.fail(data.message);
      //   }
      // });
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
      this.subTableList = data;

      // let tableSn = data.tableSn;
      // data = data.json;
      // this.subTableList = [];
      // tableSn.forEach(obj => {
      //   let temp = data.table[obj.name_];
      //   if (temp) {
      //     temp.tableName = obj.name_;
      //     let tempArr = [];
      //     for (let fieldName in temp.fields) {
      //       let fieldTemp = temp.fields[fieldName];
      //       fieldTemp.fieldName = fieldName;
      //       tempArr.push(fieldTemp);
      //     }
      //     tempArr.sort(function(a, b) {
      //       return a.sn - b.sn;
      //     });
      //     temp.fields = tempArr;
      //     this.subTableList.push(temp);
      //   }
      // });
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
</style>
