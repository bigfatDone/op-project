<template>
  <div v-loading="loading">
    <el-dialog
      :visible="dialogVisibleInternal"
      @update:visible="updateDialogVisible"
      @close="closeDialog"
      :title="handleType === 'add' ? '添加服务区域' : '编辑服务区域'"
    >
      <el-form :model="form" ref="contentForm" :rules="rules">
        <el-form-item label="服务品类" label-width="150px">
          <!-- <el-select
            v-model="form.category"
            placeholder="请选择服务品类"
          >
            <el-option label="百货电器" value="CDBH"></el-option>
            <el-option label="智能马桶" value="ZNMT"></el-option>
          </el-select> -->
          <span>百货电器</span>
        </el-form-item>
        <el-form-item
          label="服务商名称"
          label-width="150px"
          :prop="handleTypeInternal === 'add' ? 'supplierName' : ''"
        >
          <el-select
            v-if="handleTypeInternal === 'add'"
            v-model="form.supplierName"
            value-key="id"
            @change="supplierSelected"
          >
            <el-option
              v-for="list in supplierData"
              :key="list.id"
              :label="list.supplierName"
              :value="list"
            ></el-option>
          </el-select>
          <span v-else>{{ form.supplierName }}</span>
        </el-form-item>
        <el-form-item label="服务商编码" label-width="150px">
          <span>{{ form.supplierCode }}</span>
        </el-form-item>
        <el-form-item label="服务商区域" label-width="150px" prop="region">
          <op-region-select
            :type="3"
            v-model="form.region"
            @chooseRegionData="getRegionData"
          ></op-region-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisibleInternal = false">取 消</el-button>
        <el-button type="primary" @click="save">保 存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";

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
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.dialogVisible,
      (newVal, oldVal) => {
        dialogVisibleInternal.value = newVal;
        if (props.dialogVisible) {
          form.value = {
            category: "CDBH",
            regionText: "",
            region: "",
            supplierCode: "",
            supplierName: ""
          };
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

    const dialogVisibleInternal = ref(props.dialogVisible);
    const handleTypeInternal = ref(props.handleType);
    let supplierData = ref([]);
    let loading = ref(false);
    let contentForm = ref(null);
    let form = ref({
      category: "CDBH",
      regionText: "",
      region: "",
      supplierCode: "",
      supplierName: ""
    });

    let rules = ref({
      supplierName: [
        { required: true, message: "请填写供应商名称", trigger: "blur" }
      ],
      supplierCode: [
        { required: true, message: "请选择服务商名称", trigger: "blur" }
      ],

      category: [
        { required: true, message: "请选择服务品类", trigger: "blur" }
      ],
      region: [{ required: true, message: "请选择服务商区域", trigger: "blur" }]
    });
    const updateDialogVisible = value => {
      dialogVisibleInternal.value = value;
      emit("update:dialogVisible", value);
    };

    const closeDialog = () => {
      updateDialogVisible(false);
    };
    const supplierSelected = data => {
      form.value.supplierCode = data.supplierCode;
    };
    const save = () => {
      contentForm.value.validate(valid => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(form.value));
          params.supplierName = params.supplierName.supplierName;
          let url =
            handleTypeInternal.value === "add"
              ? ["supplierRegionAdd"]
              : ["supplierRegionUpdate"];
          consumerSalesService[url](params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
              }
            })
            .finally(() => {
              dialogVisibleInternal.value = false;
              props.refreshData();
            });
        }
      });
    };
    const supplierList = data => {
      loading.value = true;
      consumerSalesService
        .supplierList({ status: "EFFECTIVE" })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            supplierData.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const getRegionData = data => {
      form.value.regionText = data.pidsName;
    };
    supplierList();
    onMounted(() => {
      watch(
        () => dialogVisibleInternal.value,
        newValue => {
          emit("update:visible", newValue);
        }
      );
    });
    return {
      dialogVisibleInternal,
      updateDialogVisible,
      closeDialog,
      handleTypeInternal,
      save,
      supplierSelected,
      supplierList,
      getRegionData,
      form,
      rules,
      supplierData,
      loading,
      contentForm
    };
  }
});
</script>

<style lang="scss" scoped></style>
