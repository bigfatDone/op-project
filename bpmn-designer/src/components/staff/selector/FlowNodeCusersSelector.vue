<template>
  <div>
    <el-dialog
      title="用户选择"
      :visible.sync="dialogVisible"
      v-if="dialogVisible"
      width="56%"
      top="24vh"
      appendToBody
      :close-on-click-modal="false"
    >
      <form v-form>
        <el-container style="height: 300px">
          <table class="table table-bordered" style="border-spacing: 0; width: 100%">
            <tbody>
              <tr>
                <th style="width: 15%">用户</th>
                <td>
                  <el-radio v-model="data.source" label="start">发起人</el-radio>
                  <el-radio v-model="data.source" label="spec">指定用户人</el-radio>
                </td>
              </tr>
              <tr v-show="data.source == 'spec'">
                <th>指定用户</th>
                <td>
                  <BpmnUserSelector
                    :appendToBody="true"
                    checked-status-key="id"
                    :single="false"
                    v-model="user.name"
                    :config="{ id: 'user.id', account: 'user.account', orgNo: 'user.orgNo' , orgType: 'user.orgType' }"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </el-container>
      </form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleClose" size="medium">确 定</el-button>
        <el-button @click="dialogVisible = false" size="medium">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>

export default {
  data() {
    return {
      userConditionTab: 'first',
      dialogVisible: false,
      data: {},
      user: {
        name: '',
        id: '',
        account: '',
        orgNo: '',
        orgType: '',
        list: [],
      },
      parentParam: {},
    };
  },
  watch: {
    user: {
      deep: true,
      handler(val) {
        if (!this.user.list) this.user.list = [];
        this.user.list = this.stringToArray(val);
      },
    },
    'data.source': function (newVal, oldVal) {
      if (newVal == 'var' && !this.data.var) {
        this.data.var = {};
      }
    },
  },
  methods: {
    stringToArray(objOption) {
      const obj = Object.assign(objOption, {});
      Object.hasOwnProperty.call(obj, 'list') && delete obj.list;
      const keys = Object.keys(obj);
      // debugger
      const newObj = {};
      const list = [];
      keys.map((key) => {
        newObj[key] = obj[key] ? obj[key].split(',') : [];
      });
      const oneKeyArr = newObj[keys[0]];
      if (oneKeyArr && oneKeyArr.length) {
        for (let i = 0; i < oneKeyArr.length; i++) {
          const item = {};
          keys.map((key) => {
            item[key] = newObj[key][i];
          });
          list.push(item);
        }
      }
      return list;
    },
    showDialog(param) {
      this.dialogVisible = true;
      this.parentParam = param;
      if (param.calc) {
        this.data = JSON.parse(JSON.stringify(param.calc));
      }
      // 指定人员
      if (this.data.source === 'spec' && this.data.userName !== '') {
        if (!this.data.id) {
          this.data.id = this.data.account;
        }

        for (const userKey in this.user) {
          this.user[userKey] = this.data[userKey === 'name' ? 'userName' : userKey];
        }
        this.data.fullname = this.data.name;
      } else {
        this.user = { list: [] };
      }
    },
    handleClose() {
      // 指定人员
      if (this.data.source == 'spec') {
        this.data.userName = this.user.name;
        // this.data.account = this.user.account;
        // assp 项目所有账号改为userId
        this.data.id = this.user.id ? this.user.id : this.user.account;
        this.data.account = this.user.account;
        this.data.orgNo = this.user.orgNo;
        this.data.orgType = this.user.orgType;
      }
      // 处理描述
      if (this.data.source == 'currentUser') {
        this.data.description = '当前登录用户';
      } else if (this.data.source == 'start') {
        this.data.description = '发起人';
      } else if (this.data.source == 'prev') {
        this.data.description = '上一步执行人';
      } else if (this.data.source == 'var') {
        this.data.description = this.data.var ? `[变量]${this.data.var.name}` : '[变量]';
      } else if (this.data.source == 'spec') {
        if (this.user.name) {
          this.data.description = `[指定用户]${this.user.name}`;
        } else {
          this.data.description = '';
        }
      }
      this.data.list = this.user.list;
      this.$emit('cuserSelectorConfirm', this.data);
      this.dialogVisible = false;
    },
  },
};
</script>

<style scoped>
div >>> .el-dialog__body {
  padding: 10px;
}

.table > thead > tr > th,
.table > thead > th,
.table > tbody > tr > th,
.table > tfoot > tr > th,
.table > thead > tr > td,
.table > tbody > tr > td,
.table > tfoot > tr > td {
  border-top: 1px solid #e7eaec;
  border-left: 1px solid #e7eaec;
  line-height: 1.42857;
  padding: 8px;
  vertical-align: middle;
}
.table {
  border-bottom: 1px solid #e7eaec;
  border-right: 1px solid #e7eaec;
}
.table >>> .el-button {
  padding: 6px 8px;
  margin-left: 0px;
  margin-right: 5px;
}
div >>> .el-tabs__content {
  height: 450px;
  overflow: auto;
}
</style>
