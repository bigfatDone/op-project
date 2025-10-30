<template>
  <div class="info">
    <HeaderBar> <span slot="title">点将师详情</span> </HeaderBar>
    <van-tabs
      class="vanTabs"
      v-model="active"
      title-active-color="#FF7F26"
      color="#FF7F26"
      @change="onChangeTabs"
    >
      <van-tab
        title="个人简介"
        name="1"
        title-class="personalInfoTab"
        class="personalInfo"
        :style="scrollHeightStyle"
      >
        <personalInfo
          :djsAllInfo="djsAllInfo"
          :curServiceData="curServiceData"
          @startDj="startDj"
          v-if="isPersonalInfo"
        ></personalInfo>
      </van-tab>
      <van-tab
        title="日程"
        name="2"
        title-class="scheduleTab"
        class="schedule"
        :style="scrollHeightStyle"
      >
        <div class="column-body" style="padding-top: 1px; overflow: auto">
          <div>
            <full-calendar
              ref="fullCalendar"
              :options="calendarOptions"
            ></full-calendar>
          </div>
        </div>
        <div style="width: 92%; padding: 5px 10px; color: red">
          说明：灰色表示“已完成点将“，”蓝色表示“已被点将”，黄色
          表示“当前日期”或“当天”，白色表示“可被点将”；点击任一
          日常可看点将师过去90天点将记录.
        </div>
      </van-tab>
      <van-tab
        title="评价"
        name="3"
        title-class="commentTab"
        class="comment"
        :style="scrollHeightStyle"
      >
        <van-pull-refresh v-model="refreshing" @refresh="onRefresh()">
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            @load="loadData"
            :immediate-check="false"
            :offset="20"
          >
            <div
              class="item"
              v-for="item in djsDealerCommentsList"
              :key="item.id"
            >
              <div class="person">
                <div class="img">
                  <img :src="getImgSrc(item.photo)" />
                </div>
                <div class="basic" v-if="item.evaluationAnonymous == 0">
                  <div class="name">{{ item.creator }}</div>
                  <div class="belong">
                    <span>{{ item.orgNo }}</span>
                    <span>{{ item.orgName }}</span>
                  </div>
                </div>
                <div class="basic" v-else>
                  <div class="name">匿名用户</div>
                </div>
              </div>
              <div class="evaluate">
                <div class="num">
                  <span>{{ item.score }}分</span>
                  <el-rate
                    class="elRate"
                    :disabled="true"
                    :colors="['#F59A23', '#F59A23', '#F59A23']"
                    disabled-void-color="#ccc"
                    v-model="item.score"
                  ></el-rate>
                </div>
              </div>
              <div class="rate">{{ item.content }}</div>
              <div class="leftright">
                <div class="more-comment">
                  <span v-if="item.evaluationType == 0">[追加评价]</span>
                </div>
                <div class="time">{{ item.createDt }}</div>
              </div>
            </div>
          </van-list>
        </van-pull-refresh>
      </van-tab>
    </van-tabs>
    <div class="toDjBox" v-if="isCreateNew">
      <van-button size="large" class="toDjBtn" @click="toDj()"
        >我要点将</van-button
      >
    </div>
    <DjServicePopup ref="djServicePopup"></DjServicePopup>
  </div>
</template>

<script>
import { mapState } from "vuex";
import req from "@/request.js";
import dayjs from "dayjs"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import CurrentUser from "@/currentUser.js";

import { Tab, Tabs, Divider, PullRefresh, List, Cell, Toast, Rate } from "vant";
import FullCalendar from "@fullcalendar/vue";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import DjServicePopup from "./components/djServicePopup";
import srcUtils from "@/utils.js";
import portal from "@/api/portal.js";

