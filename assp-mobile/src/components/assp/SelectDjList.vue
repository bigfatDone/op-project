<template>
  <div id="djsSelectList">
    <HeaderBar v-if="!isDialog">
      <span slot="title">选择点将师</span>
    </HeaderBar>
    <div v-else style="height: 44px"></div>
    <van-search
      placeholder="请输入点将师姓名"
      v-model="searchValue"
      @change="onSearchChange"
      @search="onSearch"
    />
    <div class="nav">
      <el-radio-group
        v-model="query.sorter[1].property"
        @change="onSearch"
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
      <!-- <el-checkbox
        style="margin-left: 20px;"
        size="mini"
        :label="true"
        v-model="whetherCrossRegionalValue"
        @change="onSearch"
        v-if="routerObject.flowSelect.whetherCrossRegional == 1"
      >
        跨区
      </el-checkbox> -->
      <div class="filter" @click="showFilter">
        <van-icon name="filter-o" />筛选
      </div>
    </div>
    <el-scrollbar class="djsList">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh(true)">
        <van-list
          v-model="loading"
          :finished="finished"
          :finished-text="showDeploySelect && !isDialog ? '' : '没有更多了'"
          :immediate-check="false"
          @load="onLoad"
        >
          <van-cell v-for="(item, index) in list" :key="index">
            <el-container>
              <el-main>
                <van-cell @click="get(item)" style="padding: 3px 3px">
                  <el-container>
                    <el-aside width="100px" style="height: 80px">
                      <van-image class="img" :src="getImgSrc(item.photo)" />
                    </el-aside>
                    <el-main style="overflow: hidden">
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
                        <span class="info-grade"
                          >{{ item.satisfaction || "-" }}分</span
                        >
                        <el-rate
                          v-if="item.satisfaction"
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
                            <span class="spanP"
                              >{{ item.serviceNumber || "-" }} 单
                            </span>
                          </span>
                        </van-col>
                        <van-col span="12" style="text-align: right">
                          <span class="span"
                            >服务商场数:
                            <span class="spanP"
                              >{{ item.serviceOrgNumber || "-" }} 个
                            </span>
                          </span>
                        </van-col>
                      </van-row>
                      <van-row>
                        <van-col
                          span="24"
                          v-if="jobLevelList && jobLevelList.length"
                        >
                          <span class="span"
                            >职称:<span class="spanP">{{
                              item.jobLevel
                                | dataFormat(
                                  jobLevelList,
                                  item,
                                  "jobLevelValue"
                                ) || "-"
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
                                  specialityList,
                                  item,
                                  "specialityValue"
                                ) || "-"
                            }}</span></span
                          >
                        </van-col>
                      </van-row>
                      <van-row>
                        <van-col span="24" class="djsAuthentication" @click.stop>
                          <span class="span djsAuthenticationSpan">认证：
                          </span>
                          <djsAuthenticationImg v-if="item.authList && item.authList.length"
                                                :list="item.authList"
                          ></djsAuthenticationImg>
                        </van-col>
                      </van-row>
                    </el-main>
                  </el-container>
                </van-cell>
              </el-main>
              <el-footer style="height: auto; padding: 0px 0px">
                <van-row v-if="isDJGZDYXDJ">
                  <van-col span="24">
                    <span class="span"
                      >接单总数:
                      <span class="spanP"
                        >{{ item.totalOrders || "-" }}单</span
                      ></span
                    >
                  </van-col>
                </van-row>
                <van-row v-if="isDJGZDYXDJ">
                  <van-col span="24">
                    <span class="span"
                      >平均接单数:
                      <span class="spanP"
                        >{{ item.averageRate || "-" }}单/场次</span
                      ></span
                    >
                  </van-col>
                </van-row>
                <van-row v-if="isDJGPXDJ">
                  <van-col span="24">
                    <span class="span"
                      >月平均点将天数:
                      <span class="spanP"
                        >{{ item.monthAverage || "-" }}天</span
                      ></span
                    >
                  </van-col>
                </van-row>
                <van-row v-if="isDJG">
                  <van-col span="8">
                    <span class="span"
                      >A级:
                      <span class="spanP"
                        >{{ item.marketLevelA || "-" }}个</span
                      ></span
                    >
                  </van-col>
                  <van-col span="8">
                    <span class="span"
                      >B级:
                      <span class="spanP"
                        >{{ item.marketLevelB || "-" }}个</span
                      ></span
                    >
                  </van-col>
                  <van-col span="8">
                    <span class="span"
                      >C级:
                      <span class="spanP"
                        >{{ item.marketLevelC || "-" }}个</span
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
                  ><span v-if="isDJGPXDJ" class="span"
                    >认证课程:<span class="spanP ellipsis">{{
                      item.certificationCourses
                    }}</span></span
                  >
                  <span class="span"
                    >标签:
                    <span v-if="item.goodServiceItem" class="spanP ellipsis">
                      <van-tag
                        round
                        v-for="(item, index) in item.goodServiceItem.split(',')"
                        :key="index"
                        size="small"
                        style="margin-right: 5px; padding: 0px 8px"
                        color="#F59A23"
                        >{{ item }}</van-tag
                      >
                    </span>
                    <span v-else>-</span>
                  </span>
                </van-row>
                <van-row v-if="isTKLDJ"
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
                        v-if="!isDialog"
                        @click="checkDj(item)"
                        type="warning"
                        size="small"
                        >我要点将</el-button
                      >
                      <el-button
                        v-else
                        @click="selectDj(item)"
                        type="warning"
                        size="mini"
                        >选择</el-button
                      >
                    </div>
                  </van-col>
                </van-row>
              </el-footer>
            </el-container>
          </van-cell>
        </van-list>
      </van-pull-refresh>
      <div class="no-data" v-if="showDeploySelect && !isDialog && !loading">
        <p class="no-data__tips">
          没有可选择的点将师，点击我要点将则愿意接受主管调配点将师
        </p>
        <el-button @click="checkDj()" type="warning" size="small"
          >我要点将</el-button
        >
      </div>
    </el-scrollbar>
    <filter-popup
      ref="filterPopup"
      :filerConfig.sync="filerConfig"
      @handleSelect="handleSelect"
    ></filter-popup>
  </div>
