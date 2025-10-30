<template>
  <div v-if="appConfig.getData">
    <appForm
      ref="appForm"
      :statusId="appConfig.statusId"
      :statusCode="appConfig.statusCode"
      :dataId="appConfig.dataId"
      :viewDetail="appConfig.viewDetail"
      :isAdmin="appConfig.isAdmin"
      :viewDetailNeedBackBtn="true"
      :type="appConfig.type"
      :allAppInfo="allAppInfo"
      :taskDetail="taskDetail"
    >
      <template v-slot:bottom>
        <div class="taskRecord">
          <el-collapse v-model="collapseTaskRecord">
            <el-collapse-item name="1">
              <template slot="title">
                <span class="collapsetitle"></span>
                任务处理记录
              </template>
              <div style="padding: 0 30px;">
                <el-table ref="mainTable" :data="taskRecordData" :border="true">
                  <el-table-column property="index" width="50" :align="'center'" label="序号" />
                  <el-table-column property="owner" :align="'center'" label="任务责任人" />
                  <el-table-column property="creator1" :align="'center'" label="任务处理人" />
                  <el-table-column width="300" property="description" :align="'center'" label="处理说明" />
                  <el-table-column property="typeDesc" :align="'center'" label="处理事项" />
                  <el-table-column property="createDt" :align="'center'" label="操作时间" />
                  <el-table-column property="creator" :align="'center'" label="操作人" />
                </el-table>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
        <div class="proFlowCollapse">
          <el-collapse v-model="collapseProject">
            <el-collapse-item name="1">
              <template slot="title">
                <span class="collapsetitle"></span>
                项目节点进度图
              </template>
              <div v-if="mainStreamAppconfig.getData">
                <!--项目节点进度图组件-->
                <ProjectDetailStatusProcess
                  :flow-id="mainStreamAppconfig.flowId"
                  :progressChart="mainStreamAppconfig.progressChart"
                  @navigateTo="navigateTo"
                />
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
        <div class="tributary">
          <el-collapse v-model="tributaryCollapse">
            <el-collapse-item name="1">
              <template slot="title">
                <span class="collapsetitle"></span>
                项目支流节点进度图
              </template>
              <div style="padding: 0 30px;">
                <el-tabs v-model="tributaryActive" @tab-click="handleClick">
                  <el-tab-pane
                    v-for="item in tributaryList"
                    :label="item.name"
                    :name="item.id"
                  >
                    <div v-if="item.getData">
                      <el-collapse v-model="tributaryNodeCollapse">
                        <el-collapse-item :name="item.id">
                          <template slot="title">
                            <span class="collapsetitle"></span>
                            支流节点进度图
                          </template>
                          <div>
                            <ProjectDetailStatusProcess
                              ref="projectDetailStatusProcess"
                              :flow-id="item.id"
                              :progressChart="item.progressChart"
                              @navigateTo="navigateTo"
                            />
                          </div>
                        </el-collapse-item>
                      </el-collapse>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </template>
    </appForm>
    <div class="fixBtn">
      <div @click="scrollToTarget('taskRecord')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proProcess.png`" alt="" />
        <div>处理记录</div>
      </div>
      <div @click="scrollToTarget('proFlowCollapse')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proInfo.png`" alt="" />
        <div>项目进度</div>
      </div>
      <div @click="scrollToTarget('tributary')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/tributaryInfo.png`" alt="" />
        <div>支流进度</div>
      </div>
      <div @click="scrollToTarget()">
        <i class="toTopBtn el-icon-caret-top"></i>
      </div>
    </div>
  </div>
</template>

