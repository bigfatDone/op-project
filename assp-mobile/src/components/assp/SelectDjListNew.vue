<template>
  <div>
    <HeaderBar>
      <span slot="title">{{ pageTitle }}</span>
    </HeaderBar>
    <div class="searchNav">
      <van-search
        class="searchName"
        placeholder="请输入点将师姓名"
        v-model="searchValue"
        @search="onRefresh"
      />
      <div class="filter" @click="showFilter" v-if="isShowSort">
        <van-icon name="filter-o" />筛选
      </div>
    </div>
    <div class="nav" v-if="!isShowSort">
      <el-radio-group
        v-model="query.sorter[1].property"
        @change="onRefresh"
        size="mini"
      >
        <el-radio-button label="UPDATE_TIME_" class="radioButton">
          默认 <span class="el-icon-caret-bottom"></span>
        </el-radio-button>
        <el-radio-button label="SCORE_" class="radioButton">
          满意度 <span class="el-icon-caret-bottom"></span>
        </el-radio-button>
        <el-radio-button label="SELECT_COUNT" class="radioButton">
          服务单数 <span class="el-icon-caret-bottom"></span>
        </el-radio-button>
        <el-radio-button label="QUOTATION_PRICE_" class="radioButton">
          牌价 <span class="el-icon-caret-bottom"></span>
        </el-radio-button>
      </el-radio-group>
      <div class="filter" @click="showFilter">
        <van-icon name="filter-o" />筛选
      </div>
    </div>
    <div class="djsList" :style="djsListStyle">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="list"
        :is-empty="list === 0"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
      >
        <van-cell v-for="(item, index) in list" :key="index">
          <el-container>
            <el-main>
              <van-cell @click="get(item)" style="padding: 3px 3px">
                <el-container>
                  <el-aside width="100px" style="height: 80px">
                    <van-image class="img" :src="getImgSrc(item.photo)" />
                  </el-aside>
                  <el-main>
                    <van-row style="font-size: 10px" class="infoGrade">
                      <span
                        style="
                          text-decoration: none;
                          ont-family: 'Arial Negreta', 'Arial Normal', 'Arial';
                          font-weight: 700;
                          font-style: normal;
                          font-size: 16px;
                          padding-right: 20px;
                        "
                        >{{ item.fullName }}</span
                      >
                      平均满意度
                      <span class="info-grade">{{ item.satisfaction }}分</span>
                      <el-rate
                        class="elRate"
                        :disabled="true"
                        :colors="['#F59A23', '#F59A23', '#F59A23']"
                        disabled-void-color="#ccc"
                        v-model="item.satisfaction"
                      ></el-rate>
                    </van-row>
                    <van-row>
                      <van-col span="12">
                        <span class="span"
                          >服务单数:
                          <span class="spanP" v-if="item.serviceNumber"
                            >{{ item.serviceNumber }} 单
                          </span>
                        </span>
                      </van-col>
                      <van-col span="12" style="text-align: right">
                        <span class="span"
                          >服务商场:
                          <span class="spanP" v-if="item.serviceOrgNumber"
                            >{{ item.serviceOrgNumber }} 个
                          </span>
                        </span>
                      </van-col>
                    </van-row>
                    <van-row>
                      <van-col
                        span="24"
                        v-if="jobLevelList && jobLevelList.length > 0"
                      >
                        <span class="span"
                          >职称:<span class="spanP">{{
                            item.jobLevel
                              | dataFormat(
                                YG0JobLevelList,
                                item,
                                "jobLevelValue"
                              )
                          }}</span></span
                        >
                      </van-col>
                    </van-row>
                    <van-row>
                      <!-- v-if="!isDJG && query.querys[1].value == 'PXDJ'" -->
                      <van-col span="24">
                        <span class="span"
                          >专业:<span class="spanP">{{
                            item.speciality
                              | dataFormat(
                                YG0specialityList,
                                item,
                                "specialityValue"
                              )
                          }}</span></span
                        >
                      </van-col>
                    </van-row>
                    <van-row>
                      <van-col span="24" class="djsAuthentication" @click.stop>
                        <span class="span djsAuthenticationSpan">认证： </span>
                        <djsAuthenticationImg
                          v-if="item.authList && item.authList.length"
                          :list="item.authList"
                        ></djsAuthenticationImg>
                      </van-col>
                    </van-row>
                  </el-main>
                </el-container>
              </van-cell>
            </el-main>
            <el-footer style="height: auto; padding: 0px 0px">
              <van-row v-if="isDJG && item.djType === 'ZDYXDJ'">
                <van-col span="24">
                  <span class="span"
                    >接单总数:
                    <span class="spanP">{{ item.totalOrders }}单</span></span
                  >
                </van-col>
              </van-row>
              <van-row v-if="isDJG && item.djType === 'ZDYXDJ'">
                <van-col span="24">
                  <span class="span"
                    >平均接单数:
                    <span class="spanP"
                      >{{ item.averageRate }}单/场次</span
                    ></span
                  >
                </van-col>
              </van-row>
              <van-row v-if="isDJG && item.djType === 'PXDJ'">
                <van-col span="24">
                  <span class="span"
                    >月平均点将天数:
                    <span class="spanP">{{ item.monthAverage }}天</span></span
                  >
                </van-col>
              </van-row>
              <van-row v-if="isDJG">
                <van-col span="8">
                  <span class="span"
                    >A级:
                    <span class="spanP"
                      >{{ item.marketLevelA || 0 }}个</span
                    ></span
                  >
                </van-col>
                <van-col span="8">
                  <span class="span"
                    >B级:
                    <span class="spanP"
                      >{{ item.marketLevelB || 0 }}个</span
                    ></span
                  >
                </van-col>
                <van-col span="8">
                  <span class="span"
                    >C级:
                    <span class="spanP"
                      >{{ item.marketLevelC || 0 }}个</span
                    ></span
                  >
                </van-col>
              </van-row>
              <van-row v-if="false">
                <div class="ellipsis-two">
                  擅长:
                  {{ item.proficient }}
                </div>
              </van-row>
              <van-row
                ><span v-if="isDJG && item.djType === 'PXDJ'" class="span"
                  >认证课程:<span class="spanP ellipsis">{{
                    item.certificationCourses
                  }}</span></span
                ><span v-else-if="item.goodServiceItem" class="span"
                  >标签:<span class="spanP ellipsis">
                    <van-tag
                      round
                      v-for="(item, index) in item.goodServiceItem.split(',')"
                      :key="index"
                      size="small"
                      style="margin-right: 5px; padding: 0px 8px"
                      color="#F59A23"
                      >{{ item }}</van-tag
                    >
                  </span></span
                >
              </van-row>
              <van-row v-if="item.djType === 'TKLDJ'"
                ><span class="span"
                  >主要成绩:<span class="spanP">{{
                    item.mainAchievements
                  }}</span></span
                >
              </van-row>
            </el-footer>
            <el-footer style="height: auto; padding: 0px 0px">
              <van-row>
                <van-col span="16" style="text-align: left">
                  <div style="margin-top: 8px">
                    <span
                      style="
                        font-family: 'Arial Normal', 'Arial';
                        text-decoration: none;
                      "
                      >点将牌价:</span
                    >
                    <span
                      style="
                        font-family: 'Arial Normal', 'Arial';
                        text-decoration: none;
                        color: #ff6600;
                        padding: 0px 10px;
                        font-size: 16px;
                      "
                      v-if="item.chargeType == '1'"
                      >{{ item.quotationPrice }}元/项目</span
                    >
                    <span
                      style="
                        font-family: 'Arial Normal', 'Arial';
                        text-decoration: none;
                        color: #ff6600;
                        padding: 0px 10px;
                        font-size: 16px;
                      "
                      v-else-if="item.chargeType == '2'"
                      >{{ item.quotationPrice }}元/天</span
                    >
                    <span
                      style="
                        font-family: 'Arial Normal', 'Arial';
                        text-decoration: none;
                        color: #ff6600;
                        padding: 0px 10px;
                        font-size: 16px;
                      "
                      v-else
                      >{{ item.quotationPrice }}元/㎡</span
                    >
                  </div>
                </van-col>
                <van-col span="8" style="text-align: right">
                  <div style="text-align: right">
                    <el-button
                      :disabled="isYiGuiDepartment"
                      @click="checkDj(item)"
                      type="warning"
                      size="small"
                      >我要点将</el-button
                    >
                  </div>
                </van-col>
              </van-row>
            </el-footer>
          </el-container>
        </van-cell>
      </PullDownUpScroll>
    </div>
    <filter-popup
      ref="filterPopup"
      :isSelectDate="isSelectDate"
      :selectDate.sync="selectDate"
      :filerConfig.sync="filerConfig"
      @handleSelect="handleSelect"
    ></filter-popup>
    <yiguiDjPopup
      ref="yiguiDjPopup"
      :classify="classify"
      :getDicList="getDicList"
    ></yiguiDjPopup>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser.js";
