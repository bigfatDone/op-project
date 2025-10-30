<template>
  <div class="projectDetail">
    <div class="formBox" ref="formBox">
      <div class="mainStream" v-if="mainStreamAppconfig.getData">
        <el-collapse v-model="mainStreamCollapse">
          <el-collapse-item name="1">
            <template slot="title">
              <span class="collapsetitle"></span>
              <span class="collapseName"
                >主流信息：{{ mainStreamAppconfig.name }}</span
              >
            </template>
            <div style="padding: 0 10px">
              <div class="proFlowCollapse">
                <el-collapse v-model="collapseProject">
                  <el-collapse-item name="1">
                    <template slot="title">
                      <span class="collapsetitle"></span>
                      项目节点进度图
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
                  :projectDetail="projectFlow"
                  type="mainStreamProject"
                  :allAppInfo="allAppInfo"
                  :formAndBo="mainStreamAppconfig.formAndBo"
                  :tagIndex="isEditPage ? 1 : 0"
                ></appForm>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
      <div class="tributary">
        <el-collapse v-model="tributaryCollapse">
          <el-collapse-item name="1">
            <template slot="title">
              <span class="collapsetitle"></span>
              支流信息
            </template>
            <div class="tributaryTab">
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
                </el-tab-pane>
              </el-tabs>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
    <div class="formBtn">
      <el-button v-if="isEditPage" type="primary" @click="saveProjectData"
        >保存</el-button
      >
      <el-button type="primary" @click="$router.go(-1)">返回</el-button>
    </div>
    <div class="fixBtn">
      <div @click="scrollToTarget('proProcess')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proProcess.png`" alt="" />
        <div>项目进度</div>
      </div>
      <div @click="scrollToTarget('proInfo')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proInfo.png`" alt="" />
        <div>项目信息</div>
      </div>
      <div @click="scrollToTarget('tributaryInfo')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/tributaryInfo.png`" alt="" />
        <div>支流信息</div>
      </div>
      <div @click="scrollToTarget('top')">
        <i class="toTopBtn el-icon-caret-top"></i>
      </div>
    </div>
  </div>
</template>

