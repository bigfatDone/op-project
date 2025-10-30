<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <EipDjRelatSelector
              :isBPM="!isDjDataAdmin"
              v-model="selectData"
              :getDataType="[1]"
              isShowFlow
              isShowBusinessCategory
              :defaultShow="isAdmin ? 0 : isClassifyManager ? 1 : 3"
              :updateClassify="updateClassify"
              ref="djRelation"
            ></EipDjRelatSelector>
            <el-form-item label="单据分类">
              <ht-select
                :style="{ width: '120px' }"
                v-model="documentType"
                placeholder="全部"
                :options="documentTypes"
              />
            </el-form-item>
            <el-form-item label="同步状态">
              <ht-select
                :style="{ width: '120px' }"
                v-model="stepState"
                placeholder="全部"
                :options="bpmAllStatus"
                clearable
              />
            </el-form-item>
            <el-form-item label="申请日期">
              <el-date-picker
                v-model="applyDate"
                type="daterange"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="endDate"
                type="daterange"
                range-separator="至"
                value-format="yyyy-MM-dd"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="实际点将日期">
              <el-date-picker
                v-model="djDate"
                type="daterange"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                :placeholder="searchPlaceholder"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                :placeholder="bpmOrderNoPlaceholder"
                prefix-icon="el-icon-search"
                v-model="bpmOrderNo"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >搜索
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('djBPMSearchExport')"
                icon="el-icon-right"
                @click="exportExcel"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <CommmonTable
          :key="`table-${documentType}`"
          :tableData="documentType == 1 ? tableData : tableData1"
          :tableHeadList="currentTableHeadList"
          :btnWarpWidth="documentType == 1 ? '336px' : '230px'"
          :ref="documentType == 1 ? 'djTable' : 'djAdjustTable'"
          :handleFunc="handleFunc"
        >
          <template v-slot="{ row }">
            <el-button
              type="text"
              @click="instDetail(documentType == 1 ? row.inst_id_ : row.instId)"
              size="small"
              >详情
            </el-button>
            <el-button
              type="text"
              @click="documentType == 1 ? handelDetail(row) : synchronizeData(row)"
              size="small"
              v-if="
                isLastDayOfMonth &&
                  (documentType == 1 
                    ? ['0', '1', '3', '4'].includes(row.bpmStatus)
                    : (row.status == '3' || row.status == '4')
                  ) &&
                  hasPermission('djBPMSearchSync')
              "
              >同步
            </el-button>
            <el-button
              type="text"
              @click="viewBpmBill(row.processId)"
              size="small"
              v-if="(row.bpmStatus == '2' || row.status == '2') && row.processId"
              >查看BPM单据
            </el-button>
            <el-button
              type="text"
              @click="viewOABill(row.documentUrl)"
              size="small"
              v-if="row.documentUrl"
              >查看OA单据
            </el-button>
            <el-button
              v-if="documentType == 1 && row.bpmStatus == '2'"
              type="text"
              @click="openAdjustment(row)"
              size="small"
              >发起调整单
            </el-button>
            <el-button
              v-if="(row.DJS_TYPE_ == 'JTNBDJ' && row.bpmStatus == '2') || (row.djType == 'JTNBDJ' && row.status == '2')"
              type="text"
              size="small"
              @click="openAdjustDetail(row)"
              >财务明细
            </el-button>
          </template>
        </CommmonTable>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import { downloadFile } from "@/helper/tool";
