<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="所属事业部">
              <ht-select
                v-model="businessOnlineId"
                :permission="!isAdmin && marketClassify.length < 2 ? 'r' : 'w'"
                :options="marketClassify"
                @change="clickClassify"
                :props="{ key: 'businessLineId', value: 'businessLine' }"
                placeholder="请选择事业部"
                :filterable="true"
              />
            </el-form-item>
            <el-form-item label="点将类型">
              <ht-select
                v-model="pointWillType"
                style="width: 150px"
                :permission="
                  isDepartmentAdmin &&
                  marketClassify.length < 2 &&
                  djsTypeSelect.length < 2
                    ? 'r'
                    : 'w'
                "
                :options="djsTypeSelect"
                @change="clickDjType"
                :props="{ key: 'djType', value: 'djTypeName' }"
                :filterable="true"
                placeholder="请选择点将类型"
              />
            </el-form-item>
            <template v-if="businessOnlineId === 'OP-ZZAO'">
              <el-form-item label="商场所在事业部">
                <ht-select
                  v-model="k3_belong_id"
                  :options="rootMarketClassify"
                  :props="{ key: 'value', value: 'label' }"
                  :filterable="true"
                  placeholder="全部"
                  clearable
                />
              </el-form-item>
              <el-form-item label="培训类型">
                <ht-select
                  v-model="serviceProjectType"
                  style="width: 150px"
                  :options="serviceProjectTypeList"
                  :props="{ key: 'value', value: 'label' }"
                  :filterable="true"
                  placeholder="全部"
                  clearable
                />
              </el-form-item>
            </template>
            <el-form-item
              label="所属流程:"
              v-if="businessOnlineId === 'OP-CXFZ0' || pointWillType === 'ZSSJDJ'"
              prop="flowKey"
            >
              <el-select v-model="flowKey">
                <el-option
                  v-for="(flow, flowIndex) in flowList"
                  :key="flowIndex"
                  :value="flow.flowDefKey"
                  :label="flow.flowDefName"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="实际点将时间">
              <el-date-picker
                v-model="djDate"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="申请时间">
              <el-date-picker
                v-model="applyDate"
                type="daterange"
                range-separator="至"
                value-format="yyyy-MM-dd"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="endDate"
                type="daterange"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="所属线别" v-if="false">
              <el-select
                ref="elSelect"
                style="width: 100%"
                v-model="classifyIds"
                multiple
                placeholder="全部"
                @focus="showUCLineTypeDialog"
                clearable
              >
                <el-option
                  v-for="item in orgBelongClassifyList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <!-- <el-form-item label="服务部门">
              <el-row>
                <el-col :span="20">
                  <el-select
                    ref="elOrgSelect"
                    style="width:100%;"
                    v-model="serviceDeptId"
                    multiple
                    placeholder="全部"
                    @focus="showUCSelectorOrgTree"
                    clearable
                    class="select-service"
                  >
                    <el-option
                      v-for="item in serviceDeptList"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="4"
                  ><el-button
                    type="danger"
                    icon="el-icon-delete"
                    circle
                    size="mini"
                    @click="deleteserviceDept"
                  ></el-button
                ></el-col>
              </el-row>
            </el-form-item> -->
            <el-form-item label="状态">
              <ht-select
                v-model="pointState"
                :options="[
                  { key: 1, value: '运行中' },
                  { key: 2, value: '已结束' }
                ]"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                placeholder="请输入流程编号/商场名称/服务项目名称/点将师姓名/组织编码关键词"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search" type="primary"
                >查询
              </el-button>
              <el-button
                v-if="hasPermission('serviceCountListExport')"
                @click="exportExcel"
                icon="el-icon-right"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          v-if="tableHeadList.length"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          ref="mainTable"
          :data="tableData"
          :border="true"
          style="width: 100%"
        >
          <af-table-column
            type="index"
            sortable
            width="50"
            label="序号"
          ></af-table-column>
          <af-table-column
            v-for="(item, index) in tableHeadList"
            :fixed="item.fixed"
            :key="index"
            :type="item.type"
            :prop="item.prop"
            :label="item.label"
            :width="item.width"
          >
            <template slot-scope="scope">
              <div v-if="item.render">
                <expand-dom :row="scope.row" :render="item.render"></expand-dom>
              </div>
              <div v-else-if="item.format">
                {{ item.format(scope.row[item.prop], scope.row) }}
              </div>
              <div v-else-if="item.formatType">
                {{ formatItem(scope.row[item.prop], item) }}
              </div>
              <div v-else-if="item.isImg">
                <el-link @click="openAttachment(scope.row[item.prop])" type="primary"
                >{{ scope.row[item.prop] ? "查看文件" : "" }}
              </el-link>
              </div>
              <div v-else>{{ scope.row[item.prop] }}</div>
            </template>
          </af-table-column>
          <af-table-column label="操作" fixed="right" width="100px">
            <template slot-scope="scope">
              <el-button
                type="success"
                @click="instDetail(scope.row.bpmProInstId)"
                size="small"
                icon="el-icon-detail"
                plain
                >查看
              </el-button>
            </template>
          </af-table-column>
        </el-table>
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
    <UCLineTypeDialog
      ref="UCLineTypeDialog"
      @onConfirm="lineTypeConfirm"
      @loadComplete="loadComplete"
    ></UCLineTypeDialog>
    <UCSelectorOrgTree
      v-if="orgDialog"
      @onConfirm="orgConfirm"
      ref="UCSelectorOrgTree"
    ></UCSelectorOrgTree>
    <el-dialog title="文件查看" :visible.sync="dialogVisible" width="60%">
      <div class="no-show-delete">
        <op-file-upload
          v-model="attachments"
          :props="{ name: 'name1', src: 'url1' }"
          :isDelete="false"
          business-type="Public"
          :isUpload="false"
        ></op-file-upload>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCSelectorOrgTree from "@/components/dialog/UCSelectorOrgTree.vue";
