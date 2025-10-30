<template>
  <div class="market-list">
    <div class="search-container">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item v-if="isGroup">
          <el-select
            v-model="marketParams.belongMarketClassify"
            style="width:100%;"
            placeholder="所属事业线"
            :disabled="!ROOT_market_classify || !ROOT_market_classify.length"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="marketParams.serviceTicketProcessStatus"
            style="width:100%;"
            placeholder="全部安装单状态"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in statusList"
              :key="index"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            clearable
            v-model="marketParams.productName"
            placeholder="请输入安装产品关键字"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            clearable
            v-if="isGroup"
            v-model="marketParams.orgName"
            placeholder="请输入商场名称关键字"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            clearable
            v-model="marketParams.serviceTicketNo"
            placeholder="请输入单号精确查询"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            clearable
            v-model="marketParams.customerName"
            placeholder="请输入客户姓名关键字"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            clearable
            v-model="marketParams.customerPhone"
            placeholder="请输入客户手机号精确查询"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="marketParams.category"
            clearable
            filterable
            placeholder="品类"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="item in ROOT_category"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="marketParams.otherCategory"
            :clearable="otherCategoryClearable"
            placeholder="其他品类"
          >
            <el-option
              :label="item.value"
              :value="item.key"
              v-for="item in localOtherCategorys"
              :key="item.key"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search()">查询</el-button>
          <el-button type="primary" @click="exportData()">导出</el-button>
          <el-button
            type="primary"
            icon="el-icon-plus"
            v-if="!isGroup"
            @click="installApply()"
            >申请其他安装</el-button
          >
          <el-button
            type="primary"
            icon="el-icon-plus"
            v-if="!isGroup"
            @click="installApply(7)"
            >发起电器报装</el-button
          >
          <el-button
            type="primary"
            @click="installApply(7)"
            v-if="
              isGroup &&
                hasPermission('groupDq-install-start-button', 'ASSP_CS')
            "
            >+ 集团电器报装</el-button
          >
        </el-form-item>
      </el-form>
      <el-row style="padding-top:10px">
        <el-col
          style="text-align: left;width:180px;line-height:2.4"
          v-if="isGroup"
        >
          <span class="switchText" :class="{ activeText: !isMyData }"
            >全部</span
          >
          <el-switch class="isAll" v-model="isMyData"> </el-switch>
          <span class="switchText" :class="{ activeText: isMyData }"
            >我的待办</span
          >
        </el-col>
        <el-col style="text-align: left;width:180px" v-if="isGroup">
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
            @sendMessageToGrandpa="getMessageToGrandp"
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
        <myProvinceAndMidchannel
          :isGroup="isGroup"
          ref="provinceAndMidchannel"
          @refresh="search()"
        />
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column type="index" fixed="left" label="序号" width="50" />
        <op-column
          fixed="left"
          label="操作"
          width="150"
          label-class-name="handleCol"
          v-if="isGroup"
        >
          <template slot-scope="scope">
            <el-button
              v-if="
                scope.row.bpmSyncStatus == 'FAIL' &&
                  hasPermission('outsideInstallSettlement', 'ASSP_CS')
              "
              type="text"
              @click="gotoEvaluateInstall(scope.row, 'bpmSettlement')"
              >触发结算
            </el-button>
            <el-button
              v-if="scope.row.bpmSyncStatus"
              type="text"
              @click="gotoEvaluateInstall(scope.row, 'bpmRecord')"
              >查看结算记录
            </el-button>
            <el-button
              v-if="
                ['PENDING', 'DISPATCH_CANCEL', 'DISPATCH_FAIL'].includes(
                  scope.row.serviceTicketProcessStatus
                )
              "
              type="text"
              @click="gotoEvaluateInstall(scope.row, 'dispatch')"
              >转派服务商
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
        @current-change="search(1)"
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
    <syncBpmDialog ref="bpmDialogVisible" @submitBpm="handleUpdataAccount" />
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onBeforeMount,
  onMounted,
  watch
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
import ucApi from "@/api/uc";
import CurrentUser from "@/currentUser.js";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import Permission from "@/mixins/permission.js";
import { Message } from "element-ui";
import SyncBpmDialog from "./installService/components/syncBpmDialog.vue";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import myProvinceAndMidchannel from "./components/myProvinceAndMidchannel.vue";
import useUserInfo from "@/hooks/useUserInfo";
import { otherCategorys } from "./installService/composables/dictionary";

