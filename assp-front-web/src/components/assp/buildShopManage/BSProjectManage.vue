<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
                :type="isPerson ? 1 : 0"
                :isGetAll="isPerson ? 1 : 0"
              />
            </el-form-item>
            <el-form-item label="项目模板">
              <ht-select
                v-model="curModel"
                placeholder="全部项目模板"
                :options="allModels"
                :props="{ key: 'id', value: 'name' }"
                multiple
                clearable
              />
            </el-form-item>
            <el-form-item label="支流" v-if="flowType == 'TRIBUTARY'">
              <ht-select
                v-model="belongTributary"
                placeholder="全部支流"
                :options="trFlowList"
                multiple
                clearable
              />
            </el-form-item>
            <el-form-item label="节点">
              <ht-select
                v-model="curNode"
                placeholder="全部节点"
                :options="allNodes"
                :props="{ key: 'code', value: 'name' }"
                multiple
                clearable
              />
            </el-form-item>
            <el-form-item label="状态">
              <ht-select
                v-model="stepState"
                placeholder="全部状态"
                :options="allStatus"
                multiple
                clearable
              />
            </el-form-item>
            <el-form-item label="支流状态" v-if="flowType == 'TRIBUTARY'">
              <ht-select
                v-model="trStatus"
                placeholder="全部支流状态"
                :options="allTrStatus"
                multiple
                clearable
              />
            </el-form-item>
            <el-form-item label="超期" v-else>
              <ht-select
                :style="{ width: '130px' }"
                v-model="postpone"
                placeholder="全部"
                :options="[
                  { key: 1, value: '是' },
                  { key: 0, value: '否' }
                ]"
                clearable
              />
            </el-form-item>
            <el-form-item label="创建日期">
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
            <el-form-item>
              <el-input
                size="small"
                style="width: 440px"
                clearable
                placeholder="请输入项目标题/项目编号/项目模板名称/节点名称/关键字进行搜索"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 260px"
                clearable
                placeholder="请输入当前进度/当前责任人关键词搜索"
                prefix-icon="el-icon-search"
                v-model="searchCurKeyWord"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 200px"
                clearable
                placeholder="请输入设计师姓名搜索"
                prefix-icon="el-icon-search"
                v-model="searchDesigner"
              ></el-input>
            </el-form-item>
            <el-form-item v-if="pageType == 1">
              <el-input
                size="small"
                style="width: 260px"
                clearable
                placeholder="节点名称/所属支流名称关键字搜索"
                prefix-icon="el-icon-search"
                v-model="searchKeyWordTwo"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission(`${$route.name}Export`)"
                icon="el-icon-right"
                @click="exportExcel"
                type="primary"
                >导出
              </el-button> </el-form-item
            ><el-form-item>
              <el-button
                v-if="pageType == 1 && hasPermission(`${$route.name}BatchEnd`)"
                :disabled="selectionList.length ? false : true"
                icon="el-icon-close"
                @click="clickBatchEnd"
                type="primary"
                >批量终止
              </el-button>
            </el-form-item>
            <div class="f-r">
              <el-form-item class="f-r">
                <el-tooltip
                  placement="bottom"
                  v-if="!pageType && hasPermission(`${$route.name}Created`)"
                >
                  <div slot="content">
                    <el-button type="text" size="small" @click="addProject"
                      >关联点将</el-button
                    >
                    <el-button type="text" size="small" @click="addProject(1)"
                      >不关联点将</el-button
                    >
                  </div>
                  <el-button icon="el-icon-plus" type="primary"
                    >创建项目
                  </el-button>
                </el-tooltip>
              </el-form-item>
              <el-form-item class="f-r" style="margin-right: 30px">
                <el-radio-group v-model="showType">
                  <el-radio-button :label="1">实时用时视图</el-radio-button>
                  <el-radio-button :label="0">时限偏差视图</el-radio-button>
                </el-radio-group>
              </el-form-item>
            </div>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          ref="mainTable"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          :data="tableData"
          :border="true"
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            type="selection"
            width="50"
            align="center"
            :selectable="selectable"
            v-if="pageType == 1 && hasPermission(`${$route.name}BatchEnd`)"
          ></el-table-column>
          <el-table-column
            type="index"
            width="50"
            label="序号"
            align="center"
            fixed="left"
          />
          <el-table-column
            label="项目标题"
            align="center"
            width="210px"
            fixed="left"
          >
            <template v-slot="{ row }">
              <el-link @click="projectDetail(row)" type="primary"
                >{{ row.title }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column
            prop="number"
            label="项目编号"
            width="120px"
            align="center"
            fixed="left"
          />
          <el-table-column
            label="项目状态"
            width="80px"
            align="center"
            fixed="left"
          >
            <template v-slot="{ row }">
              <span :style="{ color: bpmStatusColor[row.status] }">{{
                bpmStatus[row.status] || "--"
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="designerName"
            label="设计师姓名"
            width="90px"
            align="center"
          />
          <el-table-column
            v-if="flowType == 'TRIBUTARY'"
            prop="belongTributary"
            label="所属支流"
            align="center"
          />
          <el-table-column
            label="支流状态"
            align="center"
            v-if="flowType == 'TRIBUTARY'"
          >
            <template v-slot="{ row }">
              <span>{{ trStatusObj[row.trStatus] }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="currentProgress"
            label="当前进度"
            align="center"
          />
          <el-table-column
            prop="currentOwner"
            label="当前责任人"
            align="center"
          />

          <el-table-column
            v-for="(item, index) in attrProps"
            :key="item"
            :label="attrNames[index]"
            align="center"
            width="120px"
          >
            <template v-slot="{ row }">
              <span
                v-if="
                  row[item] &&
                    row[item].status == 'COMPLETED' &&
                    (row[item].estimatedDurationDays ||
                      row[item].estimatedDurationDays == 0)
                "
              >
                <span v-if="row[item].divideDays > 0" class="overDate"
                  >{{ showType ? row[item].estimatedDurationDays : "" }} +
                  {{ row[item].divideDays }}</span
                >
                <span v-else-if="row[item].divideDays < 0" class="lessDate"
                  >{{ showType ? row[item].estimatedDurationDays : "" }} -
                  {{ Math.abs(row[item].divideDays) }}</span
                >
                <span v-else>{{
                  showType ? row[item].estimatedDurationDays : 0
                }}</span>
              </span>
            </template>
          </el-table-column>

          <el-table-column :label="tableColumnTitle[0]" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.planTime ? row.planTime.replace("T", " ") : ""
              }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="tableColumnTitle[1]" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.actualTime ? row.actualTime.replace("T", " ") : ""
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="time1"
            :label="tableColumnTitle[2]"
            width="120px"
            align="center"
          />
          <el-table-column
            prop="time2"
            label="当前总时长T2"
            width="120px"
            align="center"
          />

          <el-table-column
            v-if="flowType != 'TRIBUTARY'"
            label="累计调整值T3"
            align="center"
            width="120px"
          >
            <template v-slot="{ row }">
              <span v-if="row.time3 && row.time3 > 0" class="overDate"
                >+{{ row.time3 }}</span
              >
              <span v-else-if="row.time3 && row.time3 < 0" class="lessDate">{{
                row.time3
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            :label="tableColumnTitle[3]"
            align="center"
            width="120px"
          >
            <template v-slot="{ row }">
              <span v-if="row.timeDiffer && row.timeDiffer > 0" class="overDate"
                >+{{ row.timeDiffer }}</span
              >
              <span
                v-else-if="row.timeDiffer && row.timeDiffer < 0"
                class="lessDate"
                >{{ row.timeDiffer }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            v-if="flowType != 'TRIBUTARY'"
            label="按模型当前是否超期"
            align="center"
            width="120px"
          >
            <template v-slot="{ row }">
              <span v-if="row.postpone" class="overDate">是</span>
              <span v-else>否</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="belongMarketClassifyName"
            label="所属事业部"
            align="center"
            width="120px"
          />
          <el-table-column
            prop="orgNo"
            label="商场组织编码"
            align="center"
            width="120px"
          />
          <el-table-column
            prop="orgBelongClassifyName"
            label="所属线别"
            align="center"
            width="80px"
          />
          <el-table-column
            prop="orgName"
            label="商场名称"
            align="center"
            width="120px"
          />
          <el-table-column
            prop="shopName"
            label="店面名称"
            align="center"
            width="120px"
          />
          <el-table-column
            prop="shopNo"
            label="店面编码"
            align="center"
            width="80px"
          />
          <el-table-column
            prop="applicableRectificationName"
            label="整改类型"
            align="center"
            width="80px"
          />
          <el-table-column
            prop="templateName"
            label="所属项目模板"
            align="center"
            width="120px"
          />
          <el-table-column prop="creator" label="创建人" align="center" />
          <el-table-column label="项目创建时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.createDt ? row.createDt.replace("T", " ") : ""
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            fixed="right"
            width="220px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                class="blueColor"
                type="text"
                @click="projectDetail(row)"
                >项目详情
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                @click="taskProgress(row)"
                >任务进度
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                v-if="
                  row.status == 'RUNNING' &&
                    !pageType &&
                    hasPermission(`${$route.name}Suspend`)
                "
                @click="projectTimeOut(row)"
                >暂停
              </el-button>
              <el-button
                v-if="
                  row.status == 'PAUSE' &&
                    !pageType &&
                    hasPermission(`${$route.name}Restore`)
                "
                type="text"
                @click="projectTimeIn(row.id)"
                >恢复
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                v-if="
                  row.status != 'TERMINATED' &&
                    row.status != 'PAUSE' &&
                    pageType < 2 &&
                    (!row.trStatus || row.trStatus != 'TERMINATED') &&
                    hasPermission(`${$route.name}Delay`)
                "
                @click="projectSuspend(row)"
                >延期
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                v-if="
                  row.status != 'TERMINATED' &&
                    pageType < 2 &&
                    (!row.trStatus || row.trStatus != 'TERMINATED') &&
                    hasPermission(`${$route.name}End`)
                "
                @click="projectStop(row)"
                >终止
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="fullscreenLoading"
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
    <NewProjectDialog ref="newProject" @refresh="search(1)" />
    <StopProjectDialog ref="stopProject" @refresh="search()" />
    <PauseProjectDialog ref="pauseProject" @refresh="search()" />
    <DelayProjectDialog ref="delayProject" @refresh="search()" />
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "./Components/BSClassifySelector.vue";
import { downloadFile } from "@/helper/tool";
import NewProjectDialog from "./BSProjectDialog/NewProjectDialog.vue";
import StopProjectDialog from "./BSProjectDialog/StopProjectDialog.vue";
import PauseProjectDialog from "./BSProjectDialog/PauseProjectDialog.vue";
import DelayProjectDialog from "./BSProjectDialog/DelayProjectDialog.vue";
import moment from "moment";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    BSClassifySelector,
    NewProjectDialog,
    StopProjectDialog,
    PauseProjectDialog,
    DelayProjectDialog
  },
  data() {
    var pageType = 0; //主流项目
    if (location.pathname.indexOf("MyBSTRProjectManage") != -1) {
      pageType = 3; //我的支流
    } else if (location.pathname.indexOf("MyProjectManage") != -1) {
      pageType = 2; //我的项目
    } else if (location.pathname.indexOf("BSTRProjectManage") != -1) {
      pageType = 1; //支流项目
    }
    var queryStr =
      this.$route.query && this.$route.query.projectId
        ? this.$route.query.projectId
        : "";
    var applyDate = [
      moment(new Date().getTime() - 365 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    var flowType = "MAINSTREAM",
      tableColumnTitle = [
        "项目应完成时间",
        "项目实际完成时间",
        "项目总时长T1",
        "当前总时差T2-T1-T3"
      ];
    if (pageType == 1 || pageType == 3) {
      flowType = "TRIBUTARY";
      tableColumnTitle = [
        "支流应完成时间",
        "支流实际完成时间",
        "支流总时长T1",
        "当前总时差T2-T1"
      ];
    }
    const isPerson = pageType > 1 ? true : false;
    return {
      userId: this.$currentUser.currentUser().userId,
      allModels: [],
      curModel: "",
      curNode: "",
      tableData: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      loading: false,
      curClassifys: [],
      historyClassifys: [],
      orgClassify: [],
      trFlowList: [],
      belongTributary: "",
      userType: "",
      applyDate: applyDate,
      stepState: null,
      trStatus: null,
      postpone: null,
      // allTrStatus: [
      //   { key: "PROCESSING", value: "进行中" },
      //   { key: "TERMINATED", value: "终止" },
      //   { key: "COMPLETED", value: "完结" },
      //   { key: "PAUSE", value: "暂停" }
      // ],
      queryStr: queryStr,
      searchCurKeyWord: "",
      searchDesigner: "",
      searchKeyWordTwo: "",
      bpmStatusColor: {
        RUNNING: "#67C23A",
        TERMINATED: "#F56C6C",
        PAUSE: "#E6A23C",
        ENDED: "#909399"
      },
      bpmStatus: {
        RUNNING: "进行中",
        PAUSE: "暂停",
        TERMINATED: "终止",
        ENDED: "完结"
      },
      trStatusObj: {
        PROCESSING: "进行中",
        COMPLETED: "完结",
        TERMINATED: "终止",
        PAUSE: "暂停"
      },
      showType: 1,
      pageType: pageType,
      nodeList: [],
      attrNames: [],
      attrProps: [],
      flowType: flowType,
      tableColumnTitle: tableColumnTitle,
      selectionList: [],
      isPerson: isPerson
    };
  },
  computed: {
    isShowEndBtn() {
      return ["isAdmin", "asspbuildastoreAdmin"].indexOf(this.userType) != -1
        ? true
        : false;
    },
    allStatus() {
      let allList = [];
      for (var key in this.bpmStatus) {
        allList.push({ key: key, value: this.bpmStatus[key] });
      }
      return allList;
    },
    allTrStatus() {
      let allList = [];
      for (var key in this.trStatusObj) {
        allList.push({ key: key, value: this.trStatusObj[key] });
      }
      return allList;
    },
    allNodes() {
      if (!this.curModel) return this.nodeList;
      var allNodes = [],
        hasChoNode = [];
      if (this.flowType == "MAINSTREAM") {
        var curModel = this.curModel.split(",");
        var allModels = [];
        this.allModels.forEach(item => {
          if (curModel.indexOf(item.id) != -1 && item.nodes) {
            for (let key in item.nodes[0]) {
              let tar = item.nodes[0][key] || [];
              tar.forEach(obj => {
                if (hasChoNode.indexOf(obj.code) == -1) {
                  hasChoNode.push(obj.code);
                  allNodes.push(obj);
                }
              });
              break;
            }
          }
        });
      } else {
        if (!this.belongTributary) return this.nodeList;
        var tributarys = this.belongTributary.split(",");
        this.trFlowList.forEach(item => {
          if (tributarys.indexOf(item.key) != -1) {
            let tar = item.nodes || [];
            tar.forEach(obj => {
              if (hasChoNode.indexOf(obj.code) == -1) {
                hasChoNode.push(obj.code);
                allNodes.push(obj);
              }
            });
          }
        });
      }
      allNodes.sortList("code");
      return allNodes;
    }
  },
  watch: {
    businessOnlineId(nval, old) {
      this.curModel = "";
      this.getAllModels(nval);
      this.search(1);
    },
    curModel(nval, old) {
      this.curNode = "";
      if (this.flowType != "MAINSTREAM") this.getProjectFlowNodeList(nval);
    },
    tableData: {
      handler() {
        this.$nextTick(() => {
          this.$refs.mainTable.doLayout();
        });
      },
      deep: true
    },
    $route: {
      handler: function(val, oldVal) {
        var name = val && val.name ? val.name : "";
        var oldName = oldVal && oldVal.name ? oldVal.name : "";
        if (
          [
            "BSProjectManage",
            "BSTRProjectManage",
            "MyProjectManage",
            "MyBSTRProjectManage"
          ].indexOf(name) == this.pageType &&
          name != oldName
        ) {
          this.search();
        }
      },
      // 深度观察监听
      deep: true
    }
  },
  mounted() {
    var url =
      this.pageType == 0 || this.pageType == 2
        ? "ucenterDic/actionMainstreamNodeList"
        : "ucenterDic/actionTributaryNodeList";
    this.$store.dispatch(url).then(resp => {
      if (!resp || !resp.length) return;
      this.nodeList = resp.map(item => {
        return { code: item.value, name: item.value + item.label };
      });
    });
  },
  methods: {
    getAllModels(businessOnlineId) {
      if (!businessOnlineId) {
        this.allModels = [];
        return;
      }
      let queryFilter = {
        belongMarketClassify: businessOnlineId,
        versionType: "MASTER",
        draft: "NEGATIVE",
        flowType: this.flowType
      };
      req
        .post("${ssms}/projectTemplate/getTemplateFlowNodes", queryFilter)
        .then(res => {
          this.allModels =
            res && res.data && res.data.data && res.data.data.data
              ? res.data.data.data
              : [];
        });
    },
    getProjectFlowNodeList(projectTemplateId) {
      this.belongTributary = "";
      this.trFlowList = [];
      if (!projectTemplateId) return;
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .get("${ssms}/projectFlowNode/getByProjectTemplateId", {
          projectTemplateIds: projectTemplateId
        })
        .then(result => {
          const res = result.data;
          if (res.status) {
            var allFlowList = [];
            res.data.forEach(item => {
              item.tributary.forEach(tar => {
                for (let key in tar) {
                  allFlowList.push({
                    key: key,
                    value: key,
                    nodes: tar[key]
                  });
                }
              });
            });
            this.trFlowList = allFlowList;
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    search(resetPage) {
      if (!this.hasPower()) return;
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = this.getQuerys();
      this.attrNames = [];
      this.attrProps = [];
      req
        .post("${ssms}/projectInstance/pageFindByCriteria", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            var data = res.data.data.records || [];
            var attrList = [],
              attrProps = [];
            data.forEach(item => {
              if (item.flowCOList && item.flowCOList.length) {
                item.currentOwner = item.flowCOList[0].currentOwner;
                item.currentProgress = item.flowCOList[0].currentProgress;
                if (this.flowType == "TRIBUTARY") {
                  item.trStatus = item.flowCOList[0].status;
                }
                item.flowCOList.forEach(obj => {
                  if (obj.projectFlowType != this.flowType) return;
                  if (obj.nodeCOList && obj.nodeCOList.length) {
                    obj.nodeCOList.forEach(tar => {
                      if (tar.code == "MF100") return;
                      if (attrProps.indexOf(tar.code) == -1) {
                        attrProps.push(tar.code);
                        attrList.push({
                          prop: tar.code,
                          name: this.setTableColumnName(tar)
                        });
                      }
                      item[tar.code] = {
                        estimatedDurationDays: tar.estimatedDurationDays,
                        divideDays: tar.divideDays,
                        status: tar.status
                      };
                    });
                  }
                });
              }
            });
            attrList.sortList("prop");
            attrList.forEach(item => {
              this.attrProps.push(item.prop);
              this.attrNames.push(item.name);
            });
            this.tableData = data;
            this.pagination.page = res.data.data.current || 1;
            this.pagination.total = res.data.data.total || 0;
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
    setTableColumnName(tar) {
      if (this.curModel) return tar.name;
      var choItem = this.nodeList.find(item => {
        return item.code == tar.code;
      });
      return choItem ? choItem.name : tar.code;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出建店项目信息",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = this.getQuerys(1);
      req
        .post("${ssms}/projectInstance/export", params, "blob")
        .then(res => {
          downloadFile(res.data, "建店项目信息.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      var queryFilter = {
        belongMarketClassify: this.businessOnlineId,
        searchKeyWord: this.queryStr
      };
      if (
        this.businessOnlineId &&
        this.historyClassifys.length &&
        this.historyClassifys.indexOf(this.businessOnlineId) != -1
      ) {
        queryFilter.belongMarketClassifyHistory = this.businessOnlineId;
      }
      if (this.curModel) {
        queryFilter.templateIdList = this.curModel.split(",");
      }
      if (this.searchCurKeyWord) {
        queryFilter.searchCurKeyWord = this.searchCurKeyWord;
      }
      if (this.searchDesigner) {
        queryFilter.designerName = this.searchDesigner;
      }
      if (this.curNode) {
        queryFilter.flowNodeIdList = this.curNode.split(",");
      }
      if (this.pageType == 1 && this.searchKeyWordTwo) {
        queryFilter.searchKeyWordTwo = this.searchKeyWordTwo;
      }
      if (!isExport) {
        queryFilter.pageNo = this.pagination.page;
        queryFilter.pageSize = this.pagination.pageSize;
      }
      if (this.stepState) {
        queryFilter.statusList = this.stepState.split(",");
      }
      if (this.flowType == "TRIBUTARY") {
        if (this.belongTributary)
          queryFilter.belongTributary = this.belongTributary.split(",");
        queryFilter.trStatusList = this.trStatus
          ? this.trStatus.split(",")
          : ["PROCESSING", "COMPLETED", "TERMINATED", "PAUSE"];
      }
      if (this.isPerson) {
        queryFilter.userId = this.userId;
      } else if (this.userType == "asspDepartmentAdmin") {
        queryFilter.orgBelongClassifyId = this.orgClassify;
      }
      if (this.postpone === 0 || this.postpone === 1) {
        queryFilter.postpone = this.postpone;
      }
      queryFilter.flowType = this.flowType;
      if (this.applyDate && this.applyDate.length == 2) {
        queryFilter.createDt = [
          this.applyDate[0] + " 00:00:00",
          this.applyDate[1] + " 23:59:59"
        ];
      }
      // 商场账户的多传个orgNo
      if (
        this.$currentUser.currentUser().attributes.departmentType === "agent"
      ) {
        queryFilter.orgNo = this.$currentUser.currentUser().attributes.departmentNo;
        delete queryFilter.userId;
      }
      return queryFilter;
    },
    clickBatchEnd() {
      if (!this.selectionList.length) return;
      var that = this;
      this.$confirm("是否确认需要批量终止支流，终止后不可恢复!", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        that.hendleBatchEnd();
      });
    },
    hendleBatchEnd() {
      let projectInstanceId = [],
        flowId = [];
      this.selectionList.forEach(item => {
        projectInstanceId.push(item.id);
        flowId.push(item.flowCOList[0].id);
      });
      this.form = {
        projectInstanceId,
        description: "",
        approvalFile: "",
        flowId
      };
      this.fullscreenLoading = true;
      req
        .post("${ssms}/projectInstance/terminate", this.form)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("终止项目成功！");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    handleSelectionChange(val) {
      this.selectionList = val;
    },
    selectable(row, index) {
      return (
        this.pageType == 1 &&
        row.trStatus != "COMPLETED" &&
        row.trStatus != "TERMINATED"
      );
    },
    handleSizeChange(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      if (data && data.length) {
        var historyClassifys = [];
        data.forEach(item => {
          if (item.id) historyClassifys.push(item.orgBelongMarketClassify);
        });
        this.historyClassifys = historyClassifys;
      }
      this.curClassifys = data;
      this.orgClassify = orgClassify;
      this.userType = userType;
      if (isGetData) this.search(1);
    },
    projectDetail(row) {
      this.$router.push({
        path: `/BSProjectDetail/${row.projectTemplateId}/${row.id}/${row.orgId}`
      });
    },
    taskProgress(row) {
      var route = this.pageType != 2 ? "TaskProgressManage" : "MyTaskManage";
      this.$router.push({
        path: `/${route}?projectId=${row.number}`
      });
    },
    projectTimeOut(row) {
      this.$refs.pauseProject.openPage(row);
    },
    projectTimeIn(id) {
      var that = this;
      this.$confirm("是否恢复项目，恢复后项目周期将进行顺延。", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        that.hendleProjectTimeIn(id);
      });
    },
    hendleProjectTimeIn(id) {
      this.fullscreenLoading = true;
      req
        .post("${ssms}/projectInstance/recovery", { projectInstanceId: id })
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("恢复项目成功！");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    projectSuspend(row) {
      this.$refs.delayProject.openPage(row, this.pageType);
    },
    projectStop(row) {
      this.$refs.stopProject.openPage(row, this.pageType);
    },
    addProject(type) {
      if (type == 1) {
        this.$router.push({
          path: "/BSNewProject/bgldjcjjd",
          query: {}
        });
      } else this.$refs.newProject.openPage();
    }
  }
};
</script>

<style lang="scss" scoped>
.overDate {
  color: #d9001b;
}
.lessDate {
  color: #009900;
}
.blueColor {
  color: #09f;
}
.f-r {
  float: right;
}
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
