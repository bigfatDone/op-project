<template>
  <div class="changeDeadlineSection">
    <el-button
      type="primary"
      size="mini"
      class="add"
      v-if="!disabled"
      @click="addChangeDeadline()"
      >添加
    </el-button>
    <el-table
      :row-style="{ height: '46px' }"
      :data="valList"
      ref="changeTable"
      style="width: 100%"
      @expand-change="handleExpandChange"
    >
      <el-table-column type="expand" v-if="disabled">
        <template slot-scope="props">
          <op-table
            :loading="changleTableLoading"
            :data="changeDetailMap['change_' + props.row.id]"
            class="change-detail-table"
            :maxHeight="300"
          >
            <op-column type="index" label="实际整改记录" width="180">
            </op-column>
            <op-column prop="changeType" label="整改类型"> </op-column>
            <op-column prop="changeMode" label="整改模式"> </op-column>
            <op-column prop="changeYear" label="整改年月"> </op-column>
          </op-table>
        </template>
      </el-table-column>
      <el-table-column prop="rectificationType" label="应整改类型" width="250">
        <template slot-scope="scope">
          {{ translateRectificationType(scope.row.rectificationType) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="shouldRectificationDate"
        label="应整改期限"
        align="center"
      >
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button
            type="text"
            v-if="!disabled"
            @click="editChangeDeadline(scope.row, scope.$index)"
            >编辑</el-button
          >
          <el-button
            type="text"
            v-if="!disabled"
            @click="removeChangeDeadine(scope.row, scope.$index)"
            >删除
          </el-button>
          <el-button
            type="text"
            v-if="disabled"
            @click="openChangeDetail(scope.row)"
            >{{ !!scope.row._expanded ? "收起" : "查看实际整改" }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-dialog
      class="changeDeadlineDialog"
      :title="dialogTitle"
      :visible.sync="changeDeadlineDialog"
      width="30%"
      append-to-body
    >
      <el-form
        :model="rectificationPeriodListForm"
        :rules="formRules"
        ref="formRefs"
      >
        <el-form-item
          label="应整改类型"
          label-width="100px"
          prop="rectificationType"
        >
          <el-select
            style="width:80%;"
            v-model="rectificationPeriodListForm.rectificationType"
            placeholder="请选择"
            @change="handleSelectChange"
          >
            <el-option
              v-for="(item, index) in ROOT_ASSP_reform_type"
              :key="index"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="应整改期限"
          label-width="100px"
          prop="shouldRectificationDate"
        >
          <el-date-picker
            style="width:80%;"
            v-model="rectificationPeriodListForm.shouldRectificationDate"
            format="yyyy-MM"
            value-format="yyyy-MM"
            type="month"
            placeholder="选择日期"
          >
          </el-date-picker>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="changeDeadlineDialog = false">取 消</el-button>
        <el-button type="primary" @click="saveChangeDeadline()"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { computed, defineComponent, ref, toRefs } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
import { MessageBox } from "element-ui";
import changeDeadlineRules from "../rules/changeDeadline";

import yiguiShopSample from "@/api/yiguiShopSample.js";

const { useVModel, useDictData } = HookFunction;
export default defineComponent({
  props: {
    disabled: Boolean,
    shopId: String,
    value: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    const { ROOT_ASSP_reform_type, getDictData } = useDictData([
      "ROOT_ASSP_reform_type"
    ]);
    const translateRectificationType = value => {
      let text = ROOT_ASSP_reform_type.value.find(item => item.value === value);
      return text ? text.label : "";
    };
    const handleSelectChange = val => {
      const label = translateRectificationType(val);
      rectificationPeriodListForm.value.rectificationTypeDesc = label;
    };

    const changeDeadlineDialog = ref(false);
    const changeDeadlineDialogType = ref("add");
    const dialogTitle = computed(() => {
      return changeDeadlineDialogType.value === "add"
        ? "添加店面整改期限"
        : "编辑店面整改期限";
    });

    const rectificationPeriodListForm = ref({
      rectificationType: "",
      rectificationTypeDesc: "",
      shouldRectificationDate: "",
      shopId: props.shopId
    });
    const formRefs = ref(null);
    const formRules = changeDeadlineRules;

    const { value } = toRefs(props);
    const [internalValue, setInnerValue] = useVModel(value, [], null, "change");
    const currentIndex = ref(0);
    const valList = computed({
      get: () => internalValue.value,
      set: val => {
        setInnerValue(val);
      }
    });

    // 添加整改期限
    const addChangeDeadline = () => {
      rectificationPeriodListForm.value = {
        rectificationType: "",
        rectificationTypeDesc: "",
        shouldRectificationDate: "",
        shopId: props.shopId
      };
      changeDeadlineDialog.value = true;
      changeDeadlineDialogType.value = "add";
    };
    // 修改整改期限
    const editChangeDeadline = (row, index) => {
      changeDeadlineDialogType.value = "edit";
      rectificationPeriodListForm.value.shouldRectificationDate =
        row.shouldRectificationDate;
      rectificationPeriodListForm.value.rectificationType =
        row.rectificationType;
      rectificationPeriodListForm.value.rectificationTypeDesc =
        row.rectificationTypeDesc;
      currentIndex.value = index;
      changeDeadlineDialog.value = true;
    };
    // 保存整改期限
    const saveChangeDeadline = () => {
      formRefs.value.validate(valid => {
        if (valid) {
          if (changeDeadlineDialogType.value === "add") {
            valList.value.push(
              JSON.parse(JSON.stringify(rectificationPeriodListForm.value))
            );
          } else if (changeDeadlineDialogType.value === "edit") {
            valList.value[currentIndex.value].shouldRectificationDate =
              rectificationPeriodListForm.value.shouldRectificationDate;
            valList.value[currentIndex.value].rectificationType =
              rectificationPeriodListForm.value.rectificationType;
            valList.value[currentIndex.value].rectificationTypeDesc =
              rectificationPeriodListForm.value.rectificationTypeDesc;
          }
          changeDeadlineDialog.value = false;
        }
      });
    };
    // 删除整改期限
    const removeChangeDeadine = (row, index) => {
      MessageBox.confirm("删除后数据不可恢复，是否确定删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        valList.value.splice(index, 1);
      });
    };

    /* 整改明细模块 */
    const changeTable = ref(null);
    const changleTableLoading = ref(false);
    const changeDetailMap = ref({});
    // 展开整改明细
    const openChangeDetail = row => {
      changeTable.value.toggleRowExpansion(row);
    };
    const handleExpandChange = (row, expendedRow) => {
      row._expanded = !row._expanded;
      if (row.id && !changeDetailMap.value["change_" + row.id]) {
        changleTableLoading.value = true;
        yiguiShopSample
          .listByCon({
            shopId: props.shopId,
            rectificationPeriodId: row.id
          })
          .then(res => {
            if (res.status === 200 && res.data.data) {
              changeDetailMap.value["change_" + row.id] = res.data.data;
            }
          })
          .finally(() => {
            changleTableLoading.value = false;
          });
      }
    };

    getDictData();
    return {
      ROOT_ASSP_reform_type,
      translateRectificationType,
      handleSelectChange,

      changeDeadlineDialog,
      formRules,
      formRefs,
      rectificationPeriodListForm,
      changeDeadlineDialogType,
      dialogTitle,

      valList,
      removeChangeDeadine,
      addChangeDeadline,
      editChangeDeadline,
      saveChangeDeadline,

      changeTable,
      changleTableLoading,
      openChangeDetail,
      handleExpandChange,
      changeDetailMap
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .changeDeadlineDialog {
    z-index: 9999;
  }
}
.changeDeadlineSection {
  .add {
    margin: 5px 0 15px 8px;
    padding: 5px 10px;
  }
}
.change-detail-table {
  width: 80%;
  padding: 1em;
  margin-left: 80px;
}
</style>
