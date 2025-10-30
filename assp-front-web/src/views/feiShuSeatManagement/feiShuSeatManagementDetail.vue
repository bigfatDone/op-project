<template>
  <div>
    <div class="shop-header">
      <div class="shop-info">
        <span>商场名称：{{ orgName }} </span>
        <span>组织编码：{{ orgNo }} </span>
      </div>
      <div class="share-btn" v-if="isMtds">
        <el-button type="primary" @click="handleShare">分享邀请</el-button>
        <el-button type="primary" @click="handleDownload">下载二维码</el-button>
      </div>
    </div>
    <!-- 年份切换 -->
    <el-tabs
      v-model="currentYear"
      class="year-tabs"
      @tab-click="handleYearChange"
    >
      <el-tab-pane
        v-for="year in years"
        :key="year"
        :label="year"
        :name="year"
      />
    </el-tabs>

    <!-- 上半部分：席位统计和使用概况 -->
    <div class="top-section">
      <!-- 席位统计卡片 -->
      <div class="seat-summary-section">
        <div class="seat-summary-info" @click="showDes()">
          <i class="el-icon-info seat-summary-info-icon" />
        </div>

        <!-- 总席位资源卡片 -->
        <div class="total-seat-card">
          <el-card>
            <div class="seat-summary-title">
              <div class="seat-summary-title-btn" v-if="isMtds">
                <el-button
                  type="primary"
                  @click="toApply()"
                  v-if="isNoInitSeat"
                >
                  申请席位
                </el-button>
                <el-button
                  type="primary"
                  @click="toStart(seatSummaryList[0])"
                  v-else
                >
                  自费增购
                </el-button>
              </div>
              总席位资源
              <el-tooltip v-if="seatSummaryTips" placement="top">
                <div slot="content">
                  <div v-html="seatSummaryTips"></div>
                </div>
                <i class="el-icon-info seat-summary-info-icon" />
              </el-tooltip>
            </div>
            <div class="seat-summary-total">{{ seatSummaryData.total }}</div>
            <div class="seat-summary-allocated-left">
              <div class="seat-summary-allocated-left-item">
                <div class="seat-summary-allocated-left-item-number">
                  {{ seatSummaryData.allocated }}
                </div>
                <div>已分配</div>
              </div>
              <div class="seat-summary-allocated-left-item">
                <div
                  class="seat-summary-allocated-left-item-number"
                  :style="{ color: getColor('total') }"
                >
                  {{ seatSummaryData.left }}
                </div>
                <div>剩余</div>
              </div>
            </div>
            <el-progress
              :percentage="totalPercent"
              :color="getColor('total')"
              :show-text="false"
            />
            <div class="seat-summary-percent">{{ totalPercent }}% 已使用</div>
          </el-card>
        </div>

        <!-- 分版本席位卡片 -->
        <div class="version-seat-cards">
          <div
            v-for="item in versionSeatList"
            :key="item.key"
            class="seat-summary-item"
          >
            <el-card>
              <div class="seat-summary-title">{{ item.title }}</div>
              <div class="seat-summary-total">{{ item.total }}</div>
              <div class="seat-summary-allocated-left">
                <div class="seat-summary-allocated-left-item">
                  <div class="seat-summary-allocated-left-item-number">
                    {{ item.allocated }}
                  </div>
                  <div>已分配</div>
                </div>
                <div class="seat-summary-allocated-left-item">
                  <div
                    class="seat-summary-allocated-left-item-number"
                    :style="{ color: getColor(item.key) }"
                  >
                    {{ item.left }}
                  </div>
                  <div>剩余</div>
                </div>
              </div>
              <el-progress
                :percentage="item.percent"
                :color="getColor(item.key)"
                :show-text="false"
              />
              <div class="seat-summary-percent">{{ item.percent }}% 已使用</div>
            </el-card>
          </div>
        </div>
      </div>

      <!-- 右侧席位使用概况 -->
      <div class="right-content">
        <el-card class="usage-overview-card">
          <div slot="header" class="usage-overview-header">
            席位使用概况
          </div>
          <div class="usage-overview-content">
            <div class="usage-item">
              <div class="usage-number">
                {{ seatSummaryData.allocated + seatSummaryData.otherQuota }}
              </div>
              <div class="usage-label">总人数</div>
            </div>
            <div class="usage-item">
              <div class="usage-number">{{ seatSummaryData.allocated }}</div>
              <div class="usage-label">已分配人数</div>
            </div>
            <div class="usage-item">
              <div class="usage-number">{{ seatSummaryData.otherQuota }}</div>
              <div class="usage-label">未占席位人数</div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 下半部分：详细表格 -->
    <div class="bottom-section">
      <!-- 席位分配明细 -->
      <el-card class="assign-card">
        <div slot="header" class="assign-header">
          <div>席位分配明细</div>
          <div
            class="assign-header-btn"
            v-if="isMtds && currentYear == new Date().getFullYear()"
          >
            <el-button type="primary" @click="batchAssignSeat"
              >批量分配席位</el-button
            >
          </div>
        </div>

        <!-- 查询条件区域 -->
        <div class="filter-section">
          <el-row :gutter="16">
            <el-col :span="4">
              <el-select
                v-model="filterForm.seatVersion"
                placeholder="飞书席位"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="option in seatOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                >
                </el-option>
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select
                v-model="filterForm.seatSource"
                placeholder="席位来源"
                clearable
                style="width: 100%"
              >
                <el-option label="本组织" value="SELF"></el-option>
                <el-option label="其他" value="OTHER"></el-option>
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select
                v-model="filterForm.fsUserStatus"
                placeholder="飞书用户状态"
                clearable
                style="width: 100%"
              >
                <el-option label="未加入" value="UN_JOIN"></el-option>
                <el-option label="未激活" value="INACTIVE"></el-option>
                <el-option label="激活" value="ACTIVE"></el-option>
                <el-option label="冻结" value="FROZEN"></el-option>
                <el-option label="退出" value="QUIT"></el-option>
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select
                v-model="filterForm.status"
                placeholder="状态"
                clearable
                style="width: 100%"
              >
                <el-option label="正常" value="NORMAL"></el-option>
                <el-option label="已禁用" value="DISABLE"></el-option>
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-input
                v-model="filterForm.mobile"
                placeholder="请输入手机号"
                clearable
              >
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-input
                v-model="filterForm.workNo"
                placeholder="请输入工号"
                clearable
              >
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-input
                v-model="filterForm.name"
                placeholder="请输入姓名"
                clearable
              >
              </el-input>
            </el-col>
            <el-col :span="6">
              <div class="filter-actions">
                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button @click="handleReset">重置</el-button>
              </div>
            </el-col>
          </el-row>
        </div>

        <el-table
          :data="assignTableData"
          class="assign-table"
          :max-height="300"
          :row-class-name="getRowClassName"
        >
                    <el-table-column prop="userName" label="姓名" align="center" />
          <el-table-column prop="mobile" label="手机号" align="center" />
          <el-table-column prop="account" label="工号" align="center" />
          <el-table-column prop="departmentName" label="部门" align="center" />
          <el-table-column prop="positionName" label="岗位类型" align="center" />
          <el-table-column label="飞书席位" align="center">
            <template #default="scope">
              <el-tag
                v-if="scope.row.seatVersion"
                :type="getSeatVersionTagType(scope.row.seatVersion)"
                size="mini"
              >
                {{ getSeatVersionLabel(scope.row.seatVersion) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="席位状态" align="center">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)" size="mini">
                {{ getStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="飞书账号状态" align="center">
            <template #default="scope">
              <el-tag
                :type="getFsUserStatusTagType(scope.row.fsUserStatus)"
                size="mini"
              >
                {{ getFsUserStatusLabel(scope.row.fsUserStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="席位来源" align="center">
            <template #default="scope">
              <el-tag
                :type="getSeatSourceTagType(scope.row.seatSource)"
                size="mini"
              >
                {{ getSeatSourceLabel(scope.row.seatSource) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="最近操作时间" width="180" align="center">
            <template #default="scope">
              {{ formatDate(scope.row.updateDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="updateByName" label="操作人" align="center" />
          <el-table-column label="操作" width="250" align="center" v-if="isMtds">
            <template #default="scope">
              <template
                v-if="
                  scope.row.positionName.indexOf('非MTDS账号') != -1 &&
                    scope.row.status !== 'LEAVED' &&
                    scope.row.seatSource !== 'OTHER'
                "
              >
                <el-button
                  type="text"
                  style="color: #f56c6c"
                  @click="handleChangeSeat(scope.row, 'delete')"
                  >删除</el-button
                >
              </template>
              <template
                v-else-if="
                  scope.row.status !== 'LEAVED' &&
                    scope.row.seatSource !== 'OTHER'
                "
              >
                <el-button
                  type="text"
                  @click="handleChangeSeat(scope.row, 'change')"
                  >更换席位</el-button
                >
                <el-button
                  v-if="scope.row.account.indexOf('admin') == -1"
                  type="text"
                  style="color: #f56c6c"
                  @click="handleChangeSeat(scope.row, 'delete')"
                  >删除</el-button
                >
                <el-button
                  v-if="scope.row.status === 'DISABLE'"
                  type="text"
                  style="color: #67c23a"
                  @click="handleChangeSeat(scope.row, 'enable')"
                  >启用</el-button
                >
                <el-button
                  v-if="
                    scope.row.status === 'NORMAL' &&
                      scope.row.account.indexOf('admin') == -1
                  "
                  type="text"
                  style="color: #909399"
                  @click="handleChangeSeat(scope.row, 'disable')"
                  >禁用</el-button
                >
              </template>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          @size-change="handleAssignSizeChange"
          @current-change="handleAssignCurrentChange"
          :current-page.sync="assignPage.pageNo"
          :page-size.sync="assignPage.pageSize"
          :total="assignPage.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        />
      </el-card>

      <!-- 席位申请明细 -->
      <el-card class="apply-card">
        <div slot="header" class="apply-header">席位申请明细</div>
        <op-table :data="applyTableData" class="apply-table" :max-height="300">
          <op-column
            v-for="column in applyTableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width"
            :label="column.label"
            :template="column.template"
            :prop="column.prop"
          >
          </op-column>
        </op-table>
        <el-pagination
          @size-change="handleApplySizeChange"
          @current-change="handleApplyCurrentChange"
          :current-page.sync="applyPage.pageNo"
          :page-size.sync="applyPage.pageSize"
          :total="applyPage.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        />
      </el-card>
    </div>

    <!-- 弹窗组件保持不变 -->
    <qr-code-dialog
      :visible.sync="qrDialogVisible"
      :orgNo="orgNo"
      :orgName="orgName"
      :qrUrl="qrUrl"
    />
    <handle-seat-dialog
      :visible.sync="handleSeatDialogVisible"
      :row="handleSeatRow"
      :seatOptions="seatOptions"
      :orgId="orgId"
      @confirm="handleSeatConfirm"
    />
    <batch-assign-seat-dialog
      :visible.sync="batchAssignSeatDialogVisible"
      :seatOptions="seatOptions"
      :orgId="orgId"
      @confirm="handleBatchAssignConfirm"
    />
    <seat-resource-alert-dialog
      :visible.sync="seatResourceAlertDialogVisible"
      :assignedUsers="assignedUsers"
      :unassignedUsers="unassignedUsers"
      @buySeat="handleBuySeatFromAlert"
    />
    <apply-seat-book-dialog
      :visible.sync="applySeatBookDialogVisible"
      :orgNo="orgNo"
      @confirm="handleApplySeatConfirm"
    />
    <seat-description-dialog :visible.sync="seatDescriptionDialogVisible" />
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, nextTick } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import fsSeat from "@/api/fsSeat";
import useUserInfo from "@/hooks/useUserInfo";
import { useClipboard } from "@vueuse/core";
import { Loading, MessageBox } from "element-ui";
import { getFlowCenterParams } from "@/helper";
import flowCenter from "@/api/flowCenter";
import { FLOW_CENTER_STATUS, BPM_STATUS } from "@/helper/constant";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import QrCodeDialog from "./component/qrCodeDialog.vue";
import HandleSeatDialog from "./component/handleSeatDialog.vue";
import BatchAssignSeatDialog from "./component/batchAssignSeatDialog.vue";
import SeatResourceAlertDialog from "./component/seatResourceAlertDialog.vue";
import ApplySeatBookDialog from "./component/applySeatBookDialog.vue";
import SeatDescriptionDialog from "./component/seatDescriptionDialog.vue";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import utils from "@/utils.js";

export default defineComponent({
  components: {
    QrCodeDialog,
    HandleSeatDialog,
    BatchAssignSeatDialog,
    SeatResourceAlertDialog,
    ApplySeatBookDialog,
    SeatDescriptionDialog
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const { copy } = useClipboard();
    const isMtds = ref(route.path.indexOf("mtdsDetail") != -1);
    const isNoInitSeat = ref(false);
    let { attributes, orgId, orgNo, orgName } = useUserInfo();
    if (!isMtds.value) {
      orgName.value = route.query.orgName;
      orgNo.value = route.query.orgNo;
      orgId.value = route.query.orgId;
    }
    const {
      ROOT_FS_DICT_SEAT_VERSION: seatOptions,
      getDictData
    } = useDictData(["ROOT_FS_DICT_SEAT_VERSION"]);
    // 年份
    const years = ref(["2025", "2026"]);
    const currentYear = ref("2025");
    const seatSummaryTips = ref("");
    const seatSummaryData = ref({
      total: 0,
      allocated: 0,
      left: 0,
      otherQuota: 0,
      pro: { total: 0, allocated: 0, left: 0 },
      a1: { total: 0, allocated: 0, left: 0 },
      a2: { total: 0, allocated: 0, left: 0 }
    });

    // 卡片数据
    const seatSummaryList = computed(() => {
      return [
        {
          key: "total",
          title: "总席位资源",
          total: seatSummaryData.value.total,
          allocated: seatSummaryData.value.allocated,
          left: seatSummaryData.value.left,
          percent:
            seatSummaryData.value.total > 0
              ? Math.round(
                  (seatSummaryData.value.allocated /
                    seatSummaryData.value.total) *
                    100
                )
              : 0,
          tooltip: seatSummaryTips.value
        },
        {
          key: "pro",
          title: "专业版Pro(A)",
          total: seatSummaryData.value.pro.total,
          allocated: seatSummaryData.value.pro.allocated,
          left: seatSummaryData.value.pro.left,
          percent:
            seatSummaryData.value.pro.total > 0
              ? Math.round(
                  (seatSummaryData.value.pro.allocated /
                    seatSummaryData.value.pro.total) *
                    100
                )
              : 0
        },
        {
          key: "a2",
          title: "一线专业版（A2）",
          total: seatSummaryData.value.a2.total,
          allocated: seatSummaryData.value.a2.allocated,
          left: seatSummaryData.value.a2.left,
          percent:
            seatSummaryData.value.a2.total > 0
              ? Math.round(
                  (seatSummaryData.value.a2.allocated /
                    seatSummaryData.value.a2.total) *
                    100
                )
              : 0
        },
        {
          key: "a1",
          title: "一线标准版（A1）",
          total: seatSummaryData.value.a1.total,
          allocated: seatSummaryData.value.a1.allocated,
          left: seatSummaryData.value.a1.left,
          percent:
            seatSummaryData.value.a1.total > 0
              ? Math.round(
                  (seatSummaryData.value.a1.allocated /
                    seatSummaryData.value.a1.total) *
                    100
                )
              : 0
        }
      ];
    });
    // 席位分配明细
    const assignTableData = ref([]);

    // 席位分配表头
    const assignTableHeader = ref([
      { prop: "userName", label: "姓名" },
      { prop: "mobile", label: "手机号" },
      { prop: "account", label: "工号" },
      { prop: "departmentName", label: "部门" },
      { prop: "positionName", label: "岗位类型" },
      {
        prop: "seatVersion",
        label: "飞书席位",
        template: (h, props) => {
          let color;
          let name = seatOptions.value.find(
            item => item.value == props.row.seatVersion
          ).label;
          if (props.row.seatVersion.indexOf("A") != -1) {
            color = "primary";
          } else if (props.row.seatVersion.indexOf("A1") != -1) {
            color = "success";
          } else if (props.row.seatVersion.indexOf("A2") != -1) {
            color = "warning";
          } else {
            color = "info";
          }
          return h("div", [
            // h("span", props.row.seatVersion),
            h(
              "el-tag",
              {
                props: { size: "mini", type: color }
              },
              name
            )
          ]);
        }
      },
      {
        prop: "status",
        label: "席位状态",
        template: (h, props) => {
          let name, color;
          if (props.row.status === "NORMAL") {
            name = "正常";
            color = "success";
          } else if (props.row.status === "DISABLE") {
            name = "已禁用";
            color = "warning";
          } else if (props.row.status === "LEAVED") {
            name = "已删除";
            color = "danger";
          } else {
            name = "-";
            color = "info";
          }
          return h(
            "el-tag",
            {
              props: { size: "mini", type: color }
            },
            name
          );
        }
      },
      {
        prop: "fsUserStatus",
        label: "飞书账号状态",
        template: (h, props) => {
          let name, color;
          if (props.row.fsUserStatus === "UN_JOIN") {
            name = "未加入";
            color = "info";
          } else if (props.row.fsUserStatus === "INACTIVE") {
            name = "未激活";
            color = "warning";
          } else if (props.row.fsUserStatus === "ACTIVE") {
            name = "激活";
            color = "success";
          } else if (props.row.fsUserStatus === "FROZEN") {
            name = "冻结";
            color = "danger";
          } else if (props.row.fsUserStatus === "QUIT") {
            name = "退出";
            color = "info";
          } else {
            name = "-";
            color = "info";
          }
          return h(
            "el-tag",
            {
              props: { size: "mini", type: color }
            },
            name
          );
        }
      },
      {
        prop: "seatSource",
        label: "席位来源",
        template: (h, props) => {
          let name, color;
          if (props.row.seatSource === "SELF") {
            name = "本组织";
            color = "success";
          } else if (props.row.seatSource === "OTHER") {
            name = "其他";
            color = "warning";
          } else {
            name = "-";
            color = "info";
          }
          return h(
            "el-tag",
            {
              props: { size: "mini", type: color }
            },
            name
          );
        }
      },
      { prop: "updateDate", label: "最近操作时间", type: "date", width: "180" },
      { prop: "updateByName", label: "操作人" }
    ]);

    const assignPage = ref({
      pageNo: 1,
      pageSize: 10,
      total: 0
    });

    // 席位申请明细
    const applyTableData = ref([]);

    // 席位申请表头
    const applyTableHeader = ref([
      {
        prop: "name",
        label: "流程名",
        width: 350,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row);
                }
              }
            },
            props.row.name
          );
        }
      },
      { prop: "statusName", label: "状态" },
      {
        prop: "dyfo_feishu_set_manager.quota_of_seat_a",
        label: "A",
        template: (h, props) => {
          return h("span", props.row.dyfo_feishu_set_manager.quota_of_seat_a);
        }
      },
      {
        prop: "dyfo_feishu_set_manager.quota_of_seat_a2",
        label: "A2",
        template: (h, props) => {
          return h("span", props.row.dyfo_feishu_set_manager.quota_of_seat_a2);
        }
      },
      {
        prop: "dyfo_feishu_set_manager.quota_of_seat_a1",
        label: "A1",
        template: (h, props) => {
          return h("span", props.row.dyfo_feishu_set_manager.quota_of_seat_a1);
        }
      },
      {
        prop: "dyfo_feishu_set_manager.create_dt",
        label: "填报时间",
        type: "date"
      }
    ]);

    const applyPage = ref({
      pageNo: 1,
      pageSize: 10,
      total: 0
    });

    const qrDialogVisible = ref(false);
    const qrUrl = ref(`${process.env.VUE_APP_ASSP_MOBILE}/intelligent/#/home`);
    const handleSeatDialogVisible = ref(false);
    const handleSeatRow = ref({});
    const batchAssignSeatDialogVisible = ref(false);
    const seatResourceAlertDialogVisible = ref(false);
    const applySeatBookDialogVisible = ref(false);
    const seatDescriptionDialogVisible = ref(false);
    const assignedUsers = ref([]);
    const unassignedUsers = ref([]);

    // 筛选表单
    const filterForm = ref({
      seatVersion: "",
      seatSource: "",
      fsUserStatus: "",
      status: "",
      mobile: "",
      workNo: "",
      name: ""
    });

    // 计算总席位使用百分比
    const totalPercent = computed(() => {
      return seatSummaryData.value.total > 0
        ? Math.round(
            (seatSummaryData.value.allocated / seatSummaryData.value.total) *
              100
          )
        : 0;
    });

    // 分版本席位列表（不包含总席位）
    const versionSeatList = computed(() => {
      return seatSummaryList.value.filter(item => item.key !== "total");
    });

    function toApply() {
      applySeatBookDialogVisible.value = true;
    }
    function toStart(applySeat = []) {
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      queryOb["applySeat"] = applySeat;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push(
        {
          name: "flowStart",
          query: {
            flowKey: "ZGFSXWLC",
            type: "buySeat"
          },
          params: {
            category: FLOW_CATEGORY.FSXW
          }
        },
        { path: "/flowStart/:category", title: "发起" }
      );
    }
    // 分页方法
    function handleAssignSizeChange(size) {
      assignPage.value.pageSize = size;
      getAllocationPage();
    }
    function handleAssignCurrentChange(page) {
      assignPage.value.pageNo = page;
      getAllocationPage();
    }
    function handleApplySizeChange(size) {
      applyPage.value.pageSize = size;
      getApplyPage();
    }
    function handleApplyCurrentChange(page) {
      applyPage.value.pageNo = page;
      getApplyPage();
    }
    function handleChangeSeat(row, type) {
      handleSeatRow.value = { ...row, type };
      handleSeatDialogVisible.value = true;
    }
    function handleSeatConfirm(row) {
      handleAssignCurrentChange(1);
      getSeatSummary();
    }
    function viewApplyDetail(row) {
      if (!row.id) return;
      // 跳转到流程详情页（新窗口）
      window.open(
        `${process.env.VUE_APP_FLOW}/#/process/detail?id=${row.id}`,
        "_blank"
      );
    }

    function getSeatSummary() {
      const loadingInstance = Loading.service({ fullscreen: true });
      const params = {
        orgId: orgId.value,
        year: currentYear.value
      };
      fsSeat
        .getOverview(params)
        .then(res => {
          console.log(res);
          if (!res.totalQuota) {
            isNoInitSeat.value = true;
          } else {
            isNoInitSeat.value = false;
          }
          if (res.defaultCount) {
            seatSummaryTips.value = `默认席位 A: ${res.defaultCount
              .quotaOfSeatA || 0}个，A2: ${res.defaultCount.quotaOfSeatA2 ||
              0}个，A1: ${res.defaultCount.quotaOfSeatA1 || 0}个。`;
          } else {
            seatSummaryTips.value = `默认席位 A: 0个，A2: 0个，A1: 0个。`;
          }
          if (res.purchasedCount) {
            seatSummaryTips.value += `<br/><br/>自费席位 A: ${res.purchasedCount
              .quotaOfSeatA || 0}个，A2: ${res.purchasedCount.quotaOfSeatA2 ||
              0}个，A1: ${res.purchasedCount.quotaOfSeatA1 || 0}个。`;
          } else {
            seatSummaryTips.value += `<br/><br/> 自费席位 A: 0个，A2: 0个，A1: 0个。`;
          }
          seatSummaryData.value.total = res.totalQuota;
          seatSummaryData.value.allocated = res.usedQuota;
          seatSummaryData.value.left = res.availableQuota;
          seatSummaryData.value.otherQuota = res.otherQuota || 0;
          res.seatVersionOverViewList.forEach(item => {
            if (item.seatVersion == "A") {
              seatSummaryData.value.pro.total = item.totalQuota;
              seatSummaryData.value.pro.allocated = item.usedQuota;
              seatSummaryData.value.pro.left = item.availableQuota;
            } else if (item.seatVersion == "A1") {
              seatSummaryData.value.a1.total = item.totalQuota;
              seatSummaryData.value.a1.allocated = item.usedQuota;
              seatSummaryData.value.a1.left = item.availableQuota;
            } else if (item.seatVersion == "A2") {
              seatSummaryData.value.a2.total = item.totalQuota;
              seatSummaryData.value.a2.allocated = item.usedQuota;
              seatSummaryData.value.a2.left = item.availableQuota;
            }
          });
          // 更新席位余量到seatOptions
          updateSeatOptions();
        })
        .finally(() => {
          loadingInstance.close();
        });
    }
    function getAllocationPage() {
      const loadingInstance = Loading.service({ fullscreen: true });
      const params = {
        orgId: orgId.value,
        pageNo: assignPage.value.pageNo,
        pageSize: assignPage.value.pageSize,
        // 添加筛选参数
        seatVersion: filterForm.value.seatVersion,
        seatSource: filterForm.value.seatSource,
        fsUserStatus: filterForm.value.fsUserStatus,
        status: filterForm.value.status,
        mobile: filterForm.value.mobile,
        workNo: filterForm.value.workNo,
        name: filterForm.value.name
      };

      // 移除空值参数
      Object.keys(params).forEach(key => {
        if (
          params[key] === "" ||
          params[key] === null ||
          params[key] === undefined
        ) {
          delete params[key];
        }
      });

      fsSeat
        .getAllocationPage(params)
        .then(res => {
          console.log(res);
          assignTableData.value = res.records;
          assignPage.value.total = res.total;
        })
        .finally(() => {
          loadingInstance.close();
        });
    }
    async function getApplyPage() {
      const params = await handleParams();
      const loadingInstance = Loading.service({ fullscreen: true });
      const res = await flowCenter.getFlowInstListByEs(params);
      if (res.status) {
        applyTableData.value = res.data.records.map(item => {
          item.statusName = FLOW_CENTER_STATUS[item.status];
          return item;
        });
        applyPage.value.total = res.data.total;
      }
      loadingInstance.close();
    }
    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      let formParams = {
        like: {},
        eq: {}
      };

      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: ["ZGFSXWLC"],
            queryType: "IN"
          }
        },
        formTableParam: []
      };
      // params.processInstanceParam.org_no = {
      //   value: [orgNo.value],
      //   queryType: "EQ"
      // };
      formParams.like.org_id = orgId.value;
      params.formTableParam = [
        getFlowCenterParams("dyfo_feishu_set_manager", formParams)
      ];
      params.pageSize = applyPage.value.pageSize;
      params.pageNo = applyPage.value.pageNo;
      return params;
    }
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.FSXW
        }
      });
    }
    function getColor(key) {
      let color;
      seatSummaryList.value.forEach(item => {
        if (item.key === key) {
          if (item.percent < 80) {
            color = "#f6b94c";
          } else if (item.percent < 90) {
            color = "#4fc47f";
          } else {
            color = "#f2637b";
          }
        }
      });
      return color;
    }
    function handleYearChange(tab, event) {
      currentYear.value = tab.name;
      getSeatSummary();
    }
    function handleShare() {
      MessageBox.confirm(
        "已复制到剪贴板，您可以在任意输入框使用 粘贴功能 快速分享给同事。",
        "温馨提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "success"
        }
      ).then(() => {
        const url = `${process.env.VUE_APP_ASSP_MOBILE}/intelligent/#/feishu-share`;
        copy(url);
      });
    }
    function handleDownload() {
      qrDialogVisible.value = true;
    }
    function batchAssignSeat() {
      batchAssignSeatDialogVisible.value = true;
    }

    function handleBatchAssignConfirm(data) {
      console.log("批量分配席位确认:", data);
      if (data.type == "page") {
        // 全部分配成功，刷新页面
        handleAssignCurrentChange(1);
        getSeatSummary();
      } else if (data.type == "toStart") {
        // 有部分用户席位不足，显示席位资源告急弹框
        assignedUsers.value = data.assigns || [];
        unassignedUsers.value = data.noAssigns || [];
        seatResourceAlertDialogVisible.value = true;
      }
    }
    // 更新席位余量到seatOptions
    function updateSeatOptions() {
      seatOptions.value[0].left = seatSummaryData.value.pro.left;
      seatOptions.value[1].left = seatSummaryData.value.a1.left;
      seatOptions.value[2].left = seatSummaryData.value.a2.left;
    }
    function handleBuySeatFromAlert(data) {
      console.log("从席位资源告急弹框购买席位:", data);
      // 跳转到增购席位流程页面
      toStart(data);
    }
    function handleApplySeatConfirm() {
      getSeatSummary();
    }
    function showDes() {
      seatDescriptionDialogVisible.value = true;
    }

    // 筛选相关方法
    function handleSearch() {
      console.log("执行查询:", filterForm.value);
      assignPage.value.pageNo = 1;
      getAllocationPage();
    }

    function handleReset() {
      filterForm.value = {
        seatVersion: "",
        seatSource: "",
        fsUserStatus: "",
        status: "",
        mobile: "",
        workNo: "",
        name: ""
      };
      handleSearch();
    }

    // 获取表格行的样式类名
    function getRowClassName({ row, rowIndex }) {
      if (row.seatSource === "OTHER") {
        return "other-seat-row";
      }
      return "";
    }

    // 格式化日期
    const formatDate = value => {
      return utils.formatDate(value);
    };

    // 飞书席位相关函数
    function getSeatVersionLabel(seatVersion) {
      const option = seatOptions.value.find(item => item.value === seatVersion);
      return option ? option.label : seatVersion;
    }

    function getSeatVersionTagType(seatVersion) {
      if (seatVersion && seatVersion.indexOf("A") !== -1) {
        if (seatVersion.indexOf("A1") !== -1) return "success";
        if (seatVersion.indexOf("A2") !== -1) return "warning";
        return "primary";
      }
      return "info";
    }

    // 席位状态相关函数
    function getStatusLabel(status) {
      switch (status) {
        case "NORMAL":
          return "正常";
        case "DISABLE":
          return "已禁用";
        case "LEAVED":
          return "已删除";
        default:
          return "";
      }
    }

    function getStatusTagType(status) {
      switch (status) {
        case "NORMAL":
          return "success";
        case "DISABLE":
          return "warning";
        case "LEAVED":
          return "danger";
        default:
          return "info";
      }
    }

    // 飞书用户状态相关函数
    function getFsUserStatusLabel(fsUserStatus) {
      switch (fsUserStatus) {
        case "UN_JOIN":
          return "未加入";
        case "INACTIVE":
          return "未激活";
        case "ACTIVE":
          return "激活";
        case "FROZEN":
          return "冻结";
        case "QUIT":
          return "退出";
        default:
          return "-";
      }
    }

    function getFsUserStatusTagType(fsUserStatus) {
      switch (fsUserStatus) {
        case "UN_JOIN":
          return "info";
        case "INACTIVE":
          return "warning";
        case "ACTIVE":
          return "success";
        case "FROZEN":
          return "danger";
        case "QUIT":
          return "info";
        default:
          return "info";
      }
    }

    // 席位来源相关函数
    function getSeatSourceLabel(seatSource) {
      switch (seatSource) {
        case "SELF":
          return "本组织";
        case "OTHER":
          return "其他";
        default:
          return "-";
      }
    }

    function getSeatSourceTagType(seatSource) {
      switch (seatSource) {
        case "SELF":
          return "success";
        case "OTHER":
          return "warning";
        default:
          return "info";
      }
    }

    onMounted(async () => {
      await getDictData();
      await getAllocationPage();
      await getApplyPage();
      await getSeatSummary();
    });
    return {
      assignTableData,
      assignPage,
      applyTableData,
      applyTableHeader,
      orgName,
      orgNo,
      orgId,
      applyPage,
      years,
      currentYear,
      seatSummaryList,
      qrDialogVisible,
      qrUrl,
      isMtds,
      isNoInitSeat,
      handleSeatDialogVisible,
      handleSeatRow,
      seatOptions,
      handleAssignSizeChange,
      handleAssignCurrentChange,
      handleApplySizeChange,
      handleApplyCurrentChange,
      viewApplyDetail,
      getColor,
      handleYearChange,
      handleDownload,
      handleShare,
      handleChangeSeat,
      toApply,
      toStart,
      batchAssignSeat,
      batchAssignSeatDialogVisible,
      updateSeatOptions,
      handleBatchAssignConfirm,
      handleSeatConfirm,
      seatResourceAlertDialogVisible,
      assignedUsers,
      unassignedUsers,
      handleBuySeatFromAlert,
      applySeatBookDialogVisible,
      handleApplySeatConfirm,
      showDes,
      seatDescriptionDialogVisible,
      filterForm,
      totalPercent,
      versionSeatList,
      handleSearch,
      handleReset,
      getRowClassName,
      formatDate,
      getSeatVersionLabel,
      getSeatVersionTagType,
      getStatusLabel,
      getStatusTagType,
      getFsUserStatusLabel,
      getFsUserStatusTagType,
      getSeatSourceLabel,
      getSeatSourceTagType,
      seatSummaryData,
      seatSummaryTips
    };
  }
});
</script>

