<template>
  <div>
    <el-dialog
      title="授权页面"
      :visible.sync="dialogVisible"
      width="70%"
      appendToBody
      :close-on-click-modal="false"
      destory-on-close
      top="8vh"
    >
      <el-container>
        <el-main style="padding: 10px;height: 530px">
          <form v-form>
            <table
              class="table table-bordered"
              style="border-spacing: 0;width: 100%;max-height: 400px;overflow: initial;"
            >
              <thead>
                <th style="width:15%">权限类型</th>
                <th>内容</th>
                <th style="width:15%">操作</th>
              </thead>
              <tbody>
              <tr v-for="item in noNeedSetArr" :key="item.title" >
                <th>{{ item.title }}</th>
                <td></td>
                <td>
                  <el-checkbox
                    :disabled="checkedOther"
                    v-model="item.checked"
                  ></el-checkbox>
                </td>
              </tr>
                <tr>
                  <th>其它</th>
                  <td></td>
                  <td>
                    <el-checkbox
                      @change="checkNoSetting"
                      v-model="checkedOther"
                    ></el-checkbox>
                  </td>
                </tr>
                <tr v-for="item in needSetArr" :key="item.title" >
                  <th>{{ item.title }}</th>
                  <td></td>
                  <td>
                    <el-checkbox
                      v-model="item.checked"
                      :disabled="!checkedOther"
                    ></el-checkbox>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleClose" size="medium"
          >确 定</el-button
        >
        <el-button @click="dialogVisible = false" size="medium"
          >取 消</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import deepmerge from "deepmerge";

export default {
  components: {},
  props: { name },
  data() {
    return {
      dialogVisible: false,
      checkedOther: false,
      noNeedSetArr:[],
      needSetArr: [],
      right: "",
      permissionList: [],
      curSelectItem: {},
      autoClose: true,
      selectorKey: 1
    };
  },
  methods: {
    initialization(){
      this.noNeedSetArr=[{ type: "everyone", title: "所有人", checked: false}];
      this.needSetArr=[{type:"distributor",title:"经销商",checked:false},{type:"jtGroup",title:"集团",checked:false}];

    },
    showDialog: function(param_) {
      this.initialization();
      let param = deepmerge({}, param_, { clone: true });
      if (param.autoClose === false) {
        this.autoClose = false;
      }
      this.dialogVisible = true;
      this.right = "";
      if (param.right) {
        this.right = deepmerge({}, param.right, { clone: true });
      }
      this.permissionList = param.permissionList || [];
      let needSetting = [];
      //不需要配置
      let noNeedSetting = [];
      for (var i = 0; i < this.permissionList.length; i++) {
        var obj = this.permissionList[i];
        var type = obj.type;
        var objRight = this.getRight(this.right, type);
        if (objRight) {
          objRight.title = obj.title;
          if (objRight.type == "everyone" ) {
            let noNeedSetArr=deepmerge({},  this.noNeedSetArr, { clone: true });
            noNeedSetArr[0].checked=true;
            this.noNeedSetArr=noNeedSetArr;
            this.checkedOther = false;
            noNeedSetting.push(objRight);
          }else{
            let needSetArr=deepmerge({},  this.needSetArr, { clone: true });
            needSetArr.forEach(item =>{
             if (item.type==objRight.type){
               item.checked=true;
             }
            })
            this.needSetArr=needSetArr;
            this.checkedOther = true;
          }
        }
      }
    },
    getRight: function(aryRights, type) {
      if (!this.right || this.right.size == 0) return null;
      for (var i = 0; i < aryRights.length; i++) {
        var obj = aryRights[i];
        if (obj.type == type) {
          return obj;
        }
      }
      return null;
    },
    closeDialog: function() {
      this.dialogVisible = false;
    },
    handleClose: function() {
      let rtn = [];
      let setting = this.needSetArr;
      if (!this.checkedOther){
        setting=this.noNeedSetArr;
      }
      for (let i = 0; i < setting.length; i++) {
        let obj = setting[i];
        //设置了值。
        if (obj.checked) {
          rtn.push(obj);
        }
      }
      this.$emit("onConfirm", rtn, this.name);
      if (this.autoClose) {
        this.dialogVisible = false;
      }
    },
    checkNoSetting: function(value) {
      this.noNeedSetArr[0].checked=!value;
      this.needSetArr.forEach(item =>{
        item.checked=false
      })
    },

  }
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
.filed_body >>> .el-button {
  float: right;
}
</style>
