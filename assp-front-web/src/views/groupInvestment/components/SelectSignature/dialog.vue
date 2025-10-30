<template>
  <el-dialog
    width="80%"
    title="请选择签署协议"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="searchParams"
      label-position="right"
      label-width="40px"
      ref="form"
      style="padding-right: 50px;"
    >
      <el-form-item label="">
        <el-input
          style="width: 300px;"
          v-model="searchParams.titleKey"
          placeholder="请输入标题关键字搜索"
        >
        </el-input>
        <el-button
          style="margin-left: 15px;"
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search()"
          >搜索
        </el-button>
      </el-form-item>
    </el-form>
    <el-table
      ref="opTable"
      :data="tableData"
      :maxHeight="700"
      v-loading="loading" 
      @selection-change="handleSelectionChange">
      <el-table-column width="50" type="selection">
      </el-table-column>
      <el-table-column
        v-for="column in tableHeader"
        :key="column.prop"
        :type="column.type"
        :width="column.width"
        :label="column.label"
        :template="column.template"
        :tooltip-template="column.tooltipTemplate"
        :prop="column.prop"
        :fixed="column.fixed"
        :show-tooltip="column.showTooltip"
        :nested="column.nested"
      >
      </el-table-column>
    </el-table>
    <!-- <el-pagination
      @size-change="search()"
      @current-change="search()"
      :current-page.sync="pageParams.pageNo"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size.sync="pageParams.pageSize"
      :total="pageParams.total"
      style="text-align: right;"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    ></el-pagination> -->
    <div style="text-align: center;margin-top: 20px;">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="small"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import moment from "moment"; //日期格式化插件
import { Message, MessageBox } from "element-ui";
import investment from "@/api/investment";
import { brandCategories } from "../../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted, watch, nextTick } from "vue-demi";
export default defineComponent({
  props: {
    detail: {
      type: Object,
      default: () => {}
    },
    key: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const dialogVisible = ref(true);
    const route = useRoute();
    const tableData = ref([]);
    const loading = ref(false);
    const rowSelect = ref([]);
    const opTable = ref(null);
    const initRowSelect = ref([]);
    const rowId = ref(null);
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "id",
        label: "编号",
        width: 150
      },
      {
        prop: "docTitle",
        label: "标题",
        width: 250
      },
      {
        prop: "createDt",
        label: "发起时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.createDt
              ? moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
              : ""
          );
        }
      },
      {
        prop: "hasCancel",
        label: "是否撤回",
        width: 100,
        template: (h, props) => {
          return h("span", props.row.hasCancel ? "是" : "否");
        }
      },
      {
        prop: "flowStatus",
        label: "签署状态",
        width: 150,
        template: (h, props) => {
          const flowStatusObj = {
            SIGNING: "签署中",
            SIGNED: "签署完成",
            FREEZE: "已冻结",
            CANCEL: "已作废",
            NO_SIGN: "无需签署",
            REJECT: "已拒签"
          };
          return h("span", flowStatusObj[props.row.flowStatus]);
        }
      },
      {
        prop: "flowSigners",
        label: "签署方",
        width: 150
      },
      {
        prop: "signer",
        label: "待签署人",
        width: 150
      },
      {
        prop: "signerMobile",
        label: "签署人手机号码",
        width: 150
      },
      {
        prop: "flowEndDt",
        label: "签署时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.flowEndDt
              ? moment(props.row.flowEndDt).format("YYYY-MM-DD HH:mm:ss")
              : ""
          );
        }
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
      },
      {
        prop: "publisher",
        label: "发布人",
        width: 150
      },
      {
        prop: "pubName",
        label: "电子签发布名称",
        width: 150
      },
      {
        prop: "tempBusinessKey",
        label: "所属电子签模板ID",
        width: 150
      },
      {
        prop: "tempVersion",
        label: "所属电子签模板版本",
        width: 150
      }
    ]);
    const searchParams = ref({
      titleKey: null,
      potentialCustomerId: null,
      flowStatusList: ["SIGNED"],
      hasCancel: 0,
      businessType: props.key == "franchiseeFairnessCommitment" ? "PROMISE" : "TRANSFER"
    });
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 1000,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      brandCategories: brandCategories
    });
    function search() {
      return new Promise((resolve, reject) => {
        const params = {
          ...searchParams.value,
          pageNo: pageParams.value.pageNo,
          pageSize: pageParams.value.pageSize,
          orderDescs: [
          {
            col: "create_dt",
            desc: true
          }
        ]
      };
      loading.value = true;
      investment
        .contractInstListNew(params)
        .then(res => {
          tableData.value = res.data.records;
          pageParams.value.total = res.data.total;
          tableData.value.forEach(item => {
            if (item.createDt) {
              item.createDt = moment(item.createDt).format("YYYY-MM-DD HH:mm:ss");
            }
            if (item.flowEndDt) {
              item.flowEndDt = moment(item.flowEndDt).format("YYYY-MM-DD HH:mm:ss");
            }
            item.hasCancel = item.hasCancel ? "是" : "否";
            const flowStatusObj = {
              SIGNING: "签署中",
              SIGNED: "签署完成",
              FREEZE: "已冻结",
              CANCEL: "已作废",
              NO_SIGN: "无需签署",
              REJECT: "已拒签"
            };
            item.flowStatus = flowStatusObj[item.flowStatus];
          });
        })
        .finally(() => {
          loading.value = false;
          resolve(true);
        });
      });
    }
    function handleSelectionChange(value) {
      rowSelect.value = value;
    }
    function handleClose() {
      emit("close");
    }
    function handleSubmit() {
      if (!rowSelect.value.length) {
        Message.error("请选择签署协议");
        return;
      }
      emit("returnValue", rowSelect.value);
      handleClose();
    }
    onMounted(async () => {
      searchParams.value.potentialCustomerId = props.detail.id;
      await search();
      nextTick(() => {
        if (
          props.detail[props.key] &&
          props.detail[props.key].length
        ) {
          const initRowSelect = props.detail[props.key].map(item => item.id);
          tableData.value.forEach(item => {
            if (initRowSelect.includes(item.id)) {
              opTable.value.toggleRowSelection(item, true);
            }
          });
        }
      })
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      opTable,
      pageParams,
      loading,
      optionsList,
      rowId,
      search,
      dialogVisible,
      handleClose,
      handleSubmit,
      handleSelectionChange
    };
  }
});
</script>

<style lang="scss" scoped></style>
