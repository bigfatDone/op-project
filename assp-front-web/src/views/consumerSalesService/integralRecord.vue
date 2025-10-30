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
        <el-col :span="3">
          <el-select
            v-model="marketParams.status"
            style="width:100%;"
            placeholder="全部状态"
            clearable
          >
            <el-option label="获取" value="ISSUED"></el-option>
          </el-select>
        </el-col>
        <el-col :lg="8" :xl="6">
          <span class="createTimelabel">创建时间：</span>
          <el-date-picker
            class="datePick"
            v-model="installTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedExpectTime"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="2">
          <el-select
            clearable
            v-model="marketParams.item"
            style="width:100%;"
            placeholder="积分项"
          >
            <el-option label="安装验收" value="INSTALL_ACCEPTED"></el-option>
            <el-option label="总结反馈" value="SUMMARY_FEEDBACK"></el-option>
            <el-option label="客户评价" value="CUSTOMER_EVALUATE"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.installOrderNo"
            placeholder="请输入单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.userSearchKey"
            placeholder="请输入姓名关键字"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.organizationSearchKey"
            placeholder="请输入组织名称关键字"
          ></el-input>
        </el-col>
      </el-row>
      <el-row style="text-align: right;">
        <el-col>
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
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
  </div>
</template>
<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import { useRouter } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import ucApi from "@/api/uc";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";

export default defineComponent({
  name: "integralRecord",
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      startTime: null,
      endTime: null,
      installOrderNo: "",
      belongMarketClassify: ""
    });
    const serverType = ref("");
    const total = ref(0);
    const router = useRouter();
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "序号",
        type: "index",
        fixed: "left"
      },
      {
        name: "单号",
        fixed: "left",
        width: 200,
        key: "installOrderNo",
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
            [props.row.installOrderNo]
          );
        }
      },
      {
        name: "积分项",
        width: 160,
        key: "item",
        template: (h, props) => {
          return h("span", {}, translateItem(props.row.item));
        }
      },
      { name: "积分人员姓名", width: 160, key: "name" },
      { name: "人员账号", width: 160, key: "account" },
      { name: "分值", width: 160, key: "score" },
      {
        name: "创建时间",
        width: 200,
        key: "createDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.createDt));
        }
      },
      {
        name: "积分状态",
        width: 160,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      },
      { name: "备注", width: 160, key: "remark" },
      { name: "人员所属组织名称", width: 160, key: "organization" },
      { name: "人员所属组织编码", width: 160, key: "organizationNo" },
      { name: "所属事业线", width: 120, key: "belongMarketClassifyName" }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    getTreeDictData;
    const { ROOT_market_classify, getTreeDictData, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    const search = () => {
      loading.value = true;
      formatParams();
      consumerSalesService
        .installPoints(marketParams.value)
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

    const translateItem = value => {
      let text = "";
      switch (value) {
        case "INSTALL_ACCEPTED":
          text = "安装验收";
          break;
        case "SUMMARY_FEEDBACK":
          text = "总结反馈";

          break;
        case "CUSTOMER_EVALUATE":
          text = "客户评价";

          break;
        default:
          break;
      }
      return text;
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "ISSUED":
          text = "已发放";
          break;
        default:
          break;
      }
      return text;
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
      installTimes.value = [firstDate, lastDay];
      search();
    };
    const selectedExpectTime = val => {
      if (val !== null && installTimes.value[1]) {
        installTimes.value[1] = installTimes.value[1] + 86399999;
      }
    };
    const gotoInstallRecord = row => {
      routeToWithIframe({
        name: "installRecord",
        query: { no: row.installOrderNo }
      });
    };
    const formatParams = () => {
      if (installTimes.value !== null) {
        marketParams.value.startTime = installTimes.value[0];
        marketParams.value.endTime = installTimes.value[1];
      }
    };
    const exportData = () => {
      formatParams();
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
        .installPointsExport(marketParams.value)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "安装积分导出" + time + ".xlsx";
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
    judgementServerType();
    getTreeDictData("ROOT_market_classify").then(val => {
      getUcInfo();
    });
    getinitializeTime();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      installTimes,
      getinitializeTime,
      gotoInstallRecord,
      selectedExpectTime,
      exportData,
      ROOT_market_classify,
      serverType,
      judgementServerType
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
</style>
