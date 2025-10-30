<template>
  <div class="appProjectDetail">
    <HeaderBar><span slot="title">项目详情</span></HeaderBar>
    <div class="projectDetailBox">
      <div class="projectName">{{ $route.params.name }}</div>
      <div class="mainStream" v-if="mainStreamAppconfig.getData">
        <el-collapse v-model="mainStreamCollapse">
          <el-collapse-item name="1">
            <template slot="title">
              <span class="collapsetitle"></span>
              <span class="collapseName op-nowrap"
                >主流名：{{ mainStreamAppconfig.name }}</span
              >
            </template>
            <div style="padding: 0 10px">
              <div class="proFlowCollapse">
                <el-collapse v-model="collapseProject">
                  <el-collapse-item name="1">
                    <template slot="title">
                      <span class="collapsetitle"></span>
                      <span class="collapseName">项目节点进度图</span>
                    </template>
                    <div>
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
              <div class="mainStreamForm">
                <appForm
                  ref="zlProjectAppConfig"
                  :viewDetail="mainStreamAppconfig.viewDetail"
                  :noSetScrollHeight="true"
                  type="mainStreamProject"
                  :projectDetail="projectFlow"
                  :allAppInfo="allAppInfo"
                  :formAndBo="mainStreamAppconfig.formAndBo"
                ></appForm>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
      <div class="tributary">
        <div class="tributaryTab">
          <div
            v-for="(item, index) in tributaryList"
            :label="item.name"
            :name="item.key"
          >
            <el-collapse v-model="index" v-if="item.getData">
              <el-collapse-item :name="index">
                <template slot="title">
                  <span class="collapsetitle"></span>
                  <span class="collapseName op-nowrap"
                    >支流名：{{ item.name }}</span
                  >
                </template>
                <div style="padding: 0 10px">
                  <el-collapse v-model="item.id">
                    <el-collapse-item :name="item.id">
                      <template slot="title">
                        <span class="collapsetitle"></span>
                        <span class="collapseName">支流节点进度图</span>
                      </template>
                      <div>
                        <ProjectDetailStatusProcess
                          :flow-id="item.id"
                          :progressChart="item.progressChart"
                          @navigateTo="navigateTo"
                        />
                      </div>
                    </el-collapse-item>
                  </el-collapse>
                  <div>
                    <appForm
                      ref="zlProjectAppConfig1"
                      :statusId="item.statusId"
                      :statusCode="item.statusCode"
                      :viewDetail="true"
                      :flowId="item.id"
                      :noSetScrollHeight="true"
                      type="tributaryProject"
                      :allAppInfo="allAppInfo"
                      :formAndBo="item.formAndBo"
                      :tributaryTaskData="tributaryTaskData"
                    ></appForm>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </div>
    </div>
    <div class="fixBtn">
      <div class="fixContent">
        <div @click="scrollToTarget('proProcess')" class="scrollBox">
          <img :src="`${uatOssPath}/ASSP/SSMS/proProcess.png`" alt="" />
          <div>项目进度</div>
        </div>
        <div @click="scrollToTarget('proInfo')" class="scrollBox">
          <img :src="`${uatOssPath}/ASSP/SSMS/proInfo.png`" alt="" />
          <div>项目信息</div>
        </div>
        <div @click="scrollToTarget('tributaryInfo')" class="scrollBox">
          <img :src="`${uatOssPath}/ASSP/SSMS/tributaryInfo.png`" alt="" />
          <div>支流信息</div>
        </div>
      </div>
      <div @click="openFixBtn">
        <i
          class="toTopBtn"
          :class="{
            'el-icon-caret-top': !fixBottom,
            'el-icon-caret-bottom': fixBottom
          }"
        ></i>
      </div>
    </div>
  </div>
</template>

