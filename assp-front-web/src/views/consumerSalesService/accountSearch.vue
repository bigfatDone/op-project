<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select
            v-model="marketParams.belongMarketClassify"
            style="width:100%;"
            placeholder="所属事业线"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.settleStatus"
            style="width:100%;"
            placeholder="结算状态"
            clearable
          >
            <el-option label="成功" value="SUCCESS"></el-option>
            <el-option label="失败" value="FAIL"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgName"
            placeholder="商场名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.k3Name"
            placeholder="K3客户名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.sqkkId"
            placeholder="申请扣款单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.businessNo"
            placeholder="业务单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.bpmId"
            placeholder="BPM费用单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <div class="searchTips">
            ①外部服务商师傅跟客户预约了上门时间，状态变为“待上门”，系统触发扣款；②系统自动同步失败的，需手动再次触发；③结算失败的，请找财务人员处理
          </div>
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
          v-if="false"
        >
          <template slot-scope="scope">
            <el-button
              v-if="
                scope.row.bpmSyncStatus === 'SYNC_WAIT' &&
                  hasPermission('accountSearchHandSync', 'ASSP_CS')
              "
              type="text"
              @click="handleSync(scope.row)"
              >手动同步</el-button
            >
            <el-button
              v-else-if="
                scope.row.bpmSyncStatus === 'SYNC_ERROR' &&
                  hasPermission('accountSearchAgainSync', 'ASSP_CS')
              "
              type="text"
              @click="handleSync(scope.row)"
              >再次同步</el-button
            >
            <el-button
              v-if="
                ['SYNC_WAIT', 'SYNC_ERROR'].includes(scope.row.bpmSyncStatus) &&
                  hasPermission('accountSearchFixed', 'ASSP_CS')
              "
              type="text"
              @click="handleRevise(scope.row)"
              >修改
            </el-button>
          </template>
        </op-column>
        <op-column
          v-for="(column, index) in tableHeader"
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
      <AccountDialog
        ref="accountDialog"
        @upDataList="upDataList"
      ></AccountDialog>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import ucApi from "@/api/uc";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import AccountDialog from "./components/accountDialog";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";