<style scoped lang="scss">
::v-deep .el-col {
  margin-bottom: 10px;
}
.shop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.shop-info {
  padding: 10px 0;
  :nth-child(1) {
    margin-right: 20px;
  }
}
.share-btn {
  margin: 10px 20px 0 0;
}
.year-tabs {
  margin-bottom: 16px;
}

// 上半部分：席位统计和使用概况
.top-section {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
  position: relative;
}

// 下半部分：详细表格
.bottom-section {
  // 不需要特殊样式，默认全宽度
}

// 席位统计区域（左侧）
.seat-summary-section {
  flex: 1;
  min-width: 0;
}

// 右侧席位使用概况
.right-content {
  width: 280px;
  flex-shrink: 0;
}

.seat-summary-info {
  position: absolute;
  right: 20px;
  top: -22px;
  cursor: pointer;
  z-index: 10;
}

.seat-summary-info-icon {
  font-size: 15px;
  margin-left: 4px;
  color: #999;
}

// 总席位资源卡片
.total-seat-card {
  margin-bottom: 16px;

  .seat-summary-title {
    position: relative;
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 8px;
    text-align: center;
  }

  .seat-summary-title-btn {
    position: absolute;
    right: 0;
    top: 0;
  }

  .seat-summary-total {
    font-size: 32px;
    font-weight: bold;
    text-align: center;
  }

  .seat-summary-allocated-left {
    display: flex;
    justify-content: space-between;
    color: #999;
    margin: 8px 10px;
  }

  .seat-summary-allocated-left-item-number {
    font-weight: bold;
    text-align: center;
    font-size: 20px;
    color: black;
  }

  .seat-summary-percent {
    text-align: center;
    font-size: 14px;
    color: #999;
    margin-top: 4px;
  }
}