<script>
import utils from "@/utils.js";
import appForm from "@/components/appConfig/appForm.vue";
import ProjectDetailStatusProcess from "@/components/assp/buildShopManage/ProjectDetailStatusProcess/ProjectDetailStatusProcess";
import req from "@/request";
export default {
  name: "projectDetail",
  components: {
    appForm,
    ProjectDetailStatusProcess
  },
  data() {
    return {
      ossPath: "https://mtdsrestest.oppein.com",
      mainStreamCollapse: "1",
      collapseProject: "1",
      projectFlow: {},
      mainStreamAppconfig: {
        viewDetail: true,
        flowId: "",
        getData: false,
        name: "",
        progressChart: {}
      },
      tributaryCollapse: "1",
      tributaryActive: "",
      tributaryProjectDetailStatusId: [],
      tributaryNodeCollapse: "",
      tributaryList: [],
      allAppInfo: {},
      mainStreamForm: {},
      tributaryForm: {},
      tributaryTaskData: {}
    };
  },
  async mounted() {
    let loading = this.$loading({
      lock: true,
      text: "加载中...",
      spinner: "el-icon-loading",
      background: "rgba(0, 0, 0, 0.7)"
    });
    await this.getAllAppInfo();
    // await this.getMainStreamForm();
    // await this.getTributaryForm();
    await this.getMainStreamTributaryForm();
    await this.getTributaryProjectDetailStatusId();
    await this.getProjectDetail();
    if (this.tributaryList.length) await this.getTributaryTaskData();
    await this.getProgressChart();
    loading.close();
    this.$nextTick(() => {
      this.$refs.formBox.style.height = `calc(100vh - ${this.$refs.formBox.offsetTop}px - 60px)`;
    });
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    },
    isEditPage() {
      return this.$route.name === "editBSProjectDetail";
    }
  },
  methods: {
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
              pcForm: true,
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
    getMainStreamForm() {
      return new Promise(resolve => {
        this.$http
          .post(
            window.context.portal + `/assp/commonFormAppRel/v1/getFormAndBO`,
            {
              dataId: this.$route.params.instId,
              id: `${this.allAppInfo.mainDetailId}`,
              appVersion: this.allAppInfo.mainDetailVersion,
              pcForm: true
            }
          )
          .then(res => {
            const mainStreamForm = res.data.data[this.allAppInfo.mainDetailId];
            const mainDetailId = this.allAppInfo.mainDetailId;
            this.mainStreamForm[mainDetailId] = mainStreamForm;
            // const tributaryForm = res.data.data[this.allAppInfo.sideDetailId];
            // const sideDetailId = this.allAppInfo.sideDetailId;
            // this.tributaryForm[sideDetailId] = tributaryForm;
            resolve(true);
          });
      });
    },
    getTributaryForm() {
      return new Promise(resolve => {
        this.$http
          .post(
            window.context.portal + `/assp/commonFormAppRel/v1/getFormAndBO`,
            {
              id: this.allAppInfo.sideDetailId,
              appVersion: this.allAppInfo.sideDetailVersion,
              pcForm: true
            }
          )
          .then(res => {
            const tributaryForm = res.data.data[this.allAppInfo.sideDetailId];
            const sideDetailId = this.allAppInfo.sideDetailId;
            this.tributaryForm[sideDetailId] = tributaryForm;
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
              pcForm: true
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
          document.getElementsByClassName("mainStreamForm")[0].offsetTop - 79;
      } else if (type === "tributaryInfo") {
        scrollTop =
          document.getElementsByClassName("tributary")[0].offsetTop - 79;
      }
      $(".formBox").animate({ scrollTop: scrollTop }, 100);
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
    handleClick(tab, event) {
      this.tributaryNodeCollapse = this.tributaryList[tab.index].id;
      this.$refs.projectDetailStatusProcess[tab.index].initStatusItemElWidth();
    },
    navigateTo(data) {
      let handleAuth = false;
      const projectTaskProcessBizIdList =
        data.projectTaskProcessBizId && data.projectTaskProcessBizId.split(",");
      // 1、其他：有责任人且主流：未处理、非暂停终止，支流：未处理、非终止
      // 整合：未处理 && 有责任人 && （主流非暂停终止 || 支流非终止&&主流非暂停终止）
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
      let routerName = "BSTaskDetailView";
      let dataId = data.projectInstanceId;
      if (data.projectFlowType === "TRIBUTARY") {
        dataId = data.projectFlowId;
      }
      let queryId = data.id;
      if (handleAuth) {
        routerName = "BSTaskDetailHandle";
      }
      this.$router.push(`/${routerName}/${queryId}/${dataId}`);
    },
    saveProjectData() {
      const boData = this.$refs.zlProjectAppConfig.onlineForm.data;
      let ajaxParams = {};
      ajaxParams.id = this.projectFlow.shopInfoId;
      ajaxParams.projectInstanceId = this.projectFlow.id;
      ajaxParams.designerName = boData.dmjbxx.designer_name; // 设计师姓名
      ajaxParams.designerType = boData.dmjbxx.designer_type; // 设计师类别
      ajaxParams.shopName = boData.dmjbxx.shop_name; // 店面名称
      ajaxParams.shopCategory = boData.dmjbxx.shop_category; // 装修品类
      ajaxParams.changeType = boData.dmjbxx.change_type; // 整改类型
      ajaxParams.changeMode = boData.dmjbxx.change_mode; // 整改模式
      ajaxParams.shopType = boData.dmjbxx.shop_type; // 店面类型
      ajaxParams.province = boData.dmjbxx.province; // 省份
      ajaxParams.marketPerson = boData.dmjbxx.market_person; // 商场负责人
      ajaxParams.marketMobile = boData.dmjbxx.market_mobile; // 商场联系电话
      ajaxParams.shopTotalArea = boData.dmjbxx.shop_total_area; // 店面总面积
      req
        .post("${ssms}/projectInstance/updateShopInfo", ajaxParams)
        .then(res => {
          if (res.data.status) {
            this.$message.success("保存成功");
            this.$router.go(-1);
          }
        });
    }
  }
};
</script>

<style lang="scss" scoped>
.projectDetail {
  .formBox {
    overflow-x: hidden;
    overflow-y: scroll;
    .mainStream {
      .proFlowCollapse {
        .collapsetitle {
          border-left: 3px solid var(--primary-color);
          font-weight: bold;
          font-size: 14px;
          padding-left: 10px;
          color: #666;
          height: 15px;
        }
      }
    }
    .tributary {
      .tributaryTab {
        padding: 0 30px;
      }
    }
  }
  .formBtn {
    height: 60px;
    line-height: 60px;
    text-align: center;
  }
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
}
</style>
<style lang="stylus">
.el-collapse-item__wrap {
  border-bottom: unset !important;
}
  .el-main {
    padding 0px !important;
  }
</style>