export default defineComponent({
  name: "accountSearch",
  mixins: [Permission],
  components: {
    AccountDialog
  },
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      belongMarketClassify: "",
      settleStatus: "",
      orgName: "",
      k3Name: "",
      sqkkId: "",
      businessNo: "",
      bpmId: ""
    });
    const total = ref(0);
    const router = useRouter();
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "申请扣款流水号",
        fixed: "left",
        width: 160,
        key: "sqkkId"
      },
      {
        name: "业务单号",
        fixed: "left",
        width: 200,
        key: "businessNo",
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
            [props.row.businessNo]
          );
        }
      },
      {
        name: "BPM费用单号",
        fixed: "left",
        width: 200,
        key: "bpmNo",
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
                  gotoBPMDetails(props.row);
                }
              }
            },
            [props.row.bpmNo]
          );
        }
      },
      { name: "金额(元)", width: 160, key: "bpmAmount" },
      {
        name: "同步BPM状态",
        width: 160,
        key: "bpmSyncStatus",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.bpmSyncStatus));
        }
      },
      { name: "同步失败原因", width: 160, key: "bpmSyncRemark" },
      {
        name: "结算状态",
        width: 160,
        key: "bpmSettleStatus",
        template: (h, props) => {
          return h(
            "span",
            {},
            translateBpmSettleStatus(props.row.bpmSettleStatus)
          );
        }
      },
      {
        name: "结算时间",
        width: 200,
        key: "bpmSettleDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.bpmSettleDt));
        }
      },
      { name: "物料名称", width: 160, key: "materielName" },
      {
        name: "K3客户名称",
        width: 160,
        key: "k3Name"
      },
      { name: "K3客户编码", width: 160, key: "k3Code" },
      {
        name: "单据类型",
        width: 160,
        key: "bpmType",
        template: (h, props) => {
          return h("span", {}, translateBpmType(props.row.bpmType));
        }
      },
      { name: "收益承担部门", width: 160, key: "profitDepartName" },
      { name: "收益承担部门编码", width: 160, key: "profitDepartCode" },
      { name: "承担部门组织", width: 120, key: "profitOrgName" },
      { name: "承担部门组织编码", width: 160, key: "profitOrgCode" },
      {
        name: "当年承担",
        width: 160,
        key: "currentYear",
        template: (h, props) => {
          return h("span", {}, translatecurrentYear(props.row.currentYear));
        }
      },
      { name: "经办人姓名", width: 120, key: "applyPersonName" },
      { name: "经办人工号", width: 120, key: "applyPersonNo" },
      { name: "经办部门名称", width: 120, key: "applyDeptName" },
      { name: "经办部门编码", width: 120, key: "applyDeptCode" },
      { name: "通用摘要", width: 120, key: "commonSummary" },
      { name: "个性化摘要", width: 120, key: "individualSummary" },
      { name: "所属事业部", width: 120, key: "belongMarketClassifyName" },
      { name: "所属商场", width: 160, key: "orgName" },
      { name: "商场组织编码", width: 160, key: "orgNo" },
      { name: "修改人", width: 120, key: "lastUpdator" },
      {
        name: "修改时间",
        width: 160,
        key: "lastUpdateDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.lastUpdateDt));
        }
      },
      { name: "创建人", width: 120, key: "creator" },
      {
        name: "创建时间",
        width: 160,
        key: "createDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.createDt));
        }
      }
    ];
    const loading = ref(false);
    const accountDialog = ref(null);
    getTreeDictData;
    const { ROOT_market_classify, getTreeDictData, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    const search = () => {
      loading.value = true;
      consumerSalesService
        .getBpmInfoList(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "NO_SYNC":
          text = "未同步";
          break;
        case "SYNC_NONE":
          text = "处理中";
          break;
        case "SUCCESS":
          text = "同步成功";
          break;
        case "SYNC_ERROR":
          text = "同步失败";
          break;
        case "SYNC_WAIT":
          text = "待同步";
          break;
        case "SYNC_ING":
          text = "同步中";
          break;
        default:
          break;
      }
      return text;
    };
    const translateBpmType = value => {
      let text = "";
      switch (value) {
        case "CHARGE":
          text = "费用单";
          break;
        case "SUBSIDY":
          text = "补贴单";
          break;
        default:
          break;
      }
      return text;
    };
    const translatecurrentYear = value => {
      let text = "";
      switch (value) {
        case 1:
          text = "是";
          break;
        case 0:
          text = "否";
          break;
        default:
          break;
      }
      return text;
    };
    const translateBpmSettleStatus = value => {
      let text = "";
      switch (value) {
        case "SUCCESS":
          text = "成功";
          break;
        case "FAIL":
          text = "失败";
          break;
        default:
          break;
      }
      return text;
    };
    const gotoSalesServiceDetails = row => {
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let serverType = ["oppein", "oppein.com"].includes(
        user.attributes.departmentType
      )
        ? "group"
        : "agent";
      if (row.businessNo.includes("SF")) {
        routeToWithIframe({
          name: "consumerSalesServiceDetails",
          params: {
            id: row.businessId
          },
          query: { no: row.businessNo, pageType: 3, serverType: serverType }
        });
      } else {
        routeToWithIframe({
          name: "installDetail",
          params: {
            serviceId: row.businessId
          },
          query: {}
        });
      }
    };
    const gotoBPMDetails = row => {
      window.open(
        `${process.env.VUE_APP_VFDP}?processId=${row.bpmId}`,
        "_blank"
      );
    };
    const exportData = () => {
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      loading.value = true;
      const ajaxParams = Object.assign({}, marketParams.value);
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      consumerSalesService
        .exportBpmInfo(ajaxParams)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "安装/维修结算" + time + ".xlsx";
            eleLink.style.display = "none";
            eleLink.href = URL.createObjectURL(res.data);
            document.body.appendChild(eleLink);
            eleLink.click();
            document.body.removeChild(eleLink);
            loading.value = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    };
    const getUcInfo = () => {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          let roleList = res.data.roleList;
          let belongMarketClassify = user.allBelongClassify[0];
          // 存在售服平台-集团管理员、售服平台-超级管理员：选项值显示全量事业线，默认选中第一个（因为目前只有衣柜所有默认选中衣柜）
          if (
            roleList.some(
              val =>
                val.code === "assp_cs_group_admin" ||
                val.code === "assp_cs_super_admin"
            )
          ) {
            ROOT_market_classify.value.unshift({
              value: null,
              label: "全部"
            });
            if (
              marketParams.value.belongMarketClassify === "" ||
              marketParams.value.belongMarketClassify === null ||
              marketParams.value.belongMarketClassify === undefined
            ) {
              marketParams.value.belongMarketClassify = null;
            }
          } else {
            const user = JSON.parse(sessionStorage.getItem("currentUser"));
            marketParams.value.belongMarketClassify = user.allBelongClassify[0];
            if (marketParams.value.belongMarketClassify === "OP-YXZNBM") {
              ROOT_market_classify.value = [
                { value: "OP-YXZNBM", label: "营销职能部门" }
              ];
            } else {
              ROOT_market_classify.value = [];
            }
          }
          // proxy.$forceUpdate();
          search();
        }
      });
    };
    const handleRevise = row => {
      row.groupConfirmK3AccountName = row.k3Name;
      row.groupConfirmK3Account = row.k3Code;
      $refs.accountDialog.openDialog(row);
    };
    const handleSync = row => {
      loading.value = true;
      consumerSalesService
        .syncBpmInfo({
          id: row.id
        })
        .then(res => {
          loading.value = false;
          if (res.data.status) {
            Message.success("同步成功");
            search();
          }
        })
        .catch(error => {
          console.error(error);
        });
    };
    const upDataList = () => {
      search();
    };
    getTreeDictData("ROOT_market_classify").then(val => {
      getUcInfo();
    });
    onMounted(() => {
      if (route.query.businessId) {
        marketParams.value.businessNo = route.query.businessId;
      }
      if (route.query.sqkkId) {
        marketParams.value.sqkkId = route.query.sqkkId;
      }
      search();
    });
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      gotoSalesServiceDetails,
      exportData,
      ROOT_market_classify,
      handleRevise,
      accountDialog,
      handleSync,
      upDataList,
      gotoBPMDetails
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
.createTimelabel {
  display: inline-block;
  width: 68px;
}
.searchTips {
  color: red;
}
</style>