import moment from "moment";
import Permission from "@/mixins/permission.js";
import flow from "@/api/flow.js";
import djBpm from "@/api/djBpm.js";
import CommmonTable from "@/components/common/commonTabele/commonTable.vue";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    CommmonTable,
    EipDjRelatSelector
  },
  data() {
    var applyDate = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    let queryStr = "";
    if (this.$route.params && this.$route.params.procInstId) {
      queryStr = this.$route.params.procInstId;
      this.$route.params.procInstId = "";
    }
    return {
      userId: this.$currentUser.currentUser().userId,
      tableData: [],
      tableData1: [],
      fullscreenLoading: false,
      selectData: {
        businessCategory: "",
        businessOnlineId: "",
        djType: "",
        flowKey: ""
      },
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      loading: false,
      curClassifys: [],
      applyDate: applyDate,
      endDate: "",
      djDate: "",
      stepState: null,
      queryStr: queryStr,
      bpmOrderNo: "",
      flowId: {
        market: "",
        group: "",
      },
      isDjsOnly: false,
      documentType: 1,
      documentTypes: [
        { key: 1, value: "点将常规单" },
        { key: 2, value: "点将调整单" }
      ],
      bpmSetStatusColor: ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"],
      bpmSetStatus: ["未处理", "处理中", "失败", "成功"],
      bpmStatusColor: [
        "#909399",
        "#E6A23C",
        "#67C23A",
        "#F56C6C",
        "#0099FF",
        "#0099FF"
      ],
      bpmStatus: [
        "不需要同步",
        "未同步",
        "同步成功",
        "同步失败",
        "待同步",
        "同步中"
      ]
    };
  },
  computed: {
    isAdmin({ $currentUser }) {
      let isAdmin = $currentUser.isAsspAdmin();
      let isAsspSysAdmin = $currentUser.isAsspSysAdmin();
      let isAsspGroupAdmin = $currentUser.isAsspGroupAdmin();
      return isAdmin || isAsspSysAdmin || isAsspGroupAdmin;
    },
    isClassifyManager({ $currentUser }) {
      return $currentUser.isMarketClassifyManager();
    },
    isDjDataAdmin({ $currentUser }) {
      return $currentUser.isDjGroupAdmin();
    },
    bpmAllStatus() {
      return this.bpmStatus.map((item, index) => {
        return { key: index.toString(), value: item };
      });
    },
    isLastDayOfMonth() {
      let date = new Date();
      let nextDate = new Date(date.getTime() + 24 * 3600000).getDate();
      return nextDate != 1;
    },
    bpmOrderNoPlaceholder() {
      return this.isDealerToGroup
        ? "请输入BPM单号搜索"
        : "请输入OA单号搜索";
    },
    searchPlaceholder({ documentType }) {
      return documentType != 1
        ? "请输入流程编号/商场名称/点将师姓名/组织编码关键词搜索"
        : "请输入流程编号/标题/商场名称/点将师姓名/组织编码关键词搜索";
    },
    isDealerToGroup() {
      return this.selectData.businessCategory === "dealer_to_group";
    },
    currentTableHeadList() {
      if (this.documentType == 1) {
        if (this.isDealerToGroup) {
          return [
            { prop: "BUSINESS_ONLINE_", label: "所属事业部" },
            { prop: "DJS_TYPE_NAME_", label: "点将类型" },
            { prop: "ORG_ID_", label: "组织编码" },
            { prop: "ORG_NAME_", label: "商场名称" },
            { prop: "ORG_BELONG_CLASSIFY_NAME_", label: "所属线别" },
            {
              prop: "bpmStatus",
              label: "同步状态",
              formatType: "method",
              formatValue: "bpmStatus",
              render: (h, params) => {
                const bpmStatusColor = [
                  "#909399",
                  "#E6A23C",
                  "#67C23A",
                  "#F56C6C",
                  "#0099FF",
                  "#0099FF"
                ];
                const bpmStatus = [
                  "不需要同步",
                  "未同步",
                  "同步成功",
                  "同步失败",
                  "待同步",
                  "同步中"
                ];
                let statusText = bpmStatus[params.row.bpmStatus] || "--";
                let statusColor = bpmStatusColor[params.row.bpmStatus] || "";
                return h(
                  "span",
                  {
                    style: { color: statusColor }
                  },
                  statusText
                );
              }
            },
            {
              prop: "bpmOrderStatus",
              label: "结算状态",
              formatType: "method",
              formatValue: "bpmOrderStatus",
              render: (h, params) => {
                const bpmSetStatusColor = [
                  "#F56C6C",
                  "#67C23A"
                ];
                const bpmSetStatus = ["转账错误", "结算成功"];
                let statusText = "--";
                let statusColor = "";
                if (params.row.bpmOrderStatus === 2 || params.row.bpmOrderStatus === '2') {
                  statusText = bpmSetStatus[1]
                  statusColor = bpmSetStatusColor[1]
                } else if (params.row.bpmOrderStatus === -2 || params.row.bpmOrderStatus === '-2') {
                  statusText = bpmSetStatus[0]
                  statusColor = bpmSetStatusColor[0]
                }
                return h(
                  "span",
                  {
                    style: { color: statusColor }
                  },
                  statusText
                );
              }
            },
            { prop: "DJS_NAME_", label: "点将师姓名" },
            { prop: "djs_account", label: "点将师工号" },
            { prop: "SERVICE_ITEMS_NAME_", label: "服务牌价名称" },
            { prop: "DJS_QUOTATION_PRICE_", label: "点将师牌价（元）" },
            {
              prop: "inst_create_time_",
              label: "点将申请时间",
              formatType: "time"
            },
            {
              prop: "PREDICT_START_TIME_",
              label: "预计点将时间",
              formatType: "method",
              formatValue: "PREDICT_START_TIME_",
              render: (h, params) => {
                const startTime = params.row.PREDICT_START_TIME_
                  ? this.$options.filters.dataFormat(
                      params.row.PREDICT_START_TIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const endTime = params.row.PREDICT_END_TIIME_
                  ? this.$options.filters.dataFormat(
                      params.row.PREDICT_END_TIIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const timeText = startTime + (endTime ? " 至 " + endTime : "");
                return h("span", timeText);
              }
            },
            {
              prop: "PREDICT_TOTAL_SERVICE_DAYS_",
              label: "预计合计服务天数（天）"
            },
            { prop: "EXPECT_COST_", label: "预计点将费用（元）" },
            {
              prop: "START_TIME_",
              label: "实际点将时间",
              formatType: "method",
              formatValue: "START_TIME_",
              render: (h, params) => {
                const startTime = params.row.START_TIME_
                  ? this.$options.filters.dataFormat(
                      params.row.START_TIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const endTime = params.row.END_TIIME_
                  ? this.$options.filters.dataFormat(
                      params.row.END_TIIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const timeText = startTime + (endTime ? " 至 " + endTime : "");
                return h("span", timeText);
              }
            },
            { prop: "TOTAL_SERVICE_DAYS_", label: "实际合计服务天数（天）" },
            { prop: "CLOSE_COST_", label: "实际点将费用（元）" },
            { prop: "market_reward_amount", label: "商场打赏金额（元）" },
            { prop: "satisfaction_coefficient", label: "满意度系数" },
            { prop: "market_actual_amount", label: "商场实付金额（元）" },
            { prop: "amountMoney", label: "同步BPM费用（元）" },
            { prop: "djs_dedution_amount", label: "点将人员专业扣罚金额（元）" },
            { prop: "inst_end_time_", label: "点将结束时间", formatType: "time" },
            {
              prop: "bpmOrderCreateTime",
              label: "同步BPM时间",
              formatType: "time"
            },
            { prop: "settleDate", label: "结算时间", formatType: "time" },
            { prop: "bpmOrderNo", label: "对应BPM单号" },
            { prop: "k3Name", label: "k3客户名称" },
            { prop: "k3Code", label: "K3客户编码" },
            { prop: "profitOrgName", label: "收益/承担部门组织名称" },
            { prop: "profitOrgCode", label: "收益/承担部门组织编码" },
            { prop: "profitDepartName", label: "收益/承担部门名称" },
            { prop: "profitDepartCode", label: "收益/承担部门编码" },
            { prop: "inst_id_", label: "流程编号" },
            {
              prop: "adjustCount",
              label: "发起调整单完结数",
              render: (h, params) => {
                if (params.row.adjustCount > 0) {
                  return h(
                    "el-link",
                    {
                      props: { type: "primary" },
                      on: {
                        click: () => this.openAdjustmentList(params.row)
                      }
                    },
                    params.row.adjustCount
                  );
                }
                return h("span", params.row.adjustCount || "");
              }
            }
          ];
        } else {
          return [
            { prop: "BUSINESS_ONLINE_", label: "所属事业部" },
            { prop: "DJS_TYPE_NAME_", label: "点将类型" },
            { prop: "DJ_APPLICANT_", label: "申请人姓名" },
            { prop: "DJ_APPLICANT_ID_", label: "申请人账号" },
            { prop: "SERVICE_DEPT_", label: "申请人所在部门" },
            {
              prop: "bpmStatus",
              label: "同步状态",
              formatType: "method",
              formatValue: "bpmStatus",
              render: (h, params) => {
                const bpmStatusColor = [
                  "#909399",
                  "#E6A23C",
                  "#67C23A",
                  "#F56C6C",
                  "#0099FF",
                  "#0099FF"
                ];
                const bpmStatus = [
                  "不需要同步",
                  "未同步",
                  "同步成功",
                  "同步失败",
                  "待同步",
                  "同步中"
                ];
                let statusText = bpmStatus[params.row.bpmStatus] || "--";
                let statusColor = bpmStatusColor[params.row.bpmStatus] || "";
                return h(
                  "span",
                  {
                    style: { color: statusColor }
                  },
                  statusText
                );
              }
            },
            { prop: "DJS_NAME_", label: "点将师姓名" },
            { prop: "djs_account", label: "点将师工号" },
            {
              prop: "inst_create_time_",
              label: "点将申请时间",
              formatType: "time"
            },
            {
              prop: "PREDICT_START_TIME_",
              label: "预计点将时间",
              formatType: "method",
              formatValue: "PREDICT_START_TIME_",
              render: (h, params) => {
                const startTime = params.row.PREDICT_START_TIME_
                  ? this.$options.filters.dataFormat(
                      params.row.PREDICT_START_TIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const endTime = params.row.PREDICT_END_TIIME_
                  ? this.$options.filters.dataFormat(
                      params.row.PREDICT_END_TIIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const timeText = startTime + (endTime ? " 至 " + endTime : "");
                return h("span", timeText);
              }
            },
            {
              prop: "PREDICT_TOTAL_SERVICE_DAYS_",
              label: "预计合计服务天数（天）"
            },
            {
              prop: "START_TIME_",
              label: "实际点将时间",
              formatType: "method",
              formatValue: "START_TIME_",
              render: (h, params) => {
                const startTime = params.row.START_TIME_
                  ? this.$options.filters.dataFormat(
                      params.row.START_TIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const endTime = params.row.END_TIIME_
                  ? this.$options.filters.dataFormat(
                      params.row.END_TIIME_,
                      "YYYY-MM-DD"
                    )
                  : "";
                const timeText = startTime + (endTime ? " 至 " + endTime : "");
                return h("span", timeText);
              }
            },
            { prop: "TOTAL_SERVICE_DAYS_", label: "实际合计服务天数（天）" },
            { prop: "CLOSE_COST_", label: "实际点将费用（元）" },
            { prop: "amountMoney", label: "同步费用（元）" },
            { prop: "ORG_NAME_", label: "点将费用承担部门" },
            { prop: "inst_end_time_", label: "点将结束时间", formatType: "time" },
            {
              prop: "bpmOrderCreateTime",
              label: "同步OA时间",
              formatType: "time"
            },
            { prop: "bpmOrderNo", label: "对应OA单号" },
            { prop: "inst_id_", label: "流程编号" },
            {
              prop: "adjustCount",
              label: "发起调整单完结数",
              render: (h, params) => {
                if (params.row.adjustCount > 0) {
                  return h(
                    "el-link",
                    {
                      props: { type: "primary" },
                      on: {
                        click: () => this.openAdjustmentList(params.row)
                      }
                    },
                    params.row.adjustCount
                  );
                }
                return h("span", params.row.adjustCount || "");
              }
            }
          ];
        }
      } else {
        if (this.isDealerToGroup) {
          return [
            { prop: "businessOnline", label: "所属事业部" },
            { prop: "djTypeName", label: "点将类型" },
            { prop: "orgNo", label: "组织编码" },
            { prop: "orgName", label: "商场名称" },
            { prop: "orgBelongClassifyName", label: "所属线别" },
            {
              prop: "status",
              label: "同步状态",
              formatType: "method",
              formatValue: "status",
              render: (h, params) => {
                const bpmStatusColor = [
                  "#909399",
                  "#E6A23C",
                  "#67C23A",
                  "#F56C6C",
                  "#0099FF",
                  "#0099FF"
                ];
                const bpmStatus = [
                  "不需要同步",
                  "未同步",
                  "同步成功",
                  "同步失败",
                  "待同步",
                  "同步中"
                ];
                let statusText = bpmStatus[params.row.status] || "";
                let statusColor = bpmStatusColor[params.row.status] || "";
                if (statusColor) {
                  statusColor = "color: " + statusColor;
                }
                return h(
                  "span",
                  {
                    attrs: {
                      style: statusColor
                    }
                  },
                  statusText
                );
              }
            },
            { prop: "djsName", label: "点将师姓名" },
            { prop: "djsAccount", label: "点将师工号" },
            { prop: "marketActualAmount", label: "商场实付金额（元）" },
            { prop: "totalAmount", label: "同步BPM总费用（元）" },
            { prop: "instCreateTime", label: "申请时间", formatType: "time" },
            { prop: "syncDt", label: "同步PBM时间", formatType: "time" },
            { prop: "orderNo", label: "对应BPM单号" },
            { prop: "adjustType", label: "调整单类型" },
            {
              prop: "instId",
              label: "流程编号",
              openUrl: true,
              handleOpenUrl: (that, row, item) => {
                this.openAdjustDetail(row)
              }
            },
            {
              prop: "procInstId",
              label: "对应点将单号",
              openUrl: true,
              handleOpenUrl: function(that, row, item) {
                that.$router.push("/inst/" + row.procInstId + "/request");
              }
            }
          ];
        } else{
          return [
            { prop: "businessOnline", label: "所属事业部" },
            { prop: "djTypeName", label: "点将类型" },
            { prop: "applicantName", label: "申请人姓名" },
            { prop: "applicantNo", label: "申请人账号" },
            { prop: "applicantDept", label: "申请人所在部门" },
            {
              prop: "status",
              label: "同步状态",
              formatType: "method",
              formatValue: "status",
              render: (h, params) => {
                const bpmStatusColor = [
                  "#909399",
                  "#E6A23C",
                  "#67C23A",
                  "#F56C6C",
                  "#0099FF",
                  "#0099FF"
                ];
                const bpmStatus = [
                  "不需要同步",
                  "未同步",
                  "同步成功",
                  "同步失败",
                  "待同步",
                  "同步中"
                ];
                let statusText = bpmStatus[params.row.status] || "";
                let statusColor = bpmStatusColor[params.row.status] || "";
                if (statusColor) {
                  statusColor = "color: " + statusColor;
                }
                return h(
                  "span",
                  {
                    attrs: {
                      style: statusColor
                    }
                  },
                  statusText
                );
              }
            },
            { prop: "djsName", label: "点将师姓名" },
            { prop: "djsAccount", label: "点将师工号" },
            { prop: "actualCost", label: "商场实付金额（元）" },
            { prop: "totalAmount", label: "同步OA总费用（元）" },
            { prop: "instCreateTime", label: "申请时间", formatType: "time" },
            { prop: "syncDt", label: "同步OA时间", formatType: "time" },
            { prop: "orderNo", label: "对应OA单号" },
            { prop: "adjustType", label: "调整单类型" },
            {
              prop: "instId",
              label: "流程编号",
              openUrl: true,
              handleOpenUrl: (that, row, item) => {
                this.openAdjustDetail(row)
              }
            },
            {
              prop: "procInstId",
              label: "对应点将单号",
              openUrl: true,
              handleOpenUrl: function(that, row, item) {
                that.$router.push("/inst/" + row.procInstId + "/request");
              }
            }
          ];
        }
      }
    },
    isShowPage({ $route }) {
      return $route.path == "/djBPMSearch" ? true : false;
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "/djBPMSearch") this.search();
    },
    "selectData.businessOnlineId": function(nval, old) {
      this.search(1);
    },
    "selectData.djType": function(nval, old) {
      this.search(1);
    },
    documentType(nval, old) {
      this.tableData = [];
      this.tableData1 = [];
      this.pagination.page = 1;
      this.pagination.total = 0;
      this.$nextTick(() => {
        const currentRef = nval == 1 ? 'djTable' : 'djAdjustTable';
        if (this.$refs[currentRef]) {
          this.$refs[currentRef].resetTable();
        }
        this.search(1);
      });
    },
    "$route.params.procInstId": function(newVal, oldVal) {
      if (this.isShowPage && newVal) {
        this.documentType = 1;
        this.queryStr = newVal;
        this.$route.params.procInstId = "";
        this.search(1);
      }
    }
  },
  methods: {
    openAdjustDetail(row) {
      let instId = row.instId;
      if (this.documentType == 1) {
        instId = row.inst_id_;
      }
      this.$router.push({
        name: "djBPMAdjustOrder",
        params: { instId: instId, businessCategory: this.selectData.businessCategory, documentType: this.documentType }
      });
    },
    handleFunc(formatValue, value, row) {
      if (formatValue === "PREDICT_START_TIME_") {
        const startTime = row.PREDICT_START_TIME_
          ? this.$options.filters.dataFormat(
              row.PREDICT_START_TIME_,
              "YYYY-MM-DD"
            )
          : "";
        const endTime = row.PREDICT_END_TIIME_
          ? this.$options.filters.dataFormat(
              row.PREDICT_END_TIIME_,
              "YYYY-MM-DD"
            )
          : "";
        return startTime + (endTime ? " 至 " + endTime : "");
      } else if (formatValue === "START_TIME_") {
        const startTime = row.START_TIME_
          ? this.$options.filters.dataFormat(
              row.START_TIME_,
              "YYYY-MM-DD"
            )
          : "";
        const endTime = row.END_TIIME_
          ? this.$options.filters.dataFormat(
              row.END_TIIME_,
              "YYYY-MM-DD"
            )
          : "";
        return startTime + (endTime ? " 至 " + endTime : "");
      } else if (formatValue === "bpmStatus") {
        return this.bpmStatus[value];
      } else if (formatValue === "status") {
        return this.bpmStatus[value];
      } else if (formatValue === "settleStatus") {
        return this.bpmSetStatus[value];
      }
      return value;
    },
    hasPower() {
      if (this.isDjsOnly) return true;
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
      } else if (this.isAdmin || this.isClassifyManager) {
        return true;
      } else {
        if (this.selectData.djType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
        }
      }
      return false;
    },
    search(resetPage) {
      if (!this.hasPower()) return;
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      if (this.documentType != 1) {
        this.search1();
        return;
      }
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/djApplyBase/v1/djCostBpmQuery", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.rows || [];
            this.pagination.page = res.data.data.page || 1;
            this.pagination.total = res.data.data.total || 0;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.$forceUpdate();
          this.fullscreenLoading = false;
        });
    },
    search1() {
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      djBpm
        .djBpmAdjustListJson(queryFilter)
        .then(res => {
          if (res && res.rows) {
            this.tableData1 = res.rows || [];
            this.pagination.page = res.page || 1;
            this.pagination.total = res.total || 0;
          } else {
            this.tableData1 = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    checkExportTime() {
      let isRightTime =
        this.handleCheckExportTime(this.applyDate) ||
        this.handleCheckExportTime(this.endDate);
      if (!isRightTime) {
        this.$message.warning("导出数据的申请时间或结束时间周期不可超出180天");
        return false;
      }
      return true;
    },
    handleCheckExportTime(applyData) {
      if (!applyData || !applyData.length) {
        return false;
      }
      let start = new Date(applyData[0]);
      let end = new Date(applyData[1]);
      if (end - start > 180 * 24 * 60 * 60 * 1000) {
        return false;
      }
      return true;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      if (!this.checkExportTime()) return;
      
      const loading = this.$loading({
        lock: true,
        text: this.documentType == 1 ? "正在导出点将财务信息" : "正在导出点将调整单",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      
      let params = { querys: this.getQuerys() };
      
      if (this.documentType == 1) {
        // 点将常规单导出
        this.$http
          .post("${portal}/assp/djApplyBase/v1/djCostBpmQuery", params)
          .then(res => {
            if (res && res.data && res.data.data) {
              const exportList = res.data.data.rows || [];
              if (exportList.length > 0) {
                this.$refs.djTable.export2Excel(
                  exportList,
                  this.exportFileName()
                );
              } else {
                this.$message.warning("该统计报表暂无数据,无法导出!");
              }
            } else {
              this.$message.warning("该统计报表暂无数据,无法导出!");
            }
          })
          .finally(() => {
            loading.close();
          });
      } else {
        // 点将调整单导出
        djBpm
          .djBpmAdjustListJson(params)
          .then(res => {
            var exportList = res.rows || [];
            if (exportList.length > 0) {
              this.$refs.djAdjustTable.export2Excel(
                exportList,
                this.exportFileName()
              );
            } else {
              this.$message.warning("该统计报表暂无数据,无法导出!");
            }
          })
          .finally(() => {
            loading.close();
          });
      }
    },
    exportFileName() {
      const relation = this.$refs.djRelation.getSelectData();
      let exportFileName = "";
      if (relation.businessLine) exportFileName = relation.businessLine;
      if (relation.djTypeName) exportFileName += relation.djTypeName;
      if (this.documentType != 1)
        return exportFileName
          ? exportFileName + "点将调整单财务信息"
          : "点将调整单财务信息";
      return exportFileName ? exportFileName + "财务信息" : "点将财务信息";
    },
    formateDate(date) {
      if (!date || !date.length) return null;
      return [date[0] + " 00:00:00", date[1] + " 23:59:59"];
    },
    getQuerys() {
      var querys = [];
      var djDate = this.formateDate(this.djDate) || [];
      let queryKeys, searchList;
      if (this.documentType != 1) {
        queryKeys = [
          "business_Online_Id",
          "djs_Type",
          "",
          "status",
          "djs_Id",
          "inst.CREATE_TIME_",
          "inst.END_TIME_",
          "start_Time",
          "end_Time"
        ];
        searchList = [
          "org_No",
          "djs_Account",
          "inst_Id",
          "djs_Name",
          "org_Name"
        ];
      } else {
        queryKeys = [
          "base.BUSINESS_ONLINE_ID_",
          "base.DJS_TYPE_",
          "proc_def_key_",
          "bpm.bpmStatus",
          "DJS_ID_",
          "inst.CREATE_TIME_",
          "inst.END_TIME_",
          "base.START_TIME_",
          "base.END_TIIME_"
        ];
        searchList = [
          "inst.ID_",
          "base.ORG_ID_",
          "base.DJS_NAME_",
          "inst.SUBJECT_",
          "base.ORG_NAME_"
        ];
        if (this.stepState && ["0", "1"].includes(this.stepState)) {
          querys.push({
            property: "inst.STATUS_",
            value: "end",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
      }
      let businessOnlineId = this.selectData.businessOnlineId;
      if (!businessOnlineId) {
        businessOnlineId = this.curClassifys.map(item => item.businessLineId)
      }
      let djType = this.selectData.djType;
      if (!djType) {
        djType = this.curClassifys
          .map(item => item.djTypeList.map(dj => dj.djType))  // 获取所有djType的嵌套数组
          .flat()  // 打平数组
          .filter((value, index, self) => self.indexOf(value) === index);  // 去重
      }
      let operations = [
          "IN",
          "IN",
          "EQUAL",
          "EQUAL",
          "EQUAL",
          "BETWEEN",
          "BETWEEN",
          "GREAT_EQUAL",
          "LESS_EQUAL"
        ],
        queryVals = [
          businessOnlineId,
          djType,
          this.selectData.flowKey,
          this.stepState,
          this.isDjsOnly ? this.userId : "",
          this.formateDate(this.applyDate),
          this.formateDate(this.endDate),
          djDate[0],
          djDate[1]
        ];
      queryVals.forEach((value, i) => {
        if (queryKeys[i] && (value || value === 0)) {
          querys.push({
            property: queryKeys[i],
            value: value,
            group: "main",
            operation: operations[i],
            relation: "AND"
          });
        }
      });
      if (!this.stepState) {
        querys.push({
          property: queryKeys[3],
          value: ["2", "3", "4"],
          group: "main",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        searchList.forEach((item, index) => {
          querys.push({
            property: item,
            value: this.queryStr,
            group: "searchKey",
            operation: index > 3 ? "LIKE" : "EQUAL",
            relation: "OR"
          });
        });
      }
      if (this.bpmOrderNo) {
        querys.push({
          property: this.documentType == 1 ? "bpmOrderNo" : "orderNo",
          value: this.bpmOrderNo,
          group: "searchKey",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      return querys;
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    instDetail(procInstId) {
      this.$router.push("/inst/" + procInstId + "/request");
    },
    updateClassify(data) {
      this.curClassifys = data;
      if (!data || !data.length) {
        if (this.$currentUser.hasAuthority("pointWillDivision")) {
          this.isDjsOnly = true;
          this.search(1);
          return true;
        }
      }
      this.isAdmin && this.search(1);
    },
    handelDetail(row) {
      this.fullscreenLoading = true;
      let ajaxUrl = "${portal}/assp/DjCostBpmConf/v1/createBpmOrder"
      if (row.syncChannel == 'OA') {
        ajaxUrl = "${portal}/assp/oaFinance/manualSyncCostToOa"
      }
      this.$http
        .get(ajaxUrl + "?instId=" + row.inst_id_)
        .then(res => {
          if (res.data.status) {
            this.$message.success("操作成功");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    synchronizeData(row) {
      this.fullscreenLoading = true;
      let ajaxFn = djBpm.djBpmAdjustSyncBpmAdjust;
      if (!this.isDealerToGroup) {
        ajaxFn = djBpm.manualSyncCostToOa
      }
      ajaxFn({ instId: row.instId })
        .then(res => {
          console.log(res)
          if (res.status && res.success) {
            this.$message.success("操作成功");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    viewBpmBill(processId) {
      window.open(
        `${process.env.VUE_APP_VFDP}?processId=${processId}`,
        "_blank"
      );
    },
    viewOABill(documentUrl) {
      window.open(documentUrl, "_blank");
    },
    openAdjustment(row) {
      const type = this.isDealerToGroup ? "market" : "group";
      if (this.flowId[type]) {
        this.toAdjustment(row);
      } else {
        let defKey = "djcwdzd";
        if (!this.isDealerToGroup) {
          defKey = "jtnbdjcwdzdlc";
        }
        let queryData = {
          pageBean: {
            page: 1,
            pageSize: 50,
            total: 90
          },
          querys: [
            {
              property: "defKey",
              value: defKey,
              group: "quick",
              relation: "AND",
              operation: "EQUAL"
            },
            {
              property: "isMain",
              value: "Y",
              group: "quick",
              relation: "AND",
              operation: "EQUAL"
            }
          ]
        };
        flow.getFlowId(queryData).then(res => {
          if (res.data && res.data.rows && res.data.rows.length) {
            this.flowId[type] = res.data.rows[0].defId;
            this.toAdjustment(row);
          }
        });
      }
    },
    openAdjustmentList(row) {
      this.$router.push({
        name: "djAdjustManage",
        params: { procInstId: row.inst_id_ }
      });
    },
    toAdjustment(row) {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      let queryOb = {
        user,
        djData: row
      };
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      const type = this.isDealerToGroup ? "market" : "group";
      this.$router.push({
        path: `/agentStart/${this.flowId[type]}/0`,
        query: { name: "changeSent" }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-form-item--mini.el-form-item {
  margin-bottom: 8px;
  margin-top: 0px;
}
.select-service {
  max-height: 150px;
  overflow: auto;
  // 隐藏滚动条
  &::-webkit-scrollbar {
    width: 0;
    background-color: transparent;
  }
  .el-dialog__wrapper {
    scrollbar-width: none;
  }
  .el-select__tags {
    top: 0px;
    height: 100%;
    overflow: auto;
    // 隐藏滚动条
    &::-webkit-scrollbar {
      width: 0;
      background-color: transparent;
    }
    .el-dialog__wrapper {
      scrollbar-width: none;
    }
  }
}
</style>
