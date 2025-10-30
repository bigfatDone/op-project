<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.no"
            placeholder="单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerName"
            placeholder="客户姓名关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.productModel"
            placeholder="产品型号关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerMobile"
            placeholder="客户联系电话精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgName"
            placeholder="商场名称关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.serialNumber"
            placeholder="条形码精确模糊查询"
          ></el-input>
        </el-col>

        <el-col :lg="8" :xl="6">
          <span class="timeLabel">生产日期：</span>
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
          <span class="timeLabel  installTimeLabel">保修期止：</span>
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
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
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
              v-if="
                scope.row.activeStatus === 'FAILURE' &&
                  hasPermission('activeCard-button', 'ASSP_CS')
              "
              type="text"
              @click="activeCard(scope.row)"
              >激活服务商保修卡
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
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "warrantyCard",
  mixins: [Permission],
  components: { fileViewDialog, stashDialog, EipUserAllSelector },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      customerMobile: "",
      customerName: "",
      no: "",
      productModel: "",
      serialNumber: ""
    });
    const total = ref(0);
    const serverType = ref("");
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "编号",
        width: 260,
        key: "no",
        fixed: "left"
      },
      { name: "产品型号", width: 120, key: "productModel", fixed: "left" },
      { name: "客户名称", width: 120, key: "customerName", fixed: "left" },
      { name: "客户联系电话", width: 120, key: "customerMobile" },
      { name: "商场名称", width: 120, key: "orgName" },
      { name: "条形码", width: 260, key: "serialNumber" },
      {
        name: "拍照上传拍产品喷码或文字区",
        width: 220,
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
                  getInstallOrderAttachment(props.row, "WARRANTY_CARD");
                }
              }
            },
            "查看"
          );
        }
      },
      {
        name: "购买日期",
        width: 200,
        key: "buyDt",
        type: "date"
      },
      { name: "购买数量", width: 260, key: "buyNum" },
      {
        name: "生产日期",
        width: 200,
        key: "produceDt",
        type: "date"
      },
      { name: "保修期限", width: 120, key: "warrantyPeriod" },
      {
        name: "保修期止",
        width: 200,
        key: "warrantyDeadline",
        type: "date"
      },
      { name: "客户其他联系电话", width: 150, key: "customerStandbyMobile" },

      { name: "客户省市区街道", width: 220, key: "customerRegionText" },
      { name: "客户详细地址", width: 250, key: "customerAddress" },
      { name: "所属事业部", width: 120, key: "belongMarketClassifyName" },
      {
        name: "服务商保修卡激活状态",
        minWidth: 150,
        key: "activeStatus",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.activeStatus));
        }
      },
      { name: "失败原因", width: 120, key: "activeFailReason" },
      { name: "创建人", width: 120, key: "creator" },

      {
        name: "创建时间",
        width: 200,
        key: "createDt",
        type: "date"
      },
      { name: "更新人", width: 120, key: "lastUpdator" },

      {
        name: "最后更新时间",
        width: 150,
        key: "lastUpdateDt",
        type: "date"
      }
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

    let installOrderId = ref("");
    let stashDialogVisible = ref(false);
    const formatParams = () => {
      let params = JSON.parse(JSON.stringify(marketParams.value));
      params.produceStartDt =
        createTimes.value !== null ? createTimes.value[0] : null;
      params.produceEndDt =
        createTimes.value !== null ? createTimes.value[1] : null;
      params.warrantyDeadlineStart =
        installTimes.value !== null ? installTimes.value[0] : null;
      params.warrantyDeadlineEnd =
        installTimes.value !== null ? installTimes.value[1] : null;
      return params;
    };
    const search = () => {
      loading.value = true;
      consumerSalesService
        .warrantyCardPage(formatParams())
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
        .warrantyCardAttachment({ businessId: row.id, businessType: type })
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
        case "SUCCESS":
          text = "成功";
          break;
        case "FAILURE":
          text = "失败";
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
    const selectedExpectTime = val => {
      if (val !== null && createTimes.value[1]) {
        createTimes.value[1] = createTimes.value[1] + 86399999;
      }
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
        .warrantyCardExport(formatParams())
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "保修卡导出" + time + ".xlsx";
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

    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };

    const activeCard = row => {
      consumerSalesService
        .warrantyCardActive({ id: row.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            if (res.data.data === true) {
              Message.success("保修卡成功激活");
            } else {
              Message.error("保修卡激活失败");
            }
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    judgementServerType();
    search();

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
      createTimes,
      selectedExpectTime,
      exportData,
      serverType,
      judgementServerType,
      isMarket,
      receiveRange,
      installOrderId,
      stashDialogVisible,
      userSelect,
      activeCard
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
