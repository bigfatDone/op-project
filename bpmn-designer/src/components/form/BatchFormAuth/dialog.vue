<template>
  <el-dialog
    class="flow-form-auth-dialog"
    title="表单授权"
    :visible.sync="dialogVisible"
    width="70%"
    appendToBody
    :close-on-click-modal="false"
    @closed="handleClose"
    top="8vh"
  >
    <el-row style="height: 50px; line-height: 50px;">
      <el-col :span="6">
        <el-input size="medium" placeholder="请输入内容" v-model="keyword" clearable>
          <template slot="prepend">表字段名</template>
        </el-input>
      </el-col>
      <el-col :span="3" v-if="isAdminSystem">
        <span>&nbsp;系统字段：</span>
        <el-switch v-model="filterSystemField" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
      </el-col>
      <el-col :span="5" v-if="isAssp">
        &nbsp;可配置字段
        <el-switch v-model="notConfigField" style="padding-bottom: 4px;" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
        <el-tooltip content="涉及基础信息、金额计算字段等，业务端不可配置节点授权，如需修改请联系<营销信息中心>">
            <i class="property-tip icon-question" />
          </el-tooltip>不可配置字段
      </el-col>
      <el-col :span="10" style="display: flex;padding-left: 10px;">
        <activities-selector ref="activitiesSelector" @on-selector="activitiesSelector" :defConfigData="defConfigData" />
      </el-col>
    </el-row>
    <table class="table table-bordered form-auth__table" style="border-spacing: 0;width: 100%" v-if="!isLoading">
      <thead style="table-layout: fixed;">
      <tr>
        <th width="20%" rowspan="2">表单字段</th>
        <th width="20%" rowspan="2">模型字段</th>
        <th width="20%" v-if="pageParams.type != '2'">只读权限</th>
        <th width="80%" v-if="pageParams.type == '2'">只读权限</th>
        <th width="20%" v-if="pageParams.type != '2'">编辑权限</th>
        <th width="20%" v-if="pageParams.type != '2'">必填权限</th>
        <th width="20%" v-if="pageParams.type != '2'">是否隐藏</th>
      </tr>
      <tr>
        <td style="text-align: right">
          <el-button @click="clickAll('read', 'everyone')" :disabled="!isFormAuthConfig">所有人</el-button>
          <el-button @click="clickAll('read', 'none')" :disabled="!isFormAuthConfig">无权限</el-button>
        </td>
        <td v-if="pageParams.type != '2'">
          <el-button @click="clickAll('write', 'everyone')" :disabled="!isFormAuthConfig">所有人</el-button>
          <el-button @click="clickAll('write', 'none')" :disabled="!isFormAuthConfig">无权限</el-button>
        </td>
        <td v-if="pageParams.type != '2'">
          <el-button @click="clickAll('required', 'everyone')" :disabled="!isFormAuthConfig">所有人</el-button>
          <el-button @click="clickAll('required', 'none')" :disabled="!isFormAuthConfig">无权限</el-button>
        </td>
        <td style="text-align: center" v-if="pageParams.type != '2'">
          <el-button @click="hideOrShowAll()" :disabled="!isFormAuthConfig">{{
              checkIsAllhide() ? '隐藏' : '显示'
            }}</el-button>
        </td>
      </tr>
      </thead>
      <template v-if="subTableList.length">
        <tbody class="filed_body">
        <template v-for="(table, idx) in subTableList" >
          <tr :key="table.name+'_'+idx"
              v-if="table.entityFieldList && table.entityFieldList.length"
              v-show="whenSearchKeyword(table.name)">
            <th colspan="2">
              <span style="float: left;"> 表名：{{table.description}} ({{ table.name }})</span>
              <span v-if="pageParams.type != '2' && !table.main" class="sub-auth__span"></span>
            </th>
            <th colspan="3" align="left" v-if="table.relation !== 'MAIN'">
              <el-checkbox v-for="(tablePermission, index) in table.tablePermission"
                v-model="tablePermission.value"
                :label="tablePermission.label"
                :key="index">{{tablePermission.label}}</el-checkbox>
            </th>
          </tr>
          <template v-for="(field, fIndex) in table.entityFieldList">
            <tr :key="field.name+'_'+fIndex+'_'+idx" v-if="isShowField(field.cannotConfig)" v-show="!field.hidden" :class="{'active': batchFields.some((x)=> x.path === field.path)}">
              <td @click="addBatchField(field)">
                <span v-if="indexOf(field.customFieldName || field.description, '固定文本')">固定文本</span>
                <span v-else class="font-semibold">{{
                    field.customFieldName || field.description
                  }}</span>
              </td>
              <td @click="addBatchField(field)">
                <span>{{field.description}}</span>
              </td>
              <td>
                <div style="display: flex;justify-content: space-around;">
                  <div style="width: 50px;">{{ rightToDesc(field['read']) }}</div>
                  <el-switch
                    v-if="field.read[0] && field.read[0].type"
                    v-model="field.read[0].type"
                    active-value="everyone"
                    :disabled="!isFormAuthConfig"
                    style="margin-right: 20px;"
                    inactive-value="none">
                  </el-switch>
                  <el-button
                    icon="el-icon-edit-outline"
                    :disabled="!isFormAuthConfig"
                    @click="fieldDialog(field, 'read')"
                  ></el-button>
                </div>
              </td>
              <td v-if="pageParams.type != '2'">
                <div style="display: flex;justify-content: space-around;">
                  <div style="width: 50px;">{{ rightToDesc(field['write']) }}</div>
                  <el-switch
                   v-if="field.write[0] && field.write[0].type"
                    v-model="field.write[0].type"
                    active-value="everyone"
                    :disabled="!isFormAuthConfig"
                    style="margin-right: 20px;"
                    inactive-value="none">
                  </el-switch>
                  <el-button
                      icon="el-icon-edit-outline"
                      :disabled="!isFormAuthConfig"
                      @click="fieldDialog(field, 'write')"
                  ></el-button>
                </div>
              </td>
              <td v-if="pageParams.type != '2'">
                <div style="display: flex;justify-content: space-around;">
                  <div style="width: 50px;">{{ rightToDesc(field['required']) }}</div>
                  <el-switch
                    v-if="field.required[0] && field.required[0].type"
                    v-model="field.required[0].type"
                    active-value="everyone"
                    style=";margin-right: 20px;"
                    :disabled="!isFormAuthConfig"
                    inactive-value="none">
                  </el-switch>
                  <el-button
                      icon="el-icon-edit-outline"
                      :disabled="!isFormAuthConfig"
                      @click="fieldDialog(field, 'required')"
                  ></el-button>
                </div>
              </td>
              <td v-if="pageParams.type != '2'">
                {{ checkIshide(field) }}
                <el-button
                    :disabled="!isFormAuthConfig"
                    @click="hideColumn(field)">{{
                    checkIshide(field) == '是' ? '显示' : '隐藏'
                  }}</el-button>
              </td>
            </tr>
          </template>
        </template>
        </tbody>
      </template>
      <template v-else>
        <tr>
          <td colspan="5">
            <el-alert v-if="!isLoading" center type="error" description="暂无表和字段"/>
          </td>
        </tr>
      </template>
    </table>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" :disabled="isDisabledActivitys" @click="confirmDialogVisible = true" size="mini" v-if="isDefaultFormAuthConfig">确 定</el-button>
      <el-button @click="dialogVisible = false" size="mini">关闭</el-button>
    </span>

    <op-auth-dialog @onConfirm="filedAuthConfirm" ref="flowFormFiledAuth"/>
    <!-- 确认修改内容 -->
    <el-dialog
      class="flow-form-auth-dialog confirm"
      title="确认修改内容"
      :visible.sync="confirmDialogVisible"
      width="70%"
      appendToBody
      :close-on-click-modal="false"
      top="8vh"
      @opened="$refs.confirmActivitiesSelector.setDefaultActivity(currentActivities);">
      <div>
        <div v-if="batchFields.length">
          <table class="table table-bordered form-auth__table" style="border-spacing: 0;width: 100%">
            <thead style="table-layout: fixed;">
            <tr>
              <th width="15%">表单字段</th>
              <th width="15%">模型字段</th>
              <th width="25%">字段path</th>
              <th width="15%" v-if="pageParams.type != '2'">只读权限</th>
              <th width="15%" v-if="pageParams.type != '2'">编辑权限</th>
              <th width="15%" v-if="pageParams.type != '2'">必填权限</th>
            </tr>
            </thead>
            <template>
              <tbody class="filed_body">
                <tr :key="field.name+'_'+fIndex" v-for="(field, fIndex) in batchFields">
                  <td width="15%">
                    <span v-if="!indexOf(field.customFieldName || field.description, '固定文本')" class="font-semibold">{{
                        field.customFieldName || field.description
                      }}</span>
                  </td>
                  <td width="15%">
                    <span>{{field.description}}</span>
                  </td>
                  <td width="25%">
                    <span>{{field.path}}</span>
                  </td>
                  <td width="15%">
                    <div style="display: flex;justify-content: space-around;">
                      <div style="width: 50px;">{{ rightToDesc(field['read']) }}</div>
                      <el-switch
                        v-if="field.read[0] && field.read[0].type"
                        v-model="field.read[0].type"
                        active-value="everyone"
                        disabled
                        style="margin-right: 20px;"
                        inactive-value="none">
                      </el-switch>
                    </div>
                  </td>
                  <td width="15%" v-if="pageParams.type != '2'">
                    <div style="display: flex;justify-content: space-around;">
                      <div style="width: 50px;">{{ rightToDesc(field['write']) }}</div>
                      <el-switch
                      v-if="field.write[0] && field.write[0].type"
                        v-model="field.write[0].type"
                        active-value="everyone"
                        disabled
                        style="margin-right: 20px;"
                        inactive-value="none">
                      </el-switch>
                    </div>
                  </td>
                  <td width="15%" v-if="pageParams.type != '2'">
                    <div style="display: flex;justify-content: space-around;">
                      <div style="width: 50px;">{{ rightToDesc(field['required']) }}</div>
                      <el-switch
                        v-if="field.required[0] && field.required[0].type"
                        v-model="field.required[0].type"
                        active-value="everyone"
                        style=";margin-right: 20px;"
                        disabled
                        inactive-value="none">
                      </el-switch>
                    </div>
                  </td>
                </tr>
              </tbody>
            </template>
          </table>
        </div>
        <div>
          <activities-selector ref="confirmActivitiesSelector" :defConfigData="defConfigData" disabled/>
        </div>
      </div>
       <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveAuth" size="mini" v-if="isFormAuthConfig">确 定</el-button>
        <el-button @click="confirmDialogVisible = false" size="mini">关闭</el-button>
      </span>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { Form } from '@/api';
