<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="3" v-if="serverType === 'group'">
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
        <el-col :span="2">
          <el-select
            v-model="marketParams.status"
            style="width:100%;"
            placeholder="全部状态"
            clearable
          >
            <el-option label="未提交" value="NOT_COMMIT"></el-option>
            <el-option label="待评价" value="BE_EVALUATED"></el-option>
            <el-option label="已完成" value="FINISHED"></el-option>
          </el-select>
        </el-col>
        <el-col :lg="8" :xl="6">
          <span class="timeLabel">创建时间：</span>
          <el-date-picker
            class="createTimes"
            v-model="createTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedExpectTime"
          >
          </el-date-picker>
        </el-col>
        <el-col :lg="8" :xl="6">
          <span class="timeLabel  installTimeLabel">安装完成时间：</span>
          <el-date-picker
            class="installTimes"
            v-model="installTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-col>
        <el-col :lg="8" :xl="6">
          <span class="timeLabel">评价时间：</span>
          <el-date-picker
            class="evaluateTimes"
            v-model="evaluateTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="6">
          <el-select
            v-model="marketParams.categoryList"
            clearable
            style="width:100%;"
            placeholder="品类"
            multiple
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="item in ROOT_category"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="marketParams.otherCategory"
            clearable
            style="width:100%;"
            placeholder="其他品类"
          >
            <el-option label="厨电百货" value="CDBH"></el-option>
            <el-option label="智能马桶" value="ZNMT"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerNameKey"
            placeholder="请输入客户姓名关键字"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerMobile"
            placeholder="请输入客户联系方式精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgNameKey"
            placeholder="请输入商场名称关键字"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgNo"
            placeholder="请输入组织编码精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="marketParams.leaveOrder"
            clearable
            style="width:100%;"
            placeholder="是否遗留单"
          >
            <el-option label="是" :value="true"></el-option>
            <el-option label="否" :value="false"></el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-input
            clearable
            v-model="marketParams.productionOrderContractNo"
            placeholder="请输入工厂合同自编号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.no"
            placeholder="请输入单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">查询</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
      <el-row style="padding-top:10px">
        <el-col
          style="text-align: left;width:220px"
          v-if="serverType === 'group'"
        >
          <span class="switchText" :class="{ activeText: !isMarket }"
            >全部</span
          >
          <el-switch class="isAll" v-model="isMarket"> </el-switch>
          <el-button
            class="switchText myMarket"
            :class="{ activeText: isMarket }"
            :disabled="!isMarket"
            @click="openUserSelect"
            type="text"
            >我的商场</el-button
          >
          <EipUserAllSelector
            @sendMessageToGrandpa="getMessageToGrand"
            ref="userSelect"
            v-model="receiveRange"
            permission="w"
            :tabsConfig="['agent_market']"
            :config="{
              markets: { multiple: true },
              appName: 'consumerSalesService'
            }"
          ></EipUserAllSelector>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column type="index" fixed="left" label="序号" width="50">
        </op-column>
        <op-column
          fixed="left"
          label="操作"
          width="150"
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.status === 'FINISHED'"
              type="text"
              @click="gotoEvaluateInstall(scope.row, 'INSTALL_PICTURE')"
              >查看评价
            </el-button>
            <el-button
              v-if="scope.row.status === 'NOT_COMMIT'"
              type="text"
              @click="openStashDialog(scope.row)"
              >暂存记录
            </el-button>
            <el-button
              v-if="
                scope.row.otherCategorys !== null &&
                  scope.row.otherCategorys !== ''
              "
              type="text"
              @click="viewProduction(scope.row)"
              >查看产品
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
    </div>
    <fileViewDialog
      :fileUrlLists="fileUrlLists"
      :fileViewDialogVisible.sync="fileViewDialogVisible"
    ></fileViewDialog>
    <stashDialog
      :stashDialogVisible.sync="stashDialogVisible"
      :installOrderId="installOrderId"
    ></stashDialog>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onActivated,
  onMounted,
  watch
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import ucApi from "@/api/uc";
import stashDialog from "./components/stashDialog";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";