<script>
import utils from "@/utils.js";
import appForm from "@/components/appConfig/appForm.vue";
import ProjectDetailStatusProcess from "@/components/appConfig/ProjectDetailStatusProcess/ProjectDetailStatusProcess.vue";
export default {
  name: "projectDetail",
  components: {
    appForm,
    ProjectDetailStatusProcess
  },
  data() {
    return {
      uatOssPath: "https://mtdsrestest.oppein.com",
      collapseProject: "1",
      projectFlow: {},
      mainStreamAppconfig: {
        viewDetail: true,
        flowId: "",
        getData: false,
        name: "",
        progressChart: {}
      },
      mainStreamCollapse: "1",
      tributaryCollapse: "1",
      tributaryActive: "",
      tributaryProjectDetailStatusId: [],
      tributaryNodeCollapse: "",
      tributaryList: [],
      allAppInfo: {},
      mainStreamForm: {},
      tributaryForm: {},
      tributaryTaskData: {},
      fixBottom: true
    };
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    }
  },
  async mounted() {
    let loading = this.$loading({
      lock: true,
      text: "加载中...",
      spinner: "el-icon-loading",
      background: "rgba(0, 0, 0, 0.7)"
    });
    await this.getAllAppInfo();
    await this.getMainStreamTributaryForm();
    await this.getTributaryProjectDetailStatusId();
    await this.getProjectDetail();
    if (this.tributaryList.length) await this.getTributaryTaskData();
    await this.getProgressChart();
    loading.close();
  },
  methods: {
    openFixBtn() {
      if (this.fixBottom) {
        $(".fixContent").hide({ duration: 100 });
      } else {
        $(".fixContent").show({ duration: 100 });
      }
      this.fixBottom = !this.fixBottom;
    },
    getTributaryTaskData() {
      return new Promise(resolve => {
        const tributaryFlowId = [];
        this.tributaryList.forEach(item => {
          tributaryFlowId.push(item.id);
        });
        this.$http
          .post(
            window.context.portal + `/assp/commonFormAppRel/v1/getFormAndBO`,
            {
              id: this.allAppInfo.sideTaskId,
              pcForm: false,
              dataId: tributaryFlowId.join(","),
              appVersion: this.allAppInfo.sideTaskVersion,
              type: "getTributaryInfo"
            }
          )
          .then(res => {
            if (res.data.status) {
              this.tributaryTaskData =
                res.data.data[this.allAppInfo.sideTaskId].data;
            }
            resolve(true);
          });
      });
    },
    getMainStreamTributaryForm() {
      return new Promise(resolve => {
        this.$http
          .post(
            window.context.portal + `/assp/commonFormAppRel/v1/getFormAndBO`,
            {
              id: `${this.allAppInfo.mainDetailId},${this.allAppInfo.sideDetailId}`,
              appVersion: this.allAppInfo.mainDetailVersion,
              pcForm: false
            }
          )
          .then(res => {
            const mainStreamForm = res.data.data[this.allAppInfo.mainDetailId];
            const mainDetailId = this.allAppInfo.mainDetailId;
            this.mainStreamForm[mainDetailId] = mainStreamForm;
            const tributaryForm = res.data.data[this.allAppInfo.sideDetailId];
            const sideDetailId = this.allAppInfo.sideDetailId;
            this.tributaryForm[sideDetailId] = tributaryForm;
            resolve(true);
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
                  this.mainStreamAppconfig.formAndBo = this.mainStreamForm;
                  this.mainStreamAppconfig.getData = true;
                  this.$nextTick(() => {
                    this.$refs.zlProjectAppConfig.showForm();
                  });
                }
                if (this.tributaryList.length) {
                  this.tributaryList.forEach((it, idx) => {
                    if (it.id === item.id) {
                      it.progressChart = item;
                      const tributaryForm = utils.deepClone(this.tributaryForm);
                      it.formAndBo = tributaryForm;
                      it.getData = true;
                      this.$nextTick(() => {
                        this.$refs.zlProjectAppConfig1[idx].showForm();
                      });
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
      if (type === "proInfo") {
        scrollTop =
          document.getElementsByClassName("mainStreamForm")[0].offsetTop - 46;
      } else if (type === "tributaryInfo") {
        scrollTop =
          document.getElementsByClassName("tributary")[0].offsetTop - 46;
      }
      $(".projectDetailBox").animate({ scrollTop: scrollTop }, 100);
    },
    getAllAppInfo() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectInstanceApp/pageFindByCriteria", {
            projectInstanceId: this.$route.params.instId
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
    getTributaryProjectDetailStatusId() {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            window.context.portal +
              `/assp/commonFormAppStatus/v1/getJson?appId=${this.allAppInfo.sideDetailId}`
          )
          .then(res => {
            if (res.data.success) {
              this.tributaryProjectDetailStatusId = res.data.data.statusList;
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getProjectDetail() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectInstance/projectDetail", {
            projectInstanceId: this.$route.params.instId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.projectFlow = res.data.records[0];
              this.$store.dispatch("ssms/saveProjectDetail", this.projectFlow);
              let mainStreamObj = {};
              this.tributaryList = [];
              this.projectFlow.flowCOList.forEach(item => {
                if (item.projectFlowType === "MAINSTREAM") {
                  mainStreamObj = item;
                } else {
                  this.tributaryList.push(item);
                }
              });
              this.setMainStreamAppconfig(mainStreamObj);
              if (this.tributaryList.length) {
                this.tributaryActive = this.tributaryList[0].id;
                this.tributaryNodeCollapse = this.tributaryList[0].id;
                this.tributaryList.forEach((item, index) => {
                  this.setTributaryAppconfig(index);
                });
              }
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    setMainStreamAppconfig(data) {
      this.mainStreamAppconfig.name = data.name;
      this.mainStreamAppconfig.flowId = data.id;
    },
    setTributaryAppconfig(idx) {
      this.getAllStatusId(idx);
    },
    formTaskGetProjectStatusId(code) {
      let statusId = "";
      this.tributaryProjectDetailStatusId.forEach(item => {
        if (item.statusCode === code) {
          statusId = item.id;
        }
      });
      return statusId;
    },
    getAllStatusId(idx) {
      let allStatusId = [];
      let allStatusCode = [];
      this.tributaryList.forEach((tributary, index) => {
        if (idx === index) {
          tributary.nodeCOList.forEach(node => {
            node.taskCOList.forEach(task => {
              allStatusId.push(
                this.formTaskGetProjectStatusId(task.taskLableCode)
              );
              allStatusCode.push(task.taskLableCode);
            });
          });
        }
      });
      allStatusId = Array.from(new Set(allStatusId));
      allStatusCode = Array.from(new Set(allStatusCode));
      this.tributaryList[idx].statusId = allStatusId;
      this.tributaryList[idx].statusCode = allStatusCode;
    },
    navigateTo(data) {
      let handleAuth = false;
      const projectTaskProcessBizIdList =
        data.projectTaskProcessBizId && data.projectTaskProcessBizId.split(",");
      let option1 = data.status === "未处理";
      let option2 =
        projectTaskProcessBizIdList &&
        projectTaskProcessBizIdList.includes(this.userInfo.userId);
      let option3 =
        (data.projectFlowType === "MAINSTREAM" &&
          !["PAUSE", "TERMINATED"].includes(data.instanceStatus)) ||
        (data.projectFlowType === "TRIBUTARY" &&
          !["TERMINATED"].includes(data.flowStatus) &&
          !["PAUSE", "TERMINATED"].includes(data.instanceStatus));
      if (option1 && option2 && option3) {
        handleAuth = true;
      }
      let routerName = "appTaskDetailView";
      let dataId = data.projectInstanceId;
      if (data.projectFlowType === "TRIBUTARY") {
        dataId = data.projectFlowId;
      }
      let queryId = data.id;
      if (handleAuth) {
        routerName = "appTaskDetailHandle";
      }
      this.$router.push(`/${routerName}/${queryId}/${dataId}`);
    }
  }
};
</script>

<style lang="scss" scoped>
.appProjectDetail {
  .projectDetailBox {
    height: calc(100vh - 46px);
    overflow-x: hidden;
    overflow-y: scroll;
    .projectName {
      text-align: center;
      font-weight: bold;
      background-color: #eee;
      padding: 8px 10px;
      margin: 5px 10px 0 10px;
    }
    .collapseName {
      font-size: 14px;
      font-weight: bold;
    }
  }
  .fixBtn {
    position: absolute;
    right: 5px;
    bottom: 50px;
    box-shadow: 0px 0px 10px rgb(0 0 0 / 35%);
    border-radius: 99px;
    background-color: #fff;
    padding: 10px 10px 10px 10px;
    text-align: center;
    z-index: 100;
    .fixContent {
      z-index: 99;
    }
    .scrollBox {
      border-bottom: 1px solid #eee;
      padding: 10px 0;
      img {
        width: 40px;
      }
    }
    .toTopBtn {
      font-size: 30px;
      z-index: 100;
    }
  }
}
</style>
