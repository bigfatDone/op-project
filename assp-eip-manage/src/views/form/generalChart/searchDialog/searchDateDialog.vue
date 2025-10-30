<template>
  <el-dialog
    width="1040px"
    top="8vh"
    title="设置日期控件"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      :style="'width:1040px;height: 300px'"
      :model="tableList"
      :inline="true"
      data-vv-scope="editSearchDate"
    >
      <ht-form-item label="字段名称" label-width="140px">
        <div class="ht">{{ fieldName }}</div>
      </ht-form-item>
      <ht-form-item label="字段描述" label-width="140px">
        <div class="ht">{{ fieldDesc }}</div>
      </ht-form-item>
      <ht-form-item label="时间类型" label-width="140px">
        <ht-radio
          v-model="tableList.timeType"
          class="ht"
          :options="[
            { key: 0, value: '日期' },
            { key: 1, value: '时间' },
            { key: 2, value: '日期-时间' }
          ]"
        />
      </ht-form-item>
      <ht-form-item label="是否为时间区间" label-width="140px">
        <ht-radio
          v-model="tableList.isRange"
          class="ht"
          :options="[
            { key: 1, value: '是' },
            { key: 0, value: '否' }
          ]"
        />
      </ht-form-item>
      <ht-form-item
        :label="tableList.isRange ? '开始时间提示信息' : '提示信息'"
        label-width="140px"
      >
        <ht-input
          v-model="tableList.stTip"
          class="ht"
          placeholder="请输入提示信息"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="结束时间提示信息"
        label-width="140px"
        v-if="tableList.isRange"
      >
        <ht-input
          v-model="tableList.endTip"
          class="ht"
          placeholder="请输入提示信息"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="控件绑定"
        label-width="140px"
        v-if="tableList.isRange"
      >
        <ht-radio
          v-model="tableList.bindNum"
          class="ht"
          :options="[
            { key: 0, value: '单个字段' },
            { key: 1, value: '两个字段' }
          ]"
        />
      </ht-form-item>
      <ht-form-item
        label="结束时间绑定字段"
        label-width="140px"
        v-if="tableList.isRange && tableList.bindNum"
      >
        <ht-select
          v-model="tableList.endBind"
          :options="endBindOptions"
          validate="required"
        />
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
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
export default {
  props: {
    updateData: Function
  },
  data() {
    return {
      dialogVisible: false,
      endBindOptions: [],
      tableList: {},
      fieldName: "",
      fieldDesc: ""
    };
  },
  methods: {
    openDialog(data, row) {
      this.fieldName = row.fieldName;
      this.fieldDesc = row.fieldDesc;
      this.tableList = row.setting
        ? utils.deepClone(row.setting)
        : {
            timeType: 0,
            isRange: 1,
            stTip: "",
            endTip: "",
            bindNum: 0,
            endBind: ""
          };
      let endBindOptions = [];
      data.forEach(item => {
        if (
          item.ct == "bindAttr" &&
          item.fieldName &&
          item.fieldName != row.fieldName
        ) {
          endBindOptions.push({
            key: item.fieldName,
            value: item.fieldDesc
              ? item.fieldName + "(" + item.fieldDesc + ")"
              : item.fieldName
          });
        }
      });
      this.endBindOptions = endBindOptions;
      this.dialogVisible = true;
    },
    handleUpdate() {
      this.updateData(utils.deepClone(this.tableList));
      this.dialogVisible = false;
    },
    handleClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.ht {
  width: 320px;
}
</style>