export default defineComponent({
  name: "outsideInstall",
  mixins: [Permission],
  components: {
    fileViewDialog,
    SyncBpmDialog,
    EipUserAllSelector,
    myProvinceAndMidchannel
  },
  setup(props) {
    const consumerSalesServiceAllPhone = sessionStorage.getItem(
      "consumerSalesServiceAllPhone"
    );
    let customerPhone = "";
    let otherCategory = "";
    if (
      sessionStorage.getItem("consumerSalesServiceAll") == "2" &&
      consumerSalesServiceAllPhone
    ) {
      customerPhone = consumerSalesServiceAllPhone;
      otherCategory = "CDBH";
      sessionStorage.setItem("consumerSalesServiceAllPhone", "");
    }
    const localOtherCategorys = ref([...otherCategorys]);
    const otherCategoryClearable = ref(true);
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      belongMarketClassify: "",
      serviceTicketProcessStatus: "",
      productName: "",
      orgName: "",
      orgNo: "",
      serviceTicketNo: "",
      customerName: "",
      customerPhone,
      category: "",
      otherCategory
    });
    const isMyData = ref(false);
    const isMarket = ref(false);
    watch([isMyData, isMarket], (newValue, old) => {
      search();
    });
    const { userId, userName } = useUserInfo();
    const receiveRange = ref({});
    const total = ref(0);
    const isGroup = ref(true);
    const bpmDialogVisible = ref(null);
    const userSelect = ref(null);
    const provinceAndMidchannel = ref(null);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        name: "单号",
        width: 260,
        key: "serviceTicketNo",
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
                  gotoInstallRecord(props.row);
                }
              }
            },
            [props.row.serviceTicketNo]
          );
        }
      },
      {
        name: "客户姓名",
        width: 120,
        key: "customerName",
        fixed: "left"
      },
      { name: "客户手机号", width: 150, key: "customerPhone" },
      { name: "客户其他联系电话", width: 150, key: "customerOtherPhone" },
      {
        name: "安装单状态",
        width: 150,
        key: "serviceTicketProcessStatusDesc"
      },
      {
        name: "完工图",
        width: 120,
        key: "supplierCompletedDtDrawings",
        template: (h, props) => {
          return props.row.supplierCompletedDtDrawings
            ? h(
                "el-button",
                {
                  props: {
                    type: "text",
                    size: "small"
                  },
                  on: {
                    click: () => {
                      getInstallOrderAttachment(
                        props.row,
                        "supplierCompletedDtDrawings"
                      );
                    }
                  }
                },
                "查看附件"
              )
            : "";
        }
      },
      { name: "经销商备注", width: 200, key: "distributorRemark" },
      { name: "品类", key: "categoryDesc" },
      { name: "其他品类", key: "otherCategoryDesc" },
      { name: "安装产品名称", key: "productName" },
      { name: "产品产品型号", key: "productModel" },
      { name: "客户评价分数(5分制)", key: "score" },
      { name: "经销商需付费金额(元)", key: "distributorOrderFee" },
      { name: "同步BPM状态", key: "bpmSyncStatusDesc" },
      { name: "结算状态", key: "bpmSettleStatusDesc" },
      {
        name: "结算时间",
        width: 200,
        key: "bpmSettleDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.bpmSettleDt));
        }
      },
      {
        name: "转派外部服务商",
        key: "supplierName"
      },
      {
        name: "服务商工单创建时间",
        key: "supplierOrderCreateDt",
        template: (h, props) => {
          return h(
            "span",
            {},
            utils.formatDate(props.row.supplierOrderCreateDt)
          );
        }
      },
      { name: "服务商处理状态", key: "supplierOrderProcessStatus" },
      {
        name: "服务商完工时间",
        width: 200,
        key: "supplierOrderCompletedDt",
        template: (h, props) => {
          return h(
            "span",
            {},
            utils.formatDate(props.row.supplierOrderCompletedDt)
          );
        }
      },
      { name: "集团内务处理人", key: "groupInnerHandler" },
      { name: "所属组织编码", key: "orgNo" },
      {
        name: "中渠道",
        key: "midChannel",
        template: (h, props) => {
          let curItem = ROOT_MARKET_CHANNEL_L2TYPE.value.find(
            item => item.value === props.row.midChannel
          );
          return curItem ? curItem.label : props.row.midChannel;
        }
      },
      { name: "所属事业线", key: "belongMarketClassifyName" },
      {
        name: "创建时间",
        width: 200,
        key: "createDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.createDt));
        }
      },
      { name: "创建人", key: "creator" },
      {
        name: "更新时间",
        width: 200,
        key: "lastUpdateDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.lastUpdateDt));
        }
      },
      { name: "更新人", key: "lastUpdator" }
    ]);
    const loading = ref(false);
    const statusList = [
      {
        label: "待集团派单",
        value: "PENDING"
      },
      {
        label: "服务商已接单",
        value: "DISPATCH_SUCCESS"
      },
      {
        label: "待客户评价",
        value: "UNEVALUATE"
      },
      {
        label: "已完结",
        value: "COMPLETED"
      },
      {
        label: "终止",
        value: "TERMINATED"
      },
      {
        label: "集团取消派单",
        value: "DISPATCH_CANCEL"
      },
      {
        label: "集团派单失败",
        value: "DISPATCH_FAIL"
      }
    ];
    const router = useRouter();
    const route = useRoute();
    const { useDictData } = HookFunction;
    const {
      getDictData,
      ROOT_market_classify,
      ROOT_MARKET_CHANNEL_L2TYPE,
      ROOT_category,
      getTreeDictData
    } = useDictData([
      "ROOT_market_classify",
      "ROOT_MARKET_CHANNEL_L2TYPE",
      "ROOT_category"
    ]);
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const getUcInfo = currentUser => {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          let roleList = res.data.roleList;
          // 存在售服平台-集团管理员、售服平台-超级管理员：选项值显示全量事业线，默认选中第一个
          if (
            roleList.some(val =>
              [
                "assp_cs_group_admin",
                "assp_cs_super_admin",
                "assp_cs_toilet_inside_market_reserve",
                "assp_cs_kitchen_inside_market",
                "assp_cs_smart_Home_inside_market_reserve"
              ].includes(val.code)
            )
          ) {
            ROOT_market_classify.value.unshift({ value: "", label: "全部" });
          } else {
            const myAllBelongClassify = currentUser.allBelongClassify;
            let newClassify = [];
            ROOT_market_classify.value.forEach(_ => {
              if (myAllBelongClassify.includes(_.value)) {
                newClassify.push(_);
              }
            });
            if (myAllBelongClassify.includes("OP-YXZNBM")) {
              newClassify.push({ value: "OP-YXZNBM", label: "营销职能部门" });
            }
            ROOT_market_classify.value = newClassify;
            marketParams.value.belongMarketClassify = myAllBelongClassify[0];
          }
          setOtherCategory(roleList);
          search();
        }
      });
    };
    const setOtherCategory = roleList => {
      if (
        roleList.some(val =>
          ["assp_cs_group_admin", "assp_cs_super_admin"].includes(val.code)
        )
      ) {
        return;
      }
      if (
        roleList.some(val =>
          ["assp_cs_toilet_inside_market_reserve"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "ZNMT";
        localOtherCategorys.value = localOtherCategorys.value.filter(item =>
          ["ZNMT", "WYBZP"].includes(item.key)
        );
      } else if (
        roleList.some(val =>
          ["assp_cs_kitchen_inside_market"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "CDBH";
        localOtherCategorys.value = localOtherCategorys.value.filter(item =>
          ["CDBH"].includes(item.key)
        );
      } else if (
        roleList.some(val =>
          ["assp_cs_smart_Home_inside_market_reserve"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "ZNJJYZM";
        localOtherCategorys.value = localOtherCategorys.value.filter(item =>
          ["ZNJJYZM"].includes(item.key)
        );
      }
    };
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);

    const getInstallOrderAttachment = (row, type) => {
      var pictureList = row[type] ? row[type].split(",") : [];
      fileUrlLists.value = [];
      pictureList.forEach(item => {
        fileUrlLists.value.push({ url: item });
      });
      fileViewDialogVisible.value = true;
    };
    onBeforeMount(() => {
      const currentUser = CurrentUser.currentUser();
      isGroup.value =
        currentUser &&
        currentUser.attributes &&
        currentUser.attributes.departmentType === "oppein"
          ? true
          : false;
      if (!isGroup.value) {
        let supplierNameIndex = -1;
        tableHeader.value.some((_, index) => {
          if (_.key === "supplierName") {
            supplierNameIndex = index;
            return true;
          }
          return false;
        });
        tableHeader.value.splice(supplierNameIndex, 1);
      }
      if (isGroup.value) {
        getDictData();
        getTreeDictData("ROOT_market_classify").then(val => {
          getUcInfo(currentUser);
        });
        getPersonalMarkets();
      } else {
        marketParams.value.orgNo = currentUser.attributes.departmentNo;
        search();
      }
    });
    const checkSearchPower = () => {
      if (
        isGroup.value &&
        (!ROOT_market_classify.value || !ROOT_market_classify.value.length)
      ) {
        Message.error("您没有数据权限");
        return false;
      }
      return true;
    };
    const search = type => {
      if (!checkSearchPower()) return;
      if (!type) marketParams.value.pageNo = 1;
      let params = {};
      for (let key in marketParams.value) {
        if (marketParams.value[key]) params[key] = marketParams.value[key];
      }
      if (isGroup.value) {
        if (isMyData.value) {
          if (!params.serviceTicketProcessStatus)
            params.serviceTicketProcessStatus = "PENDING";
          params.groupInnerHandler = userName.value;
        }
        params.orgIdList = [];
        if (isMarket.value && receiveRange.value.markets) {
          receiveRange.value.markets.forEach(val => {
            params.orgIdList.push(val.orgId);
          });
        }
        if (provinceAndMidchannel.value.isMyData) {
          params.provinceList = provinceAndMidchannel.value.data.province || [];
          params.midChannelList =
            provinceAndMidchannel.value.data.midChannel || [];
        } else {
          params.provinceList = [];
          params.midChannelList = [];
        }
      }
      consumerSalesService.serviceTicketInstallPage(params).then(res => {
        if (res.status === 200 && res.data.status) {
          tableData.value = res.data.data.records;
          total.value = res.data.data.total;
        }
      });
    };
    const exportData = () => {
      if (!checkSearchPower()) return;
      let params = {};
      for (let key in marketParams.value) {
        if (["pageNo", "pageSize"].includes(key)) continue;
        if (marketParams.value[key]) params[key] = marketParams.value[key];
      }
      consumerSalesService.serviceTicketInstallExport(params).then(res => {
        if (res.status === 200) {
          const eleLink = document.createElement("a");
          eleLink.download = "外部安装管理" + new Date().getTime() + ".xlsx";
          eleLink.style.display = "none";
          eleLink.href = URL.createObjectURL(res.data);
          document.body.appendChild(eleLink);
          eleLink.click();
          document.body.removeChild(eleLink);
          loading.value = false;
        }
      });
    };
    const getMessageToGrandp = val => {
      setTimeout(() => {
        savePersonalMarkets();
      }, 0);
    };
    const getPersonalMarkets = () => {
      consumerSalesService
        .getPersonalMarkets({ userId: userId.value })
        .then(res => {
          if (res) {
            receiveRange.value = {
              markets: JSON.parse(res.data.data.marketsJson)
            };
          }
        });
    };
    const savePersonalMarkets = () => {
      consumerSalesService
        .saveOrUpdate({
          userId: userId.value,
          marketsJson: JSON.stringify(receiveRange.value.markets)
        })
        .then(res => {
          search();
        });
    };
    const installApply = type => {
      if (type == 7) {
        router.push(
          {
            name: "installApplyDq",
            query: { type: "install" }
          }
          // { path: "/consumerSalesService/installApplyDq", title: "电器报装" }
        );
        return;
      }
      router.push({
        name: "installApply"
      });
    };
    const displayOrder = row => {
      routeToWithIframe({
        name: "installForm",
        params: {
          serviceId: row.id
        }
      });
    };
    const gotoInstallRecord = row => {
      if (
        isGroup.value &&
        [
          "PENDING",
          "DISPATCH_CANCEL",
          "DISPATCH_FAIL",
          "DISPATCH_SUCCESS"
        ].includes(row.serviceTicketProcessStatus)
      ) {
        displayOrder(row);
      } else {
        routeToWithIframe({
          name: "installDetail",
          params: {
            serviceId: row.id
          }
        });
      }
    };
    const bpmSettlement = row => {
      console.log(row);
      bpmDialogVisible.value.openPage(row);
    };
    const handleUpdataAccount = data => {
      console.log(data);
      delete data.id;
      loading.value = true;
      consumerSalesService
        .bpmSyncRecordTrigger({
          businessType: "SERVICE_TICKET",
          ...data
        })
        .then(res => {
          if (res.data.status) {
            Message.success("同步成功");
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const gotoEvaluateInstall = (row, type) => {
      if (type === "bpmRecord") {
        routeToWithIframe({
          name: "accountSearch",
          query: { businessId: row.serviceTicketNo }
        });
        // router.push({
        //   path: "/consumerSalesService/accountSearch",
        //   query: { businessId: row.serviceTicketNo }
        // });
      } else if (type === "dispatch") {
        displayOrder(row);
      } else if (type == "bpmSettlement") {
        bpmSettlement(row);
      }
    };
    const openUserSelect = () => {
      userSelect.value.showDialog();
    };
    return {
      marketParams,
      isMyData,
      isMarket,
      receiveRange,
      statusList,
      openUserSelect,
      userSelect,
      provinceAndMidchannel,
      loading,
      tableHeader,
      tableData,
      total,
      search,
      exportData,
      installApply,
      ROOT_market_classify,
      ROOT_MARKET_CHANNEL_L2TYPE,
      ROOT_category,
      otherCategorys,
      fileUrlLists,
      fileViewDialogVisible,
      isGroup,
      bpmDialogVisible,
      gotoEvaluateInstall,
      handleUpdataAccount,
      getMessageToGrandp,
      localOtherCategorys,
      otherCategoryClearable
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .search-container .el-col {
    margin-bottom: 5px;
  }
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
.myMarket {
  cursor: pointer;
  text-decoration: underline;
}
.market-list {
  padding: 15px;
  .search-container {
    margin-bottom: 12px;
    .search-panel .el-form-item--mini.el-form-item,
    .search-panel .el-form-item--small.el-form-item {
      margin-bottom: 10px;
      margin-top: 0px;
    }
  }
  .pagination {
    text-align: right;
  }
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
.activeText {
  color: var(--primary-color);
}
</style>
