<template>
  <div class="djServicePopup">
    <van-popup
      v-model="toDjPopupStatus"
      round
      position="bottom"
      :style="{ height: '70vh' }"
      @closed="changeShowAll"
    >
      <div class="djPopup">
        <div class="djPopupList">
          <div
            v-for="(item, index) in djPopupArr"
            :key="index"
            class="popupItem"
            v-if="item.projectArr.length"
          >
            <div class="title" v-if="item.title">{{ item.title }}</div>
            <div class="msg" v-if="item.msg">
              <span><i class="el-icon-info"></i> 温馨提示：</span
              ><span>{{ item.msg }}</span>
            </div>
            <div class="projectList">
              <div
                v-for="(it, idx) in item.projectArr"
                v-if="idx < 10 || item.showAll"
                :key="idx"
                class="projectItem op-nowrap"
                :class="{ projectItemActive: currentProjectItem.id === it.id }"
                @click="selectProject(it)"
              >
                <span class="projectName op-nowrap">{{ it.name }}</span>
              </div>
              <div
                class="projectItem op-nowrap"
                v-if="
                  !item.showAll &&
                    item.projectArr &&
                    item.projectArr.length > 10
                "
              >
                <span class="projectName op-nowrap" @click="item.showAll = true"
                  >更多项目</span
                >
              </div>
            </div>
          </div>
        </div>
        <div class="popupBtn">
          <van-button class="closeBtn" @click="toDjPopupStatus = false"
            >取消</van-button
          >
          <van-button
            :disabled="!Boolean(currentProjectItem.id)"
            class="toDjBtn"
            @click="startDj()"
            >发起点将</van-button
          >
        </div>
      </div>
    </van-popup>
    <van-popup v-model="djsServicePopup" round position="bottom">
      <div class="djPopup">
        <div class="djPopupList" :style="{ backgroundColor: '#fff' }">
          <div class="projectList">
            <div
              :style="{
                fontWeight: 'bold',
                padding: '20px'
              }"
            >
              选择点将类型:
            </div>
            <van-row type="flex" class="content">
              <van-col
                span="10"
                v-for="(item, index) in serviceSeleList"
                :key="index"
                :offset="index % 2 === 0 ? 1 : 2"
              >
                <div
                  :class="[
                    'default',
                    'ellipsis',
                    { 'is-select': index === djsTypeIndex }
                  ]"
                  @click="selectDiType(index)"
                >
                  {{ djTypes[item.djType] }}
                </div>
              </van-col>
            </van-row>
          </div>
        </div>
        <div class="popupBtn">
          <van-button class="closeBtn" @click="djsServicePopup = false"
            >取消</van-button
          >
          <van-button
            :disabled="djsTypeIndex == -1"
            class="toDjBtn"
            @click="startServiceDj()"
            >发起点将</van-button
          >
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script>
import req from "@/request.js";
import Vue from "vue";
import srcUtils from "@/utils.js";
import { mapState } from "vuex";
import { Popup, Toast } from "vant";
import portal from "@/api/portal.js";
Vue.use(Popup);
Vue.use(Toast);
export default {
  name: "djServicePopup",
  data() {
    return {
      ossPath: window.context.oss,
      portal: req.getContext().portal,
      toDjPopupStatus: false,
      djPopupArr: [
        {
          flowKey: "cxfzbhsf",
          title: "后收费服务项目",
          projectArr: [],
          showAll: false
        },
        {
          flowKey: "cxfzbxsf",
          title: "先收费服务项目",
          msg: "先收费项目仅供参观，实际将以管理员指派为准",
          projectArr: [],
          showAll: false
        },
        {
          flowKey: "jtnbdj",
          projectArr: [],
          showAll: false
        }
      ],
      currentProjectItem: {},
      currentDjs: {},
      brandCategorys: {
        "OP-ZZAO": {
          brand: "",
          category: "",
          name: "欧派-制造事业部"
        },
        "OP-YG0": {
          brand: "brand_oppein",
          category: "category_yigui",
          name: "欧派-衣柜"
        },
        "OP-CG0": {
          brand: "brand_oppein",
          category: "category_chugui",
          name: "欧派-橱柜"
        },
        "OB-OBL1": {
          brand: "brand_oboli",
          category: "",
          name: "欧派-欧铂丽"
        },
        "OP-DJG1": {
          brand: "",
          category: "",
          name: "整装大家居"
        },
        "OP-MM0": {
          brand: "brand_oboni",
          category: "category_mumen",
          name: "欧铂尼-木门"
        },
        "OP-WY0": {
          brand: "brand_oppein",
          category: "category_weiyu",
          name: "欧派-卫浴"
        },
        "OP-CXFZ0": {
          brand: "",
          category: "",
          name: "欧派-创新发展"
        },
        "OP-YXZNBM": {
          brand: "",
          category: "",
          name: "欧派-营销职能"
        },
        "OP-RZ0": {
          brand: "brand_oppein",
          category: "category_qiangshi",
          name: "欧派-软装"
        },
        "OP-JSMC0": {
          brand: "brand_oppein",
          category: "category_jinshumenchuang",
          name: "欧铂尼-金属门窗"
        }
      },
      dicDjTypeList: [],
      isOppein: false,
      djsServicePopup: false,
      djsTypeIndex: -1,
      serviceSeleList: [],
      djTypes: {}
    };
  },
  props: {
    projectDetail: {
      type: Object,
      default() {
        return {};
      }
    },
    djTypeGetFlowId: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  },
  mounted() {
    const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
    if (userInfo && userInfo.attributes && userInfo.attributes.departmentNo) {
      const isOppeinArr = ["oppein.com", "mtds.oppein.com"];
      if (
        isOppeinArr.includes(userInfo.attributes.departmentNo.toLowerCase())
      ) {
        this.isOppein = true;
      }
    }
    this.getDicDjTypeList();
  },
  methods: {
    startServiceDj() {
      if (this.djsTypeIndex == -1) return;
      this.djsServicePopup = false;
      let choData = this.serviceSeleList[this.djsTypeIndex];
      choData.classifyCode = choData.businessLineId;
      this.currentProjectItem = choData;
      this.startDj();
    },
    selectDiType(index) {
      this.djsTypeIndex = index;
    },
    getDicDjTypeList() {
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.dicDjTypeList = res["djlx"];
        this.djTypes = {};
        this.dicDjTypeList.forEach(item => {
          this.djTypes[item.key] = item.name;
        });
      });
    },
    changeShowAll() {
      this.djPopupArr.forEach(item => {
        item.showAll = false;
      });
    },
    getflowObj(item) {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: item.classifyCode,
            djType: item.djType
          })
          .then(res => {
            if (res.data.status && res.data.data && res.data.data[0]) {
              resolve(res.data.data[0]);
            } else {
              this.$toast("当前点将类型关联的流程未配置");
              reject(false);
            }
          });
        // const brandCategory = this.brandCategorys[item.classifyCode];
        // let params =
        //   "?orgBelongMarketClassify=" +
        //   item.classifyCode +
        //   "&brand=" +
        //   brandCategory.brand +
        //   "&category=" +
        //   brandCategory.category +
        //   "&djType=" +
        //   item.djType;
        // this.$loading({ fullscreen: true });
        // this.$http
        //   .get(
        //     "${portal}/assp/flowSelect/v1/getByOrgBelongMarketClassifyAndBrandCategoryAndDjType" +
        //       params
        //   )
        //   .then(res => {
        //     this.$loading().close();
        //     if (res.data.state && res.data.value) {
        //       resolve(res.data.value);
        //     } else {
        //       this.$toast("当前点将类型关联的流程未配置");
        //       reject(false);
        //     }
        //   });
      });
    },
    canStartFlow() {
      if (!this.currentDjs) return;
      var djsServiceInfoList = this.currentDjs.djsServiceInfoList || [];
      if (!djsServiceInfoList.length) return true;
      if (
        djsServiceInfoList.length == 1 &&
        djsServiceInfoList[0].canStartFlow != "1"
      ) {
        Toast("该点将师不可选择，请联系管理员！");
        return true;
      }
      if (
        !this.currentProjectItem ||
        !this.currentProjectItem.djType ||
        !this.currentProjectItem.classifyCode
      )
        return;
      var djType = this.currentProjectItem.djType,
        classifyCode = this.currentProjectItem.classifyCode;
      for (let i = 0; i < djsServiceInfoList.length; i++) {
        if (
          djType == djsServiceInfoList[i].djType &&
          djsServiceInfoList[i].businessLineId == classifyCode
        ) {
          if (djsServiceInfoList[i].canStartFlow != 1) {
            Toast("该点将师不可选择，请联系管理员！");
            return true;
          }
          return;
        }
      }
    },
    async startDj() {
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (
        this.currentProjectItem.classifyCode == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(this.currentProjectItem.djType)
      ) {
        if (await portal.hasFlowByNodeId(user.attributes.departmentNo)) {
          this.$alert(
            "您有在途的欧派营销第二事业部项目制点将流程在第三节点未通过，不可发起点将！请联系商场管理员！",
            "提示",
            {
              confirmButtonText: "确定",
              showClose: false
            }
          );
          return false;
        }
      }
      // const routerObjectStorage = JSON.parse(
      //   Base64.decode(
      //     decodeURIComponent(sessionStorage.getItem("routerObjectStorage"))
      //   )
      // );
      // 关系维护改成读接口
      let currentFlowObj = await this.getflowObj(this.currentProjectItem);
      // 创新四个流程点将类型一样的不能通过接口获取,其他读关系维护
      if (this.currentProjectItem.classifyCode !== "OP-CXFZ0") {
        this.currentProjectItem.flowDefId = currentFlowObj.flowDefId;
        if (this.canStartFlow()) return;
      }
      // 是否跨区点将
      queryOb["whetherCrossRegional"] = currentFlowObj.whetherCrossRegional;
      //是否重叠点将
      queryOb["whetherOverlap"] = currentFlowObj.whetherOverlap;
      queryOb["user"] = user;
      queryOb["djs"] = this.currentDjs;
      const selectDjType = await this.getSelectDjType(
        this.currentProjectItem.djType
      );
      queryOb["djType"] = selectDjType;
      // queryOb["deploySelect"] = this.deploySelect;
      const flowDefId =
        this.projectDetail.flowDefId || this.currentProjectItem.flowDefId;
      const orgBelongMarketClassify = this.currentProjectItem.classifyCode;
      const brandCategory = this.brandCategorys[orgBelongMarketClassify];
      queryOb["brandCategory"] = brandCategory;
      queryOb["serviceProject"] = this.currentProjectItem;
      // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        user.attributes.orgId +
        // "&orgBrand=" +
        // brandCategory.brand +
        // "&orgCategory=" +
        // brandCategory.category +
        "&orgBelongMarketClassify=";
      this.$http.get(url).then(response => {
        const allOrgInfo = response.data.data || [];
        const orgInfo = allOrgInfo.filter(item => item.orgForbiddenStatus == 0);
        queryOb["org"] = orgInfo ? orgInfo[0] : null;
        if (user.attributes.departmentType != "oppein" && !queryOb["org"]) {
          Toast("未获取到商场经营权，请联系管理员");
          return;
        }
        const path = "/work/agentStart/" + flowDefId + "/0";
        if (queryOb.djs && queryOb.djs.refDepartment) {
          queryOb.djs.refDepartment = srcUtils.getRefDepartmentName(
            queryOb.djs
          );
        }
        sessionStorage.setItem(
          "flowQueryOb",
          Base64.encode(JSON.stringify(queryOb))
        );
        this.$router.push({
          path: path
        });
        this.toDjPopupStatus = false;
      });
    },
    selectProject(item) {
      this.currentProjectItem = item;
    },
    toPanduan() {
      return new Promise((resolve, reject) => {
        req
          .get(this.portal + "/assp/djsInfo/v1/djCheck")
          .then(response => {
            const res = response.data;
            if (res.state) {
              resolve(res.value);
            } else {
              Toast(res.message);
              reject(false);
            }
          })
          .catch(() => {
            Toast("数据请求失败");
            reject(false);
          });
      });
    },
    getSelectDjType(djType) {
      return new Promise((resolve, reject) => {
        const currentDjType = this.dicDjTypeList.filter(x => x.key === djType);
        if (currentDjType.length) {
          resolve({ key: djType, name: currentDjType[0].name });
        } else {
          this.$toast("当前点将类型字典未配置");
          reject(false);
        }
      });
    },
    getJobLevelName(item) {
      return new Promise((resolve, reject) => {
        if (!item.businessLineId) {
          this.$toast("当前点将师暂未关联事业部，无法发起点将！");
          reject(false);
          return;
        }
        if (!item.djType) {
          this.$toast("当前点将师暂未关联点将类型，无法发起点将！");
          reject(false);
          return;
        }
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          const jobKey = item.businessLineId + "_" + item.djType;
          let newRes = JSON.parse(JSON.stringify(res[jobKey] || []));
          const JobLevelArr = newRes.filter(x => item.jobLevel === x.key);
          let JobLevelName = "";
          if (JobLevelArr.length) {
            JobLevelName = JobLevelArr[0].name;
          }
          resolve(JobLevelName);
        });
      });
    },
    async toDjTypeGetFlowId(item) {
      if (!item.djType) {
        this.$toast("该点将师未配置点将类型，无法发起点将");
        return;
      }
      if (
        this.currentDjs.djsServiceInfoList &&
        this.currentDjs.djsServiceInfoList.length
      ) {
        this.serviceSeleList = this.currentDjs.djsServiceInfoList.filter(
          item => {
            return item.businessLineId == "OP-YG0";
          }
        );
        if (this.serviceSeleList) {
          if (this.serviceSeleList.length > 1) {
            this.djsTypeIndex = -1;
            this.djsServicePopup = true;
            return;
          } else if (this.serviceSeleList.length == 1) {
            let choData = this.serviceSeleList[0];
            choData.classifyCode = choData.businessLineId;
            this.currentProjectItem = choData;
            this.startDj();
            return;
          }
        }
      }
      this.$toast("当前点将师暂未关联点将类型，无法发起点将！");

      // const selectDjType = await this.getSelectDjType(item.djType);
      // const jobLevelValue = await this.getJobLevelName(item);
      // if (jobLevelValue) {
      //   item.jobLevelValue = jobLevelValue;
      // }
      // let brandCategory = this.brandCategorys[item.businessLineId];
      // delete brandCategory.name;

      // let params =
      //   "?orgBelongMarketClassify=" +
      //   item.businessLineId +
      //   "&brand=" +
      //   this.brandCategorys[item.businessLineId].brand +
      //   "&category=" +
      //   this.brandCategorys[item.businessLineId].category +
      //   "&djType=" +
      //   item.djType;
      // this.$loading({ fullscreen: true });
      // this.$http
      //   .get(
      //     "${portal}/assp/flowSelect/v1/getByOrgBelongMarketClassifyAndBrandCategoryAndDjType" +
      //       params
      //   )
      //   .then(res => {
      //     this.$loading().close();
      //     if (res.data.state && res.data.value && res.data.value.flowDefId) {
      //       let queryOb = {};
      //       let user = JSON.parse(sessionStorage.getItem("currentUser"));
      //       // 是否跨区点将
      //       queryOb["whetherCrossRegional"] = false;
      //       //是否重叠点将
      //       queryOb["whetherOverlap"] = res.data.value.whetherOverlap;
      //       queryOb["user"] = user;
      //       queryOb["djs"] = item;
      //       queryOb["djType"] = selectDjType;
      //       queryOb["brandCategory"] = brandCategory;
      //       // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
      //       let url =
      //         "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
      //         user.attributes.orgId +
      //         // "&orgBrand=" +
      //         // brandCategory.brand +
      //         // "&orgCategory=" +
      //         // brandCategory.category +
      //         "&orgBelongMarketClassify=" +
      //         item.businessLineId;
      //       this.$http.get(url).then(response => {
      //         queryOb["org"] = response.data.data[0];
      //         sessionStorage.setItem(
      //           "flowQueryOb",
      //           Base64.encode(JSON.stringify(queryOb))
      //         );
      //         const flowDefId = res.data.value.flowDefId;
      //         const path = "/work/agentStart/" + flowDefId + "/0";
      //         this.$router.push({
      //           path: path
      //         });
      //       });
      //     } else {
      //       Toast("项目正在筹备上线中,敬请期待！");
      //     }
      //   });
    },
    async toDj(item) {
      // 不能点自己
      console.log(item);
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (item && item.existence === 0) {
        this.$toast("该点将师暂时无法提供服务，不可发起点将");
        return;
      } else if (item && item.userId === user.userId) {
        this.$toast("您不能对自己发起点将！");
        return;
      }
      // 系统判断到该登录商场账号的待办任务有节点为“经销商评价”节点
      this.currentDjs = item;
      let isMarkEvaNode = false;
      if (!this.isOppein) {
        isMarkEvaNode = await this.toPanduan();
      }
      if (isMarkEvaNode) {
        this.$dialog
          .alert({
            message: `<div style="color: #333;text-align: left;text-indent: 2em">本商场有未评价的点将单，需评价才能发起点将。如当前账号有未评价的点将单，请您点击下方去评价按钮，去评价！</div><div style="color: #999;font-size: 12px;text-align: left;text-indent: 2em">注：如本商场其他账号有未评价的点将单，请联系商场系统管理员admin，给admin权限，能查看该商场下全部未评价点将单！</div>`,
            showCancelButton: true,
            confirmButtonText: "去评价",
            confirmButtonColor: "#ff7f26",
            cancelButtonColor: "#ff7f26"
          })
          .then(() => {
            const isCreateNewDj = this.$asspMobileUtils.getWin().isWechat;
            this.$router.push({
              name: "home",
              query: {
                showHomeHeader: isCreateNewDj ? "false" : "true",
                showTabber: isCreateNewDj ? "false" : "true"
              }
            });
          });
      } else {
        // 有服务项目
        if (JSON.stringify(this.projectDetail) !== "{}") {
          this.currentProjectItem = this.projectDetail;
          this.startDj();
        } else {
          if (this.djTypeGetFlowId) {
            this.toDjTypeGetFlowId(item);
          } else {
            //判断创新点将师是否有权限
            if (
              item &&
              (!item.djsServiceInfoList ||
                !item.djsServiceInfoList.length ||
                item.djsServiceInfoList[0].canStartFlow != "1")
            ) {
              this.$toast("该点将师不可选择，请联系管理员！");
              return;
            }
            this.currentProjectItem = {};
            this.djPopupArr.forEach(item => {
              item.projectArr = [];
            });
            // 通过点将师搜索服务项目
            const projectQuery = {
              groupRelation: "AND",
              querys: [
                {
                  group: "main",
                  operation: "EQUAL",
                  property: "pd.djs_id",
                  relation: "AND",
                  value: item.id
                },
                {
                  group: "main",
                  operation: "EQUAL",
                  property: "status",
                  relation: "AND",
                  value: 1
                },
                {
                  property: "project_scope",
                  value: this.isOppein ? "1" : "0",
                  group: "main",
                  operation: "EQUAL",
                  relation: "AND"
                },
                {
                  property: "whether_project",
                  value: "0",
                  group: "main",
                  operation: "EQUAL",
                  relation: "AND"
                }
              ],
              sorter: [
                {
                  direction: "DESC",
                  property: "last_update_dt"
                }
              ]
            };
            req
              .post(
                this.portal + "/assp/serviceProject/v1/listJson",
                projectQuery
              )
              .then(response => {
                const result = response.data;
                if (result.status) {
                  if (result.data.rows && result.data.rows.length) {
                    this.toDjPopupStatus = true;
                    result.data.rows.forEach(item => {
                      this.djPopupArr.forEach(it => {
                        if (item.flowKey === it.flowKey) {
                          it.projectArr.push(item);
                        }
                      });
                    });
                  } else {
                    this.$dialog.alert({
                      title: "温馨提示",
                      message:
                        "点将师没有可服务的项目，不可发起点将，请联系管理员！",
                      confirmButtonText: "我知道了",
                      confirmButtonColor: "#ff7f26"
                    });
                  }
                }
              });
          }
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.djPopup {
  height: 100%;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  color: #333;
  .djPopupList {
    flex: 1;
    overflow-x: hidden;
    overflow-y: scroll;
    .popupItem {
      background-color: #fff;
      padding: 10px 16px;
      margin-bottom: 10px;
      .title {
        color: #333;
        font-weight: bold;
      }
      .msg {
        color: #666;
        font-size: 12px;
        padding-top: 3px;
      }
      .projectList {
        .projectItem {
          display: inline-block;
          width: calc(50% - 6px);
          text-align: center;
          background-color: #f5f5f5;
          line-height: 36px;
          border-radius: 90px;
          .projectName {
            padding: 0 4px;
          }
        }
        .projectItemActive {
          background-color: #ff7f26;
          color: #fff;
        }
        .projectItem:nth-child(odd) {
          margin: 12px 6px 0 0;
        }
        .projectItem:nth-child(even) {
          margin: 12px 0 0 6px;
        }
      }
    }
  }
  .popupBtn {
    height: 70px;
    background-color: #fff;
    box-sizing: border-box;
    padding: 12px;
    display: flex;
    .closeBtn,
    .toDjBtn {
      flex: 1;
      height: 100%;
      border-radius: 4px;
    }
    .closeBtn {
      margin-right: 6px;
      color: #333;
    }
    .toDjBtn {
      margin-left: 6px;
      background-color: #ff7f26;
      color: #fff;
    }
  }
}
.default {
  color: #323233;
  background-color: #f5f5f5;
  border: 1px solid #ebedf0;
  width: 100%;
  margin-bottom: 15px;
  text-align: center;
  padding: 8px 14px;
  border-radius: 50px;
  box-sizing: border-box;
}
.is-select {
  color: #fff;
  background-color: rgba(255, 127, 38, 1);
  border: 1px solid rgba(255, 127, 38, 1);
}
</style>
