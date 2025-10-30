<template>
  <div>
    <el-button
      class="addButton"
      type="primary"
      size="mini"
      @click="showAddPriceLineLimitDialog"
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
      :visible.sync="addPriceLineLimitDialogVisible"
      destroy-on-close
      v-loading="loading"
      width="500px"
    >
      <el-form
        :model="addPriceLineLimitForm"
        ref="addPriceLineLimitFormRef"
        :rules="addPriceLineLimitRules"
        label-width="160px"
      >
        <el-form-item label="事业线编码" prop="belongMarketClassify">
          <el-input
            v-model="addPriceLineLimitForm.belongMarketClassify"
            placeholder="请输入事业线编码"
          />
        </el-form-item>
        <el-form-item label="事业线名称" prop="belongMarketClassifyName">
          <el-input
            v-model="addPriceLineLimitForm.belongMarketClassifyName"
            placeholder="请输入事业线名称"
          />
        </el-form-item>
        <el-form-item label="审价线别匹配字符串" prop="smallClassifySuffix">
          <el-input
            v-model="addPriceLineLimitForm.smallClassifySuffix"
            placeholder="请输入审价线别匹配字符串"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addPriceLineLimitDialogVisible = false"
          >取消</el-button
        >
        <el-button type="primary" @click="addPriceLineLimit">确定</el-button>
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
      default: "priceLineLimit"
    }
  },
  setup(props) {
    const { proxy } = getCurrentInstance();
    const loading = ref(false);
    const total = ref(0);
    const addPriceLineLimitDialogVisible = ref(false);
    const addPriceLineLimitFormRef = ref(null);
    const addPriceLineLimitForm = ref({
      id: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      smallClassifySuffix: ""
    });
    const addPriceLineLimitRules = ref({
      belongMarketClassify: [
        { required: true, message: "请输入事业线编码", trigger: "blur" }
      ],
      belongMarketClassifyName: [
        { required: true, message: "请输入对应事业线名称", trigger: "blur" }
      ],
      smallClassifySuffix: [
        {
          required: true,
          message: "请输入对应审价线别匹配字符串",
          trigger: "blur"
        }
      ]
    });

    const showAddPriceLineLimitDialog = () => {
      for (let key in addPriceLineLimitForm.value) {
        addPriceLineLimitForm.value[key] = "";
      }
      addPriceLineLimitDialogVisible.value = true;
    };
    const addPriceLineLimit = () => {
      let ajaxParams = Object.assign({}, addPriceLineLimitForm.value);
      let ajaxMethod = "createPriceLine";
      if (addPriceLineLimitForm.value.id) {
        ajaxMethod = "updatePriceLine";
      }
      collaborative[ajaxMethod](ajaxParams).then(res => {
        if (res.status && res.data.status) {
          Message.success(res.data.message);
          addPriceLineLimitDialogVisible.value = false;
          toGetAllByPriceLineLimit();
        }
      });
    };

    const assignmentRuleupdate = row => {
      for (let key in addPriceLineLimitForm.value) {
        addPriceLineLimitForm.value[key] = row[key];
      }
      addPriceLineLimitDialogVisible.value = true;
    };

    const handleDelete = row => {
      MessageBox.confirm("确定删除该审价线别限制吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        collaborative.deletePriceLine({ ids: [row.id] }).then(res => {
          if (res.status && res.data.status) {
            Message.success(res.data.message);
            toGetAllByPriceLineLimit();
          }
        });
      });
    };

    const tableList = computed(() => {
      return [
        {
          name: "操作",
          template: (h, prop) => {
            return h("div", [
              h(
                "el-button",
                {
                  props: {
                    type: "text"
                  },
                  on: {
                    click: () => {
                      assignmentRuleupdate(prop.row);
                    }
                  }
                },
                "编辑"
              ),
              h(
                "el-button",
                {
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
                },
                "删除"
              )
            ]);
          },
          width: 200
        },
        { name: "事业线编码", key: "belongMarketClassify" },
        { name: "事业线名称", key: "belongMarketClassifyName" },
        { name: "审价线别匹配字符串", key: "smallClassifySuffix" }
      ];
    });
    const data = ref([]);
    const toGetAllByPriceLineLimit = () => {
      loading.value = true;
      collaborative
        .getPriceLine()
        .then(res => {
          if (res.status && res.data.status) {
            data.value = res.data.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    onMounted(() => {
      toGetAllByPriceLineLimit();
    });
    return {
      data,
      loading,
      tableList,
      total,
      addPriceLineLimitDialogVisible,
      addPriceLineLimitFormRef,
      addPriceLineLimitForm,
      addPriceLineLimitRules,
      addPriceLineLimit,
      assignmentRuleupdate,
      handleDelete,
      showAddPriceLineLimitDialog
    };
  }
});
</script>
