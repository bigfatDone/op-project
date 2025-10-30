<template>
  <div>
    <el-button
      v-if="hasPermission('serviceProviderStatus-add-button', 'ASSP_CS')"
      class="addButton"
      type="primary"
      size="mini"
      @click="showAddServiceProviderStatusDialog"
    >
      添加
    </el-button>
    <div v-loading="loading" style="margin-top: 15px;">
      <op-table :data="data" :stripe="false">
        <op-column
          v-for="(column, index) in tableList"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        ></op-column>
      </op-table>
    </div>
    <el-dialog
      title="添加服务商状态对应"
      :visible.sync="addServiceProviderStatusDialogVisible"
      destroy-on-close
      v-loading="loading"
      width="500px"
    >
      <el-form
        :model="addServiceProviderStatusForm"
        ref="addServiceProviderStatusFormRef"
        :rules="addServiceProviderStatusRules"
        label-width="160px"
      >
        <el-form-item label="服务商状态" prop="serviceProviderStatus">
          <el-input v-model="addServiceProviderStatusForm.serviceProviderStatus" placeholder="请输入服务商状态" />
        </el-form-item>
        <el-form-item label="对应欧派业务状态" prop="oppeinBusinessStatus">
          <el-input v-model="addServiceProviderStatusForm.oppeinBusinessStatus" placeholder="请输入对应欧派业务状态" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addServiceProviderStatusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addServiceProviderStatus">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  onMounted,
  computed
} from "vue-demi";
import collaborative from "@/api/collaborative";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
export default defineComponent({
  mixins: [Permission],
  props: {
    type: {
      type: String,
      default: "serviceProviderStatus"
    }
  },
  setup(props) {
    const { proxy } = getCurrentInstance();
    const loading = ref(false);
    const total = ref(0);
    const addServiceProviderStatusDialogVisible = ref(false);
    const addServiceProviderStatusFormRef = ref(null);
    const addServiceProviderStatusForm = ref({
      id: "",
      serviceProviderStatus: "",
      oppeinBusinessStatus: ""
    });
    const addServiceProviderStatusRules = ref({
      serviceProviderStatus: [{ required: true, message: "请输入服务商状态", trigger: "blur" }],
      oppeinBusinessStatus: [{ required: true, message: "请输入对应欧派业务状态", trigger: "blur" }]
    });

    const showAddServiceProviderStatusDialog = () => {
      for (let key in addServiceProviderStatusForm.value) {
        addServiceProviderStatusForm.value[key] = "";
      }
      addServiceProviderStatusDialogVisible.value = true;
    };
    const addServiceProviderStatus = () => {
      let ajaxParams = Object.assign({}, addServiceProviderStatusForm.value);
      let ajaxMethod = "createServiceProviderStatus";
      if (addServiceProviderStatusForm.value.id) {
        ajaxMethod = "updateServiceProviderStatus";
      }
      collaborative[ajaxMethod](ajaxParams).then(res => {
        if (res.status && res.data.status) {
          Message.success(res.data.message);
          addServiceProviderStatusDialogVisible.value = false;
          toGetAllByServiceProviderStatus();
        }
      });
    };

    const assignmentRuleupdate = (row) => {
      for (let key in addServiceProviderStatusForm.value) {
        addServiceProviderStatusForm.value[key] = row[key];
      }
      addServiceProviderStatusDialogVisible.value = true;
    };

    const handleDelete = (row) => {
      MessageBox.confirm('确定删除该服务商状态对应吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        collaborative
          .deleteServiceProviderStatus({id: row.id})
          .then(res => {
            if (res.status && res.data.status) {
              Message.success(res.data.message);
              toGetAllByServiceProviderStatus();
            }
          });
      })
    };

    const tableList = computed(() => {
      return [
        {
          name: "操作",
          template: (h, prop) => {
            return h("div", [
              proxy.hasPermission("serviceProviderStatus-edit-button", "ASSP_CS") &&
              h("el-button", {
                props: {
                  type: "text"
                },
                on: {
                  click: () => {
                    assignmentRuleupdate(prop.row);
                  }
                }
              }, "编辑"),
              proxy.hasPermission("serviceProviderStatus-delete-button", "ASSP_CS") &&
              h("el-button", {
                props: {
                  type: "text",
                  style: {
                    color: "#F56C6C",
                    marginLeft: "10px"
                  }
                },
                on: {
                  click: () => {
                    handleDelete(prop.row);
                  }
                }
              }, "删除")
            ]);
          },
          width: 100
        },
        { name: "服务商状态", key: "serviceProviderStatus", width: 300 },
        { name: "对应欧派业务状态", key: "oppeinBusinessStatus", width: 300 },
      ];
    });
    const data = ref([]);
    const toGetAllByServiceProviderStatus = () => {
      loading.value = true;
      collaborative
        .getAllByServiceProviderStatus()
        .then(res => {
          if (res.status && res.data.status) {
            data.value = res.data.data;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    onMounted(() => {
      toGetAllByServiceProviderStatus();
    });
    return {
      data,
      loading,
      tableList,
      total,
      addServiceProviderStatusDialogVisible,
      addServiceProviderStatusFormRef,
      addServiceProviderStatusForm,
      addServiceProviderStatusRules,
      addServiceProviderStatus,
      assignmentRuleupdate,
      handleDelete,
      showAddServiceProviderStatusDialog
    };
  }
});
</script>
