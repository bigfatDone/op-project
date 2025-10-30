<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select
            v-model="marketParams.businessOrderType"
            style="width:100%;"
            placeholder="单据来源"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in serviceModuleList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.serviceProviderId"
            style="width:100%;"
            placeholder="服务商"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in serviceProviderList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.orderAssignmentRecordStatus"
            style="width:100%;"
            placeholder="派单状态"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in orderStatusList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.status"
            style="width:100%;"
            placeholder="订单状态"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in statusList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.processStatus"
            style="width:100%;"
            placeholder="处理状态"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in processStatusList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.oppeinBusinessStatus"
            style="width:100%;"
            placeholder="欧派业务状态"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in serviceProviderStatusList"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col style="width: 565px;">
          <div style="display: flex; align-items: center;">
            <span style="width: 85px;display: inline-block;text-align: right;"
              >预约耗时：</span
            >
            <intervals-select ref="appointmentTimeRef" />
          </div>
        </el-col>
        <el-col style="width: 565px;">
          <div style="display: flex; align-items: center;">
            <span style="width: 85px;display: inline-block;text-align: right;"
              >完工耗时：</span
            >
            <intervals-select ref="completionTimeRef" />
          </div>
        </el-col>
        <el-col style="width: 580px;">
          <div style="display: flex; align-items: center;">
            <span style="width: 105px;display: inline-block;text-align: right;"
              >单据总耗时：</span
            >
            <intervals-select ref="totalTimeRef" />
          </div>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.businessOrderNo"
            placeholder="请输入业务单号"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerName"
            placeholder="请输入客户姓名模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerPhone"
            placeholder="请输入客户电话模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.address"
            placeholder="请输入客户地址模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="marketParams.belongMarketClassify"
            style="width:100%;"
            filterable
            placeholder="请选择所属事业部"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgName"
            placeholder="请输入商场名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgNo"
            placeholder="请输入商场组织编码精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.no"
            placeholder="请输入协同单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="primary" @click="exportDataBefore">导出</el-button>
        </el-col>
        <el-col :span="24">
          展示匠多多、安得、万和服务商数据。
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          fixed="left"
          label="操作"
          min-width="170"
          initDisplayedColumn
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button
              v-if="hasPermission('collaborativeOrderEdit', 'ASSP_CS')"
              type="text"
              @click="editCollaborativeOrder(scope.row, 'edit')"
              >编辑</el-button
            >
            <el-button
              v-if="hasPermission('collaborativeOrderAdminEdit', 'ASSP_CS')"
              type="text"
              @click="editCollaborativeOrder(scope.row, 'adminEdit')"
              >超管编辑</el-button
            >
          </template>
        </op-column>
        <op-column
          v-for="(column, index) in tableHeader"
          :header-tooltip="column.headerTooltip"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        >
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
      <fileViewDialog
        :fileUrlLists="fileUrlLists"
        :fileViewDialogVisible.sync="fileViewDialogVisible"
      ></fileViewDialog>
      <sales-export-dialog
        ref="salesExportDialogRef"
        @exportData="exportData"
      />
    </div>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  onMounted
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import collaborative from "@/api/collaborative";
import utils from "@/utils.js";
import { useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import salesExportDialog from "./components/salesExportDialog";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";
import { saveAs } from "file-saver";
import workJump from "@/views/consumerSalesService/hooks/workJump";
import intervalsSelect from "./components/intervalsSelect";
import {
  orderStatusList,
  statusList,
  processStatusList
} from "./hooks/collaborativeDic.js";
import { allServiceTypes } from "./installService/composables/dictionary";

export default defineComponent({
  name: "accountSearch",
  mixins: [Permission],
  components: {
    fileViewDialog,
    salesExportDialog,
    intervalsSelect
  },
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const route = useRoute();
    const { proxy } = getCurrentInstance();
    const { $refs } = proxyGetCurrentInstance();
    const { handleWorkJump } = workJump();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1
    });
    const appointmentTimeRef = ref(null);
    const completionTimeRef = ref(null);
    const totalTimeRef = ref(null);
    const total = ref(0);
    const tableData = ref([]);
    const serviceProviderStatusList = ref([]);
    const { getDictData, ROOT_market_classify } = useDictData([
      "ROOT_market_classify"
    ]);
    getDictData();
    const tableHeader = [
      {
        name: "服务协同订单号",
        width: 200,
        key: "collaborativeOrderno",
        fixed: "left",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  gotoCollaborativeOrdernoDetails(props.row);
                }
              }
            },
            [props.row.collaborativeOrderno]
          );
        }
      },
      {
        name: "业务单号",
        width: 200,
        fixed: "left",
        key: "collaborativeOrderbusinessOrderNo",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  gotoSalesServiceDetails(props.row);
                }
              }
            },
            [props.row.collaborativeOrderbusinessOrderNo]
          );
        }
      },
      {
        name: "业务单据类型",
        width: 160,
        key: "collaborativeOrderbusinessOrderType",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateCollaborativeOrderserviceModule(
              props.row.collaborativeOrderbusinessOrderType
            )
          );
        }
      },
      {
        name: "转派服务商",
        width: 160,
        key: "orderAssignmentRecordserviceProviderName"
      },
      {
        name: "派单状态",
        width: 160,
        key: "orderAssignmentRecordstatus",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateOrderAssignmentRecordstatus(
              props.row.orderAssignmentRecordstatus
            )
          );
        }
      },
      {
        name: "订单状态",
        width: 160,
        key: "collaborativeOrderstatus",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateCollaborativeOrderstatus(
              props.row.collaborativeOrderstatus
            )
          );
        }
      },
      {
        name: "处理状态",
        width: 160,
        key: "collaborativeOrderprocessStatus",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateCollaborativeOrderprocessStatus(
              props.row.collaborativeOrderprocessStatus
            )
          );
        }
      },
      {
        name: "服务商工单创建时间",
        width: 200,
        key: "orderAssignmentRecorddeliveryDt",
        template: (h, props) => {
          return h(
            "span",
            {},
            utils.formatDate(props.row.orderAssignmentRecorddeliveryDt)
          );
        }
      },
      {
        name: "服务商最新处理状态",
        width: 160,
        key: "orderAssignmentRecordprocessStatusDesc"
      },
      {
        name: "预约客户操作时间",
        width: 200,
        key: "collaborativeOrderappointmentCustomerOperationDt",
        template: (h, props) => {
          return h(
            "span",
            {},
            utils.formatDate(
              props.row.collaborativeOrderappointmentCustomerOperationDt
            )
          );
        }
      },
      {
        name: "预约客户内容",
        width: 160,
        key: "collaborativeOrderappointmentCustomerContent"
      },
      {
        name: "预约耗时",
        width: 160,
        key: "collaborativeOrderbookingDurationFormat",
        headerTooltip:
          "预约耗时=预约客户操作时间-服务商工单创建时间 ，按自然日 24小时核算"
      },
      {
        name: "服务完工时间",
        width: 200,
        key: "orderAssignmentRecordcompletionDt",
        template: (h, props) => {
          return h(
            "span",
            {},
            utils.formatDate(props.row.orderAssignmentRecordcompletionDt)
          );
        }
      },
      {
        name: "申请扣款流水号",
        width: 200,
        key: "orderSettlementDetailsettlementOrderNo",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  gotoAccountSearch(props.row);
                }
              }
            },
            [props.row.orderSettlementDetailsettlementOrderNo]
          );
        }
      },
      {
        name: "完工附件",
        width: 160,
        key: "completionAttachment",
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  viewAttachment(props.row);
                }
              }
            },
            props.row.collaborativeOrderprocessStatus === "COMPLETED"
              ? "查看"
              : ""
          );
        }
      },
      {
        name: "完工耗时",
        width: 160,
        key: "collaborativeOrderworkCompletionTimeFormat",
        headerTooltip:
          "完工耗时=服务完工时间-预约客户操作时间，按自然日 24小时核算"
      },
      {
        name: "单据总耗时",
        width: 160,
        key: "collaborativeOrderdocumentTotalHandlingTimeFormat",
        headerTooltip:
          "单据总耗时=服务完工时间-服务商工单创建时间， 按自然日 24小时核算"
      },
      {
        name: "客户姓名",
        width: 160,
        key: "collaborativeOrdercustomerName"
      },
      {
        name: "客户电话",
        width: 160,
        key: "collaborativeOrdercustomerPhone"
      },
      {
        name: "客户地址",
        width: 160,
        key: "collaborativeOrderaddress"
      },
      {
        name: "服务类型",
        width: 160,
        key: "collaborativeOrderserviceType",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateCollaborativeOrderserviceType(
              props.row.collaborativeOrderserviceType
            )
          );
        }
      },
      {
        name: "商场名称",
        width: 160,
        key: "collaborativeOrderorgName"
      },
      {
        name: "商场组织编码",
        width: 160,
        key: "collaborativeOrderorgNo"
      },
      {
        name: "所属事业部",
        width: 160,
        key: "collaborativeOrderbelongMarketClassifyName"
      }
    ];
    const loading = ref(false);
    const accountDialog = ref(null);
    const serviceModuleList = [
      { label: "客诉服务工单", value: "WORK_ORDER_400" },
      { label: "安装管理", value: "INSTALLATION_ORDER" },
      { label: "售后服务工单", value: "AFTER_SALE_ORDER" }
    ];
    const serviceProviderList = ref([]);
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);
    const salesExportDialogRef = ref(null);
    const getAjaxParams = () => {
      return new Promise((resolve, reject) => {
        let errorMessageList = [];
        const appointmentTime = appointmentTimeRef.value.getInterval();
        if (appointmentTime.valid) {
          if (appointmentTime.data) {
            marketParams.value.bookingDurationExpr = appointmentTime.data;
          } else {
            delete marketParams.value.bookingDurationExpr;
          }
        } else if (appointmentTime.error) {
          errorMessageList.push(`预约耗时${appointmentTime.error}`);
        }
        const completionTime = completionTimeRef.value.getInterval();
        if (completionTime.valid) {
          if (completionTime.data) {
            marketParams.value.workCompletionTimeExpr = completionTime.data;
          } else {
            delete marketParams.value.workCompletionTimeExpr;
          }
        } else if (completionTime.error) {
          errorMessageList.push(`完工耗时${completionTime.error}`);
        }
        const totalTime = totalTimeRef.value.getInterval();
        if (totalTime.valid) {
          if (totalTime.data) {
            marketParams.value.documentTotalHandlingTimeExpr = totalTime.data;
          } else {
            delete marketParams.value.documentTotalHandlingTimeExpr;
          }
        } else if (totalTime.error) {
          errorMessageList.push(`单据总耗时${totalTime.error}`);
        }
        if (errorMessageList.length) {
          Message.warning(errorMessageList.join("\n"));
          reject(false);
          return;
        }
        let ajaxParams = utils.deepClone(marketParams.value);
        if (!ajaxParams.serviceProviderId) {
          ajaxParams.serviceProviderId = serviceProviderList.value.map(
            item => item.value
          );
        } else {
          ajaxParams.serviceProviderId = [ajaxParams.serviceProviderId];
        }
        resolve(ajaxParams);
      });
    };
    const search = async () => {
      const ajaxParams = await getAjaxParams();
      delete ajaxParams.createDtStart;
      delete ajaxParams.createDtEnd;
      loading.value = true;
      consumerSalesService
        .getCollaborativeOrderList(ajaxParams)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            const keyList = [
              "collaborativeOrder",
              "orderAssignmentRecord",
              "orderSettlementDetail"
            ];
            res.data.data.records.forEach(item => {
              keyList.forEach(keyItem => {
                if (item[keyItem]) {
                  for (let key in item[keyItem]) {
                    item[`${keyItem}${key}`] = item[keyItem][key];
                  }
                }
              });
            });
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const translateCollaborativeOrderserviceModule = value => {
      let text = "";
      switch (value) {
        case "INSTALLATION_ORDER":
          text = "安装管理";
          break;
        case "AFTER_SALE_ORDER":
          text = "售后服务工单";
          break;
        case "WORK_ORDER_400":
          text = "客诉服务工单";
          break;
        default:
          break;
      }
      return text;
    };
    const translateOrderAssignmentRecordstatus = value => {
      let text = "";
      switch (value) {
        case "SUCCESS":
          text = "派单成功";
          break;
        case "FAILURE":
          text = "派单失败";
          break;
        default:
          break;
      }
      return text;
    };
    const translateCollaborativeOrderstatus = value => {
      let text = "";
      switch (value) {
        case "ERROR":
          text = "异常";
          break;
        case "NORMAL":
          text = "正常";
          break;
        case "GROUP_CLIENT_CANCELLATION":
          text = "集团/客户取消";
          break;
        case "PROVIDER_CANCELLATION":
          text = "服务商取消";
          break;
        default:
          break;
      }
      return text;
    };
    const translateCollaborativeOrderprocessStatus = value => {
      let text = "";
      switch (value) {
        case "PROCESSING":
          text = "处理中";
          break;
        case "COMPLETED":
          text = "已完工";
          break;
        case "CANCELLED":
          text = "终止";
          break;
        case "RESOLVED":
          text = "已解决";
          break;
        case "PENDING":
          text = "待处理";
          break;
        default:
          break;
      }
      return text;
    };
    const translateCollaborativeOrderserviceType = value => {
      const serviceType = allServiceTypes.find(item => item.key === value);
      return serviceType.value || value;
    };
    const gotoSalesServiceDetails = row => {
      handleWorkJump(
        row.collaborativeOrderbusinessOrderNo,
        row.collaborativeOrderbusinessOrderType
      );
    };
    const gotoCollaborativeOrdernoDetails = row => {
      routeToWithIframe(
        {
          name: "toCollaborativeOrderDetail",
          query: {
            no: row.collaborativeOrderno
          }
        },
        {
          path: "/consumerSalesService/toCollaborativeOrderDetail",
          title: "协同单详情"
        }
      );
    };
    const editCollaborativeOrder = (row, type) => {
      let routerName = "collaborativeOrderEdit";
      let title = "编辑协同单";
      if (type == "adminEdit") {
        routerName = "collaborativeOrderAdminEdit";
        title = "超管编辑协同单";
      }
      routeToWithIframe(
        {
          name: routerName,
          query: {
            no: row.collaborativeOrderno
          }
        },
        { path: "/consumerSalesService/" + routerName, title: title }
      );
    };
    const gotoAccountSearch = row => {
      routeToWithIframe({
        name: "accountSearch",
        query: {
          sqkkId: row.orderSettlementDetailsettlementOrderNo
        }
      });
    };
    const exportDataBefore = () => {
      salesExportDialogRef.value.openDialog();
    };
    const exportData = async data => {
      const ajaxParams = await getAjaxParams();
      loading.value = true;
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      ajaxParams.createDtStart = data !== null ? data[0] : null;
      ajaxParams.createDtEnd = data !== null ? data[1] : null;
      consumerSalesService.exportByCriteria(ajaxParams).then(res => {
        loading.value = false;
        saveAs(
          new Blob([res.data], { type: "application/vnd.ms-excel" }),
          "服务协同订单列表.xlsx"
        );
      });
    };
    const getServiceProviderList = () => {
      consumerSalesService.toGetServiceProviderList().then(res => {
        if (res.data.status) {
          let providerList = [];
          res.data.data.forEach(x => {
            if (
              ["JDD", "AD", "WH"].includes(x.groupCode) &&
              proxy.hasPermission(
                `collaboration_data_permission_${x.groupCode}`,
                "ASSP_CS"
              )
            )
              providerList.push({
                label: x.name,
                value: x.id
              });
          });
          serviceProviderList.value = providerList;
          search();
        }
      });
    };
    const viewAttachment = row => {
      fileUrlLists.value = [];
      consumerSalesService
        .getAttachmentList({
          businessId: row.collaborativeOrder.id,
          businessType: "COMPLETION_ATTA "
        })
        .then(res => {
          if (res.data.status) {
            if (res.data.data.length) {
              res.data.data.forEach(item => {
                fileUrlLists.value.push({ url: item.ossKey });
              });
              fileViewDialogVisible.value = true;
            } else {
              Message("暂无完工附件");
            }
          }
        });
    };
    const getServiceProviderStatusList = () => {
      collaborative.getAllByServiceProviderStatus().then(res => {
        if (res.data.status) {
          const uniqueMap = new Map();
          res.data.data.forEach(item => {
            if (!uniqueMap.has(item.oppeinBusinessStatus)) {
              uniqueMap.set(item.oppeinBusinessStatus, {
                label: item.oppeinBusinessStatus,
                value: item.oppeinBusinessStatus
              });
            }
          });
          serviceProviderStatusList.value = Array.from(uniqueMap.values());
        }
      });
    };
    onMounted(() => {
      if (route.query.businessId) {
        marketParams.value.businessNo = route.query.businessId;
      }
      if (route.query.sqkkId) {
        marketParams.value.sqkkId = route.query.sqkkId;
      }
      getServiceProviderList();
      getServiceProviderStatusList();
    });
    return {
      marketParams,
      ROOT_market_classify,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      appointmentTimeRef,
      completionTimeRef,
      totalTimeRef,
      translateCollaborativeOrderserviceModule,
      translateOrderAssignmentRecordstatus,
      translateCollaborativeOrderprocessStatus,
      gotoSalesServiceDetails,
      gotoCollaborativeOrdernoDetails,
      exportDataBefore,
      exportData,
      accountDialog,
      serviceModuleList,
      serviceProviderList,
      gotoAccountSearch,
      orderStatusList,
      statusList,
      processStatusList,
      viewAttachment,
      fileUrlLists,
      fileViewDialogVisible,
      editCollaborativeOrder,
      salesExportDialogRef,
      serviceProviderStatusList
    };
  }
});
</script>
<style lang="scss" scoped>
.datePick {
  width: calc(100% - 68px);
}
.market-list {
  padding: 15px;
  .search-container {
    .el-row .el-col {
      margin-bottom: 15px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.searchTips {
  color: red;
}
</style>
