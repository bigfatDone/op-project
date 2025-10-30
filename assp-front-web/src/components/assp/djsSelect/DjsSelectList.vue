<template>
  <div id="djsSelectList">
    <div id="topQueryArea">
      <table>
        <tr v-if="!isDialog">
          <th>点将流程:</th>
          <td colspan="3">
            {{ selectClassify.orgBelongMarketClassifyName }} >>
            {{ selectDjType.name }}
            <div class="btnRight">
              <el-button
                size="mini"
                @click="
                  dialogVisible = true;
                  clickClassify(selectClassify);
                "
                >切换</el-button
              >
            </div>
          </td>
        </tr>
        <tr v-if="!isDialog && isShowOrg">
          <th>点将师所属部门:</th>
          <td colspan="3">
            <UCSelectorOrg
              @onConfirm="orgConfirm"
              @handleRemove="handleRemove"
            ></UCSelectorOrg>
          </td>
        </tr>
        <tr v-if="flowSelect.whetherCrossRegional == 1">
          <th>区域:</th>
          <td colspan="3">
            <el-checkbox v-model="query.querys[6].value"
              >跨区域点将</el-checkbox
            >
          </td>
        </tr>
        <tr v-if="specialityList && specialityList.length">
          <th>专业:</th>
          <td colspan="3">
            <div>
              <el-radio-group
                v-model="query.querys[3].value"
                size="mini"
                :disabled="selectCurrent"
              >
                <el-radio-button label="all">全部</el-radio-button>
                <el-radio-button
                  :label="item.key"
                  v-for="item in specialityList"
                  v-show="handleIsShow(item.isShow)"
                  :key="item.key"
                  >{{ item.name }}</el-radio-button
                >
              </el-radio-group>
            </div>
          </td>
        </tr>
        <tr
          v-if="isShowJobLevelList && jobLevelList && jobLevelList.length > 0"
        >
          <th>职称:</th>
          <td colspan="3">
            <div>
              <el-radio-group v-model="query.querys[4].value" size="mini">
                <el-radio-button label="all">全部</el-radio-button>
                <el-radio-button
                  :label="item.key"
                  v-for="item in jobLevelTree"
                  :key="item.key"
                  >{{ item.name }}</el-radio-button
                >
              </el-radio-group>
            </div>
          </td>
        </tr>
      </table>

      <el-row class="querySlor">
        <el-col :span="12">
          <div>
            <el-radio-group v-model="query.sorter[0].property" size="mini">
              <el-radio-button label="ID_">
                默认排序 <span class="el-icon-caret-bottom"></span>
              </el-radio-button>
              <el-radio-button label="SCORE_">
                平均满意度 <span class="el-icon-caret-bottom"></span>
              </el-radio-button>
              <el-radio-button label="SELECT_COUNT">
                服务单数 <span class="el-icon-caret-bottom"></span>
              </el-radio-button>
              <el-radio-button label="QUOTATION_PRICE_">
                点将牌价 <span class="el-icon-caret-bottom"></span>
              </el-radio-button>
            </el-radio-group>
          </div>
        </el-col>
        <el-col :span="12">
          <div>
            <div style="float: right; margin-right: 20px">
              <el-input
                size="mini"
                style="width: 200px"
                placeholder="请输入点将师姓名"
                v-model="query.querys[5].value"
                class="input-with-select"
              >
                <el-button
                  slot="append"
                  icon="el-icon-search"
                  @click="loadData(true)"
                  size="mini"
                ></el-button>
              </el-input>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div
      id="djsSelect"
      class="page-djs"
      :style="'overflow-y: scroll;' + 'height: ' + pageDjsHeight + 'px;'"
      v-loading.fullscreen.lock="fullscreenLoading"
    >
      <template v-if="data.length === 0">
        <el-container class="dsj-container" v-if="showDeploySelect">
          <el-main class="deploy">
            <p>没有可选择的点将师，点击我要点将则愿意接受主管调配点将师</p>
            <el-button
              v-if="!isDialog && hasPermission('pc_create_dj', 'MTDS')"
              @click="djCheck(0)"
              type="warning"
              size="mini"
              >我要点将</el-button
            >
          </el-main>
        </el-container>
      </template>
      <template v-else>
        <div :key="row.id" v-for="(row, index) in data">
          <el-container
            class="dsj-container"
            :class="{ 'first-djs': index == 0 }"
          >
            <el-aside width="130px">
              <el-avatar
                shape="square"
                :size="120"
                :src="getImgSrc(row.photo)"
              ></el-avatar>
            </el-aside>
            <el-main style="overflow:hidden;margin-right: 20px">
              <el-form
                class="search-panel"
                :inline="true"
                label-position="right"
                size="small"
              >
                <el-form-item>
                  <h3 class="fullname">{{ row.fullName }}</h3>
                </el-form-item>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="点将牌价:">
                      <span class="orangeFont"
                        >{{ row.quotationPrice }}元/</span
                      >
                      <span class="orangeFont" v-if="row.chargeType == '1'"
                        >项目</span
                      >
                      <span class="orangeFont" v-else-if="row.chargeType == '2'"
                        >天</span
                      >
                      <span class="orangeFont" v-else>㎡</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="平均满意度:">
                      <span class="orangeFont"
                        >{{ row.satisfaction || "-" }}分</span
                      >
                      <el-rate
                        v-if="row.satisfaction"
                        v-model="row.satisfaction"
                        disabled
                        style="display: inline-block; margin-left: 8px"
                      >
                      </el-rate>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="服务单数:">
                      <span class="orangeFont"
                        >{{ row.serviceNumber || "-" }} 单</span
                      >
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="服务商场数:">
                      <span class="orangeFont"
                        >{{ row.serviceOrgNumber || "-" }} 个</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="当年点将天数:">
                      <span class="orangeFont"
                        >{{ row.serviceDays || "-" }} 天</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <!-- v-if="!isDJG" -->
                    <el-form-item label="在职年限:">
                      <span class="orangeFont">{{ row.serviceDt }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-form-item label="认证:">
                    <djsAuthenticationImg
                      v-if="row.authList && row.authList.length"
                      :list="row.authList"
                    ></djsAuthenticationImg>
                  </el-form-item>
                </el-row>
                <el-row>
                  <el-col v-if="isDJG" :span="8">
                    <el-form-item v-if="isDJGZDYXDJ" label="平均接单数:">
                      <span class="orangeFont"
                        >{{ row.averageRate || "-" }} 单/场次</span
                      >
                    </el-form-item>
                    <el-form-item v-if="isDJGPXDJ" label="月平均点将天数:">
                      <span class="orangeFont"
                        >{{ row.monthAverage || "-" }} 天</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item
                      label="职称:"
                      v-if="jobLevelList && jobLevelList.length > 0"
                    >
                      <span class="orangeFont">{{
                        row.jobLevel
                          | dataFormat(jobLevelList, row, "jobLevelValue")
                      }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col
                    v-if="selectClassify.orgBelongMarketClassify != 'OP-CXFZ0'"
                    :span="8"
                  >
                    <!-- v-else-if="selectDjType.key == 'PXDJ'" -->
                    <el-form-item label="专业:">
                      <span class="orangeFont">{{
                        row.speciality
                          | dataFormat(specialityList, row, "specialityValue")
                      }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row v-if="isDJGZDYXDJ || isDJGPXDJ">
                  <el-col :span="8">
                    <el-form-item label="A级商场:">
                      <span class="orangeFont"
                        >{{ row.marketLevelA || "-" }} 个</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="B级商场:">
                      <span class="orangeFont"
                        >{{ row.marketLevelB || "-" }} 个</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="C级商场:">
                      <span class="orangeFont"
                        >{{ row.marketLevelC || "-" }} 个</span
                      >
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row v-if="false">
                  <el-col :span="24">
                    <div class="flex">
                      <label class="left el-form-item__label">擅长:</label>
                      <div class="right">{{ row.proficient }}</div>
                    </div>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="标签:">
                      <template v-if="row.goodServiceItem">
                        <el-tag
                          v-for="(item, index) in row.goodServiceItem.split(
                            ','
                          )"
                          :key="index"
                          size="small"
                          >{{ item }}</el-tag
                        >
                      </template>
                      <span v-else>-</span>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </el-main>
            <el-aside width="120px">
              <template>
                <el-button
                  v-if="!isDialog && hasPermission('pc_create_dj', 'MTDS')"
                  style="margin-top: 30px"
                  @click="djCheck(index)"
                  type="warning"
                  size="mini"
                  >我要点将</el-button
                >
                <el-button
                  v-if="isDialog"
                  style="margin-top: 30px"
                  @click="selectDj(index)"
                  type="warning"
                  size="mini"
                  >选择</el-button
                >
              </template>
              <!-- <template v-else>
                  <el-button
                    v-if="isDialog"
                    style="margin-top: 30px;"
                    @click="selectDj(index)"
                    type="warning"
                    size="mini"
                    >选择</el-button
                  >
                </template> -->
              <el-link style="margin-top: 20px" @click="get(row.id)"
                >查看详细资料>></el-link
              >
            </el-aside>
          </el-container>
          <el-divider></el-divider>
        </div>
      </template>
    </div>
    <div class="block">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="query.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 500]"
        :page-size="query.pageBean.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="query.pageBean.total"
      ></el-pagination>
    </div>

    <div class="feedback">
      <a target="_blank" :href="feedbackUrl"> 反馈投诉 </a>
    </div>

    <el-dialog
      v-if="!isDialog"
      title="请选择点将流程"
      :visible.sync="dialogVisible"
      width="33%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="handleClose"
      :show-close="false"
    >
      <el-form ref="form" :model="query">
        <el-form-item label="所属事业部" label-suffix=":">
          <el-button-group>
            <el-button
              v-for="(orgBelongMarketClassify,
              index) in orgBelongMarketClassifys"
              :key="index"
              size="mini"
              :type="
                selectClassify.orgBelongMarketClassify ==
                orgBelongMarketClassify.orgBelongMarketClassify
                  ? 'primary'
                  : 'default'
              "
              @click="clickClassify(orgBelongMarketClassify)"
              >{{
                orgBelongMarketClassify.orgBelongMarketClassifyName
              }}</el-button
            >
          </el-button-group>
          <div class="redClass" v-if="forbiddenClassify.length">
            提示：
            <span v-for="(item, index) in forbiddenClassify" :key="index">
              <span>{{ item.orgBelongMarketClassifyName }}</span>
              <span v-if="index + 1 < forbiddenClassify.length">、</span>
            </span>
            为拟淘汰或淘汰状态，不可发起点将。
          </div>
        </el-form-item>
        <el-form-item label="点将类型">
          <el-button-group>
            <el-button
              v-for="djType in djTypeList"
              :key="djType.key"
              size="mini"
              :type="selectDjType.key == djType.key ? 'primary' : 'default'"
              @click="clickDjType(djType)"
              >{{ djType.name }}</el-button
            >
          </el-button-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="goToHome">返回首页</el-button>
        <el-button type="primary" @click="startSelectDj">开始点将</el-button>
      </span>
    </el-dialog>
    <!-- 点将师服务项目 -->
    <dj-service-project
      ref="serviceProjects"
      :curDepartmentType="curDepartmentType"
      :data="data"
      @onConfirm="startDj"
    ></dj-service-project>
  </div>
</template>
<script>
import req from "@/request.js";
import UCSelectorOrg from "@/components/dialog/UCSelectorOrg.vue";
import { Base64 } from "js-base64";
import utils from "@/hotent-ui-util.js";
import srcUtils from "@/utils";
import { getCookie } from "@/helper/cookieExpand";
import DjsInfoGetFnc from "../djs/dialog/djsInfoGet";
import Permission from "@/mixins/permission.js";
import djServiceProject from "./components/djsServiceProject";
import OnChooseProject from "./components/chooseProject";
import djsAuthenticationImg from "@/components/assp/djs/components/djsAuthenticationImg";
import dj from "@/api/dj.js";
export default {
  mixins: [Permission],
  props: {
    isDialog: {
      type: Boolean,
      default: false
    },
    selectCurrent: {
      type: Boolean,
      default: false
    },
    ganged: Object
  },
  components: { UCSelectorOrg, djServiceProject, djsAuthenticationImg },
  data() {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    return {
      // currentIndex: 0, // 当前所选点将师索引
      isShowOrg: false, // 不展示所属部门
      orgInfo: null, // 经销信息
      intIsQuery: false,
      fullscreenLoading: false,
      djTypeList: [],
      dicDjTypeList: [],
      djTypes: {},
      deptIds: [],
      currentUser: user,
      curDepartmentType: user.attributes.departmentType,
      orgId: user.attributes.orgId,
      orgNo: user.attributes.departmentNo,
      specialityList: [], //专业
      isShowJobLevelList: true, // 是否展示职称筛选
      jobLevelList: [], //职称
      specialityTree: [], //专业
      jobLevelTree: [], //职称
      marketClassify: [], //所有点将事业部
      divisionList: [], //所有职能事业部
      selectDjType: {},
      orgBelongMarketClassifys: [],
      selectClassify: {},
      flowSelect: {},
      dialogVisible: true,
      pageDjsHeight: 300,
      portal: req.getContext().portal,
      data: [],
      brandCategorys: {
        "OP-ZZAO": {
          brand: "",
          category: "",
          name: "欧派-制造事业部"
        },
        "OP-JJYP0": {
          brand: "",
          category: "",
          name: "欧派-家居用品"
        },
        "OP-BNS0": {
          brand: "brand_baunis",
          category: "",
          name: "欧派-意大利miform整体家居"
        },
        "OP-RZ0": {
          brand: "brand_oppein",
          category: "category_qiangshi",
          name: "欧派-软装"
        },
        "OP-YG0": {
          brand: "brand_oppein",
          category: "category_yigui",
          name: "欧派-衣柜"
        },
        "OP-CG0": {
          brand: "brand_oppein",
          category: "category_chugui",
          name: "欧派-厨房"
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
        "OP-JSMC0": {
          brand: "brand_oppein",
          category: "category_jinshumenchuang",
          name: "欧铂尼-金属门窗"
        }
      },
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "business_line_id",
            relation: "AND",
            value: ""
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "dj_type",
            relation: "AND",
            value: ""
          },
          {
            //点将类型
            group: "main",
            operation: "IN",
            property: "DEPT_ID_",
            relation: "AND",
            value: ""
          },
          {
            //专业
            group: "main",
            operation: "EQUAL",
            property: "speciality",
            relation: "AND",
            value: "all"
          },
          {
            //职称
            group: "main",
            operation: "EQUAL",
            property: "job_level",
            relation: "AND",
            value: "all"
          },
          {
            group: "main",
            operation: "LIKE",
            property: "FULL_NAME_",
            relation: "AND",
            value: ""
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "whetherCrossRegional",
            relation: "AND",
            value: false
          }
        ],
        sorter: [
          {
            property: "is_top",
            direction: "DESC"
          },
          {
            direction: "DESC",
            property: "UPDATE_TIME_"
          }
        ]
      },
      defaultQuery: [],
      squareUrl:
        "https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png",
      baseOrgByBusinessLine: [],
      JTNBDJPersonnelList: [],
      forbiddenClassify: []
    };
  },
  computed: {
    markets() {
      const orgClassify =
        this.orgInfo &&
        this.orgInfo.reduce((prev, cur) => {
          prev.push(cur.orgBelongMarketClassify);
          return prev;
        }, []);
      const marketsArray = Array.from(new Set(orgClassify));
      return marketsArray.join(",");
    },
    feedbackUrl() {
      const token = getCookie("Oauth2-AccessToken");
      return `${window.context.mtdsApp}/feedback/#/pages/feedback/feedbackApply?categoryType=feedback_complaint&token=${token}&channelType=assp__channel&applicationType=business`;
    },
    showDeploySelect() {
      // if (
      //   this.selectClassify.orgBelongMarketClassify === "OP-YG0" &&
      //   this.selectDjType.key === "TKLDJ"
      // ) {
      //   return true;
      // }
      return false;
    },
    // 是否在列表中直接发起主管调配
    deploySelect() {
      if (this.showDeploySelect && this.data.length === 0) {
        return "1";
      } else {
        return "0";
      }
    },
    showMainAchievements() {
      if (
        this.selectClassify.orgBelongMarketClassify === "OP-YG0" &&
        this.selectDjType.key === "TKLDJ"
      ) {
        return true;
      }
      return false;
    },
    isDJG() {
      return this.selectClassify.orgBelongMarketClassify === "OP-DJG1";
    },
    isDJGZDYXDJ() {
      // 整装大家居主动营销
      return (
        this.selectClassify.orgBelongMarketClassify === "OP-DJG1" &&
        this.selectDjType.key === "ZDYXDJ"
      );
    },
    isDJGPXDJ() {
      // 整装大家居培训点将
      return (
        this.selectClassify.orgBelongMarketClassify === "OP-DJG1" &&
        this.selectDjType.key === "PXDJ"
      );
    }
  },
  mounted() {
    this.intIsQuery = false;
    if (this.$route.params.query != undefined) {
      let query = this.$route.params.query;
      let selectClassify = this.$route.params.selectClassify;
      let selectDjType = this.$route.params.selectDjType;
      this.query = query;
      this.selectClassify = selectClassify;
      this.selectDjType = selectDjType;
      this.initializationSerch();
    } else if (this.isDialog) {
      const formValue = utils.getOnlineFormInstance(this);
      this.selectClassify.orgBelongMarketClassify =
        formValue.data.djsqjb.BUSINESS_ONLINE_ID_;
      this.selectDjType.key = formValue.data.djsqjb.DJS_TYPE_;
      this.query.querys[0].value = formValue.data.djsqjb.BUSINESS_ONLINE_ID_;
      this.query.querys[1].value = formValue.data.djsqjb.DJS_TYPE_;
      const isSupervisor = formValue.data.djsqjb.is_supervisor_set_point_will_;
      if (isSupervisor === "1") {
        // this.query.querys[6].value = true;
        // 木门点将 第二个节点选点将师，跨区只选【其他、全国】区域的点将师，与后端约定加一个 orgId
        this.query.querys.push({
          group: "main",
          operation: "EQUAL",
          property: "ORG_ID_",
          relation: "AND",
          value: formValue.data.djsqjb.ORG_ID_
        });
      }
      this.initializationSerch();
    } else if (localStorage.getItem("djsSelectList") != undefined) {
      let localStorageDjsSelectList = JSON.parse(
        localStorage.getItem("djsSelectList")
      );
      if (localStorageDjsSelectList.flowDefId) {
        this.query = localStorageDjsSelectList.query;
        this.selectClassify = localStorageDjsSelectList.selectClassify;
        this.selectDjType = localStorageDjsSelectList.selectDjType;
        this.initializationSerch();
      }
    }
    this.loadInitData();
    this.refreshHeight();
  },

  watch: {
    "query.querys": {
      handler() {
        if (this.isDialog) {
          this.loadData(true);
        } else if (this.intIsQuery && !this.dialogVisible) {
          this.loadData(true);
        } else {
          this.intIsQuery = true;
        }
      },
      deep: true
    },
    "query.sorter": {
      handler(val) {
        this.loadData(true);
      },
      deep: true
    }
  },
  methods: {
    refreshHeight() {
      setTimeout(() => {
        if (window.innerHeight) {
          this.pageDjsHeight = window.innerHeight;
        } else if (document.body && document.body.clientHeight) {
          this.pageDjsHeight = document.body.clientHeight;
        }
        const djsSelectHeight = document.getElementById("djsSelect").offsetTop;
        if (window !== top) {
          this.pageDjsHeight = this.pageDjsHeight - djsSelectHeight - 60;
        } else {
          this.pageDjsHeight = this.pageDjsHeight - djsSelectHeight - 110;
        }
      }, 100);
    },
    async djCheck(index) {
      if (await this.hasFlowByNodeIdAlert()) return;
      const h = this.$createElement;
      if (index != -1) {
        if (!this.testSpecialityJobLevel(this.data[index])) return;
      }
      this.$store.dispatch("dj/djCheck").then(res => {
        if (res.code === "212008") {
          this.$msgbox({
            title: "",
            message: h("div", null, [
              h(
                "h3",
                { style: "text-indent:32px;" },
                "本商场有未评价的点将单，需评价才能发起点将。如当前账号有未评价的点将单，请您点击下方去评价按钮，去评价！"
              ),
              h(
                "p",
                { style: "color: gray;text-indent:30px;" },
                " 注：如本商场其他账号有未评价的点将单，请联系商场系统管理员admin，给admin权限，能查看该商场下全部未评价点将单！"
              )
            ]),
            showCancelButton: true,
            confirmButtonText: "去评价",
            cancelButtonText: "取消",
            beforeClose: (action, instance, done) => {
              if (action === "confirm") {
                this.$router.push({ name: "v-todo" }); // 待办页面
                done();
              } else {
                done();
              }
            }
          });
        } else if (
          index != -1 &&
          this.data[index].djType === "JTCXMSDJ" &&
          !this.isDialog
        ) {
          // this.checkServiceProject(index);
          // this.currentIndex = index;
          // 服务项目弹窗
          this.$refs.serviceProjects.checkServiceProject(index);
        } else if (
          this.selectClassify.orgBelongMarketClassify === "OP-ZZAO" &&
          !this.isDialog
        ) {
          this.ZZdj(index);
        } else {
          this.startDj(index);
        }
      });
    },
    async ZZdj(index) {
      const projectDetail = await OnChooseProject({
        djsId: this.data[index].id,
        djType: this.data[index].djType,
        markets: this.markets
      });
      this.startDj(index, projectDetail);
    },
    handleIsShow(isShow) {
      if (typeof isShow === "undefined") return true;
      return isShow;
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png";
    },
    selectDj(index) {
      let selectObj = this.data[index];
      if (!this.testSpecialityJobLevel(selectObj)) return;
      this.$emit("handleDialogSure", {
        selectObj: selectObj,
        whetherCrossRegional: this.query.querys[6].value
      });
    },
    getOrgInfo() {
      let paramsOrgBelongMarketClassify = "";
      let orgBelongMarketClassify = JSON.parse(
        JSON.stringify(this.selectClassify.orgBelongMarketClassify)
      );
      this.$store
        .dispatch("ucenterDic/loadMarketClassify", { filterOrgClassify: true })
        .then(resp => {
          this.marketClassify = resp;
          this.marketClassify.forEach(cur => {
            if (
              cur.type === "business_division" &&
              !this.divisionList.includes(cur.belongMarketClassify)
            ) {
              this.divisionList.push(cur.belongMarketClassify);
            }
          });
          if (
            this.divisionList.includes(
              this.selectClassify.orgBelongMarketClassify
            )
          )
            orgBelongMarketClassify = ""; // 职能部门的经销商信息
          if (
            !this.baseOrgByBusinessLine.some(
              item => item.orgBelongMarketClassify === "OP-CG0"
            ) &&
            orgBelongMarketClassify == "OP-CG0" &&
            this.selectDjType.key === "ZSSJDJ"
          ) {
            paramsOrgBelongMarketClassify = "OP-WY0";
          } else {
            paramsOrgBelongMarketClassify = orgBelongMarketClassify;
          }
          // 查询不传事业部参数
          let url =
            "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
            this.orgId +
            "&orgBelongMarketClassify=" +
            paramsOrgBelongMarketClassify;
          this.$http.get(url).then(response => {
            if (response.data.status) {
              const orgInfo = response.data.data || [];
              this.orgInfo = orgInfo.filter(
                item => item.orgForbiddenStatus == 0
              );
            }
          });
        });
    },
    testSpecialityJobLevel(selectObj) {
      if (selectObj.existence === 0) {
        this.$message.warning("该点将师暂时无法提供服务，不可发起点将");
        return;
      }
      if (
        !selectObj.djsServiceInfoList ||
        !selectObj.djsServiceInfoList.length ||
        selectObj.djsServiceInfoList[0].canStartFlow != "1"
      ) {
        this.$message.warning("该点将师不可选择，请联系管理员！");
        return;
      }
      if (
        srcUtils.judgeSpeciality(
          this.selectClassify.orgBelongMarketClassify,
          this.selectDjType.key
        )
      ) {
        if (!selectObj.speciality) {
          this.$message.warning("没有配置专业，请联系管理员！");
          return;
        } else {
          const item = this.specialityList.find(v => {
            return v.key == selectObj.speciality;
          });
          if (!item) {
            this.$message.warning("没有配置专业，请联系管理员！");
            return;
          } else {
            const item = this.specialityList.find(v => {
              return v.key == selectObj.speciality;
            });
            if (!item) {
              this.$message.warning("没有配置专业，请联系管理员！");
              return;
            }
          }
        }
      }
      if (
        srcUtils.judgeJobLevel(
          this.selectClassify.orgBelongMarketClassify,
          this.selectDjType.key
        )
      ) {
        if (!selectObj.jobLevel) {
          this.$message.warning("没有配置职称，请联系管理员！");
          return;
        } else {
          const item = this.jobLevelList.find(v => {
            return v.key == selectObj.jobLevel;
          });
          if (!item) {
            this.$message.warning("没有配置职称，请联系管理员！");
            return;
          } else {
            const item = this.jobLevelList.find(v => {
              return v.key == selectObj.jobLevel;
            });
            if (!item) {
              this.$message.warning("没有配置职称，请联系管理员！");
              return;
            }
          }
        }
      }
      return true;
    },
    startDj(index, project) {
      let selectObj = index != -1 ? this.data[index] : {};

      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      // 是否跨区域点将
      queryOb["whetherCrossRegional"] =
        this.setArrayKeyValue(this.query.querys, "whetherCrossRegional") ||
        false;
      //是否重叠点将
      queryOb["whetherOverlap"] = this.flowSelect.whetherOverlap;
      queryOb["user"] = user;
      queryOb["djs"] = selectObj;
      queryOb["djType"] = this.selectDjType;
      queryOb["brandCategory"] = this.brandCategorys[
        this.selectClassify.orgBelongMarketClassify
      ];
      queryOb["deploySelect"] = this.deploySelect;
      // 创新发展服务项目id
      if (project) queryOb["serviceProject"] = project;
      if (
        user.attributes.departmentType != "oppein" &&
        (!this.orgInfo || !this.orgInfo[0])
      ) {
        this.$message.warning("该商场无经营权，请联系管理员！");
        return;
      }
      queryOb["org"] = this.orgInfo[0];
      if (queryOb.djs && queryOb.djs.refDepartment) {
        queryOb.djs.refDepartment = srcUtils.getRefDepartmentName(queryOb.djs);
      }
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      this.$router.push({
        path:
          "/agentStart/" +
          ((project && project.flowDefId) || this.flowSelect.flowDefId) +
          "/0"
      });
    },
    entryPremission(classify, type) {
      return true;
    },
    clickClassify(item) {
      this.selectClassify = item;
      this.selectDjType = {};
      this.query.querys[0].value = item.orgBelongMarketClassify;
      this.djTypeList =
        item.djTypeList || this.getDjTypeList(item.orgBelongMarketClassify);
      if (
        ["OP-JJYP0", "OP-CXFZ0", "OP-YXZNBM"].includes(
          item.orgBelongMarketClassify
        )
      ) {
        this.clickDjType(this.djTypeList[0]);
      }
    },
    getDjTypeList(orgBelongMarketClassify) {
      for (let i = 0; i < this.orgBelongMarketClassifys.length; i++) {
        if (
          this.orgBelongMarketClassifys[i].orgBelongMarketClassify ==
          orgBelongMarketClassify
        ) {
          return this.orgBelongMarketClassifys[i].djTypeList;
        }
      }
      return [];
    },
    clickDjType(item) {
      this.selectDjType = item;
      this.query.querys[1].value = item.key;
      this.query.querys[3].value = "all"; // resetForm 专业
    },
    async loadInitData() {
      if (this.curDepartmentType == "oppein") {
        await this.getjtnbPersonnel();
      }
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        //this.djTypeList = res["djlx"];
        this.dicDjTypeList = res["djlx"];
        this.djTypes = {};
        this.dicDjTypeList.forEach(item => {
          this.djTypes[item.key] = item.name;
        });
        let key = srcUtils.ZYDicKey(
          this.query.querys[0].value,
          this.query.querys[1].value
        );
        const newRes = JSON.parse(JSON.stringify(res[key] || []));
        const tree = utils.tile2nest(newRes, "id", "parentId", "children");
        this.specialityList = tree;
        this.$store
          .dispatch("ucenterDic/loadMarketClassify", {
            filterOrgClassify: true
          })
          .then(resp => {
            this.marketClassify = resp;
            this.marketClassify.forEach(cur => {
              if (
                cur.type === "business_division" &&
                !this.divisionList.includes(cur.belongMarketClassify)
              ) {
                this.divisionList.push(cur.belongMarketClassify);
              }
            });
            this.getOrgBelongMarketClassifyByOrgId(res["JTNBDJQX"]);
          });
      });
    },
    getOrgBelongMarketClassifyByOrgId(jtnbPower) {
      if (this.curDepartmentType == "oppein") {
        this.getDjOrgByBusinessLine([], jtnbPower);
      } else {
        this.$http
          .get(
            "${ucenterapi}/internal/org/selectAllOrgMarketManageRightListByOrgId?orgId=" +
              this.orgId
          )
          .then(res => {
            this.forbiddenClassify = [];
            const belongMarketClassifys = res.data.data || [];
            var belongList = [];
            belongMarketClassifys.map(item => {
              if (item.orgForbiddenStatus == 0) {
                belongList.push(item.orgBelongMarketClassify);
              } else {
                const hadClassify = this.forbiddenClassify.find(
                  x =>
                    x.orgBelongMarketClassify === item.orgBelongMarketClassify
                );
                if (!hadClassify) {
                  const allForbidden = belongMarketClassifys.find(
                    x =>
                      x.orgBelongMarketClassify ===
                        item.orgBelongMarketClassify &&
                      x.orgForbiddenStatus === 0
                  );
                  if (!allForbidden) {
                    this.forbiddenClassify.push(item);
                  }
                }
              }
            });
            if (!belongList.length) {
              this.dialogVisible = false;
              this.$alert(
                "该商场为拟淘汰或淘汰状态，不可发起点将，请联系商场管理员！",
                "提示",
                {
                  confirmButtonText: "返回首页",
                  showClose: false,
                  callback: action => {
                    this.goToHome();
                  }
                }
              );
              return;
            }
            belongList = belongList.concat(this.divisionList);
            this.getDjOrgByBusinessLine(belongList, jtnbPower);
          });
      }
    },
    getDjOrgByBusinessLine(belongList, jtnbPower) {
      req
        .post("${portal}/assp/flowSelect/v1/getDjOrgByBusinessLine", belongList)
        .then(res => {
          let businessLineList = [];
          res.data.data.forEach(item => {
            if (!this.checkJtnbPower(item.djType, jtnbPower)) return;
            item.key = item.djType;
            item.name = this.djTypes[item.djType] || item.djType;
            for (let i = 0; i < businessLineList.length; i++) {
              if (
                item.businessLineId ==
                businessLineList[i].orgBelongMarketClassify
              ) {
                businessLineList[i].djTypeList.push(item);
                return;
              }
            }
            businessLineList.push({
              orgBelongMarketClassify: item.businessLineId,
              orgBelongMarketClassifyName: item.businessLine,
              djTypeList: [item]
            });
          });
          this.baseOrgByBusinessLine = JSON.parse(
            JSON.stringify(businessLineList)
          );
          if (
            businessLineList.some(
              list => list.orgBelongMarketClassify === "OP-WY0"
            ) &&
            !businessLineList.some(
              list => list.orgBelongMarketClassify === "OP-CG0"
            )
          ) {
            let obj = {
              orgBelongMarketClassifyName: "厨房事业部",
              orgBelongMarketClassify: "OP-CG0",
              djTypeList: [
                {
                  businessLine: "厨房事业部",
                  businessLineId: "OP-CG0",
                  djType: "ZSSJDJ",
                  key: "ZSSJDJ",
                  name: "展示设计点将"
                }
              ]
            };
            businessLineList.push(obj);
          }
          this.orgBelongMarketClassifys = businessLineList;
          this.toAutoDj();
        });
    },
    getjtnbPersonnel() {
      return new Promise(resolve => {
        const ajaxParams = {
          pageBean: { page: 1, pageSize: 10000, total: 0 },
          querys: [
            {
              property: "deleted",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ],
          sorter: [{ direction: "DESC", property: "lastUpdateDt" }]
        };
        req
          .post("${portal}/assp/djPeopleRight/v2/query", ajaxParams)
          .then(response => {
            this.JTNBDJPersonnelList = response.data.data.rows || [];
            resolve(true);
          });
      });
    },
    checkJtnbPower(djType) {
      if (djType === "JTNBDJ") {
        const account = this.currentUser.account.toUpperCase();
        return this.JTNBDJPersonnelList.some(item => {
          let key = item.busiNo.toUpperCase();
          return key === account;
        });
      }
      return true;
    },
    toAutoDj() {
      if (this.isDialog) return;
      if (
        this.orgBelongMarketClassifys &&
        this.orgBelongMarketClassifys.length === 1 &&
        this.orgBelongMarketClassifys[0] &&
        this.orgBelongMarketClassifys[0].djTypeList &&
        this.orgBelongMarketClassifys[0].djTypeList.length === 1
      ) {
        this.dialogVisible = true;
        this.clickClassify(this.orgBelongMarketClassifys[0]);
        this.clickDjType(this.orgBelongMarketClassifys[0].djTypeList[0]);
      }
    },
    goToHome() {
      this.dialogVisible = false;
      this.$router.push({ path: "/" });
    },
    initializationSerch() {
      this.getOrgInfo(); // 获取经销商信息
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        let key = this.query.querys[0].value + "_" + this.query.querys[1].value;
        // const newRes = JSON.parse(JSON.stringify(res[key] || []));
        // const tree = utils.tile2nest(newRes, "id", "parentId", "children");
        const jobLevelList = res[key] || [];
        this.jobLevelTree = jobLevelList.filter(item => item.isShow);
        this.jobLevelList = jobLevelList;
      });
      this.dialogVisible = false;
      this.$store
        .dispatch("ucenterDic/loadMarketClassify", { filterOrgClassify: true })
        .then(resp => {
          this.marketClassify = resp;
          this.marketClassify.forEach(cur => {
            if (cur.type === "business_division") {
              cur.orgBelongMarketClassify = cur.belongMarketClassify;
              cur.orgBelongMarketClassifyName = cur.name;
              if (!this.divisionList.includes(cur.belongMarketClassify))
                this.divisionList.push(cur.belongMarketClassify);
            }
          }, []);
          this.$http
            .post("${portal}/assp/flowSelect/v1/getList", {
              businessOnlineId: this.selectClassify.orgBelongMarketClassify,
              djType: this.selectDjType.key
            })
            .then(res => {
              if (res.data.status) {
                this.flowSelect = res.data.data[0] || {};
                if (
                  this.flowSelect.whetherCrossRegional === "0" ||
                  !this.flowSelect.whetherCrossRegional
                ) {
                  // this.query.querys[6].value = false;
                  this.setArrayKeyValue(
                    this.query.querys,
                    "whetherCrossRegional",
                    false
                  );
                }
              }
            });
        });
    },
    async hasFlowByNodeIdAlert() {
      if (
        this.selectClassify.orgBelongMarketClassify == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(this.selectDjType.key)
      ) {
        if (await dj.hasFlowByNodeId(this.orgNo)) {
          this.$alert(
            "您有在途的欧派营销第二事业部项目制点将流程在第三节点未通过，不可发起点将！请联系商场管理员！",
            "提示",
            {
              confirmButtonText: "确定",
              showClose: false,
              type: "warning"
            }
          );
          return true;
        }
      }
    },
    async startSelectDj() {
      if (!this.selectDjType.key) {
        this.$message.warning("请先选择点将类型");
        return;
      }
      if (!this.selectClassify.orgBelongMarketClassify) {
        this.$message.warning("请先选择所属事业部");
        return;
      }
      if (await this.hasFlowByNodeIdAlert()) return;
      this.getOrgInfo(); // 获取经销商信息
      this.query.querys[6].value = false; // 跨区域点将 重置为初始值false
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        let key = this.query.querys[0].value + "_" + this.query.querys[1].value;
        // const newRes = JSON.parse(JSON.stringify(res[key] || []));
        // const tree = utils.tile2nest(newRes, "id", "parentId", "children");
        const jobLevelList = res[key] || [];
        this.jobLevelTree = jobLevelList.filter(item => item.isShow);
        this.jobLevelList = jobLevelList;
        let zyKey = srcUtils.ZYDicKey(
          this.query.querys[0].value,
          this.query.querys[1].value
        );
        this.specialityList = utils.tile2nest(
          JSON.parse(JSON.stringify(res[zyKey] || [])),
          "id",
          "parentId",
          "children"
        );
      });

      this.$http
        .post("${portal}/assp/flowSelect/v1/getList", {
          businessOnlineId: this.selectClassify.orgBelongMarketClassify,
          djType: this.selectDjType.key
        })
        .then(res => {
          this.refreshHeight();
          if (
            res.data.status &&
            res.data.data &&
            res.data.data[0] &&
            res.data.data[0].flowDefKey
          ) {
            this.flowSelect = res.data.data[0];
            if (
              this.flowSelect.whetherCrossRegional === "0" ||
              !this.flowSelect.whetherCrossRegional
            ) {
              // this.query.querys[6].value = false;
              this.setArrayKeyValue(
                this.query.querys,
                "whetherCrossRegional",
                false
              );
            }
            this.dialogVisible = false;
            let localStorageDjsSelectList = {
              query: this.query,
              selectClassify: this.selectClassify,
              selectDjType: this.selectDjType,
              flowDefId: this.flowSelect.flowDefId
            };
            localStorage.setItem(
              "djsSelectList",
              JSON.stringify(localStorageDjsSelectList)
            );
            this.loadData();
            if (this.flowSelect.whetherSelectGeneral == "1") {
              this.djCheck(-1);
            }
            if (this.flowSelect.whetherPopUpSelection == "0") {
              localStorage.removeItem("djsSelectList");
            }
          } else {
            localStorage.removeItem("djsSelectList");
            if (this.curDepartmentType != "oppein") {
              this.$message.warning(
                "您当前商场所属品牌品类无法发起该点将,请联系商场管理员!"
              );
            } else {
              this.$message.warning("您当前无权限发起该点将,请联系管理员!");
            }
          }
        });
    },
    setArrayKeyValue(array, key, value) {
      const index = array.findIndex(item => {
        return item.property === key;
      });
      if (index < 0) return;
      if (!value) {
        return array[index].value;
      } else {
        array[index].value = value;
      }
    },
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.query.pageBean.pageSize = size;
      this.loadData();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.query.pageBean.page = currentPage;
      this.loadData();
    },
    loadData(resetPage) {
      this.fullscreenLoading = true;
      if (resetPage) {
        this.query.pageBean = { page: 1, pageSize: 20, total: 1 };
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
              value:
                this.selectClassify.orgBelongMarketClassify == "OP-MM0" &&
                this.selectDjType.key == "PXDJ" &&
                value == "0"
                  ? false
                  : true, //木门培训点将特殊处理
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
          } else if (
            this.ganged.bind[key] &&
            key === "speciality" &&
            this.selectCurrent
          ) {
            this.query.querys[3].value = value;
            postData.querys[3].value = value;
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
      } else {
        // 非弹窗橱柜主动营销点将师选择器要去除外部点将师
        if (
          this.query.querys[0].value === "OP-CG0" &&
          this.query.querys[1].value === "ZDYXDJ"
        ) {
          for (let i = 0; i < postData.querys.length; i++) {
            if (postData.querys[i].property == "djs_type") {
              postData.querys.splice(i, 1);
              break;
            }
          }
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
      req
        .post(this.portal + "/assp/djsInfo/v1/selectDjsList", postData)
        .then(response => {
          this.data = response.data.rows;
          // this.data = [];
          this.query.pageBean = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },

    handleRemove(data) {
      this.query.querys[2].value.remove(data.id);
    },
    orgConfirm(data) {
      let serviceDeptId = [];
      data.forEach(item => {
        serviceDeptId.push(item.id);
      });
      this.query.querys[2].value = serviceDeptId;
    },
    get(id) {
      let obj = {
        name: "pointGeneralGet",
        params: {
          id: id,
          query: this.query,
          selectClassify: this.selectClassify,
          whetherCrossRegional:
            this.setArrayKeyValue(this.query.querys, "whetherCrossRegional") ||
            false,
          whetherOverlap: this.flowSelect.whetherOverlap,
          selectDjType: this.selectDjType
        }
      };
      if (this.isDialog && this.ganged) {
        // 加上 选择器的参数
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          if (this.ganged.bind[key] && value) {
            obj.params[key] = value;
          }
        });
      }
      if (this.isDialog) {
        DjsInfoGetFnc({
          dialogConfig: obj.params
        });
      } else {
        this.$router.push(obj);
      }
    }
  },
  filters: {
    dataFormat(value, list, row, key) {
      if (!list) {
        return "-";
      }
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
  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.toAutoDj();
    });
  }
};
</script>
<style scoped lang="scss">
.feedback {
  display: block;
  width: 65px;
  height: 65px;
  border-radius: 50%;
  overflow: hidden;
  position: fixed;
  right: 60px;
  bottom: 60px;
  font-weight: bold;
  a {
    display: block;
    width: 65px;
    height: 65px;
    background-color: orange;
    color: #fff;
    text-align: center;
    padding-left: 5px;
    padding-top: 15px;
    letter-spacing: 9px;
    line-height: 19px;
  }
}
.flex {
  display: flex;
  .left {
    width: 45px;
  }
  .right {
    flex: 1;
    color: rgb(127, 127, 127);
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-height: 19px;
  }
}
.btnRight {
  float: right;
}

table,
table tr th,
table tr td {
  border: 1px solid #d8cece;
  text-align: left;
  padding: 10px;
}

table {
  width: 100%;
  min-height: 25px;
  line-height: 25px;
  text-align: center;
  border-collapse: collapse;
  padding: 2px;
}

th {
  width: 150px;
}

.el-tag {
  margin: 5px;
}

.block {
  float: left;
  margin: 10px 0;
}

.querySlor {
  margin-top: 15px;
  border: 1px solid rgb(157, 157, 162);
  padding: 10px;
}

.orangeFont {
  color: var(--primary-color);
}

.line {
  margin-right: 100px;
}

.user-djs {
  padding: 50px;
}

.fullname {
  font-size: 18px;
  font-weight: 500;
}

.dsj-container {
  align-items: center;
  .el-main {
    margin: 0;
    padding: 0 20px;
  }

  .deploy {
    text-align: center;
    padding-top: 1.2em;
  }
}

.dsj-container .el-form-item {
  margin: 0;
  margin-right: 30px;
}

.first-djs {
  margin-top: 20px;
}
.dsj-container ::v-deep .el-avatar > img {
  width: 100%;
}
.redClass {
  padding-top: 10px;
  color: red;
  line-height: 1.2;
}
</style>
