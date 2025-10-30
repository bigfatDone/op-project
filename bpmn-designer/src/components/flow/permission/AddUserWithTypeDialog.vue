<template>
  <el-dialog
    title="授权页面"
    append-to-body
    :visible.sync="addDialogVisible"
    width="50%"
    top="10vh"
    :close-on-click-modal="false"
  >
    <el-form v-form>
      <el-table :data="permissionTypes" max-height="400px">
        <el-table-column label="权限类型" prop="label" width="120px"></el-table-column>
        <el-table-column label="内容">
          <template v-slot="{ row, $index }">
            <BpmnUserSelector
                v-if="row.roleType===PERSON"
                class="user-input"
                :appendToBody="true"
                placeholder="请选择用户"
                :config="{id: `permissionTypes[${$index}].roleIdList`, name: `permissionTypes[${$index}].value`}"
                v-model="row.value"
                @onConfirm="(list) => onConfirm(list, $index)"
            />
            <bpmnOrgDialogSelector
                :appendToBody="true"
                placeholder="请选择组织"
                v-model="row.value"
                :config="{id: `permissionTypes[${$index}].roleIdList`, name: `permissionTypes[${$index}].value`}"
                @onConfirm="(list) => onConfirm(list, $index)"
                v-else-if="row.roleType===DEPARTMENT" />
            <BpmnPositionSelector
                :appendToBody="true"
                placeholder="请选择岗位"
                v-model="row.value"
                :config="{id: `permissionTypes[${$index}].roleIdList`, name: `permissionTypes[${$index}].value`}"
                @onConfirm="(list) => onConfirm(list, $index)"
                v-else-if="row.roleType===POST" />
            <BpmnRoleSelector
                :appendToBody="true"
                v-model="row.value"
                :platformType="tenantId"
                checked-status-key="id"
                :config="{id: `permissionTypes[${$index}].roleIdList`, name: `permissionTypes[${$index}].value`}"
                @onConfirm="(list) => onConfirm(list, $index)"
                placeholder="请选择角色"
                v-else-if="row.roleType===ROLE" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120px">
          <template v-slot="{ row, $index }">
            <el-button type="danger" @click="reset(row, $index)" plain>重置</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template slot="footer">
      <el-button type="primary" @click="submit">确 定</el-button>
      <el-button @click="addDialogVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { _overwriteByNew } from '@/helper/utils';

const roleType = {
  PERSON: 'PERSON', // 人员
  ROLE: 'ROLE', // 角色
  POST: 'POST', // 岗位
  DEPARTMENT: 'DEPARTMENT', // 部门
};
const roleTypeIndies = {
  PERSON: 0, // 人员
  ROLE: 1, // 角色
  POST: 2, // 岗位
  DEPARTMENT: 3, // 部门
};

export default {
  name: 'AddUserWithTypeDialog',
  data() {
    return {
      addDialogVisible: false,
      ...roleType,
      tenantId: '',
      permissionTypes: [
        {
          roleType: roleType.PERSON,
          label: '用户',
          roleIdList: '',
          value: '',
        },
        {
          roleType: roleType.DEPARTMENT,
          label: '组织',
          roleIdList: '',
          value: '',
        },
        {
          roleType: roleType.POST,
          label: '岗位',
          roleIdList: '',
          value: '',
        },
        {
          roleType: roleType.ROLE,
          label: '角色',
          roleIdList: '',
          value: '',
        },
      ],
    };
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind(el, binding, vnode) {
        const inst = vnode.context;
        // eslint-disable-next-line no-prototype-builtins
        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst.watchMap = new Map();
        }
      },
    },
  },
  methods: {
    show(permissionTypes = '', tenantId) {
      this.tenantId = tenantId;
      const list = [];
      if (permissionTypes && Array.isArray(permissionTypes) && permissionTypes.length) {
        const getNewList = _overwriteByNew(this.permissionTypes, permissionTypes, 'roleType');
        getNewList((item) => {
          list[roleTypeIndies[item.roleType]] = item;
        });
        this.permissionTypes = list;
      }

      this.addDialogVisible = true;
    },
    reset(row, $index) {
      this.permissionTypes[$index].value = '';
      this.permissionTypes[$index].roleIdList = '';
    },
    onConfirm(list, index) {
      if (!list || !list.length) return;
      this.permissionTypes[index].roleIdList = list.map((item) => item.id).join(',');
    },
    submit() {
      this.$emit('on-select', this.permissionTypes);
      this.addDialogVisible = false;
    },
  },
};
</script>

<style scoped>
</style>