import { isArray } from 'min-dash';
import OpAuthDialog from '../OpAuthDialog';
import ActivitiesSelector from "@/components/common/ActivitiesSelector";
export default {
  name: 'flow-form-auth-dialog',
  props: {
    formPermissionUrl: String,
    isFormAuthConfig: {
      type: Boolean,
      default: false,
    },
    params: Object,
    originPermission: Array,
    defConfigData: Object,
    isAssp: {
      type: Boolean,
      default: false
    },
    disabledActivitys: { // 节点授权不可编辑
      type: Array,
      default: () => [],
    },
  },
  components: { OpAuthDialog, ActivitiesSelector },
  data() {
    return {
      dialogVisible: true,
      isLoading: false,
      oldPermission: {},
      currentActivities: [],
      subTableList: [],
      batchFields:[],
      permissionList: [],
      pageParams: {},
      curAuthieldObj: {},
      currentFormKey: '',
      elementId: '',
      keyword: '',
      filterSystemField: false,
      confirmDialogVisible: false,
      notConfigField: false,
      isDefaultFormAuthConfig: false,
      defaultConfig: {}
    };
  },
  watch: {
    keyword: {
      deep: true,
      handler: function () {
        this.filterFieldList()
      }
    },
    filterSystemField() {
      this.filterFieldList()
    },
    notConfigField(value) {
      if (value) {
        this.isFormAuthConfig = false
      } else {
        this.isFormAuthConfig = this.isDefaultFormAuthConfig
      }
    },
    dialogVisible() {
      this.notConfigField = false
      this.isFormAuthConfig = this.isDefaultFormAuthConfig
    }
  },
  computed: {
    isAdminSystem() {
      if(this.bpmn_AppCode) {
        return ['OPWF', 'PUMA'].includes(this.bpmn_AppCode.toUpperCase())
      } else {
        return false
      }
    },
    activities: {
      get: function () {
        const _elements = window.bpmnInstances.elementRegistry._elements;
        const _elementsArray = []
        for (const elementsKey in _elements) {
          if (elementsKey.indexOf('Activity_')!==-1) {
            _elements[elementsKey].element.businessObject.nodeId = elementsKey
            _elements[elementsKey].element.businessObject.aliasName = this.defConfigData?.[elementsKey]?.aliasName || ''
            _elementsArray.push(_elements[elementsKey].element.businessObject)
          }
        }
        return _elementsArray;
      },
      set: function (val) {
        this.activities = val;
      }
    },
    isDisabledActivitys() {
      let status = false
      this.currentActivities.forEach(item => {
        const activity = this.activities.find(activity => activity.id === item)
        if (activity) {
          if (this.disabledActivitys.some(disabledActivity => activity.name.indexOf(disabledActivity) != -1)) {
            status = true}
        }
      })
      if (this.isAssp) {
        this.handleConfigData(status)
        return status
      } else {
        return false
      }
    },
  },
  created() {
    this.currentActivities = []
    this.pageParams = this.params;
    this.currentFormKey = this.params.formKey;
    this.elementId = this.params.elementId;

    if (this.originPermission && !isArray(this.originPermission)) {
      this.originPermission = [];
    }
    this.params.formKey && this.getPermissionStructureByFormKey(this.originPermission);
  },
  mounted() {
    this.isDefaultFormAuthConfig = this.isFormAuthConfig;
    this.defaultConfig.isFormAuthConfig = this.isFormAuthConfig
  },
  methods: {
    handleConfigData(status) {
      if (status) {
        this.defaultConfig.status = true
        this.isFormAuthConfig = false
      } else if (this.defaultConfig.status) {
        this.isFormAuthConfig = this.defaultConfig.isFormAuthConfig
      }
    },
    filterFieldList() {
      this.subTableList.map(table => {
          table.entityFieldList.map(field => {
            if (!this.keyword) {
              field.hasOwnProperty('hidden') && delete field.hidden
            } else if (field.customFieldName.indexOf(this.keyword) == -1) {
              field.hidden = true
            } else {
              field.hidden = false
            }

            if(field.cannotConfig && this.filterSystemField) {
              field.hidden = true
            }
          })
        })
      },
    /**
     * @param originPermission 当前节点配置，需要新旧权限合并
     * */
    // 根据formKey获取权限列表
    async getPermissionStructureByFormKey() {
      const this_ = this;
      const loading = this.__Loading('正在拉去表单权限！');
      this.isLoading = true;
      const url = this.formPermissionUrl || Form.getPermissionStructureByFmkAndClType;
      const { status, data, message } = await this.$request()
        .get(url, { clientType: 'PC', formKey: this.currentFormKey })
        .finally(() => {
          loading.close();
          this.isLoading = false;
        });

      if (!status) return this.__Error(message);
      // 获取当前节点原本表单权限
      let permission = [];
      if (status) {
        let subTableList;
        // 结构会以右边为准，右边不存在，左边也不生效，合并后被删除
        if (!permission || !permission.length) {
          subTableList = data.table.map((table) => {
            table.entityFieldList.map(field => {
              field.path = `${table.name}.${field.name}`
              field.tableName = table.name
              return field
            })
            return table
          });
        } else {
          // 合并流程配置权限和表结构
          subTableList = data.table.map((table) => {
            const pTable = permission.find((p) => p.name === table.name);
            if (pTable) {
              table.entityFieldList = table.entityFieldList.map((field) => {
                const Pfield = pTable.entityFieldList.find((pF) => pF.name === field.name);
                if (Pfield) {
                  field.read = Pfield.read;
                  field.required = Pfield.required;
                  field.write = Pfield.write;
                }
                return field;
              });
            }
            // 合并表权限
            table.tablePermission.map(_tablePermission => {
              if (pTable && pTable.tablePermission && Array.isArray(pTable.tablePermission)) {
                const Ppermission = pTable.tablePermission.find((_pTabbleP) => _pTabbleP.key === _tablePermission.key);
                Ppermission && (_tablePermission.value = Ppermission.value)
              }
              return _tablePermission
            })
            return table;
          });
        }
        // TODO 检查字段是否可配置：cannotConfig
        this.subTableList = subTableList;
        this.$forceUpdate();
        this.oldPermission = JSON.parse(JSON.stringify(data));
      }

      const permissionObj = {};
      if (data.permissionList && data.permissionList.length) {
        for (let i = 0, p; (p = data.permissionList[i++]);) {
          permissionObj[p.type] = p.title;
        }
      }
      this_.permissionList = permissionObj;
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit('close')
    },
    // 非puma系统下才生效cannotConfig
    isShowField(cannotConfig) {
      if(this.isAssp){
        if (this.notConfigField) {
          if (cannotConfig) {
            return true
          } else {
            return false
          }
        } else {
          if (!cannotConfig) {
            return true
          } else {
            return false
          }
        }
      }
      if (this.isAdminSystem) return true;
      if (!this.isAdminSystem && !cannotConfig) return true;
      return false
    },
    // 推入需要批量修改的字段
    addBatchField(field) {
      // 查找是否已经存在path对应的字段配置
      const _index = this.batchFields.findIndex(x => x.path === field.path)
      if(_index !== -1) {
        this.batchFields.splice(_index, 1)
      } else {
        this.batchFields.push(field)
      }
    },
    addNewField() {
    },
    emptyAll() {
    },

    hideOrShowAll() {
      if (this.checkIsAllhide()) {
        this.hiddenAll();
      } else {
        this.editAll();
      }
    },
    hiddenAll() {
      this.clickAll('read', 'none');
      this.clickAll('write', 'none');
      this.clickAll('required', 'none');
    },
    editAll() {
      this.clickAll('read', 'everyone');
      this.clickAll('write', 'none');
      this.clickAll('required', 'none');
    },
    /**
     * 批量权限选择 rightType：权限类型 只读-"read" 编辑-"write" 必填-"required"
     */
    clickAll(rightType, type) {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].entityFieldList;
        for (let j = 0, f; (f = fields[j++]);) {
          f[rightType] = [{ type }];
        }
      }
    },
    checkIsAllhide() {
      for (let index = 0; index < this.subTableList.length; index++) {
        const fields = this.subTableList[index].entityFieldList;
        if (fields && fields.constructor == Array) {
          for (let j = 0; j < fields.length; j++) {
            const file = fields[j];
            if (this.checkIshide(file) == '否') {
              return true;
            }
          }
        }
      }
      return false;
    },
    checkIshide(file) {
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
    hideColumn(field) {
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
    fieldDialog(field, rightType) {
      this.curAuthieldObj.f = field;
      this.curAuthieldObj.t = rightType;
      const tmp = JSON.parse(JSON.stringify(field[rightType]));
      // TODO 暂时仅支持【everyone/none】所有人/无
      const permissionList = this.oldPermission.permissionList.filter(
        (item) => item.type == 'everyone',
      );
      permissionList.push({ type: 'none', title: '无' });
      const conf = {
        right: tmp,
        permissionList,
      };
      this.$refs.flowFormFiledAuth.showDialog(conf);
    },
    filedAuthConfirm(conf) {
      this.curAuthieldObj.f[this.curAuthieldObj.t] = conf;
    },
    rightToDesc(right) {
      let desc = '';
      right.forEach((element) => {
        if (desc) {
          desc += ' 和 ';
        }
        let str = this.permissionList[element.type];
        if (element.name) {
          str += `:${element.name}`;
        } else if (element.id) {
          str += `:${element.id}`;
        }
        desc += str;
      });
      return desc;
    },
    indexOf(data, val) {
      if (!data) return false;
      if (data.indexOf(val) != -1) {
        return true;
      }
      return false;
    },
    saveAuth() {
      if(!this.isDefaultFormAuthConfig) return
      if(this.currentActivities.length === 0) {
        this.$message.error('没有选择需要批量操作的节点')
        return
      }
      if(this.batchFields.length === 0) {
        this.$message.error('没有选择需要批量修改的字段')
        return
      }
      const param = JSON.parse(JSON.stringify(this.pageParams));
      param.activities = this.currentActivities;
      // 这里要解析出批量操作字段对应的table对象，当被操作的节点原permision列表没有新建模的table时，需要推入新的table对象
      // 比如原节点有A,B两个表的权限，此时批量操作的c字段是在C表的，这时要先给原节点的permission列表新增table对象
      const batckTableName = this.batchFields.reduce((prev, next) => {
        if(!prev.includes(next.tableName)) {
            prev.push(next.tableName)
        }
        return prev
      }, [])
      const batchTables = this.subTableList.filter(table => batckTableName.includes(table.name))
      this.$emit('returnValue', { ...param, batchFields: this.batchFields, batchTables, })
      this.handleClose()
    },
    whenSearchKeyword(name) {
      let show = true;
      if (!this.keyword) return show;
      const table = this.subTableList.find(table =>table.name === name);
      if (table) {
        const fields = table.entityFieldList.filter(field => {
          console.log(field?.hidden || 'hidden')
          return !field?.hidden
        })
        show = fields.length>0;
      }
      return show;
    },
    activitiesSelector(currentActivities) {
      if (currentActivities.length) {
        this.currentActivities = currentActivities;
      }
      this.$forceUpdate();
    }
  },
};
</script>

<style lang="scss">
.flow-form-auth-dialog{
  table tbody {
    display:block;
    height:450px;
    overflow-y:scroll;
  }
  table thead, tbody tr {
    display:table;
    width:100%;
    table-layout:fixed;
  }
  table thead {
    font-size: 15px;
    // width: calc( 60vw - 1em )
  }
  table thead th{ background:#ccc;}

  .el-dialog__body {
    padding: 10px;
  }

  .filed_body .el-button {
    float: right;
    padding: 4px 6px !important;
  }

  .active {
    background-color: rgb(206, 255, 214);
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
    display: table;
    width: 100%;
    table-layout: fixed;
  }

  .sub-auth__span {
    float: left;
    margin-left: 20px;
  }

  .sub-auth__span .el-checkbox__label {
    font-size: 12px !important;
  }

  ::-webkit-scrollbar { /*滚动条整体样式*/
    width: 5px;
  }
  ::-webkit-scrollbar-button{
    display: none;
  }
  ::-webkit-scrollbar-thumb{
    border-radius: 20px;
    background: rgba(0,0,0,0.3);
  }
  ::-webkit-scrollbar-track{
    background: #ededed;
  }
}
.confirm {
  table tbody {
    height: auto;
  }
}
</style>