// 分版本席位卡片
.version-seat-cards {
  display: flex;
  gap: 16px;
}

.seat-summary-item {
  flex: 1;

  .seat-summary-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 8px;
    text-align: center;
  }

  .seat-summary-total {
    font-size: 32px;
    font-weight: bold;
    text-align: center;
  }

  .seat-summary-allocated-left {
    display: flex;
    justify-content: space-between;
    color: #999;
    margin: 8px 10px;
  }

  .seat-summary-allocated-left-item-number {
    font-weight: bold;
    text-align: center;
    font-size: 20px;
    color: black;
  }

  .seat-summary-percent {
    text-align: center;
    font-size: 14px;
    color: #999;
    margin-top: 4px;
  }
}

// 筛选区域
.filter-section {
  margin-bottom: 16px;
  padding: 16px;
  border: 1px dashed #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
}

.filter-actions {
  display: flex;
  justify-content: flex-start;

  .el-button {
    margin-right: 8px;

    &:last-child {
      margin-right: 0;
    }
  }
}

.assign-card {
  margin-bottom: 24px;
}
.assign-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: bold;
}
.assign-header-btn {
  margin: 0;
}
.assign-table {
  margin-bottom: 8px;
}
.apply-header {
  font-weight: bold;
}
.apply-table {
  margin-bottom: 8px;
}
.pagination {
  margin-top: 16px;
  text-align: right;
}

// 右侧席位使用概况
.usage-overview-card {
  height: fit-content;
  padding-bottom: 16px;

  .usage-overview-header {
    font-weight: bold;
    text-align: center;
  }

  .usage-overview-content {
    padding: 20px 0;
  }

  .usage-item {
    text-align: center;
    margin-bottom: 30px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .usage-number {
    font-size: 32px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 8px;
  }

  .usage-label {
    font-size: 14px;
    color: #606266;
  }
}

// 席位来源为其他的行置灰样式
::v-deep .other-seat-row {
  background-color: #f5f7fa !important;
  opacity: 0.7;

  td {
    background-color: #f5f7fa !important;
  }

  &:hover td {
    background-color: #f0f2f5 !important;
  }
}
</style>
