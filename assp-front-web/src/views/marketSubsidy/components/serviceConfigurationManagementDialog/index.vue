<template>
  <div v-loading="loading">
    <el-dialog
      :visible="installAuditorDialogVisible"
      @update:visible="updateDialogVisible"
      @close="closeDialog"
      :title="handleType === 'add' ? '添加' : '编辑'"
    >
      <el-form :model="form" ref="contentForm" :rules="rules">
        <el-form-item label="值" label-width="80px" prop="label">
          <el-input
            style="width:100%"
            clearable
            v-model="form.label"
          ></el-input>
        </el-form-item>
        <el-form-item label="是否有效" label-width="80px">
          <el-radio v-model="form.effective" :label="1">是</el-radio>
          <el-radio v-model="form.effective" :label="0">否</el-radio>
        </el-form-item>
        <el-form-item label="描述" label-width="80px" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
        <el-form-item label="备注说明" label-width="80px" prop="remarks">
          <el-input
            v-model="form.remarks"
            type="textarea"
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
import ucApi from "@/api/uc";

export default defineComponent({
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    formData: {
      type: Object,
      required: true
    },
    handleType: {
      type: String,
      default: "编辑"
    },
    refreshData: {
      type: Function
    }
  },
  setup(props, { emit }) {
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
    let form = ref(JSON.parse(JSON.stringify(props.formData)));
    let flowNode = ref({});
    let categoryCodes = ref({});
    let rules = ref({
      label: [{ required: true, message: "请填写值", trigger: "blur" }]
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
      ucApi.updateDictInfo(form.value).then(res => {
        if (res.status && res.code === "100000") {
          Message.success("操作成功");
          closeDialog();
          emit("getFormDate", form.value);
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
          console.log(1);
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