</template>

<script>
import { mapState } from "vuex";
import req from "@/request.js";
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
import deepmerge from "deepmerge";
import utils from "@third-part/hotent-ui/src/utils.js";
import FilterPopup from "./dj/FilterPopup.vue";
import srcUtils from "@/utils.js";
import djsAuthenticationImg from "@/components/assp/components/djsAuthenticationImg";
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
    djsAuthenticationImg
  },
  props: {
    isDialog: {
      type: Boolean,
      default: false
    },
    ganged: Object
  },
  data() {
    return {
      specialityList: [], //专业
      isShowJobLevelList: true, // 是否展示职称筛选
      jobLevelList: [], //职称
      jobLevelTree: [], //职称
      searchValue: "",
      whetherCrossRegionalValue: false,
      portal: req.getContext().portal,
      defaultQuery: [],
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "BUSINESS_LINE_ID_",
            relation: "AND",
            value: ""
          },
          {
            group: "main",
            operation: "EQUAL",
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
      filerConfig: {
        title: "筛选点将师",
        dataList: []
      }
    };
  },
  watch: {
    isShowJobLevelList(nval, oval) {
      if (!nval) {
        this.filerConfig.dataList = this.filerConfig.dataList.filter(_ => {
          return _.key != "JOB_LEVEL_";
        });
      }
    }
  },
  async created() {
    await this.initData();
  },

  methods: {
    async initDataBefore() {
      this.resetData();
      await this.initData();
      this.onLoad(true);
    },
    getOrgInfo() {
      return new Promise((resolve) => {
        this.divisionList = []
        this.$store
          .dispatch("ucenterDic/loadMarketClassify", {
            filterOrgClassify: true
          })
          .then(resp => {
            this.marketClassify = resp;
            this.marketClassify.forEach(cur => {
              if (cur.type === "business_division" && !this.divisionList.includes(cur.belongMarketClassify)) {
                this.divisionList.push(cur.belongMarketClassify);
              }
            });
            resolve(true)
          });
      })
    },
    async initData() {
      await this.getOrgInfo();
      await this.getQueryPar();
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        const jobKey =
          this.query.querys[0].value + "_" + this.query.querys[1].value;
        let spKey = this.$asspMobileUtils.ZYDicKey(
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
        // 是否跨区
        if (this.routerObject.flowSelect.whetherCrossRegional == 1) {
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
          this.isShowJobLevelList &&
          Array.isArray(this.jobLevelTree) &&
          this.jobLevelTree.length > 0
        ) {
          let jobCofig = {
            label: "职称选择",
            key: "job_level",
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
            key: "SPECIALITY_",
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
        if (this.isDialog) {
          this.onLoad(true);
        }
      });
    },
    get(row) {
      let query = {
        whetherCrossRegional: this.whetherCrossRegionalValue,
        whetherOverlap: this.routerObject.flowSelect.whetherOverlap,
        BUSINESS_ONLINE_ID_: this.query.querys[0].value,
        DJS_TYPE_: this.query.querys[1].value
      };
      if (this.isDialog && this.ganged) {
        // 加上 选择器的参数
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          if (this.ganged.bind[key] && value) {
            query[key] = value;
          }
        });
      }
      this.$router.push({
        path: "/pointGeneralGet/" + row.id + "/show",
        query: query
      });
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    selectDj(item) {
      if (!this.testSpecialityJobLevel(item)) return;
      this.$emit("handleDialogSure", item);
    },
    checkDj(item) {
      if (item && !this.testSpecialityJobLevel(item)) return;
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
    testSpecialityJobLevel(item) {
      const businessOnlineId = this.routerObject.flowSelect.businessOnlineId;
      const djType = this.routerObject.selectDjType.key;
      if (item.existence === 0) {
        Toast("该点将师暂时无法提供服务，不可发起点将!");
        return;
      }
      if (
        !item.djsServiceInfoList ||
        !item.djsServiceInfoList.length ||
        item.djsServiceInfoList[0].canStartFlow != "1"
      ) {
        Toast("该点将师不可选择，请联系管理员！");
        return;
      }
      if (
        srcUtils.judgeSpeciality(businessOnlineId, djType) &&
        !item.speciality
      ) {
        Toast("没有配置专业，请联系管理员！");
        return;
      } else if (
        srcUtils.judgeJobLevel(businessOnlineId, djType) &&
        !item.jobLevel
      ) {
        Toast("没有配置职称，请联系管理员！");
        return;
      }
      return true;
    },
    async startDj(item) {
      if (item && !this.testSpecialityJobLevel(item)) return;
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (
        this.routerObject.flowSelect.businessOnlineId == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(this.routerObject.selectDjType.key)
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

      // 是否跨区点将
      queryOb["whetherCrossRegional"] = this.whetherCrossRegionalValue;
      //是否重叠点将
      queryOb["whetherOverlap"] = this.routerObject.flowSelect.whetherOverlap;
      queryOb["user"] = user;
      queryOb["djs"] = item || {};
      queryOb["djType"] = this.routerObject.selectDjType;
      queryOb["deploySelect"] = this.deploySelect;
      const flowDefId = this.routerObject.flowDefId;
      let orgBelongMarketClassify = this.routerObject.querys[0].value;
      const brandCategory = this.brandCategorys[orgBelongMarketClassify];
      queryOb["brandCategory"] = brandCategory;
      // 职能部门点将不传事业部
      if (
        this.divisionList.includes(orgBelongMarketClassify)
      )
        orgBelongMarketClassify = "";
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
      const res = this.$http.post("${portal}/assp/flowSelect/v1/getList", {
        businessOnlineId: classify,
        djType: djsType
      });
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
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        const classify = formValue.data.djsqjb.BUSINESS_ONLINE_ID_;
        const djsType = formValue.data.djsqjb.DJS_TYPE_;
        if (!this.isDialog) await this.initializationSerch(classify, djsType);
        this.query.querys[0].value = formValue.data.djsqjb.BUSINESS_ONLINE_ID_;
        this.query.querys[1].value = formValue.data.djsqjb.DJS_TYPE_;
        this.routerObject.querys = this.query.querys;
        this.routerObject.selectDjType = {
          key: formValue.data.djsqjb.DJS_TYPE_,
          name: formValue.data.djsqjb.DJS_TYPE_NAME_
        };
      } else {
        this.routerObject = JSON.parse(
          Base64.decode(decodeURIComponent(this.$route.query.routerObject))
        );
        this.query.querys = this.routerObject.querys;
      }
    },
    onLoad(isPage) {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        this.query.querys[0].value = formValue.data.djsqjb.BUSINESS_ONLINE_ID_;
        this.query.querys[1].value = formValue.data.djsqjb.DJS_TYPE_;
        if (this.isSupervisor) {
          // 木门点将 第二个节点选点将师，跨区只选【其他、全国】区域的点将师，去掉whetherCrossRegional, 加多一个 orgId
          const index = this.query.querys.findIndex(item => {
            return item.property === "whetherCrossRegional";
          });
          const index1 = this.query.querys.findIndex(item => {
            return item.property === "ORG_ID_";
          });
          if (index1 == -1) {
            let queryItem = {
              group: "main",
              operation: "EQUAL",
              property: "ORG_ID_",
              relation: "AND",
              value: formValue.data.djsqjb.ORG_ID_
            };
            index != -1
              ? this.query.querys.splice(index, 1, queryItem)
              : this.query.querys.push(queryItem);
          }
        }
        // 橱柜主动营销点将师选择器要筛选独立工作室总监或外部点将师
        if (
          this.query.querys[0].value === "OP-CG0" &&
          this.query.querys[1].value === "ZDYXDJ"
        ) {
          this.isShowJobLevelList = false;
          const formValue = utils.getOnlineFormInstance(this);
          this.defaultQuery = [
            {
              property: "JOB_LEVEL_",
              value: "dlgzszj",
              group: "defaultQuery",
              operation: "EQUAL",
              relation: "OR"
            },
            {
              group: "defaultQuery",
              operation: "EQUAL",
              property: "djs_type", // 内部点将师 0；外部点将师 1；商场点将师 2
              relation: "OR",
              value: 1
            }
          ];
        }
      }
      if (this.routerObject.flowSelect.whetherCrossRegional == 1) {
        this.query.querys.map(item => {
          if (item.property === "whetherCrossRegional") {
            item.value = this.whetherCrossRegionalValue;
          }
        });
      }
      let postData = JSON.parse(JSON.stringify(this.query));
      if (this.isDialog && this.ganged) {
        // 加上 选择器的参数
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          const index = postData.querys.findIndex(item => {
            return item.property === key;
          });
          if (this.ganged.bind[key] && key === "whetherCrossRegional") {
            if (index > -1) postData.querys.splice(index, 1);
            postData.querys.push({
              property: key,
              value: this.isSupervisor && value == "0" ? false : true,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          } else if (this.ganged.bind[key] && key === "classification") {
            if (index > -1) postData.querys.splice(index, 1);
            postData.querys.push({
              property: key,
              value: value,
              group: "main",
              operation: "IN",
              relation: "AND"
            });
          } else if (this.ganged.bind[key] && value) {
            if (index > -1) postData.querys.splice(index, 1);
            postData.querys.push({
              property: key,
              value: value,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
        });
      } else {
        // 非弹窗橱柜主动营销点将师选择器要去除外部点将师
        if (
          this.query.querys[0].value === "OP-CG0" &&
          this.query.querys[1].value === "ZDYXDJ"
        ) {
          postData.querys.push({
            group: "main",
            operation: "NOT_EQUAL",
            property: "djs_type", // 内部点将师 0；外部点将师 1；商场点将师 2
            relation: "AND",
            value: 1
          });
        }
      }
      if (this.defaultQuery.length) {
        this.defaultQuery.map(query => {
          const index = postData.querys.findIndex(item => {
            return item.property === query.property;
          });
          if (index > -1) postData.querys.splice(index, 1);
        });
        postData.querys = postData.querys.concat(this.defaultQuery);
      }
      postData.querys = this.formatData(postData.querys);
      req
        .post(this.portal + "/assp/djsInfo/v1/selectDjsList", postData)
        .then(response => {
          if (isPage) {
            this.list = response.data.rows;
          } else {
            this.list = this.list.concat(response.data.rows);
          }
          this.query.pageBean.page = this.query.pageBean.page + 1;
          if (response.data.total == this.list.length) {
            this.finished = true;
          } else {
            this.finished = false;
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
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
      return querys;
    },
    onRefresh(isPage) {
      if (isPage) {
        this.query.pageBean.page = 1;
        //下拉刷新不在调用onLoad
        this.finished = true;
      } else {
        // 清空列表数据
        this.finished = false;
      }
      this.onLoad(isPage);
    },
    onSearchChange() {
      this.list = [];
      this.query.pageBean.page = 1;
      this.finished = false;
      this.search();
    },
    onSearch() {
      this.list = [];
      this.query.pageBean.page = 1;
      this.finished = false;
      this.search();
    },
    search() {
      this.loading = true;
      let pageBean = deepmerge({}, this.query, { clone: true });
      pageBean.pageBean = { page: 1, pageSize: 20, total: 1 };
      if (this.searchValue) {
        pageBean.querys.push({
          property: "FULL_NAME_",
          value: this.searchValue,
          group: "queryStr",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.routerObject.flowSelect.whetherCrossRegional == 1) {
        pageBean.querys.map(item => {
          if (item.property === "whetherCrossRegional") {
            item.value = this.whetherCrossRegionalValue;
          }
        });
      }
      if (this.isDialog && this.ganged) {
        // 加上 选择器的参数
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          const index = pageBean.querys.findIndex(item => {
            return item.property === key;
          });
          if (this.ganged.bind[key] && key === "whetherCrossRegional") {
            if (index > -1) pageBean.querys.splice(index, 1);
            pageBean.querys.push({
              property: key,
              value: this.isSupervisor && value == "0" ? false : true,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          } else if (this.ganged.bind[key] && value) {
            if (index > -1) pageBean.querys.splice(index, 1);
            pageBean.querys.push({
              property: key,
              value: value,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
        });
        // 橱柜主动营销点将师选择器要筛选独立工作室总监或外部点将师
        if (
          this.query.querys[0].value === "OP-CG0" &&
          this.query.querys[1].value === "ZDYXDJ"
        ) {
          this.isShowJobLevelList = false;
          this.defaultQuery = [
            {
              property: "JOB_LEVEL_",
              value: "dlgzszj",
              group: "defaultQuery",
              operation: "EQUAL",
              relation: "OR"
            }
          ];
        }
      } else {
        // 非弹窗橱柜主动营销点将师选择器要去除外部点将师
        if (
          this.query.querys[0].value === "OP-CG0" &&
          this.query.querys[1].value === "ZDYXDJ"
        ) {
          pageBean.querys.push({
            group: "main",
            operation: "NOT_EQUAL",
            property: "djs_type", // 内部点将师 0；外部点将师 1；商场点将师 2
            relation: "AND",
            value: 1
          });
        }
      }
      if (this.defaultQuery.length) {
        this.defaultQuery.map(query => {
          const index = pageBean.querys.findIndex(item => {
            return item.property === query.property;
          });
          if (index > -1) pageBean.querys.splice(index, 1);
        });
        pageBean.querys = pageBean.querys.concat(this.defaultQuery);
      }
      pageBean.querys = this.formatData(pageBean.querys);
      req
        .post(this.portal + "/assp/djsInfo/v1/selectDjsList", pageBean)
        .then(response => {
          this.list = response.data.rows;
          if (response.data.rows.length < 20) {
            this.finished = true;
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    },
    resetData() {
      this.query = {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [],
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
      };
      this.searchValue = "";
      this.list = [];
    },
    showFilter() {
      this.$refs.filterPopup.openPage();
    },
    /**
     * @param (Boolean) status true:确定 false:取消
     */
    handleSelect(status) {
      if (!status) return;
      let oldQuery = [];
      let newQuery = [];
      this.filerConfig.dataList.forEach(item => {
        item.list.forEach(it => {
          if (it.selected) {
            newQuery.push({
              group: "main",
              operation: "EQUAL",
              property: item.key,
              relation: "AND",
              value: it.value
            });
            if (item.key === "whetherCrossRegional") {
              this.whetherCrossRegionalValue = it.value;
            }
          }
        });
      });
      // 剔除筛选的内容
      oldQuery = this.query.querys.filter(quy => {
        return !newQuery.some(i => quy.property === i.property);
      });
      this.query.querys = oldQuery.concat(newQuery);
      this.list = [];
      this.query.pageBean.page = 1;
      this.finished = false;
      this.search();
    }
  },
  beforeRouteEnter(to, from, next) {
    const resetRouterName = [
      "selectDjScondition",
      "yiguiDj",
      "chuguiDj",
      "dajiajuDj"
    ];
    if (resetRouterName.includes(from.name)) {
      if (to.meta.isBack) {
        to.meta.isBack = false;
      }
      next(vm => {
        if (!to.meta.isBack) {
          vm.initDataBefore();
        }
      });
    } else {
      next();
    }
  },
  filters: {
    dataFormat(value, list, row, key) {
      var item = list.find(v => {
        return v.key == value;
      });
      if (item == undefined) {
        return "-";
      } else {
        if (row && key) {
          row[key] = item.name;
        }
        return item.name;
      }
    }
  },
  computed: {
    showDeploySelect() {
      if (this.isDialog) return false;
      return (
        !this.list.length && this.routerObject && this.routerObject.selectDjType && this.routerObject.selectDjType.key === "TKLDJ"
      );
    },
    // 是否在列表中直接发起主管调配
    deploySelect() {
      if (this.isDialog) return "0";
      return !this.list.length && this.routerObject.selectDjType.key === "TKLDJ"
        ? "1"
        : "0";
    },
    isTKLDJ() {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        return formValue.data.djsqjb.DJS_TYPE_ === "TKLDJ";
      } else {
        return this.routerObject.selectDjType.key === "TKLDJ";
      }
    },
    isDJG() {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        return formValue.data.djsqjb.BUSINESS_ONLINE_ID_ === "OP-DJG1";
      } else {
        return this.routerObject.flowSelect.businessOnlineId === "OP-DJG1";
      }
    },
    isDJGZDYXDJ() {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        return (
          formValue.data.djsqjb.DJS_TYPE_ === "ZDYXDJ" &&
          formValue.data.djsqjb.BUSINESS_ONLINE_ID_ === "OP-DJG1"
        );
      } else {
        return (
          this.routerObject.flowSelect.businessOnlineId === "OP-DJG1" &&
          this.routerObject.selectDjType.key === "ZDYXDJ"
        );
      }
    },
    isDJGPXDJ() {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        return (
          formValue.data.djsqjb.DJS_TYPE_ === "PXDJ" &&
          formValue.data.djsqjb.BUSINESS_ONLINE_ID_ === "OP-DJG1"
        );
      } else {
        return (
          this.routerObject.flowSelect.businessOnlineId === "OP-DJG1" &&
          this.routerObject.selectDjType.key === "PXDJ"
        );
      }
    },
    isSupervisor() {
      if (this.isDialog) {
        const formValue = utils.getOnlineFormInstance(this);
        return (
          formValue.data.djsqjb.BUSINESS_ONLINE_ID_ == "OP-MM0" &&
          formValue.data.djsqjb.DJS_TYPE_ == "PXDJ"
        )
      } else {
        return false
      }
    },
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  }
};
</script>
<style scoped>
.djsList {
  height: calc(100vh - 46px - 54px - 28px);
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