import req from "@/request.js";
import yiguiDjPopup from "./dj/yigui/yiguiDjPopup.vue";
import djsAuthenticationImg from "@/components/assp/components/djsAuthenticationImg";
import {
  Search,
  PullRefresh,
  List,
  Row,
  Image,
  Cell,
  Col,
  Checkbox,
  CheckboxGroup,
  Toast,
  Rate,
  Dialog
} from "vant";
import FilterPopup from "./dj/FilterPopup.vue";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
import utils from "@third-part/hotent-ui/src/utils";
import srcUtils from "@/utils.js";
import { mapState } from "vuex";
import dayjs from "dayjs";
import portal from "@/api/portal.js";

export default {
  name: "selectDjList",
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Col.name]: Col,
    [Cell.name]: Cell,
    [Checkbox.name]: Checkbox,
    [CheckboxGroup.name]: CheckboxGroup,
    [Image.name]: Image,
    [Rate.name]: Rate,
    [Dialog.name]: Dialog,
    FilterPopup,
    PullDownUpScroll,
    yiguiDjPopup,
    djsAuthenticationImg
  },
  data() {
    var classify = this.$route.query.classify || "";
    return {
      specialityList: [], //专业
      jobLevelList: [], //职称
      jobLevelTree: [], //职称
      YG0JobLevelList: {},
      YG0specialityList: {},
      searchValue: "",
      whetherCrossRegionalValue: false,
      portal: req.getContext().portal,
      classify: classify,
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "BUSINESS_LINE_ID_",
            relation: "AND",
            value: classify
          },
          {
            group: "main",
            operation: "IN",
            property: "DJ_TYPE_",
            relation: "AND",
            value: ""
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "whetherCrossRegional",
            relation: "AND",
            value: false // 所有点将列表 是否跨区 whetherCrossRegional 默认 false
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "is_top"
          },
          {
            direction: "DESC",
            property: "UPDATE_TIME_"
          }
        ]
      },
      routerObject: { flowSelect: {} },
      list: [],
      loading: false,
      finished: false,
      refreshing: false,
      refreshStatus: "none",
      loadStatus: "none",
      dicDjTypeList: [],
      filerConfig: {
        title: "筛选点将师",
        dataList: []
      },
      handleSelectQuery: {},
      isYiGuiDepartment: false,
      isFirstTime: true,
      neutralDjType: ["ZSSJDJ", "PMSJDJ"],
      selectDate: [null, null],
      businessLineId: "",
      djType: ""
    };
  },
  async created() {
    this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
    await this.initData();
  },
  methods: {
    getDicList(YG0JobLevelList, YG0specialityList) {
      this.YG0JobLevelList = YG0JobLevelList;
      this.YG0specialityList = YG0specialityList;
    },
    async initData() {
      // 分情况3：更多老师。2：点击类型进来，1：空档老师
      this.setGetStorageAndGetType();
      this.query.sorter[1].property = "UPDATE_TIME_";
      if (this.type === 2) {
        this.query.sorter[0].property = "is_top";
      } else {
        this.query.sorter[0].property = "SCORE_";
      }
      await this.getDicDjTypeList();
      if (!this.yiguiDJTypeList.length) {
        await this.getDjFlow();
      }
      await this.getQueryPar();
      let whetherCrossRegional = "0";
      if (this.type === 2 && !this.isYiGuiDepartment) {
        //一二三营销事业部允许集团内部账号看到点将师，但是不能操作
        const flowObj = await this.getflowObj({
          businessLineId: this.$route.query.classify,
          djType: this.$route.query.djType
        });
        whetherCrossRegional = flowObj.whetherCrossRegional;
      }
      this.businessLineId = this.$route.query.classify;
      this.djType = this.$route.query.djType;
      await this.setFilerConfig(whetherCrossRegional);
      this.handleSelectQuery = {};
      this.onRefresh();
    },
    setGetStorageAndGetType() {
      if (this.$route.query.isToLogin) {
        sessionStorage.setItem("isToLogin", this.$route.query.isToLogin);
      }
      if (this.type == 1) {
        sessionStorage.setItem(
          "selectDjListNewParams",
          JSON.stringify(this.$route.query)
        );
      }
      if (sessionStorage.getItem("selectDjListNewParams")) {
        const selectDjListNewParams = JSON.parse(
          sessionStorage.getItem("selectDjListNewParams")
        );
        for (let key in selectDjListNewParams) {
          this.$set(this.$route.query, key, selectDjListNewParams[key]);
        }
      }
    },
    getDjFlow() {
      return new Promise(resolve => {
        req
          .get(
            this.portal + "/assp/flowSelect/v1/getByOrgBelongMarketClassify",
            {
              orgBelongMarketClassify: this.$route.query.classify
            }
          )
          .then(response => {
            const result = response.data;
            if (result.state) {
              if (result.value && result.value.length) {
                result.value = result.value.filter(
                  x => x.entranceDisplayed === 1
                );
                result.value.forEach(item => {
                  this.dicDjTypeList.forEach(it => {
                    if (item.djType === it.key) {
                      item.djTypeName = it.name;
                    }
                  });
                });
              }
              result.value.sort((a, b) => {
                return a.sort - b.sort;
              });
              this.djTypeList = result.value;
              this.$store.dispatch("dj/setYiguiDJTypeList", this.djTypeList);
              resolve(true);
            }
          });
      });
    },
    async setFilerConfig(whetherCrossRegional) {
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        const jobKey =
          this.query.querys[0].value + "_" + this.query.querys[1].value;
        const spKey = this.$asspMobileUtils.ZYDicKey(
          this.query.querys[0].value,
          this.query.querys[1].value
        );
        let newRes = JSON.parse(JSON.stringify(res[jobKey] || []));
        const jobTree = utils.tile2nest(newRes, "id", "parentId", "children");
        this.jobLevelTree = jobTree;
        this.jobLevelList = res[jobKey];
        newRes = JSON.parse(JSON.stringify(res[spKey] || []));
        const specialTree = utils.tile2nest(
          newRes,
          "id",
          "parentId",
          "children"
        );
        this.specialityList = specialTree;
        this.filerConfig.dataList = [];
        if (this.type === 2) {
          // 是否跨区
          if (Number(whetherCrossRegional)) {
            this.filerConfig.dataList.push({
              label: "跨区选择",
              key: "whetherCrossRegional",
              list: [
                {
                  name: "不跨区",
                  value: false,
                  selected: true
                },
                {
                  name: "跨区",
                  value: true,
                  selected: false
                }
              ]
            });
          }
          // 职称选择
          if (
            Array.isArray(this.jobLevelTree) &&
            this.jobLevelTree.length > 0
          ) {
            let jobCofig = {
              label: "职称选择",
              key: "JOB_LEVEL_",
              list: [
                {
                  name: "全部",
                  value: "",
                  selected: true
                }
              ]
            };
            this.jobLevelTree.forEach(item => {
              jobCofig.list.push({
                name: item.name,
                value: item.key,
                selected: false
              });
            });
            this.filerConfig.dataList.push(jobCofig);
          }
          // 专业选择
          if (
            Array.isArray(this.specialityList) &&
            this.specialityList.length > 0
          ) {
            let specialCofig = {
              label: "专业选择",
              key: "speciality",
              list: [
                {
                  name: "全部",
                  value: "",
                  selected: true
                }
              ]
            };
            this.specialityList.forEach(item => {
              specialCofig.list.push({
                name: item.name,
                value: item.key,
                selected: false
              });
            });
            this.filerConfig.dataList.push(specialCofig);
          }
        } else {
          let yiguiDJTypeList = [];
          if (this.type === 1) {
            this.yiguiDJTypeList.forEach(item => {
              if (!this.neutralDjType.includes(item.djType)) {
                yiguiDJTypeList.push({
                  name: item.djTypeName,
                  value: item.djType,
                  selected: false
                });
              }
            });
            yiguiDJTypeList.unshift({
              name: "全部",
              value: "",
              selected: true
            });
          } else {
            yiguiDJTypeList = this.yiguiDJTypeList.map(item => {
              return {
                name: item.djTypeName,
                value: item.djType,
                selected: false
              };
            });
            yiguiDJTypeList.unshift({
              name: "全部",
              value: "",
              selected: true
            });
          }
          this.filerConfig.dataList.push({
            label: "点将类型选择",
            key: "DJ_TYPE_",
            list: yiguiDJTypeList
          });
        }
      });
    },
    getDicDjTypeList() {
      return new Promise(resolve => {
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          this.dicDjTypeList = res["djlx"];
          resolve(true);
        });
      });
    },
    async get(row) {
      var businessLineId = this.query.querys[0].value;
      var djType =
        this.type == 2
          ? this.query.querys[1].value
          : this.handleSelectQuery["DJ_TYPE_"];
      if (this.isYiGuiDepartment) {
        this.$refs.yiguiDjPopup.toDjDetail(row, {
          BUSINESS_ONLINE_ID_: businessLineId,
          DJS_TYPE_: djType,
          whetherCrossRegional: this.whetherCrossRegionalValue,
          whetherOverlap: ""
        });
        return;
      }
      if (businessLineId && djType) {
        var flowObj = await this.getflowObj({
          businessLineId: businessLineId,
          djType: djType
        });
      } else {
        var djsServiceInfoList = row.djsServiceInfoList;
        var curServiceData = {};
        if (businessLineId) {
          for (let i = 0; i < djsServiceInfoList.length; i++) {
            if (djsServiceInfoList[i].businessLineId == businessLineId) {
              curServiceData = djsServiceInfoList[i];
              break;
            }
          }
        } else {
          curServiceData = djsServiceInfoList[0];
          businessLineId = curServiceData.businessLineId;
        }
        djType = curServiceData.djType;
        flowObj = await this.getflowObj(curServiceData);
      }
      let query = {
        BUSINESS_ONLINE_ID_: businessLineId,
        DJS_TYPE_: djType,
        whetherCrossRegional: this.whetherCrossRegionalValue,
        whetherOverlap: flowObj.whetherOverlap
      };
      this.$refs.yiguiDjPopup.toDjDetail(row, query);
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    selectDj(item) {
      if (
        !item.djsServiceInfoList ||
        !item.djsServiceInfoList.length ||
        item.djsServiceInfoList[0].canStartFlow != "1"
      ) {
        Toast("该点将师不可选择，请联系管理员！");
        return;
      }
      this.$emit("handleDialogSure", item);
    },
    checkDj(item) {
      if (item.existence === 0) {
        this.$toast("该点将师暂时无法提供服务，不可发起点将");
        return;
      }
      const this_ = this;
      req.get("${portal}/assp/djsInfo/v1/djCheck").then(res => {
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
          this_.startDj(item);
        }
      });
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
    async startDj(item) {
      const businessLineId = this.query.querys[0].value;
      const djType =
        this.query.querys[1].value || this.handleSelectQuery["DJ_TYPE_"];
      if (this.type != 2) {
        this.$refs.yiguiDjPopup.toDj(item, businessLineId, djType);
        return;
      }
      var djsServiceInfoList = item.djsServiceInfoList;
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      var curServiceData = {};
      for (let i = 0; i < djsServiceInfoList.length; i++) {
        if (
          djsServiceInfoList[i].businessLineId == businessLineId &&
          djsServiceInfoList[i].djType == djType
        ) {
          curServiceData = djsServiceInfoList[i];
          break;
        }
      }
      if (curServiceData.canStartFlow != "1") {
        Toast("该点将师不可选择，请联系管理员！");
        return;
      }
      const selectDjType = await this.getSelectDjType(djType);
      const flowObj = await this.getflowObj(curServiceData);
      if (
        srcUtils.judgeSpeciality(businessLineId, djType) &&
        curServiceData &&
        !curServiceData.speciality
      ) {
        // 卫浴培训点将-专业
        this.$message.warning("没有配置专业，请联系管理员！");
        return;
      } else if (
        srcUtils.judgeJobLevel(businessLineId, djType) &&
        curServiceData &&
        !curServiceData.jobLevel
      ) {
        // 卫浴主动营销点将-职称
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
        let item = this.specialityList.find(v => {
          return v.key == curServiceData.speciality;
        });
        if (item) {
          curServiceData.specialityValue = item.name;
        }
      }
      if (curServiceData.jobLevel) {
        let item = this.jobLevelList.find(v => {
          return v.key == curServiceData.jobLevel;
        });
        if (item) {
          curServiceData.jobLevelValue = item.name;
        }
      }
      // 是否跨区点将
      queryOb["whetherCrossRegional"] = this.whetherCrossRegionalValue;
      //是否重叠点将
      queryOb["whetherOverlap"] = flowObj.whetherOverlap;
      queryOb["user"] = user;
      queryOb["djs"] = Object.assign({}, item, curServiceData);
      queryOb["djs"].id = curServiceData.djsId;
      queryOb["djType"] = selectDjType;
      queryOb["deploySelect"] = this.deploySelect;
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
        if (queryOb.djs && queryOb.djs.refDepartment) {
          queryOb.djs.refDepartment = srcUtils.getRefDepartmentName(
            queryOb.djs
          );
        }
        const path = "/work/agentStart/" + flowDefId + "/0";
        sessionStorage.setItem(
          "flowQueryOb",
          Base64.encode(JSON.stringify(queryOb))
        );
        this.$router.push({
          path: path
        });
      });
    },
    async initializationSerch(classify, djsType) {
      this.dialogVisible = false;
      const res = await this.$http.post(
        "${portal}/assp/flowSelect/v1/getList",
        {
          businessOnlineId: classify,
          djType: djsType
        }
      );
      if (
        res.data.status &&
        res.data.data &&
        res.data.data[0] &&
        res.data.data[0].flowDefId
      ) {
        this.routerObject.flowSelect = res.data.data[0] || {};
        this.routerObject.flowDefId = this.routerObject.flowSelect.flowDefId;
      }
    },
    async getQueryPar() {
      this.query.querys[0].value = this.$route.query.classify;
      this.query.querys[1].value = this.$route.query.djType || "";
      if (this.type === 1) {
        this.query.querys[1].value = "";
      }
    },
    onLoad() {
      let postData = JSON.parse(JSON.stringify(this.query));
      if (this.searchValue) {
        postData.querys.push({
          property: "FULL_NAME_",
          value: this.searchValue,
          group: "queryStr",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (JSON.stringify(this.handleSelectQuery) !== "{}") {
        for (let key in this.handleSelectQuery) {
          if (key === "whetherCrossRegional") {
            postData.querys[2].value = this.handleSelectQuery[key];
          } else if (key === "DJ_TYPE_") {
            postData.querys[1].value = this.handleSelectQuery[key];
          } else {
            postData.querys.push({
              group: "main",
              operation: "EQUAL",
              property: key,
              relation: "AND",
              value: this.handleSelectQuery[key]
            });
          }
        }
      }
      //更多老师（名师推荐）
      if (this.$route.query.score) {
        postData.querys.push({
          property: "satisfaction",
          value: this.$route.query.score,
          group: "main",
          operation: "GREAT_EQUAL",
          relation: "AND"
        });
      }
      if (this.query.pageBean.page === 1) {
        this.loadStatus = "none";
        this.refreshStatus = "none";
        this.$refs.pullDownUpScroll.scrollToTop();
        this.list = [];
      }
      postData.querys = this.formatData(postData.querys);
      req
        .post("${portal}/assp/djsInfo/v1/selectDjsList", postData)
        .then(response => {
          if (this.query.pageBean.page === 1) {
            this.list = response.data.rows;
          } else {
            this.list = this.list.concat(response.data.rows);
          }
          this.$nextTick(() => {
            this.refreshStatus = "success";
            if (response.data.total == this.list.length) {
              this.loadStatus = "finished";
            } else {
              this.loadStatus = "success";
            }
          });
        });
    },
    formatData(querys) {
      if (querys && querys.length) {
        querys.map(item => {
          if (item.property == "BUSINESS_LINE_ID_") {
            item.property = "business_line_id";
          } else if (item.property == "DJ_TYPE_") {
            item.property = "dj_type";
          } else if (item.property == "SPECIALITY_") {
            item.property = "speciality";
          } else if (item.property == "JOB_LEVEL_") {
            item.property = "job_level";
          }
        });
      }
      if (this.selectDate && this.selectDate[0] && this.selectDate[1]) {
        querys.push(this.getNeutralDate(this.selectDate));
      } else if (this.type == 1) {
        querys.push(this.getNeutralDate());
      }
      return querys;
    },
    getNeutralDate(selectDate) {
      if (!selectDate) {
        let start = new Date();
        let end = new Date();
        start.setDate(start.getDate() + 1);
        end.setDate(end.getDate() + 3);
        selectDate = [
          dayjs(start).format("YYYY-MM-DD"),
          dayjs(end).format("YYYY-MM-DD")
        ];
      }
      return {
        group: "main",
        operation: "BETWEEN",
        property: "neutralDate",
        relation: "AND",
        value: [`${selectDate[0]} 00:00:00`, `${selectDate[1]} 23:59:59`]
      };
    },
    onRefresh() {
      this.loadStatus = "loading";
      this.refreshStatus = "refreshing";
      this.query.pageBean.page = 1;
      this.onLoad();
    },
    onInfinite() {
      this.query.pageBean.page += 1;
      this.loadStatus = "loading";
      this.onLoad();
    },
    showFilter() {
      this.$refs.filterPopup.openPage();
    },
    /**
     * @param (Boolean) status true:确定 false:取消
     */
    handleSelect(status) {
      if (!status) return;
      this.filerConfig.dataList.forEach(item => {
        item.list.forEach(it => {
          if (it.selected) {
            this.$set(this.handleSelectQuery, item.key, it.value);
          }
        });
      });
      this.list = [];
      this.query.pageBean.page = 1;
      this.finished = false;
      this.onLoad();
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (vm.isFirstTime) {
        vm.isFirstTime = false;
        return;
      }
      const resetRouterName = [
        "selectDjScondition",
        "yiguiDj",
        "chuguiDj",
        "dajiajuDj"
      ];
      if (resetRouterName.includes(from.name)) {
        vm.initData();
      }
    });
  },
  filters: {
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
        if (row && key) {
          row[key] = item.name;
        }
        return item.name;
      }
    }
  },
  computed: {
    ...mapState({
      yiguiDJTypeList: state => state.dj.yiguiDJTypeList,
      brandCategorys: state => state.ucenterDic.brandCategorys
    }),
    // 是否在列表中直接发起主管调配
    deploySelect() {
      return "0";
    },
    isDJG() {
      return this.classify === "OP-DJG1";
    },
    isShowSort() {
      return this.$route.query.score ? true : false;
    },
    type() {
      if (this.$route.query.neutral) {
        // 空档老师
        return 1;
      } else if (this.$route.query.djType) {
        // 点将类型
        return 2;
      } else {
        // 更多老师
        return 3;
      }
    },
    isSelectDate() {
      let djType = this.$route.query.djType;
      if (djType && this.neutralDjType.includes(djType)) return false;
      return true;
    },
    pageTitle() {
      return this.$route.query.neutral ? "空档老师专区" : "选择点将师";
    },
    djsListStyle({ isShowSort }) {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px - ${isShowSort ? 82 : 54}px)`;
    }
  }
};
</script>
<style lang="scss" scoped>
.djsList {
  height: calc(100vh - 46px - 54px);
}
.searchNav {
  display: flex;
  .searchName {
    flex: 1;
  }
}
.img {
  border-width: 0px;
  position: absolute;
  left: 0px;
  top: 0px;
  width: 80px;
  height: 80px;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
  text-align: center;
}

.span {
  line-height: 25px;
  font-family: "PingFang-SC-Regular", "PingFang SC";
  text-decoration: none;
  color: #aaaaaa;
  text-align: left;
}

.radioButton {
  padding: 0px 7px;
  width: 55px;
}
.radioButton:nth-child(3) {
  width: 65px;
}
.spanP {
  padding: 0px 0px 0px 5px;
}
.spanP.ellipsis {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: calc(100% - 70px);
  line-height: 13px;
}
.ellipsis-two {
  color: #aaaaaa;
  line-height: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 20px;
  font-family: "PingFang-SC-Regular", "PingFang SC";
}
.no-data {
  border-bottom: none;
  text-align: center;
  margin: 18px 0;
}
.no-data .van-cell__value {
  margin-top: 10px;
  text-align: center;
}
.no-data__tips {
  margin: 5px auto;
  width: 70%;
  color: #aaa;
  line-height: 18px;
}
.nav {
  display: flex;
  justify-content: space-between;
}
.filter {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  padding-right: 25px;
}
.info-grade {
  padding-right: 5px;
  color: #f59a23;
}
.djsAuthentication {
  display: flex;
}
.djsAuthenticationSpan {
  white-space: nowrap;
}
</style>
<style>
.infoGrade .van-icon {
  display: block !important;
}
.infoGrade .van-rate__icon--half {
  position: absolute !important;
  display: block !important;
}
</style>
<style lang="scss">
.elRate {
  .el-rate__icon {
    margin: unset;
  }
}
</style>