export default defineComponent({
  name: "installRecord",
  components: { fileViewDialog, stashDialog, EipUserAllSelector },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      customerMobile: "",
      no: "",
      categoryList: [],
      belongMarketClassify: "",
      orgIdList: [],
      productionOrderContractNo: "",
      otherCategory: "",
      leaveOrder: ""
    });
    const total = ref(0);
    const serverType = ref("");
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "安装单ID",
        width: 260,
        key: "id",
        fixed: "left"
      },
      {
        name: "单号",
        width: 160,
        key: "no",
        fixed: "left"
      },
      {
        name: "安装单状态",
        minWidth: 150,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      },
      { name: "服务号编码", width: 250, key: "serviceNo" },
      { name: "客户姓名", width: 120, key: "customerName" },
      { name: "客户联系电话", width: 150, key: "customerMobile" },
      {
        name: "安装后图片/视频",
        width: 120,
        key: "companyProcessersDepartment",
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  getInstallOrderAttachment(props.row, "INSTALL_PICTURE");
                }
              }
            },
            "查看"
          );
        }
      },
      {
        name: "客户签字验收表附件",
        width: 150,
        key: "customerDemands",
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  getInstallOrderAttachment(props.row, "CHECK_TABLE");
                }
              }
            },
            "查看"
          );
        }
      },
      { name: "品类", width: 120, key: "categoryNames" },
      {
        name: "其他品类",
        width: 150,
        key: "otherCategoryNames"
      },
      {
        name: "是否遗留单",
        width: 160,
        key: "leaveOrder",
        template: (h, props) => {
          let text = "";
          if (props.row.leaveOrder === true) {
            text = "是";
          } else if (props.row.leaveOrder === false) {
            text = "否";
          }
          return text;
        }
      },
      {
        name: "扫码/手选工厂合同自编号",
        width: 250,
        key: "productionOrderContractNo"
      },
      { name: "安装人", width: 120, key: "installer" },
      { name: "服务随从人员", width: 200, key: "otherInstallers" },
      {
        name: "安装完成时间",
        width: 200,
        key: "completeDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.completeDt));
        }
      },
      {
        name: "评价时间",
        width: 200,
        key: "evaluateDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.evaluateDt));
        }
      },
      { name: "客户评价品类", width: 200, key: "evaluateCategoryNames" },
      { name: "商场名称", width: 120, key: "orgName" },
      { name: "商场组织编码", width: 120, key: "orgNo" },
      { name: "所属事业线", width: 250, key: "belongMarketClassifyName" },
      { name: "虚拟门店名称", width: 200, key: "shopName" },
      { name: "虚拟门店编码", width: 120, key: "shopNo" },
      {
        name: "创建时间",
        width: 200,
        key: "createDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.createDt));
        }
      },
      { name: "创建人", width: 120, key: "creator" },
      {
        name: "最后更新时间",
        width: 150,
        key: "lastUpdateDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.lastUpdateDt));
        }
      },
      { name: "最后更新人", width: 120, key: "lastUpdator" }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    let evaluateTimes = ref([]);
    let createTimes = ref([]);
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);
    let isMarket = ref(false);
    let receiveRange = ref("");
    const router = useRouter();
    const route = useRoute();
    const userSelect = ref(null);
    const {
      ROOT_category,
      getDictData,
      ROOT_market_classify,
      getTreeDictData
    } = useDictData(["ROOT_category", "ROOT_brand", "ROOT_market_classify"]);
    let installOrderId = ref("");
    let stashDialogVisible = ref(false);

    const search = () => {
      loading.value = true;
      marketParams.value.startTime =
        createTimes.value !== null ? createTimes.value[0] : null;
      marketParams.value.endTime =
        createTimes.value !== null ? createTimes.value[1] : null;
      marketParams.value.evaluateStartTime =
        evaluateTimes.value !== null ? evaluateTimes.value[0] : null;
      marketParams.value.evaluateEndTime =
        evaluateTimes.value !== null ? evaluateTimes.value[1] : null;
      marketParams.value.completeStartTime =
        installTimes.value !== null ? installTimes.value[0] : null;
      marketParams.value.completeEndTime =
        installTimes.value !== null ? installTimes.value[1] : null;
      marketParams.value.orgIdList = [];
      if (isMarket.value && receiveRange.value.markets) {
        receiveRange.value.markets.forEach(val => {
          marketParams.value.orgIdList.push(val.orgId);
        });
      }
      let params = JSON.parse(JSON.stringify(marketParams.value));
      // params.category = params.category.join(",");
      sessionStorage.setItem("installRecord", JSON.stringify(params));

      consumerSalesService
        .installOrder(params)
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
    const getInstallOrderAttachment = (row, type) => {
      loading.value = true;
      consumerSalesService
        .installOrderAttachment({ id: row.id, data: { type: type } })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            fileUrlLists.value = res.data.data;
          }
        })
        .finally(() => {
          setTimeout(() => {
            loading.value = false;
            fileViewDialogVisible.value = true;
          }, 500);
        });
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "NOT_COMMIT":
          text = "未提交";
          break;
        case "BE_EVALUATED":
          text = "待评价";

          break;
        case "FINISHED":
          text = "已完成";

          break;
        default:
          break;
      }
      return text;
    };
    const gotoEvaluateInstall = row => {
      router.push({
        name: "evaluateInstall",
        query: { id: row.id }
      });
    };
    const getinitializeTime = () => {
      var today = new Date();
      let firstDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      ).getTime();
      let lastDay =
        new Date(today.getFullYear(), today.getMonth() + 1, 1).getTime() - 1;
      createTimes.value = [firstDate, lastDay];
      search();
    };
    const selectedExpectTime = val => {
      if (val !== null && createTimes.value[1]) {
        createTimes.value[1] = createTimes.value[1] + 86399999;
      }
    };
    const initPage = () => {
      if (route.query.no) {
        marketParams.value.no = route.query.no;
      }
      if (
        sessionStorage.getItem("installRecord") !== null &&
        route.query.type === "back"
      ) {
        marketParams.value = JSON.parse(
          sessionStorage.getItem("installRecord")
        );
      }
      getinitializeTime();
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
      consumerSalesService
        .installOrderExport(marketParams.value)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "安装打卡导出" + time + ".xlsx";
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
    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };
    const getPersonalMarkets = () => {
      consumerSalesService.getPersonalMarkets({ userId: user.id }).then(res => {
        if (res) {
          receiveRange.value = {
            markets: JSON.parse(res.data.data.marketsJson)
          };
        }
      });
    };
    const openStashDialog = row => {
      installOrderId.value = row.id;
      stashDialogVisible.value = true;
    };
    const openUserSelect = () => {
      userSelect.value.showDialog();
    };
    const savePersonalMarkets = () => {
      consumerSalesService
        .saveOrUpdate({
          userId: user.id,
          marketsJson: JSON.stringify(receiveRange.value.markets)
        })
        .then(res => {
          search("search");
        });
    };
    const getMessageToGrand = val => {
      setTimeout(() => {
        savePersonalMarkets();
      }, 0);
    };
    const viewProduction = row => {
      routeToWithIframe({
        name: "installProductDetails",
        query: { installOrderId: row.id }
      });
    };
    watch(isMarket, (newValue, old) => {
      search("search");
    });
    judgementServerType();
    getDictData();
    getTreeDictData("ROOT_market_classify").then(val => {
      getUcInfo();
    });
    onMounted(() => {
      // 判断当前页面是否iframe嵌套
      if (window.top !== window) {
        initPage();
      }
      getPersonalMarkets();
    });
    onActivated(() => {
      initPage();
    });
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      installTimes,
      evaluateTimes,
      getInstallOrderAttachment,
      fileUrlLists,
      fileViewDialogVisible,
      getinitializeTime,
      createTimes,
      selectedExpectTime,
      exportData,
      ROOT_category,
      ROOT_market_classify,
      serverType,
      judgementServerType,
      isMarket,
      getPersonalMarkets,
      receiveRange,
      installOrderId,
      stashDialogVisible,
      openUserSelect,
      getMessageToGrand,
      userSelect,
      openStashDialog,
      viewProduction,
      gotoEvaluateInstall
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
  padding: 15px;
  .search-container {
    margin-bottom: 12px;
    .el-row .el-col {
      margin-bottom: 5px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.timeLabel {
  display: inline-block;
  width: 68px;
}
.installTimeLabel {
  width: 95px;
}
.evaluateTimes,
.createTimes {
  width: calc(100% - 68px);
}
.installTimes {
  width: calc(100% - 95px);
}
.isAll {
  margin: auto 10px;
}
.switchText {
  display: inline-block;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  vertical-align: middle;
}
.myMarket {
  cursor: pointer;
  text-decoration: underline;
}
.market-list {
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
.activeText {
  color: var(--primary-color);
}
::v-deep {
  .generalSelect {
    position: absolute;
    right: 0;
  }
  .generalSelect > .el-select {
    visibility: hidden;
  }
  .handleCol {
    > div {
      top: 1.5px;
      .el-dropdown {
        right: -12px !important;
      }
    }
  }
}
</style>