import UCLineTypeDialog from "@/components/dialog/UCLineTypeDialog.vue";
import req from "@/request.js";
import CurrentUser from "@/currentUser.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    HtSelectDic,
    UCSelectorOrgTree,
    UCLineTypeDialog,
    expandDom: {
      functional: true,
      props: {
        row: Object,
        render: Function,
        index: Number,
        column: {
          type: Object,
          default: null
        }
      },
      render: (h, ctx) => {
        const params = {
          row: ctx.props.row,
          index: ctx.props.index
        };
        if (ctx.props.column) params.column = ctx.props.column;
        return ctx.props.render(h, params);
      }
    }
  },
  data() {
    var endDate = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    return {
      orgDialog: true,
      exportList: [], //需要导出报表的数据
      serviceDeptList: [], //需要导出报表的数据
      fullscreenLoading: false,
      classifyIds: [],
      ROOT_AGENT_TYPE: [],
      loading: false,
      pointWillType: "",
      pointState: "",
      pointWillTypePermission: "w",
      businessOnlineIdPermission: "w",
      serviceDeptIdPermission: "w",
      djDate: "",
      queryStr: "",
      endDate: endDate,
      applyDate: "",
      serviceDeptId: [],
      orgBelongClassifyList: [],
      marketClassify: [],
      k3_belong_id: "",
      rootMarketClassify: [], // UC 所有营销线
      serviceProjectType: "", // 项目 所属分类
      serviceProjectTypeList: [
        { label: "点对点帮扶", value: "点对点帮扶" },
        { label: "计件类服务", value: "计件类服务" },
        { label: "提升类培训", value: "提升类培训" }
      ], // 项目 所属分类
      djsTypeSelect: [],
      businessOnlineId: "",
      djsList: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      djTypeList: [],
      flowList: [],
      classifyFlowList: [],
      dicDjTypeList: [],
      orgBelongClassifyId: [],
      tableData: [],
      brandDic: [],
      isDepartmentAdmin: false,
      isClassifyManager: false,
      flowKey: "cxfzbxsf",
      tableHeadList: [],
      divisionList: [],
      bpmDic: {},
      dialogVisible: false,
      attachments: null,
      zssjdjlcList: []
    };
  },
  computed: {
    isAdmin({ $currentUser }) {
      return (
        $currentUser.isAsspAdmin() ||
        $currentUser.isAsspGroupAdmin() ||
        $currentUser.isAsspSysAdmin()
      );
    },
    isJcjjzssjlc: function() {
      //第一事业部 展示设计点将
      if (this.pointWillType == "ZSSJDJ" && this.businessOnlineId == "OP-YG0") {
        return true;
      }
      return false;
    },
    flowType({ pointWillType, djsTypeSelect }) {
      let item = djsTypeSelect.find(item => {
        return item.djType == pointWillType;
      });
      return item ? item.flowType : "";
    }
  },
  watch: {
    tableHeadList: {
      handler() {
        this.$nextTick(() => {
          this.$refs.mainTable && this.$refs.mainTable.doLayout();
        });
      },
      deep: true
    },
    flowKey(nval, old) {
      if (nval) {
        this.pagination.page = 1;
        this.loadData(1);
      }
    }
  },
  mounted() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.zssjdjlcList = res.zssjdjlc
    });
  },
  methods: {
    openAttachment(row) {
      const attachments = JSON.parse(row);
      if (attachments && attachments.length) {
        this.attachments = attachments.map(item => {
          if (item && item.response && item.response.value) {
            let file = JSON.parse(item.response.value);
            file.fullPath = req.getContext().oss + file.filePath;
            file.url = file.filePath;
            file.path = file.filePath;
            file.filename = file.fileName;
            return file;
          }
        });
      }
      this.dialogVisible = true;
    },
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (!this.businessOnlineId) {
        this.$message.warning("未选择所属事业部!");
        return false;
      }
      if (!this.pointWillType) {
        this.$message.warning("未选择点将类型!");
        return false;
      }
      return true;
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          if (this.marketClassify[i]) {
            this.businessOnlineId = this.marketClassify[i].businessLineId;
            this.djsTypeSelect = this.marketClassify[i].djTypeList.filter(item => {
              return item.dataDisplayed;
            });
            this.pointWillType = this.djsTypeSelect[0]
              ? this.djsTypeSelect[0].djType
              : "";
          }
          this.setFlowKey(businessLineId, this.pointWillType);
          return;
        }
      }
      this.pointWillType = "";
      this.djsTypeSelect = [];
      this.setFlowKey(businessLineId, this.pointWillType);
    },
    setFlowName(data) {
      data.forEach(item => {
        const flowObj = this.zssjdjlcList.find(lcItem => {
          return item.flowDefKey === lcItem.key;
        });
        if (flowObj) {
          item.flowDefName = flowObj.name;
        }
      });
      return data.sort((a, b) => {
        if (a.flowDefName === "展示设计点将") return -1;
        if (b.flowDefName === "展示设计点将") return 1;
        return 0;
      });
    },
    clickDjType(djType) {
      this.flowList = this.classifyFlowList.filter(item => {
        if (djType === "ZSSJDJ") {
          return item.djType.includes("ZSSJDJ");
        } else {
          return item.djType === djType;
        }
      }) || [];
      if (djType.includes("ZSSJDJ")) {
        this.flowList = this.setFlowName(this.flowList);
      }
      let flowKey = this.flowKey;
      if (djType !== "JTCXMSDJ" && djType !== "ZSSJDJ") {
        const index = this.flowList.findIndex(item => {
          return item.djType === djType;
        });
        if (index > -1) {
          this.flowKey = this.flowList[index].flowDefKey;
        }
      } else {
        this.flowKey = this.flowList[0].flowDefKey;
      }
      if (this.flowKey == flowKey) {
        this.pagination.page = 1;
        this.loadData(1);
      }
    },
    setFlowKey(businessOnlineId, djType) {
      // 除了创新发展模式点将一对多个流程，其他点将类型都是一个点将类型对应一个流程
      this.$http
        .get(
          "${portal}/assp/flowSelect/v1/getByOrgBelongMarketClassify?orgBelongMarketClassify=" +
            businessOnlineId
        )
        .then(res => {
          if (res.data.state) {
            this.classifyFlowList = res.data.value;
            this.clickDjType(djType);
          }
        });
    },
    //根据value 显示品牌的label
    getbrand(value) {
      for (let x = 0; x < this.brandDic.length; x++) {
        if (this.brandDic[x].value == value) {
          return this.brandDic[x].label;
        }
      }
    },
    instDetail(procInstId) {
      this.$router.push("/inst/" + procInstId + "/request");
    },
    loadComplete(data) {
      this.orgBelongClassifyId = data.map(item => {
        return item.id;
      });
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.bpmDic = res;
      });
      this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
        this.brandDic = resp.ROOT_brand;
        this.ROOT_AGENT_TYPE = resp.ROOT_AGENT_TYPE;
      });
      if (!this.isAdmin)
        this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
      if (!this.isAdmin && !this.isClassifyManager)
        this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
        .then(resp => {
          this.marketClassify = resp;
          this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
            this.djsList = resp;
            if (this.marketClassify[0]) {
              this.businessOnlineId = this.marketClassify[0].businessLineId;
              this.djsTypeSelect = this.marketClassify[0].djTypeList;
              if (this.djsTypeSelect[0]) {
                this.pointWillType = this.djsTypeSelect[0].djType;
              }
              if (this.isDepartmentAdmin) {
                this.$store
                  .dispatch("ucenterDic/loadMarketClassify")
                  .then(resp => {
                    resp.forEach(cur => {
                      if (cur.type === "business_division") {
                        this.divisionList.push(cur.belongMarketClassify);
                      }
                    });
                    this.setFlowKey(this.businessOnlineId, this.pointWillType);
                  });
                return;
              }
              this.setFlowKey(this.businessOnlineId, this.pointWillType);
            }
          });
        });
      this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
        this.rootMarketClassify = resp.ROOT_market_classify;
      });
    },
    getDjTypeList() {
      return new Promise((resolve, reject) => {
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          resolve(res["djlx"]);
        });
      });
    },
    getCurrentDept(departmentId) {
      return this.$http.get(
        "${ucenterapi}/internal/department/getDepartmentById?departmentId=" +
          departmentId
      );
    },
    getQueryConfig(orgPath) {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            "${portal}/assp/djQueryConfigure/v1/getMyConfigure?orgPath=" +
              orgPath
          )
          .then(res => {
            resolve(res.data);
          });
      });
    },

    handleRemove(data) {
      this.serviceDeptId.remove(data.id);
    },
    orgConfirm(data) {
      this.serviceDeptId = [];
      this.serviceDeptList = this.serviceDeptList.concat(data);
      data.forEach(item => {
        this.serviceDeptId.push(item.id);
      });
      this.orgDialog = false;
    },
    lineTypeConfirm(data) {
      this.orgBelongClassifyList = this.orgBelongClassifyList.concat(data);
      data.forEach(item => {
        this.classifyIds.push(item.id);
      });
      /*data.forEach(item=>{
        this.orgBelongClassifyList.push({id: item.id, name: item.name})
      })*/
    },
    showUCLineTypeDialog() {
      this.$refs.elSelect.blur();
      this.$refs.UCLineTypeDialog.showDialog();
    },
    deleteserviceDept() {
      this.fullscreenLoading = true;
      this.orgDialog = false;
      setTimeout(() => {
        this.serviceDeptId.empty();
        this.orgDialog = true;
        this.search();
      }, 100);
    },
    showUCSelectorOrgTree() {
      this.orgDialog = true;
      this.$refs.elOrgSelect.blur();
      setTimeout(() => {
        this.$refs.UCSelectorOrgTree.showDialog();
      }, 300);
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.pagination.page = 1;
      this.loadData();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.loadData();
    },
    search() {
      this.pagination.page = 1;
      this.loadData();
    },
    getQuerys() {
      let q = [];
      if (this.businessOnlineId) {
        q.push({
          property: "businessOnlineId",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.pointWillType) {
        q.push({
          property: "djsType",
          value: this.pointWillType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessOnlineId === "OP-ZZAO") {
        if (this.k3_belong_id) {
          q.push({
            property: "k3_belong_id",
            value: this.k3_belong_id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
        if (this.serviceProjectType) {
          q.push({
            property: "service_project_type",
            value: this.serviceProjectType,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
      }
      //去掉管理线别的条件 职能营销部门管理员不限制部门
      if (
        this.isDepartmentAdmin &&
        !this.divisionList.includes(this.businessOnlineId) &&
        this.flowType != "oppein"
      ) {
        if (this.classifyIds.length > 0) {
          q.push({
            property: "orgBelongClassifyId",
            value: this.classifyIds,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        } else if (this.orgBelongClassifyId.length > 0) {
          q.push({
            property: "orgBelongClassifyId",
            value: this.orgBelongClassifyId,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        }
      }
      if (this.serviceDeptId.length > 0) {
        q.push({
          property: "serviceDeptId",
          value: this.serviceDeptId,
          group: "main",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.djDate) {
        let dateStrArr = [
          {
            property: "op.START_TIME_",
            value: this.djDate[0].format("yyyy-MM-dd"),
            operation: "GREAT_EQUAL",
            group: "datetime",
            relation: "AND"
          },
          {
            property: "op.END_TIIME_",
            value: this.djDate[1].format("yyyy-MM-dd"),
            operation: "LESS_EQUAL",
            group: "datetime",
            relation: "AND"
          }
        ];
        q = q.concat(dateStrArr);
      }
      if (this.endDate) {
        let endDate_ =
          this.endDate.length == 2
            ? [this.endDate[0] + " 00:00:00", this.endDate[1] + " 23:59:59"]
            : this.endDate;
        let dateStrArr = [
          {
            property: "inst.END_TIME_",
            value: endDate_,
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        q = q.concat(dateStrArr);
      }
      if (this.applyDate) {
        let applyDate_ =
          this.applyDate.length == 2
            ? [this.applyDate[0] + " 00:00:00", this.applyDate[1] + " 23:59:59"]
            : this.applyDate;
        let dateStrArr = [
          {
            property: "inst.CREATE_TIME_",
            value: applyDate_,
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        q = q.concat(dateStrArr);
      }
      if (this.pointState) {
        if (this.pointState == 1) {
          //运行中的
          q.push({
            property: "inst.STATUS_",
            value: [
              "running",
              "draft",
              "back",
              "backToStart",
              "revoke",
              "revokeToStart",
              "revokeToStart"
            ],
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        } else if (this.pointState == 2) {
          //已结束
          q.push({
            property: "inst.STATUS_",
            value: ["end", "manualend", "adminmanualend"],
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        }
      }
      return q;
    },
    async getTableHeader(isGetHead) {
      if (isGetHead) {
        this.tableHeadList = [];
        const ajaxParams = {
          querys: [
            {
              property: "businessOnlineId",
              value: this.businessOnlineId,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "djType",
              value: this.pointWillType,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              group: "main",
              operation: "EQUAL",
              property: "flowDefKey",
              relation: "AND",
              value: this.flowKey
            }
          ]
        };
        req
          .post("${portal}/assp/djReportJson/v1/listJson", ajaxParams)
          .then(response => {
            const res = response.data;
            if (res.status && res.data.rows && res.data.rows.length) {
              this.tableHeadList = eval(res.data.rows[0].configJson);
              // } else {
              //   var requireData = require(`./DJServiceTableHead/${this.flowKey}.js`);
              //   if (requireData && requireData.default) {
              //     this.tableHeadList = requireData.default;
              //   } else {
              //     this.tableHeadList = [];
              //   }
            } else {
              this.$message.warning("未获取服务统计报表配置文件，请联系管理员");
            }
          });
      }
    },
    async loadData(isGetHead) {
      if (!this.hasPower()) {
        this.fullscreenLoading = false;
        return;
      }
      this.fullscreenLoading = true;
      let pageBean = { pageBean: this.pagination };
      pageBean.querys = this.getQuerys();
      if (this.queryStr) {
        let searchScope = [
          "inst.ID_", // 流程编号
          // "bpm_pro_inst_subject_", // 主题名称
          "op.djs_name_", // 点将师姓名
          "op.service_project", // 服务项目名称
          "op.org_name_", // 商场名称
          "op.org_id_" // 商场组织编码
        ];
        let queryStrArr = [];
        searchScope.map(property => {
          queryStrArr.push({
            property,
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          });
        });
        if (this.isJcjjzssjlc) {
          // 集成家居 展示设计点将
          queryStrArr.push({
            property: "number_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          });
        }
        pageBean.querys = pageBean.querys.concat(queryStrArr);
      }
      if (this.isJcjjzssjlc) {
        pageBean.sorter = [{ direction: "ASC", property: "number_" }];
      }
      if (this.businessOnlineId == "OP-CXFZ0" || this.pointWillType === "ZSSJDJ") {
        // 创新发展部
        const flowkeyArr = [
          {
            property: "proc_def_key_",
            value: this.flowKey,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
        pageBean.querys = pageBean.querys.concat(flowkeyArr);
      }
      this.getTableHeader(isGetHead);
      req
        .post("${portal}/assp/djApplyBase/v1/listJson", pageBean)
        .then(response => {
          this.tableData = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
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
      let start = new Date(applyData[0].substring(0, 10));
      let end = new Date(applyData[1].substring(0, 10));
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
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { pageBean: null };
      pageBean.querys = this.getQuerys();
      if (this.isJcjjzssjlc) {
        pageBean.sorter = [{ direction: "ASC", property: "number_" }];
      }
      if (this.businessOnlineId == "OP-CXFZ0" || this.pointWillType === "ZSSJDJ") {
        // 创新发展部
        const flowkeyArr = [
          {
            property: "proc_def_key_",
            value: this.flowKey,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
        pageBean.querys = pageBean.querys.concat(flowkeyArr);
      }
      req
        .post("${portal}/assp/djApplyBase/v1/listJson", pageBean)
        .then(response => {
          this.exportList = response.data.rows;
          if (this.exportList.length > 0) {
            this.export2Excel();
          } else {
            this.$message.warning("该统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    export2Excel() {
      require.ensure([], () => {
        //const {export_json_to_excel} = require('../../../excel/Export2Excel')
        const tHeader = this.tableHeadList.extractByKey("label");
        const filterVal = this.tableHeadList.map(item => {
          item.key = item.prop;
          return item;
        });
        const list = this.exportList;
        const data = this.formatJson(filterVal, list);
        export_json_to_excel(tHeader, data, this.getExportTitle());
      });
    },
    getExportTitle() {
      var market = this.marketClassify.find(item => {
        return item.businessLineId == this.businessOnlineId;
      });
      var djsType = this.djsTypeSelect.find(item => {
        return item.djType == this.pointWillType;
      });
      let exportTitle =
        (market ? market.businessLine : "") +
        (djsType ? djsType.djTypeName : "") +
        "统计报表";
      // 创新发展模式点将 1对多 加上流程中文名
      if (this.pointWillType === "JTCXMSDJ") {
        var flowDef = this.flowList.find(_ => {
          return _.flowDefKey === this.flowKey;
        });
        exportTitle += flowDef ? flowDef.flowDefName : "";
      }
      return exportTitle || "统计报表";
    },
    formatJson(filterVal, jsonData) {
      let that = this;
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key.trim()], v);
          } else if (j.formatType) {
            return that.formatItem(v[j.key.trim()], j);
          } else {
            return v[j.key.trim()];
          }
        })
      );
    },
    formatItem(value, filter) {
      if (value === "" || value === null || value === undefined) return "";
      let formatValue = filter.formatValue; //formatValue辅助formatType使用
      let formatType = filter.formatType; //formatType类型"time":时间，"dic":字典，"data":本地data/props，"method"方法
      if (formatType == "dic") {
        const dicList = this.bpmDic[formatValue];
        if (dicList && dicList.length) {
          let item = dicList.find(v => {
            return v.key == value;
          });
          return item ? item.name : value;
        }
      } else if (formatType == "time") {
        //formatValue: "YYYY-MM-DD HH:mm:ss"//默认格式YYYY-MM-DD
        return moment(value).format(formatValue || "YYYY-MM-DD");
      } else if (formatType == "method") {
        this[formatValue] && this[formatValue](value);
      } else if (formatType == "data") {
        const filterList = this[formatValue] || filter.formatValue2;
        let formatValue1 = filter.formatValue1; //formatValue1 用于formatType == “data”，且匹配对象为Object的时候使用，例如{key: "key", name: "name"},
        if (filterList) {
          if (!formatValue1) {
            return filterList[value] || value;
          } else {
            let fKey = formatValue1.key || "key";
            let fName = formatValue1.name || "name";
            let item = filterList.find(v => {
              return v[fKey] == value;
            });
            return item ? item[fName] : value;
          }
        }
      } else if (formatType == "brand") {
        return this.getbrand(value);
      }
      return value;
    }
  },
  filters: {
    dataFormatList(value, list) {
      if (!list) {
        return "未知";
      }
      var item = list.find(v => {
        return v.key == value;
      });
      if (item == undefined) {
        return "未知";
      } else {
        return item.name;
      }
    },
    ucenterDataFormatList(value, list) {
      if (!list) {
        return "未知";
      }
      var item = list.find(v => {
        return v.value == value;
      });
      if (item == undefined) {
        return "未知";
      } else {
        return item.label;
      }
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
