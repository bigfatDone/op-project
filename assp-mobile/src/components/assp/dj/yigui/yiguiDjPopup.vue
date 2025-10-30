<template>
  <div class="djServicePopup">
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
              {{
                popupType
                  ? "请选择要查看此点将师哪个点将内容:"
                  : "选择点将类型:"
              }}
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
            >{{ popupType ? "查看点将师" : "发起点将" }}</van-button
          >
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import srcUtils from "@/utils.js";
import { mapState } from "vuex";
import { Toast } from "vant";
import portal from "@/api/portal.js";
Vue.use(Toast);
export default {
  name: "yiguiDjPopup",
  data() {
    return {
      djsServicePopup: false,
      popupType: 0,
      djsTypeIndex: -1,
      serviceSeleList: [],
      djTypes: {},
      businessLineId: "",
      djType: "",
      currentDjs: {},
      detailQuery: {},
      YG0JobLevelList: {},
      YG0specialityList: {}
    };
  },
  props: {
    classify: String,
    getDicList: Function
  },
  computed: {
    ...mapState({
      yiguiDJTypeList: state => state.dj.yiguiDJTypeList,
      brandCategorys: state => state.ucenterDic.brandCategorys
    })
  },
  mounted() {
    this.getDicDjTypeList();
  },
  methods: {
    getDicDjTypeList() {
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        var dicDjTypeList = res["djlx"];
        this.djTypes = {};
        dicDjTypeList.forEach(item => {
          this.djTypes[item.key] = item.name;
        });
        var YG0JobLevelList = {},
          YG0specialityList = {};
        let zyKey = this.classify + "_ZY_",
          levelKey = this.classify + "_";
        for (let key in res) {
          if (key.indexOf(zyKey) != -1) {
            YG0specialityList[key] = res[key];
          } else if (key.indexOf(levelKey) != -1) {
            YG0JobLevelList[key] = res[key];
          }
        }
        this.YG0JobLevelList = YG0JobLevelList;
        this.YG0specialityList = YG0specialityList;
        this.getDicList && this.getDicList(YG0JobLevelList, YG0specialityList);
      });
    },
    startServiceDj() {
      if (this.djsTypeIndex == -1) {
        Toast("未选择点将类型");
        return;
      }
      this.djsServicePopup = false;
      let choData = this.serviceSeleList[this.djsTypeIndex];
      if (this.popupType == 1) {
        this.handleToDjDetail(choData);
        return;
      }
      this.djType = choData.djType;
      this.startDj(this.currentDjs, choData);
    },
    selectDiType(index) {
      this.djsTypeIndex = index;
    },
    toDjDetail(row, query) {
      console.log(row);
      this.currentDjs = row;
      this.detailQuery = query;
      if (row && row.djsServiceInfoList && row.djsServiceInfoList.length > 1) {
        this.popupType = 1;
        this.serviceSeleList = row.djsServiceInfoList;
        this.djsTypeIndex = -1;
        this.djsServicePopup = true;
      } else {
        this.handleToDjDetail();
      }
    },
    handleToDjDetail(choService) {
      if (choService) {
        this.detailQuery.BUSINESS_ONLINE_ID_ = choService.businessLineId;
        this.detailQuery.DJS_TYPE_ = choService.djType;
      }
      this.$router.push({
        path: "/pointGeneralGet/" + this.currentDjs.id + "/show",
        query: this.detailQuery
      });
    },
    toDj(item, businessLineId, djType) {
      if (item.existence === 0) {
        this.$toast("该点将师暂时无法提供服务，不可发起点将");
        return;
      }
      this.businessLineId = businessLineId || this.classify;
      this.djType = djType;
      const this_ = this;
      this.$http.get("${portal}/assp/djsInfo/v1/djCheck").then(res => {
        if (res.data.value) {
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
          this_.checkDj(item, businessLineId, djType);
        }
      });
    },
    checkDj(currentDjs, businessLineId, djType) {
      if (businessLineId == "OP-CG0" && djType == "XMZDJ") {
        this.startDj({}, { canStartFlow: "1", businessLineId, djType });
        return;
      }
      this.currentDjs = currentDjs;
      var djsServiceInfoList = currentDjs.djsServiceInfoList;
      if (!djsServiceInfoList || !djsServiceInfoList.length) {
        Toast("该点将师没有服务项目，请联系管理员！");
        return;
      }
      var curServiceData = {};
      if (businessLineId && djType) {
        for (let i = 0; i < djsServiceInfoList.length; i++) {
          if (
            djsServiceInfoList[i].businessLineId == businessLineId &&
            djsServiceInfoList[i].djType == djType
          ) {
            curServiceData = djsServiceInfoList[i];
            break;
          }
        }
        this.startDj(currentDjs, curServiceData);
      } else if (djsServiceInfoList.length == 1) {
        curServiceData = djsServiceInfoList[0];
        this.djType = curServiceData.djType;
        this.startDj(currentDjs, curServiceData);
      } else {
        this.popupType = 0;
        this.serviceSeleList = currentDjs.djsServiceInfoList;
        this.djsTypeIndex = -1;
        this.djsServicePopup = true;
      }
    },
    async startDj(item, curServiceData) {
      if (curServiceData.canStartFlow != "1") {
        Toast("该点将师不可选择，请联系管理员！");
        return;
      }
      const businessLineId = this.businessLineId;
      const djType = this.djType;
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      const flowObj = await this.getflowObj(curServiceData);
      if (
        srcUtils.judgeSpeciality(businessLineId, djType) &&
        curServiceData &&
        !curServiceData.speciality
      ) {
        this.$message.warning("没有配置专业，请联系管理员！");
        return;
      } else if (
        srcUtils.judgeJobLevel(businessLineId, djType) &&
        curServiceData &&
        !curServiceData.jobLevel
      ) {
        this.$message.warning("没有配置职称，请联系管理员！");
        return;
      }
      if (
        businessLineId == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(djType)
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
      if (curServiceData.speciality) {
        curServiceData.specialityValue = this.dataFormat(
          curServiceData.speciality,
          this.YG0specialityList,
          curServiceData,
          "specialityValue"
        );
      }
      if (curServiceData.jobLevel) {
        curServiceData.jobLevelValue = this.dataFormat(
          curServiceData.jobLevel,
          this.YG0JobLevelList,
          curServiceData,
          "jobLevelValue"
        );
      }
      // 是否跨区点将
      queryOb["whetherCrossRegional"] = false;
      //是否重叠点将
      queryOb["whetherOverlap"] = flowObj.whetherOverlap;
      queryOb["user"] = user;
      queryOb["djs"] = Object.assign({}, item, curServiceData);
      queryOb["djs"].id = curServiceData.djsId;
      queryOb["djType"] = { key: djType, name: this.djTypes[djType] };
      queryOb["deploySelect"] = "0";
      const flowDefId = flowObj.flowDefId;
      const orgBelongMarketClassify = businessLineId;
      const brandCategory = this.brandCategorys[orgBelongMarketClassify];
      queryOb["brandCategory"] = brandCategory;
      // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        user.attributes.orgId +
        // "&orgBrand=" +
        // brandCategory.brand +
        // "&orgCategory=" +
        // brandCategory.category +
        "&orgBelongMarketClassify=" +
        orgBelongMarketClassify;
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
      });
    },
    dataFormat(value, alllist, row, key) {
      var listKey =
        row.businessLineId +
        (key == "specialityValue" ? "_ZY_" : "_") +
        row.djType;
      let list = alllist[listKey];
      if (!list) return "未知";
      var item = list.find(v => {
        return v.key == value;
      });
      if (item == undefined) {
        return "未知";
      } else {
        return item.name;
      }
    },
    getflowObj(item) {
      return new Promise((resolve, reject) => {
        this.$loading({ fullscreen: true });
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: item.businessLineId,
            djType: item.djType
          })
          .then(res => {
            this.$loading().close();
            if (
              res.data.status &&
              res.data.data &&
              res.data.data[0] &&
              res.data.data[0].flowDefId
            ) {
              resolve(res.data.data[0]);
            } else {
              this.$toast(
                "您当前商场所属品牌品类无法发起该点将,请联系商场管理员!"
              );
              reject(false);
            }
          });
      });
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
