<template>
  <el-dialog :title="`${form.descId?'编辑':'添加'}流程权限`" append-to-body :visible.sync="addDialogVisible" destroy-on-close top="6vh" width="65%">
    <el-form>
      <el-row>
        <el-col :span="10">
          <el-form-item label="权限描述:" label-width="130px" required>
            <el-input v-model="form.authDesc" placeholder="请输入权限描述" />
          </el-form-item>
        </el-col>
        <el-col :span="6" :offset="2">
          <el-form-item label="选择应用编码:" label-width="120px" required>
            <el-select
                v-model="form.tenantId"
                @change="onAppCode"
                filterable
                placeholder="请选择应用码"
            >
              <el-option
                  v-for="item in appList"
                  :key="item.appCode"
                  :label="`${item.appName}（${item.appCode}）`"
                  :value="item.appCode"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="选择分类:" label-width="120px">
            <el-select
                v-model="form.category"
                :disabled="!form.tenantId"
                filterable
                placeholder="请选择分类"
            >
              <el-option v-for="item in currentTags" :key="item.code" :label="item.name" :value="item.code"> </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="权限授权人员名称:" label-width="130px" align="left">
        <el-button type="primary" size="mini" plain style="margin: 0 0 15px 0"
                   @click="selectUser">{{ (form.roleList && form.roleList.length)? '修改' : '选择' }}</el-button>
        <el-table :data="form.roleList" height="240px" border>
          <el-table-column label="权限分类" width="160px" prop="label"></el-table-column>
          <el-table-column label="授权给" prop="value"></el-table-column>
        </el-table>
      </el-form-item>
      <el-form-item label="授权流程名称:" label-width="130px" align="left">
        <el-button type="primary"
                   size="mini"
                   @click="selectFlow"
                   plain
                   style="margin: 0 0 15px 0">{{ (form.flowList && form.roleList.length)? '修改' : '选择' }}</el-button>
        <el-table :data="form.flowList" height="240px" max-height="240px" border>
          <el-table-column label="流程名称" prop="name" width="300px"></el-table-column>
          <el-table-column label="授权内容">
            <template v-slot="{ row, $index }">
              <el-checkbox-group v-model="form.flowList[$index].authTypeList">
                <el-checkbox :label="item.value"
                             v-for="(item, idx) in row.authTypeObjList"
                             :key="item.value+'_'+$index+'_'+idx"
                             @change="(status) => onSingleChangeAuthType(status, item.value, $index)">{{item.label}}</el-checkbox>
              </el-checkbox-group>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120px" align="center">
            <template v-slot="{ $index }">
              <el-button type="danger" @click="deleteFlowItem($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="primary" @click="submit">确 定</el-button>
      <el-button @click="addDialogVisible = false">取 消</el-button>
    </template>
    <add-user-with-type-dialog @on-select="onUserType" ref="addUserWithTypeDialog" />
    <op-flow-selector @onConfirm="onFlowList" ref="opFlowSelector" is-dialog append-to-body/>
  </el-dialog>
</template>

<script>
import { Common, ModelInfo, Tag } from '@/api';
import merge from 'lodash/merge';
import mergeWith from 'lodash/mergeWith';
import { _overwriteByNew } from '@/helper/utils';
import AddUserWithTypeDialog from './AddUserWithTypeDialog';

const roleTypeObj = [
  {
    label: '人员',
    value: 'PERSON',
  },
  {
    label: '角色',
    value: 'ROLE',
  },
  {
    label: '岗位',
    value: 'POST',
  },
  {
    label: '部门',
    value: 'DEPARTMENT',
  },
];

const AUTH_TYPE = {
  READ_TASK: 'READ_TASK', // 任务查看
  CHANGE_HANDLER_TASK: 'CHANGE_HANDLER_TASK', // 实例查看
  READ_INST: 'READ_INST', // 实例查看
  EDIT_INST: 'EDIT_INST', // 实例编辑
  HANGUP_INST: 'HANGUP_INST', // 实例挂起
  END_INST: 'END_INST', // 实例终止
  DEL_INST: 'DEL_INST', // 实例删除
};

