<template>
  <div v-loading="loading">
    <el-dialog
      :visible="installAuditorDialogVisible"
      @update:visible="updateDialogVisible"
      @close="closeDialog"
      :title="handleType === 'add' ? '添加' : '编辑'"
    >
      <el-form :model="form" ref="contentForm" :rules="rules" v-form>
        <el-form-item label="流程节点" label-width="150px" prop="flowNodeId">
          <el-select
            clearable
            v-model="flowNode"
            placeholder="请选择流程节点"
            value-key="value"
            @change="selectedFlow"
          >
            <el-option
              :label="option.label"
              :value="option"
              v-for="(option, index) in flowNodeOptions"
              :key="index"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="一级品类" label-width="150px">
          <el-select
            clearable
            v-model="categoryCodes"
            value-key="id"
            @change="categorySelected"
          >
            <el-option
              :label="item.label"
              :value="item"
              v-for="item in ROOT_category"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="基地" label-width="150px">
          <el-select v-model="form.base" placeholder="请选择基地" clearable>
            <el-option
              :label="option"
              :value="option"
              v-for="(option, index) in allBases"
              :key="index"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="责任初判"
          label-width="150px"
          v-if="
            form.flowNodeId && form.flowNodeId.indexOf('Activity_gaiz') == -1
          "
        >
          <el-select
            v-model="form.responsibility"
            placeholder="请选择责任初判"
            clearable
          >
            <el-option label="商场责" value="market_design"></el-option>
            <el-option label="公司责" value="factory_category"></el-option>
            <el-option
              label="运损责"
              value="shipping_damage_category"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="改善类型"
          label-width="150px"
          v-if="
            form.flowNodeId && form.flowNodeId.indexOf('Activity_gaiz') == -1
          "
        >
          <el-select
            v-model="form.refineType"
            placeholder="请选择改善类型"
            clearable
          >
            <el-option label="制程改善" value="制程改善"></el-option>
            <el-option label="运损改善" value="运损改善"></el-option>
            <el-option label="产品改善" value="产品改善"></el-option>
            <el-option label="工艺改善" value="工艺改善"></el-option>
            <el-option label="软件改善" value="软件改善"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配置人员" label-width="150px">
          <op-user-selector
            v-model="form.assignee"
            checked-status-key="id"
            @onConfirm="selectUserInfo"
            :config="{ account: 'form.assigneeNo', name: 'form.assignee' }"
          />
        </el-form-item>
        <el-form-item label="备注" label-width="150px" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            maxlength="200"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="installAuditorDialogVisible = false"
          >取 消</el-button
        >
        <el-button type="primary" @click="save">保 存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
export default defineComponent({
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    handleType: {
      type: String,
      required: true
    },
    refreshData: {
      type: Function
    },
    flowNodeOptions: {
      type: Array,
      required: true
    },
    allBases: {
      type: Array,
      required: true
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.dialogVisible,
      (newVal, oldVal) => {
        installAuditorDialogVisible.value = newVal;
        if (props.dialogVisible) {
          form.value = {};
        }
      }
    );
    watch(
      () => props.handleTypeInternal,
      (newVal, oldVal) => {
        if (newVal === "edit") {
          for (var key in form.value) {
            form.value[key] = newVal[key];
            form.value.id = newVal.id;
          }
        }
      }
    );

    const installAuditorDialogVisible = ref(props.dialogVisible);
    const handleTypeInternal = ref(props.handleType);
    let loading = ref(false);
    let contentForm = ref(null);
    let form = ref({
      categoryNames: "",
      categoryCodes: "",
      assigneeNo: "",
      assignee: "",
      remark: "",
      responsibility: "",
      flowNodeId: "",
      flowNodeName: ""
    });
    let flowNode = ref({});
    let categoryCodes = ref({});
    let rules = ref({
      flowNodeId: [
        { required: true, message: "请选择流程节点", trigger: "blur" }
      ]
    });
    const { ROOT_category, getDictData } = useDictData(["ROOT_category"]);
    const updateDialogVisible = value => {
      installAuditorDialogVisible.value = value;
      emit("update:dialogVisible", value);
    };

    const closeDialog = () => {
      updateDialogVisible(false);
    };
    const categorySelected = data => {
      form.value.categoryNames = data.label;
      form.value.categoryCodes = data.value;
    };
    const save = () => {
      contentForm.value.validate(valid => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(form.value));
          if (
            params.flowNodeId &&
            params.flowNodeId.indexOf("Activity_gaiz") == 0
          ) {
            params.flowNodeId = "Activity_gaiz";
          }
          consumerSalesService
            .createInstallFeedbackeList(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
              }
            })
            .finally(() => {
              loading.value = false;
              installAuditorDialogVisible.value = false;
              props.refreshData({
                key: "azfklcjdshr"
              });
            });
        }
      });
    };

    const getRegionData = data => {
      form.value.regionText = data.pidsName;
    };
    const selectUserInfo = data => {
      let list = [];
      data.forEach(item => {
        list.push(item.account);
      });
      form.value.assigneeNo = list.join(",");
    };
    const selectedFlow = item => {
      form.value.flowNodeName = item.label;
      form.value.flowNodeId = item.value;
    };
    getDictData();
    onMounted(() => {
      watch(
        () => installAuditorDialogVisible.value,
        newValue => {
          emit("update:visible", newValue);
        }
      );
    });
    return {
      installAuditorDialogVisible,
      updateDialogVisible,
      closeDialog,
      handleTypeInternal,
      save,
      categorySelected,
      getRegionData,
      form,
      rules,
      loading,
      contentForm,
      ROOT_category,
      selectUserInfo,
      selectedFlow,
      flowNode,
      categoryCodes
    };
  }
});
</script>

<style lang="scss" scoped></style>