<script>
import appForm from "@/components/appConfig/appForm.vue";
import ProjectDetailStatusProcess from "@/components/assp/buildShopManage/ProjectDetailStatusProcess/ProjectDetailStatusProcess";
export default {
  name: "taskDetail",
  components: {
    appForm,
    ProjectDetailStatusProcess
  },
  data() {
    return {
      ossPath: "https://mtdsrestest.oppein.com",
      appConfig: {
        statusId: "",
        statusCode: "",
        dataId: "",
        viewDetail: true,
        isAdmin: false,
        getData: false,
        type: "" //  主流任务mainStreamTask、支流任务tributaryTask
      },
      collapseProject: "1",
      tributaryCollapse: "1",
      collapseTaskRecord: "1",
      tributaryNodeCollapse: "",
      tributaryActive: 0,
      projectFlow: {},
      taskRecordData: [],
      tributaryList: [],
      mainStreamAppconfig: {
        flowId: "",
        getData: false,
        name: "",
        progressChart: {}
      },
      allAppInfo: {},
      taskDetail: {}
    };
  },
  async mounted() {
    await this.getTaskDetail();
    await this.getTaskDetailStatusId();
    await this.getAllAppInfo();
    await this.getProjectDetail();
    await this.getProgressChart();
    this.getAppConfig();
    this.getTaskRecord();
  },
  methods: {
    getTaskDetail() {
      return new Promise((resolve, reject) => {
        this.$http
          .get("${ssms}/projectTask/get", {
            id: this.$route.params.id
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.taskDetail = res.data;
              this.$store.dispatch("ssms/saveTaskDetail", this.taskDetail);
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getTaskDetailStatusId() {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            window.context.portal +
              `/assp/commonFormAppStatus/v1/getJson?appId=${this.taskDetail.appId}`
          )
          .then(res => {
            if (res.data.success) {
              if (
                res.data.data &&
                res.data.data.statusList &&
                res.data.data.statusList.length
              ) {
                res.data.data.statusList.forEach(item => {
                  if (item.statusCode === this.taskDetail.taskLableCode) {
                    this.taskDetail.ajaxStatusId = item.id;
                  }
                });
                resolve(true);
              } else {
                reject(false);
              }
            } else {
              reject(false);
            }
          });
      });
    },
    getAllAppInfo() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectInstanceApp/pageFindByCriteria", {
            projectInstanceId: this.taskDetail.projectInstanceId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.allAppInfo = res.data.records[0];
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getAppConfig() {
      if (
        ["BSTaskDetailHandle", "BSTaskDetailTaskOrderHandle"].includes(
          this.$route.name
        )
      ) {
        this.appConfig.viewDetail = false;
      }
      if (this.$route.name === "BSTaskDetailRevise") {
        this.appConfig.isAdmin = true;
      }
      this.appConfig.dataId = this.$route.params.dataId;
      // 获取配置
      this.appConfig.statusId = this.taskDetail.ajaxStatusId;
      this.appConfig.statusCode = this.taskDetail.taskLableCode;
      if (this.taskDetail.projectFlowType === "MAINSTREAM") {
        this.appConfig.type = "mainStreamTask";
      } else {
        this.appConfig.type = "tributaryTask";
      }
      if (!this.appConfig.statusId || !this.appConfig.statusCode) {
        this.$message(`该任务的没有配置应用标签，请联系管理员`);
        return;
      }
      this.appConfig.getData = true;
      this.$nextTick(() => {
        this.$refs.appForm.showForm();
      });
    },
    getTaskRecord() {
      let pageBean = {
        pageNo: 1,
        pageSize: 500,
        businessId: this.$route.params.id
      };
      this.$http
        .post("${ssms}/ProjectOperationLog/queryLog", pageBean)
        .then(response => {
          var taskRecordData = (
            response &&
            response.data &&
            response.data.data &&
            response.data.data.records
          ) ? response.data.data.records : [];
          var recordLength = taskRecordData.length;
          taskRecordData.forEach((item, index) => {
            item.creator1 = item.type == "TASK_COMPLETE" ? item.creator : "";
            item.index = recordLength - index;
          });
          this.taskRecordData = taskRecordData;
        });
    },
    navigateTo(data) {},
    handleClick(tab, event) {
      this.tributaryNodeCollapse = this.tributaryList[tab.index].id;
      this.$refs.projectDetailStatusProcess[tab.index].initStatusItemElWidth();
    },
    getProjectDetail() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectInstance/projectDetail", {
            projectInstanceId: this.taskDetail.projectInstanceId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.projectFlow = res.data.records[0];
              let mainStreamObj = {};
              this.tributaryList = [];
              this.projectFlow.flowCOList.forEach(item => {
                if (item.projectFlowType === "MAINSTREAM") {
                  mainStreamObj = item;
                } else {
                  this.tributaryList.push(item);
                }
              });
              this.mainStreamAppconfig.name = mainStreamObj.name;
              this.mainStreamAppconfig.flowId = mainStreamObj.id;
              if (this.tributaryList.length) {
                this.tributaryActive = this.tributaryList[0].id;
                this.tributaryNodeCollapse = this.tributaryList[0].id;
              }
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getProgressChart() {
      return new Promise((resolve, reject) => {
        let flowId = [];
        if (this.projectFlow.flowCOList && this.projectFlow.flowCOList.length) {
          this.projectFlow.flowCOList.forEach(item => {
            flowId.push(item.id);
          });
        } else {
          reject(false);
        }
        this.$http
          .post("${ssms}/projectFlow/progressChart", {
            flowIds: flowId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              res.data.forEach(item => {
                if (item.id === this.mainStreamAppconfig.flowId) {
                  this.mainStreamAppconfig.progressChart = item;
                  this.mainStreamAppconfig.getData = true;
                }
                if (this.tributaryList.length) {
                  this.tributaryList.forEach((it, idx) => {
                    if (it.id === item.id) {
                      it.progressChart = item;
                      it.getData = true;
                    }
                  });
                }
              });
              resolve(true);
            } else {
              reject(false);
            }
          });
        resolve(true);
      });
    },
    scrollToTarget(type) {
      let scrollTop = 0;
      if (type) {
        scrollTop = document.getElementsByClassName(type)[0].offsetTop - 79;
      }
      this.$refs.appForm.handleScroll(scrollTop);
    }
  }
};
</script>

<style lang="scss" scoped>
  .fixBtn {
    position: absolute;
    right: 80px;
    bottom: 50px;
    box-shadow: 0px 0px 10px rgb(0 0 0 / 35%);
    border-radius: 99px;
    background-color: #fff;
    padding: 20px 10px 10px 10px;
    text-align: center;
    z-index: 100;
    .scrollBox {
      border-bottom: 1px solid #eee;
      padding: 10px 0;
      img {
        width: 40px;
      }
    }
    .toTopBtn {
      font-size: 30px;
    }
  }
  </style>
