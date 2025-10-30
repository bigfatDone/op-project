<template>
  <el-dialog
    width="1040px"
    top="8vh"
    title="设置自定义对话框"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      :style="'width:1040px;min-height: 300px'"
      :model="tableList"
      :inline="true"
      data-vv-scope="editSearchData"
    >
      <ht-form-item label="字段名称" label-width="140px">
        <div class="ht">{{ fieldName }}</div>
      </ht-form-item>
      <ht-form-item label="字段描述" label-width="140px">
        <div class="ht">{{ fieldDesc }}</div>
      </ht-form-item>
      <ht-form-item label="自定义对话框" label-width="140px">
        <ht-select
          class="ht"
          clearable
          @change="changeCustDialog"
          v-model="tableList.custDialog"
          :options="customDialogs"
          filterable
          validate="required"
          :props="{ key: 'alias', value: 'name' }"
        />
      </ht-form-item>
      <ht-form-item label="绑定返回值" label-width="140px">
        <el-table
          ref="resultTable"
          border
          max-height="500px"
          :data="resultfield"
          tooltip-effect="dark"
        >
          <el-table-column prop="comment" label="返回结果字段" width="220" />
          <el-table-column prop="bind" label="绑定属性" width="220">
            <template scope="scope">
              <ht-select v-model="scope.row.bind" :options="resultOptions" />
            </template>
          </el-table-column>
        </el-table>
      </ht-form-item>
      <ht-form-item label="绑定请求参数" label-width="140px">
        <el-table
          ref="conditionTable"
          border
          max-height="500px"
          :data="conditionfield"
          tooltip-effect="dark"
          style="width: 821px"
        >
          <el-table-column prop="comment" label="请求参数字段" width="150" />
          <el-table-column prop="bind" label="绑定属性" width="150">
            <template scope="scope">
              <ht-select v-model="scope.row.bind" :options="conditionOptions" />
            </template>
          </el-table-column>
          <el-table-column prop="default" label="默认值" width="160">
            <template scope="scope">
              <el-input
                v-model="scope.row.default"
                placeholder="请输入默认值"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="script" label="脚本" width="360">
            <template scope="scope">
              <custom-script
                :ref="'searchPageScript' + scope.$index"
                v-model="scope.row.script"
                :id="'search_page_script' + scope.$index"
              />
            </template>
          </el-table-column>
        </el-table>
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <ht-save-button
        scope-name="editSearchDate"
        @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
    <!-- 获取对话框选项列表-->
    <ht-load-data
      url="/form/customDialog/v1/getAll"
      requestMethod="post"
      context="form"
      @after-load-data="afterCustomDialogLoadData"
    ></ht-load-data>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
const CustomScript = () => import("@/components/common/CustomScript");
export default {
  components: { CustomScript },
  props: {
    updateData: Function
  },
  data() {
    return {
      dialogVisible: false,
      tableList: {},
      customDialogs: [],
      resultOptions: [],
      conditionOptions: [],
      conditionfield: [],
      resultfield: [],
      fieldName: "",
      fieldDesc: ""
    };
  },
  methods: {
    openDialog(data, row) {
      console.log(row);
      this.fieldName = row.fieldName;
      this.fieldDesc = row.fieldDesc;
      if (row.setting) {
        this.tableList = utils.deepClone(row.setting);
        this.conditionfield = this.tableList.conditionfield || [];
        this.resultfield = this.tableList.resultfield || [];
      } else {
        this.tableList = { custDialog: "" };
        this.conditionfield = [];
        this.resultfield = [];
      }
      let resultOptions = [],
        conditionOptions = [];
      data.forEach(item => {
        if (item.fieldName) {
          let obj = {
            key: item.fieldName,
            value: item.fieldDesc
              ? item.fieldName + "(" + item.fieldDesc + ")"
              : item.fieldName
          };
          if (item.ct == "customDialog") resultOptions.push(obj);
          if (item.fieldName != row.fieldName) conditionOptions.push(obj);
        }
      });
      this.resultOptions = resultOptions;
      this.conditionOptions = conditionOptions;
      this.dialogVisible = true;
    },
    handleUpdate() {
      this.updateData(
        utils.deepClone({
          conditionfield: this.conditionfield,
          resultfield: this.resultfield,
          custDialog: this.tableList.custDialog
        })
      );
      this.dialogVisible = false;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    afterCustomDialogLoadData(data) {
      this.customDialogs = data;
    },
    changeCustDialog(data, selectObj) {
      this.conditionfield = selectObj.conditionfield
        ? JSON.parse(selectObj.conditionfield)
        : [];
      this.resultfield = selectObj.resultfield
        ? JSON.parse(selectObj.resultfield)
        : [];
    }
  }
};
</script>

<style lang="scss" scoped>
.ht {
  width: 320px;
}
</style>
