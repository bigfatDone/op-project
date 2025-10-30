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
                @change="search(1)"
              />
            </el-form-item>
            <el-form-item :label="isDealerToGroup ? '结算状态' : '发送状态'">
              <ht-select
                :style="{ width: '120px' }"
                v-model="stepState"
                placeholder="全部"
                :options="isDealerToGroup ? bpmStatusSelect : sendStatusSelect"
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
            <el-form-item v-if="isDealerToGroup">
              <el-input
                size="small"
                style="width: 300px"
                clearable
                placeholder="输入商场组织编码/商场名称/点将师"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 300px"
                clearable
                placeholder="输入流程编号搜索"
                prefix-icon="el-icon-search"
                v-model="queryStr1"
              ></el-input>
            </el-form-item>
            <el-form-item v-if="documentType == 2">
              <el-input
                size="small"
                style="width: 300px"
                clearable
                placeholder="输入对应点将单编号搜索"
                prefix-icon="el-icon-search"
                v-model="queryStr3"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 300px"
                clearable
                :placeholder="isDealerToGroup ? '输入对应BPM单号' : '输入对应OA主单号'"
                prefix-icon="el-icon-search"
                v-model="queryStr2"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >搜索
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('groupDjFinanceBPMOrderExport')"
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
          :tableData="tableData"
          :tableHeadList="tableHeadList"
          :handleFunc="handleFunc"
          btnWarpWidth="200px"
          ref="djAdjustTable"
        >
          <template v-slot="{ row }">
            <el-button
              type="success"
              @click="instDetail(row.instId)"
              size="small"
              icon="el-icon-view"
              plain
              >详情
            </el-button>
            <el-button
              type="info"
              @click="viewBpmBill(row.processId)"
              size="small"
              plain
              v-if="
                 row.bpmStatus == '2' && 
                row.processId
              "
              >{{ isDealerToGroup ? '查看BPM单据' : '查看OA单据' }}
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
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import { downloadFile } from "@/helper/tool";
import moment from "moment";
import Permission from "@/mixins/permission.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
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
    let queryStr1 = "";
    var businessCategory = "";
    var documentType = 2;
    if (this.$route.params && this.$route.params.instId) {
      queryStr1 = this.$route.params.instId;
      this.$route.params.instId = "";
      applyDate = "";
      if (this.$route.params.businessCategory) {
        businessCategory = this.$route.params.businessCategory;
      }
      if (this.$route.params.documentType) {
        documentType = this.$route.params.documentType;
      }
    }
    return {
      userId: this.$currentUser.currentUser().userId,
      tableData: [],
      fullscreenLoading: false,
      selectData: {
        businessCategory: businessCategory,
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
      stepState: null,
      queryStr: "",
      queryStr1: queryStr1,
      queryStr2: "",
      queryStr3: "",
      isDjsOnly: false,
      documentType: documentType,
      documentTypes: [
        { key: 2, value: "点将调整单" },
        { key: 1, value: "点将常规单" },
      ],
      sendStatusSelect: [
        { key: 3, value: "K3发送成功" },
        { key: 2, value: "K3发送失败" }
      ],
      bpmStatusColor: ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"],
      bpmStatus: ["未处理", "处理中", "失败", "成功"],
      bpmStatusSelect: [
        {
          key: 1,
          value: "结算中"
        },
        {
          key: 3,
          value: "成功"
        },
        {
          key: 2,
          value: "失败"
        }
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
    isNewDJ() {
      return this.$route.name === "groupDjFinanceBPMOrder";
    },
    isDealerToGroup() {
      return this.selectData.businessCategory === "dealer_to_group";
    },
    tableHeadList() {
      let tableHeader = [];
      if (this.documentType === 2) {
        tableHeader = [
          {
            prop: "instId",
            label: "流程编号",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.instId + "/request");
            }
          },
          {
            prop: "belongClassifyName",
            label: "所属事业部"
          },
          {
            prop: "djTypeName",
            label: "点将类型"
          },
          {
            prop: "orgNo",
            label: "商场组织编码"
          },
          {
            prop: "orgName",
            label: "商场名称"
          },
          {
            prop: "djsName",
            label: "点将师姓名"
          },
          {
            prop: "djsAccount",
            label: "点将师工号"
          },
          {
            prop: "amount",
            label: "金额（元）",
            render: (h, params) => {
              let amountColor = ""
              if (Number(params.row.amount) < 0) {
                amountColor = "color: #F56C6C";
              }
              return h(
                "span",
                {
                  attrs: {
                    style: amountColor
                  }
                },
                params.row.amount
              );
            }
          },
          {
            label: "结算状态",
            prop: "bpmStatus",
            format: function(value, row) {
              const bpmStatus = ["未处理", "处理中", "失败", "成功"];
              return bpmStatus[value] || "";
            },
            render: (h, params) => {
              const bpmStatusColor = ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"];
              const bpmStatus = ["未处理", "处理中", "失败", "成功"];
              let statusText = bpmStatus[params.row.bpmStatus] || "";
              let statusColor = bpmStatusColor[params.row.bpmStatus] || "";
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
          {
            prop: "bpmDt",
            label: "结算时间",
            formatType: "time"
          },
          {
            prop: "k3Name",
            label: "k3客户名称"
          },
          {
            prop: "k3Code",
            label: "K3客户编码"
          },
          {
            prop: "orgBelongClassifyName",
            label: "客户所属营销线"
          },
          {
            prop: "profitOrgName",
            label: "收益/承担部门组织名称"
          },
          {
            prop: "profitOrgCode",
            label: "收益/承担部门组织编码"
          },
          {
            prop: "profitDepartName",
            label: "收益/承担部门名称"
          },
          {
            prop: "profitDepartCode",
            label: "收益/承担部门编码"
          },
          {
            prop: "costMaterialName",
            label: "费用物料名称"
          },
          {
            prop: "costMaterialCode",
            label: "费用物料编码"
          },
          {
            prop: "applyPersonName",
            label: "经办人（姓名）"
          },
          {
            prop: "applyPersonNo",
            label: "经办人（工号）"
          },
          {
            prop: "applyDeptName",
            label: "经办部门"
          },
          {
            prop: "applyDeptCode",
            label: "经办部门编码"
          },
          {
            prop: "costCurYear",
            label: "是否当年承担"
          },
          {
            prop: "applyDate",
            label: "业务日期",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "syncDt",
            label: "同步BPM时间",
            formatType: "time"
          },
          {
            prop: "orderNo",
            label: "对应BPM单号"
          },
          {
            prop: "instCreateTime",
            label: "申请时间",
            formatType: "time"
          },
          {
            prop: "procInstId",
            label: "对应点将单流程编号",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.procInstId + "/request");
            }
          }
        ];
        if (!this.isDealerToGroup) {
          tableHeader = [
            {
              prop: "instId",
              label: "流程编号",
              openUrl: true,
              handleOpenUrl: function(that, row, item) {
                that.$router.push("/inst/" + row.instId + "/request");
              }
            },
            {
              prop: "belongClassifyName",
              label: "所属事业部"
            },
            {
              prop: "djTypeName",
              label: "点将类型"
            },
            {
              prop: "djsName",
              label: "点将师姓名"
            },
            {
              prop: "djsAccount",
              label: "点将师工号"
            },
            {
              label: "发送状态",
              prop: "bpmStatus",
              format: function(value, row) {
                const bpmStatus = ["K3未发送", "K3发送中", "K3发送失败", "K3发送成功"];
                return bpmStatus[value] || "";
              },
              render: (h, params) => {
                const bpmStatusColor = ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"];
                const bpmStatus = ["K3未发送", "K3发送中", "K3发送失败", "K3发送成功"];
                let statusText = bpmStatus[params.row.bpmStatus] || "";
                let statusColor = bpmStatusColor[params.row.bpmStatus] || "";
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
            {
              prop: "amount",
              label: "金额（元）",
              render: (h, params) => {
                let amountColor = ""
                if (Number(params.row.amount) < 0) {
                  amountColor = "color: #F56C6C";
                }
                return h(
                  "span",
                  {
                    attrs: {
                      style: amountColor
                    }
                  },
                  params.row.amount
                );
              }
            },
            {
              prop: "bpmDt",
              label: "发送时间",
              formatType: "time"
            },
            {
              prop: "transferOutDeptName",
              label: "转出部门名称"
            },
            {
              prop: "transferOutDeptCode",
              label: "转出部门编码"
            },
            {
              prop: "transferOutOrgName",
              label: "转出组织名称"
            },
            {
              prop: "transferOutOrgCode",
              label: "转出组织编码"
            },
            {
              prop: "transferOutIsAdvanced",
              label: "转出是否已预提",
            },
            {
              prop: "transferOutAdvancedYear",
              label: "转出预提年限"
            },
            {
              prop: "transferInDeptName",
              label: "转入部门名称"
            },
            {
              prop: "transferInDeptCode",
              label: "转入部门编码"
            },
            {
              prop: "transferInOrgName",
              label: "转入组织名称"
            },
            {
              prop: "transferInOrgCode",
              label: "转入组织编码"
            },
            {
              prop: "transferInIsAdvanced",
              label: "转入是否已预提",
            },
            {
              prop: "transferInAdvancedYear",
              label: "转入预提年限"
            },
            {
              prop: "transferReason",
              label: "具体转移事由"
            },
            {
              prop: "oaCostItemNo",
              label: "对应OA单号"
            },
            {
              prop: "orderNo",
              label: "对应OA主单号"
            },
            {
              prop: "instCreateTime",
              label: "申请时间",
              formatType: "time"
            },
            {
              prop: "procInstId",
              label: "对应点将单流程编号",
              openUrl: true,
              handleOpenUrl: function(that, row, item) {
                that.$router.push("/inst/" + row.procInstId + "/request");
              }
            }
          ];
        }
      } else {
        tableHeader = [
          {
            prop: "instId",
            label: "流程编号",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.instId + "/request");
            }
          },
          {
            prop: "businessOnline",
            label: "所属事业部"
          },
          {
            prop: "djTypeName",
            label: "点将类型"
          },
          {
            prop: "orgNo",
            label: "商场组织编码"
          },
          {
            prop: "orgName",
            label: "商场名称"
          },
          {
            prop: "djsName",
            label: "点将师姓名"
          },
          {
            prop: "djsAccount",
            label: "点将师工号"
          },
          {
            prop: "amount",
            label: "金额（元）",
            render: (h, params) => {
              let amountColor = ""
              if (Number(params.row.amount) < 0) {
                amountColor = "color: #F56C6C";
              }
              return h(
                "span",
                {
                  attrs: {
                    style: amountColor
                  }
                },
                params.row.amount
              );
            }
          },
          {
            label: "结算状态",
            prop: "bpmStatus",
            format: function(value, row) {
              const bpmStatus = ["未处理", "处理中", "失败", "成功"];
              return bpmStatus[value] || "";
            },
            render: (h, params) => {
              const bpmStatusColor = ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"];
              const bpmStatus = ["未处理", "处理中", "失败", "成功"];
              let statusText = bpmStatus[params.row.bpmStatus] || "";
              let statusColor = bpmStatusColor[params.row.bpmStatus] || "";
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
          {
            prop: "settleDate",
            label: "结算时间",
            formatType: "time"
          },
          {
            prop: "k3Name",
            label: "k3客户名称"
          },
          {
            prop: "k3Code",
            label: "K3客户编码"
          },
          {
            prop: "orgBelongClassifyName",
            label: "客户所属营销线"
          },
          {
            prop: "profitOrgName",
            label: "收益/承担部门组织名称"
          },
          {
            prop: "profitOrgCode",
            label: "收益/承担部门组织编码"
          },
          {
            prop: "profitDepartName",
            label: "收益/承担部门名称"
          },
          {
            prop: "profitDepartCode",
            label: "收益/承担部门编码"
          },
          {
            prop: "costMaterialName",
            label: "费用物料名称"
          },
          {
            prop: "costMaterialCode",
            label: "费用物料编码"
          },
          {
            prop: "applyPersonName",
            label: "经办人（姓名）"
          },
          {
            prop: "applyPersonNo",
            label: "经办人（工号）"
          },
          {
            prop: "applyDeptName",
            label: "经办部门"
          },
          {
            prop: "applyDeptCode",
            label: "经办部门编码"
          },
          {
            prop: "costCurYear",
            label: "是否当年承担"
          },
          {
            prop: "applyDate",
            label: "业务日期",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "syncDt",
            label: "同步BPM时间",
            formatType: "time"
          },
          {
            prop: "orderNo",
            label: "对应BPM单号"
          },
          {
            prop: "djApplyDate",
            label: "申请时间",
            formatType: "time"
          }
        ];
        if (!this.isDealerToGroup) {
          tableHeader = [
            {
              prop: "instId",
              label: "流程编号",
              openUrl: true,
              handleOpenUrl: function(that, row, item) {
                that.$router.push("/inst/" + row.instId + "/request");
              }
            },
            {
              prop: "businessOnline",
              label: "所属事业部"
            },
            {
              prop: "djTypeName",
              label: "点将类型"
            },
            {
              prop: "djsName",
              label: "点将师姓名"
            },
            {
              prop: "djsAccount",
              label: "点将师工号"
            },
            {
              label: "发送状态",
              prop: "settleStatus",
              format: function(value, row) {
                const bpmStatus = ["K3未发送", "K3发送中", "K3发送失败", "K3发送成功"];
                return bpmStatus[value] || "";
              },
              render: (h, params) => {
                const bpmStatusColor = ["#E6A23C", "#0099FF", "#F56C6C", "#67C23A"];
                const bpmStatus = ["K3未发送", "K3发送中", "K3发送失败", "K3发送成功"];
                let statusText = bpmStatus[params.row.settleStatus] || "";
                let statusColor = bpmStatusColor[params.row.settleStatus] || "";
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
            {
              prop: "amountMoney",
              label: "金额（元）",
              render: (h, params) => {
                let amountColor = ""
                if (Number(params.row.amountMoney) < 0) {
                  amountColor = "color: #F56C6C";
                }
                return h(
                  "span",
                  {
                    attrs: {
                      style: amountColor
                    }
                  },
                  params.row.amountMoney
                );
              }
            },
            {
              prop: "settleDate",
              label: "发送时间",
              formatType: "time"
            },
            {
              prop: "transferOutDeptName",
              label: "转出部门名称"
            },
            {
              prop: "transferOutDeptCode",
              label: "转出部门编码"
            },
            {
              prop: "transferOutOrgName",
              label: "转出组织名称"
            },
            {
              prop: "transferOutOrgCode",
              label: "转出组织编码"
            },
            {
              prop: "transferOutIsAdvanced",
              label: "转出是否已预提",
            },
            {
              prop: "transferOutAdvancedYear",
              label: "转出预提年限"
            },
            {
              prop: "transferInDeptName",
              label: "转入部门名称"
            },
            {
              prop: "transferInDeptCode",
              label: "转入部门编码"
            },
            {
              prop: "transferInOrgName",
              label: "转入组织名称"
            },
            {
              prop: "transferInOrgCode",
              label: "转入组织编码"
            },
            {
              prop: "transferInIsAdvanced",
              label: "转入是否已预提",
            },
            {
              prop: "transferInAdvancedYear",
              label: "转入预提年限"
            },
            {
              prop: "transferReason",
              label: "具体转移事由"
            },
            {
              prop: "oaCostItemNo",
              label: "对应OA单号"
            },
            {
              prop: "bpmOrderNo",
              label: "对应OA主单号"
            },
            {
              prop: "djApplyDate",
              label: "申请时间",
            }
          ];
        }
      }
      
      if (this.isNewDJ) {
        tableHeader.shift();
        tableHeader.unshift(
          {
            prop: "instSubject",
            label: "标题",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.instId + "/request");
            }
          },
          {
            prop: "instId",
            label: "流程编号"
          }
        );
      }
      return tableHeader;
    },
    isShowPage({ $route }) {
      return $route.path == "/djBPMAdjustOrder" ? true : false;
    }
  },
  watch: {
    // "$route.path": function(newVal, oldVal) {
    //   if (newVal == "/djBPMAdjustOrder") this.search();
    // },
    "selectData.businessOnlineId": function(nval, old) {
      this.search(1);
    },
    "selectData.djType": function(nval, old) {
      this.search(1);
    },
    "$route.params.instId": function(newVal, oldVal) {
      if (this.isShowPage && newVal) {
        this.queryStr1 = newVal;
        this.$route.params.instId = "";
        this.applyDate = "";
        if (this.$route.params.businessCategory) {
          this.selectData.businessCategory = this.$route.params.businessCategory;
          this.$refs.djRelation.changeBusinessCategory(this.selectData.businessCategory);
        }
        if (this.$route.params.documentType) {
          this.documentType = this.$route.params.documentType;
        }
        this.search(1);
      }
    }
  },
  methods: {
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
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      let ajaxFn = djBpm.djBpmAdjustDetailListJson;
      if (this.documentType == 1) {
        ajaxFn = djBpm.djBpmCostDetailListJson;
      }
      ajaxFn(queryFilter)
        .then(res => {
          if (res && res.rows) {
            this.tableData = res.rows || [];
            this.pagination.page = res.page || 1;
            this.pagination.total = res.total || 0;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { querys: this.getQuerys() };
      let ajaxFn = djBpm.djBpmAdjustDetailListJson;
      if (this.documentType == 1) {
        ajaxFn = djBpm.djBpmCostDetailListJson;
      }
      ajaxFn(pageBean)
        .then(res => {
          let exportList = res.rows;
          if (exportList.length > 0) {
            this.$refs.djAdjustTable.export2Excel(
              exportList,
              this.exportFileName()
            );
          } else {
            this.$message.warning("财务对接明细暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    exportFileName() {
      const relation = this.$refs.djRelation.getSelectData();
      let exportFileName = "";
      if (relation.businessLine) exportFileName = relation.businessLine;
      if (relation.djTypeName) exportFileName += relation.djTypeName;
      return exportFileName + "财务对接明细";
    },
    formateDate(date) {
      if (!date || !date.length) return null;
      return [date[0] + " 00:00:00", date[1] + " 23:59:59"];
    },
    getQuerys() {
      var querys = [];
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
      let queryKeys = [
          "business_Online_Id",
          "dj_Type",
          "time_Of_Application",
          "order_No"
        ],
        operations = ["IN", "IN", "BETWEEN", "EQUAL"],
        queryVals = [
          businessOnlineId,
          djType,
          this.formateDate(this.applyDate),
          this.queryStr2
        ];
      if (this.documentType == 1) {
        queryKeys = [
          "businessOnlineId",
          "djType",
          "djApplyDate",
          "bpmOrderNo"
        ];
        operations = ["IN", "IN", "BETWEEN", "EQUAL"];
        queryVals = [
          businessOnlineId,
          djType,
          this.formateDate(this.applyDate),
          this.queryStr2
        ];
      }
      queryVals.forEach((value, i) => {
        if (value || value === 0) {
          querys.push({
            property: queryKeys[i],
            value: value,
            group: "main",
            operation: operations[i],
            relation: "AND"
          });
        }
      });
      if (this.isDjsOnly) {
        querys.push({
          property: this.documentType == 1 ? "djsId" : "djs_Id",
          value: this.userId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.stepState) {
        querys.push({
          property: this.documentType == 1 ? "settleStatus" : "bpm_Status",
          value: this.stepState,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.isDealerToGroup && this.queryStr) {
        let searchList = ["org_Name", "org_No", "djs_Name", "djs_Account"];
        if (this.documentType == 1) {
          searchList = ["orgName", "orgNo", "djsName", "djsAccount"];
        }
        searchList.forEach(item => {
          querys.push({
            property: `ba.${item}`,
            value: this.queryStr,
            group: "searchKey",
            operation: "LIKE",
            relation: "OR"
          });
        });
      }
      if (this.queryStr1) {
        querys.push({
          property: this.documentType === 1 ? "instId" : "bad.inst_id",
          value: this.queryStr1,
          group: "searchNo",
          operation: "EQUAL",
          relation: "OR"
        });
      } else if (this.documentType === 2) {
        querys.push({
          group: "main",
          property: "bad.inst_id",
          value: "",
          operation: "NOTNULL",
          relation: "AND"
        });
      }
      if (this.queryStr3) {
        querys.push({
          property: this.documentType === 1 ? "instId" : "proc_Inst_Id",
          value: this.queryStr3,
          group: "searchNo",
          operation: "EQUAL",
          relation: "OR"
        });
      }  
      // if (this.isNewDJ) {
      //   querys.push({
      //     property: "bad.settyle_type",
      //     value: "DJ_BPM_NORMAL",
      //     group: "main",
      //     operation: "EQUAL",
      //     relation: "AND"
      //   });
      // }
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
    instDetail(instId) {
      // this.$router.push({ name: "djAdjustManage", params: { instId: instId } });
      this.$router.push("/inst/" + instId + "/request");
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
    toDjBPMSearch(row) {
      this.$router.push({
        path: "/djBPMSearch",
        query: {
          id: row.id
        }
      });
    },
    handleFunc(formatValue, value, row) {
      if (["transferOutIsAdvanced", "transferInIsAdvanced"].includes(formatValue)) {
        return row[formatValue] === "Y" ? "是" : "否";
      }
      return value;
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