const authTypeObjList = [
  {
    label: '任务查看',
    value: AUTH_TYPE.READ_TASK,
  },
  {
    label: '更改执行人',
    value: AUTH_TYPE.CHANGE_HANDLER_TASK,
  },
  {
    label: '实例查看',
    value: AUTH_TYPE.READ_INST,
  },
  {
    label: '实例编辑',
    value: AUTH_TYPE.EDIT_INST,
  },
  {
    label: '实例挂起',
    value: AUTH_TYPE.HANGUP_INST,
  },
  {
    label: '实例终止',
    value: AUTH_TYPE.END_INST,
  },
  {
    label: '实例删除',
    value: AUTH_TYPE.DEL_INST,
  },
];

export default {
  name: 'AddFlowPermissionDialog',
  components: { AddUserWithTypeDialog },
  data() {
    return {
      addDialogVisible: false,
      appList: [],
      currentTags: [],
      authTypeEnum: authTypeObjList, // 默认hardcode
      form: {
        descId: '',
        tenantId: '',
        category: '',
        authDesc: '',
        roleList: [],
        flowList: [
          {
            flowModelKey: '',
            authTypeList: [],
            authTypeObjList: [],
          },
        ],
      },
    };
  },
  mounted() {
    this.getAppListAll();
    this.getAuthTypeEnum();
  },
  methods: {
    async getAuthTypeEnum() {
      const { status, data } = await this.$request().get(Common.AuthTypeEnum);
      if (status && data && data.length) {
        this.authTypeEnum = data;
      }
    },
    // 新增流程
    async getAppListAll() {
      if (this.appList && this.appList.length) return;
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow',
      });
      if (status) {
        this.appList = data || [];
      }
    },
    onAppCode(appCode) {
      const currentApp = this.appList.find((item) => appCode.toUpperCase() === item.appCode.toUpperCase());
      this.currentTags = currentApp.children || [];
    },
    show(descId = '') {
      this.form.descId = descId;
      if (descId) {
        this.initData(descId);
      } else {
        this.form = {
          descId: '',
          tenantId: '',
          category: '',
          authDesc: '',
          roleList: [],
          flowList: [],
        };
      }
      this.addDialogVisible = true;
    },
    selectUser() {
      if (!this.form.tenantId) return this.__Warning('需要选择一个所属应用！');
      const roleList = this.form.roleList.length ? this.form.roleList : '';
      this.$refs.addUserWithTypeDialog.show(roleList, this.form.tenantId);
    },
    selectFlow() {
      if (!this.form.tenantId) return this.__Warning('需要选择一个所属应用！');
      let flowList = this.form.flowList.length ? this.form.flowList : '';
      if (flowList.length) {
        flowList = flowList.map((flow) => ({
          flowModelKey: flow.flowModelKey,
          name: flow.name,
        }));
      }
      this.$refs.opFlowSelector.showDialog(flowList, this.form.tenantId);
    },
    onUserType(roleList) {
      roleList = roleList.filter((role) => {
        if(!!role.roleIdList.length) {
          role.roleNameList = role.value.split(',')
          return true
        } else {
          return false
        }
      });
      this.form.roleList = roleList;
      this.$nextTick(() => {
      this.$forceUpdate();
      })
    },
    onFlowList(flowList) {
      flowList = flowList.map((flow) => ({
        id: flow.id,
        flowModelKey: flow.modelKey,
        name: flow.name,
        tenantId: flow.tenantId,
        authTypeObjList: this.authTypeEnum,
        authTypeList: [],
      }));

      const list = mergeWith(this.form.flowList, flowList, (objValue, srcValue) => {
        if (Array.isArray(objValue)) {
          return merge(objValue, srcValue);
        }
      });

      this.$nextTick(() => {
        this.form.flowList = Array.prototype.slice.call(list);
        // this.form.flowList = [...this.form.flowList, ...flowList];
        console.log(this.form.flowList.length);
      });
      // this.$forceUpdate()
    },
    async submit() {
      const roleList = this.form.roleList.map((item) => {
        if (item.roleIdList) {
          return {
            roleType: item.roleType,
            roleIdList: item.roleIdList.split(','),
            roleNameList: item.value.split(','),
          };
        }
      }).filter((item) => !!item);
      if (!roleList || !roleList.length) return this.__Warning('请设置用户角色！');
      const flowList = this.form.flowList.map((flow) => ({
        flowModelKey: flow.flowModelKey,
        flowModelName: flow.name,
        authTypeList: flow.authTypeList,
      })).filter((item) => !!item.flowModelKey);
      if (!flowList || !flowList.length) return this.__Warning('请设置流程权限！');
      if (!this.form.authDesc) return this.__Warning('请输入权限描述！');
      const _data = {
        authDesc: this.form.authDesc,
        roleList,
        flowList,
      };

      console.log(_data);

      let method = 'post';
      if (this.form.descId) {
        _data.descId = this.form.descId;
        method = 'put';
      }
      _data.tenantId = this.form.tenantId; // 所属应用编码
      _data.category = this.form.category; // 所属应用分类
      const loading = this.__Loading( '正在保存！');
      const { status, message } = await this.$request()[method](ModelInfo.dataAuth, _data)
        .finally(() => loading.close());
      if (!status) {
        return this.__Error(message || '创建失败！');
      }
      this.__Success( '保存成功！');
      this.addDialogVisible = false;
      this.$emit('update');
    },
    async getPermission(descId) {
      if (!descId) {
        this.__Warning('数据异常！');
        return false;
      }
      return this.$request().get(ModelInfo.dataAuth, { descId });
    },
    async initData(descId) {
      const { status, data } = await this.getPermission(descId);
      if (status) {
        this.form.descId = data.descId;
        this.form.tenantId = data.tenantId; // 所属应用编码
        this.onAppCode(data.tenantId); // 回填应用编码分类
        this.form.category = data.category; // 所属应用分类
        this.form.authDesc = data.authDesc;
        this.form.flowList = data.flowList.map((flow) => {
          flow.name = flow.flowModelName;
          const getAuthTypeObjList = _overwriteByNew(this.authTypeEnum, flow.authTypeList, (_authType, _auth) => _auth.value === _authType);
          flow.authTypeObjList = [];
          getAuthTypeObjList((_item) => {
            let item = _item;
            if (typeof _item === 'string') {
              item = {
                label: this.setAuthTypeName(_item),
                value: _item,
              };
            }
            flow.authTypeObjList.push(item);
          });
          return flow;
        });

        this.form.roleList = data.roleList.map((item) => {
          item.roleIdList = item.roleIdList.join(',');
          item.value = item.roleNameList.join(',');
          item.label = this.setRoleTypeName(item.roleType);
          return item;
        });
      }
    },
    setAuthTypeName(type) {
      const authType = this.authTypeEnum.find((authType) => authType.value === type);
      if (!authType) return '';
      return authType.label;
    },
    setRoleTypeName(type) {
      const roleType = roleTypeObj.find((roleType) => roleType.value === type);
      if (!roleType) return '';
      return roleType.label;
    },
    // 监听权限设置更新
    onSingleChangeAuthType(status, value, $index) {
      console.log(status, value, $index);
      const INST_AUTH = [AUTH_TYPE.EDIT_INST, AUTH_TYPE.DEL_INST, AUTH_TYPE.HANGUP_INST, AUTH_TYPE.END_INST];

      if (!status && value === AUTH_TYPE.READ_INST) {
        this.setAuthTypeByRead($index);
      } else if (status && INST_AUTH.includes(value)) {
        const can_view = this.form.flowList[$index].authTypeList.includes(AUTH_TYPE.READ_INST);
        if (!can_view) {
          this.form.flowList[$index].authTypeList.push(AUTH_TYPE.READ_INST);
        }
      }
      this.$set(this.form, 'flowList', this.form.flowList);
      this.$forceUpdate();
    },
    // 设置无实例查看
    setAuthTypeByRead($index) {
      const list = Array.prototype.slice.call(this.form.flowList[$index].authTypeList);
      if (!list.includes(AUTH_TYPE.READ_INST)) {
        for (let i = 0; i < list.length; i++) {
          if (list[i] !== AUTH_TYPE.READ_TASK) {
            list.splice(i, 1, 0);
          }
        }
        this.form.flowList[$index].authTypeList = list.filter((item) => !!item);
      }
    },
    deleteFlowItem(index) {
      this.form.flowList.splice(index, 1);
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__footer {
  text-align: right;
}
::v-deep {
  .el-table__body-wrapper{
    overflow-y: auto;
    &::-webkit-scrollbar-thumb{
      border-radius: 20px;
      background-color: rgba(75, 99, 193, 0.9);
    }
    &::-webkit-scrollbar{
      width: 10px;
    }
  }
}
</style>