const personalInfo = () => import("@/components/assp/dj/personalInfo.vue");
export default {
  name: "selectDjList",
  components: {
    [Tab.name]: Tab,
    [Tabs.name]: Tabs,
    [Divider.name]: Divider,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Cell.name]: Cell,
    [Rate.name]: Rate,
    FullCalendar,
    DjServicePopup,
    personalInfo
  },
  mixins: [Permission],
  computed: {
    // 整装大家居 培训点将
    isDJGPXDJ() {
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "PXDJ"
      );
    },
    scrollHeightStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      const createBottom = this.isCreateNew ? 78 : 0;
      return `height: calc(100vh - ${header}px - 44px - ${createBottom}px);`;
    },
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  },
  data() {
    return {
      calendarOptions: {
        plugins: [dayGridPlugin, interactionPlugin],
        initialView: "dayGridMonth",
        locale: "zh",
        firstDay: 1,
        events: [],
        headerToolbar: {
          left: "prev",
          center: "title",
          right: "next"
        },
        buttonText: {
          today: "今天"
        },
        dateClick: this.handleDateClick,
        customButtons: {
          prev: {
            text: "上个月",
            click: () => {
              let calendarApi = this.$refs.fullCalendar.getApi();
              calendarApi.prev();
              const date = calendarApi.getDate();
              this.changeMonth(
                `${date.getFullYear()}-${date.getMonth() + 1}-01`
              );
            }
          },
          next: {
            text: "下个月",
            click: () => {
              let calendarApi = this.$refs.fullCalendar.getApi();
              calendarApi.next();
              this.$nextTick(() => {
                const date = calendarApi.getDate();
                this.changeMonth(
                  `${date.getFullYear()}-${date.getMonth() + 1}-01`
                );
              });
            }
          },
          today: {
            text: "今天",
            click: () => {
              let calendarApi = this.$refs.fullCalendar.getApi();
              calendarApi.today();
              this.$nextTick(() => {
                const date = calendarApi.getDate();
                this.changeMonth(
                  `${date.getFullYear()}-${date.getMonth() + 1}-01`
                );
              });
            }
          }
        }
      },
      selectConfig: {},
      active: 1,
      loading: false,
      finished: false,
      refreshing: false,
      isLoading: false,
      isDownLoading: false,
      isPersonalInfo: false,
      portal: req.getContext().portal,
      djsDealerCommentsList: [],
      djsList: [],
      djsAllInfo: { djsInfo: {} },
      curServiceData: {},
      goodServiceItems: [],
      monthData: [],
      showType: false,
      photoType: null,
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [],
        sorter: [
          {
            direction: "DESC",
            property: "create_time"
          }
        ]
      },
      isCreateNew: false,
      userPhoto: "/img/u833.png",
      wxQrCode: "/img/u836.png"
    };
  },
  created() {
    this.isCreateNew = String(this.$route.query.isCreateNew) === "true";
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      res["djlx"].forEach(item => {
        this.djsList[item.key] = item.name;
      });
    });
    this.selectConfig = this.$route.query;
    let id = this.$route.params.id;
    this.query.querys.push({
      property: "djs_id",
      value: id,
      operation: "EQUAL",
      relation: "AND"
    });
    this.loadDjsInfo(id);
  },
  methods: {
    toDj() {
      this.$refs.djServicePopup.toDj(this.djsAllInfo.djsInfo);
    },
    formatFilePath(array) {
      if (array) {
        return JSON.parse(array);
      }
      return [];
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    onChangeTabs() {
      if (this.active == 3) {
        this.onRefresh();
      } else if (this.active == 2) {
        const date = new Date();
        this.changeMonth(`${date.getFullYear()}-${date.getMonth() + 1}-01`);
      }
    },
    loadDjsInfo(id) {
      req
        .get(
          this.portal + "/assp/djsInfo/v1/getJson?id=" + id + "&associated=true"
        )
        .then(res => {
          this.djsAllInfo = res.data;
          if (this.djsAllInfo.djsInfo.goodServiceItem) {
            this.djsAllInfo.djsInfo.goodServiceItem.split(",").forEach(item => {
              this.goodServiceItems.push({ value: item });
            });
          }
          this.userPhoto =
            this.djsAllInfo.djsInfo.photo == undefined ||
            this.djsAllInfo.djsInfo.photo == ""
              ? "/img/u833.png"
              : req.getContext().oss + this.djsAllInfo.djsInfo.photo;
          this.wxQrCode =
            this.djsAllInfo.djsInfo.wechatQrCode == undefined ||
            this.djsAllInfo.djsInfo.wechatQrCode == ""
              ? "/img/u836.png"
              : req.getContext().oss + this.djsAllInfo.djsInfo.wechatQrCode;
          // 处理 案例图片素材，json转数组
          this.djsAllInfo.djsCaseList.map(item => {
            item.caseMaterials = this.formatFilePath(item.caseMaterials);
            return item;
          });
          var djsServiceInfoList =
              this.djsAllInfo.djsInfo.djsServiceInfoList || [],
            orgBelongMarketClassify = this.selectConfig.BUSINESS_ONLINE_ID_,
            djType = this.selectConfig.DJS_TYPE_;
          if (orgBelongMarketClassify && djType) {
            for (let i = 0; i < djsServiceInfoList.length; i++) {
              if (
                djsServiceInfoList[i].businessLineId ==
                  orgBelongMarketClassify &&
                djsServiceInfoList[i].djType == djType
              ) {
                this.curServiceData = djsServiceInfoList[i];
                break;
              }
            }
          } else if (orgBelongMarketClassify) {
            for (let i = 0; i < djsServiceInfoList.length; i++) {
              if (
                djsServiceInfoList[i].businessLineId == orgBelongMarketClassify
              ) {
                this.curServiceData = djsServiceInfoList[i];
                break;
              }
            }
          } else {
            this.curServiceData = djsServiceInfoList[0] || {};
          }
          this.curServiceData.serviceItemVoList = [];
          this.getServiceItemVoList(this.curServiceData);
          // 获取服务项目数据
          if (this.isCreateNew) {
            this.getServiceItemList();
          } else {
            this.isPersonalInfo = true;
          }
        });
    },
    getServiceItemVoList(curServiceData) {
      let data = {
        businessLineId: this.curServiceData.businessLineId,
        djType: this.curServiceData.djType,
        djsId: this.djsAllInfo.djsInfo.id,
        isFilter: true
      };
      if (this.selectConfig.ORG_ID_) {
        data.orgNo = this.selectConfig.ORG_ID_;
      }
      req
        .post("${portal}/assp/djsServiceItems/v1/getListByDjsAndDjType", data)
        .then(res => {
          if (res && res.data && res.data.rows) {
            curServiceData.serviceItemVoList = res.data.rows;
            this.curServiceData = curServiceData;
          }
        });
    },
    getServiceItemList() {
      // 通过点将师搜索服务项目
      const projectQuery = {
        groupRelation: "AND",
        pageBean: {},
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "pd.djs_id",
            relation: "AND",
            value: this.$route.params.id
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
            value: CurrentUser.isAgent() ? "0" : "1",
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
        .post(this.portal + "/assp/serviceProject/v1/listJson", projectQuery)
        .then(response => {
          const result = response.data;
          if (result.status) {
            this.djsAllInfo.createNewServeiceItemList = result.data.rows;
            this.isPersonalInfo = true;
          }
        });
    },
    handleDateClick(info) {
      this.$router.push({
        path: "/DjRecordList",
        query: {
          id: this.djsAllInfo.djsInfo.id,
          fullName: this.djsAllInfo.djsInfo.fullName
        }
      });
    },
    async changeMonth(current) {
      let djsId = this.$route.params.id;
      let url =
        window.context.portal +
        "/assp/djsSchedule/v1/getListByDjsId?djsId=" +
        djsId +
        "&startDate=" +
        current;
      req.get(url).then(res => {
        let list = res.data;
        let statusList = ["end", "manualend"];
        list.forEach(item => {
          this.calendarOptions.events.push({
            // title: item.desc,
            start: dayjs(item.startTime).format("YYYY-MM-DD"),
            // 日历插件最后一天不显示，需要加一天
            end: dayjs(item.endTime)
              .add(1, "day")
              .format("YYYY-MM-DD"),
            display: "background",
            backgroundColor: statusList.includes(item.status)
              ? "#ccc"
              : "#2abff2"
          });
        });
        // 今天变黄色
        this.calendarOptions.events.push({
          start: dayjs(new Date().getTime()).format("YYYY-MM-DD"),
          end: dayjs(new Date().getTime())
            .add(1, "day")
            .format("YYYY-MM-DD"),
          display: "background",
          backgroundColor: "yellow",
          classNames: ["isNowdate"]
        });
      });
    },

    onRefresh() {
      // 清空列表数据
      this.query.pageBean.page = 1;
      this.finished = false;
      this.loadData();
    },
    loadData() {
      this.loading = true;
      this.refreshing = false;
      let param = this.query;
      req
        .post("${portal}/assp/djsComment/v1/getDjsCommentList", param)
        .then(response => {
          if (this.query.pageBean.page === 1) {
            this.djsDealerCommentsList = response.data.data.rows;
          } else {
            this.djsDealerCommentsList = this.djsDealerCommentsList.concat(
              response.data.data.rows
            );
          }
          this.query.pageBean.page = this.query.pageBean.page + 1;
          this.query.pageBean.total = response.data.data.total;
          this.loading = false;
          if (this.djsDealerCommentsList.length >= this.query.pageBean.total) {
            this.finished = true;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getProjectObj() {
      return new Promise((resolve, reject) => {
        req
          .get(this.portal + "/assp/serviceProject/v1/getDetail", {
            id: this.$route.query.projectId
          })
          .then(response => {
            const res = response.data;
            if (res.status) {
              res.data.demoDesc = JSON.parse(res.data.demoDesc);
              if (res.data.demoDesc && res.data.demoDesc.length) {
                res.data.demoDesc.forEach(item => {
                  item.type = item.suffix.toLowerCase();
                  item.name = item.name.replace(`.${item.suffix}`, "");
                });
              }
              resolve(res.data);
            } else {
              this.$toast(res.message);
              reject(false);
            }
          });
      });
    },
    async getBoData() {
      let queryOb = {};
      let djs = this.djsAllInfo.djsInfo;
      let curServiceData = this.curServiceData;
      // 是否跨区域点将
      queryOb["whetherCrossRegional"] = this.selectConfig.whetherCrossRegional;
      //是否重叠点将
      queryOb["whetherOverlap"] = this.selectConfig.whetherOverlap;
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      if (
        curServiceData.businessLineId == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(curServiceData.djType)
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

      let res = await this.$store.dispatch("ucenterDic/actionLoadBpmDic");
      if (res) {
        if (curServiceData.speciality) {
          const zyKey = this.$asspMobileUtils.ZYDicKey(
            curServiceData.businessLineId,
            curServiceData.djType
          );
          let specialityList = res[zyKey] || [];
          let item = specialityList.find(v => {
            return v.key == curServiceData.speciality;
          });
          if (item) {
            curServiceData.specialityValue = item.name;
          }
        }

        if (curServiceData.jobLevel) {
          let key = curServiceData.businessLineId + "_" + curServiceData.djType;
          let jobLevelList = res[key] || [];
          let item = jobLevelList.find(v => {
            return v.key == curServiceData.jobLevel;
          });
          if (item) {
            curServiceData.jobLevelValue = item.name;
          }
        }
      }

      queryOb["djs"] = Object.assign({}, djs, curServiceData);
      queryOb["djs"].id = curServiceData.djsId;
      queryOb["djType"] = {
        name: this.djsList[this.curServiceData.djType],
        key: this.curServiceData.djType
      };
      // 增加服务项目存值queryOb.serviceProject
      if (this.$route.query.projectId) {
        let projectObj = await this.getProjectObj();
        queryOb["serviceProject"] = projectObj;
      }
      // let brandCategory = this.brandCategorys[
      //   this.curServiceData.businessLineId
      // ];
      // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
      let orgBelongMarketClassify = this.curServiceData.businessLineId;
      if (
        ["OP-JJYP0", "OP-CXFZ0", "OP-YXZNBM", "OP-ZZAO"].includes(
          this.curServiceData.businessLineId
        )
      ) {
        orgBelongMarketClassify = ""; // 职称部门的经销商信息查询不传事业部参数
      }
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        user.attributes.orgId +
        // "&orgBrand=" +
        // brandCategory.brand +
        // "&orgCategory=" +
        // brandCategory.category +
        "&orgBelongMarketClassify=" +
        orgBelongMarketClassify;

      return new Promise(resolve => {
        this.$http.get(url).then(response => {
          const allOrgInfo = response.data.data || [];
          const orgInfo = allOrgInfo.filter(
            item => item.orgForbiddenStatus == 0
          );
          queryOb["org"] = orgInfo ? orgInfo[0] : null;
          if (user.attributes.departmentType != "oppein" && !queryOb["org"]) {
            Toast("未获取到商场经营权，请联系管理员");
            return;
          }
          resolve(queryOb);
        });
      });
    },
    async startDj(row) {
      if (this.djsAllInfo.djsInfo.existence === 0) {
        Toast("该点将师暂时无法提供服务，不可发起点将!");
        return;
      }
      if (this.curServiceData.canStartFlow != "1") {
        Toast("该点将师不可选择，请联系管理员！");
        return;
      }
      let businessLineId = this.curServiceData.businessLineId;
      let djType = this.curServiceData.djType;
      if (this.$route.query.projectId) {
        djType = boData.serviceProject.djType;
      }
      if (srcUtils.judgeSpeciality(businessLineId, djType) && !row.speciality) {
        Toast("没有配置专业，请联系管理员！");
        return;
      } else if (
        srcUtils.judgeJobLevel(businessLineId, djType) &&
        !row.jobLevel
      ) {
        Toast("没有配置职称，请联系管理员！");
        return;
      }
      let boData = await this.getBoData();
      if (!boData) return;
      boData["serviceItemId"] = row.id;
      boData["serviceItem"] = row;
      let brandCategory = this.brandCategorys[
        this.curServiceData.businessLineId
      ];
      boData["brandCategory"] = brandCategory;
      this.$http
        .post("${portal}/assp/flowSelect/v1/getList", {
          businessOnlineId: this.curServiceData.businessLineId,
          djType: djType
        })
        .then(res => {
          if (
            res.data.status &&
            res.data.data &&
            res.data.data[0] &&
            res.data.data[0].flowDefId
          ) {
            let flowSelect = res.data.data[0];
            if (boData.djs && boData.djs.refDepartment) {
              boData.djs.refDepartment = srcUtils.getRefDepartmentName(
                boData.djs
              );
            }
            sessionStorage.setItem(
              "flowQueryOb",
              Base64.encode(JSON.stringify(boData))
            );
            sessionStorage.setItem(
              "djsInfoOb",
              Base64.encode(JSON.stringify(boData["djs"]))
            );
            this.$router.push({
              path: "/work/agentStart/" + flowSelect.flowDefId + "/0"
            });
          }
        });
    },
    // 追加评价
    addRate(item) {
      this.$router.push({
        path: "/DjAddRate",
        query: {
          id: item.id,
          djsId: this.djsAllInfo.djsInfo.userId,
          instSubject: item.instSubject,
          instId: item.instId,
          djType: item.djType,
          orgNo: item.orgNo,
          orgName: item.orgName
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.info {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
  .personalInfo,
  .schedule,
  .comment {
    height: calc(100vh - 90px);
    overflow-x: hidden;
    overflow-y: scroll;
  }
  .scrollHeight {
    height: calc(100vh - 90px - 78px);
  }
  .schedule {
    background-color: #fff;
  }
  .comment {
    padding: 0 12px;
    .item {
      padding: 15px 18px;
      margin-top: 8px;
      background-color: #fff;
      position: relative;
      border-radius: 6px;
    }
    .person {
      display: flex;
      .img {
        width: 50px;
        height: 50px;
        margin-right: 8px;
        img {
          width: 50px;
          height: 50px;
          border-radius: 39px;
        }
      }
      .basic {
        display: flex;
        flex-wrap: wrap;
        align-content: space-between;
        .name {
          width: 100%;
          font-size: 16px;
          font-weight: 500;
        }
        .belong {
          width: 100%;
          color: #999999;
          font-size: 14px;
          span:nth-child(1) {
            padding-right: 8px;
          }
        }
      }
    }
    .evaluate {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px 0 0 0;
      .num {
        font-size: 14px;
        font-weight: 600;
        color: #ff7f26;
        span {
          text-align: left;
          padding-right: 8px;
          display: inline-block;
        }
      }
    }
    .rate {
      padding-top: 5px;
      font-size: 14px;
      line-height: 20px;
    }
    .leftright {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }
    .time {
      color: #999999;
      padding-top: 6px;
      text-align: right;
    }
    .more-comment {
      color: red;
    }
  }
  .toDjBox {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: 50px;
    background-color: #fff;
    padding: 10px;
    .toDjBtn {
      background-color: #ff7f26;
      color: #fff;
    }
  }
}
</style>
<style lang="scss">
.van-tab--active {
  font-weight: bold;
}
.full-calendar-body {
  min-height: 20px !important;
}

.dates {
  min-height: 20px !important;
}

.dates-events {
  min-height: 20px !important;
}

.events-week {
  min-height: 20px !important;
}

.events-day {
  min-height: 20px !important;
}

.headFont {
  margin-right: 10px;
  font-family: PingFang-SC-Regular, "PingFang SC";
  font-weight: 400;
  font-style: normal;
  font-size: 12px;
  color: rgb(174, 174, 174);
}
.myred {
  color: red;
}
.info-grade {
  padding-right: 5px;
  color: #f59a23;
}
.info >>> .el-scrollbar__wrap {
  width: 100%;
}
.schedule {
  .fc-header-toolbar {
    background-color: #f1f6fc;
    margin-bottom: 0 !important;
    padding: 10px;
  }
  .fc-view-harness {
    height: 341px !important;
  }
}
.elRate {
  display: inline-block;
  .el-rate__icon {
    margin: unset;
  }
}
.isNowdate {
  opacity: 1 !important;
}
</style>
