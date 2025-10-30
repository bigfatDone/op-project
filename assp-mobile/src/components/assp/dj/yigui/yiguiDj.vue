<template>
  <div class="yiguiDj">
    <HeaderBar
      ><span slot="title">{{ title }}</span>
      <template slot="right" v-if="classify === 'OP-YG0'">
        <van-icon
          @click="toHeroList"
          name="chart-trending-o"
          color="#fff"
          size="22"
        />
      </template>
    </HeaderBar>
    <div class="content" :style="contentStyle">
      <BScrollPullDown @refreshData="onRefresh" ref="bScrollPullDown">
        <div v-if="isGetData">
          <div class="banner">
            <BScrollBanner
              ref="BScrollBanner"
              :bannerData="bannerList"
              :paddingPx="12"
              @refreshScroll="refreshBSCroll"
              @toProjectDetail="toCaseDetail"
            ></BScrollBanner>
          </div>
          <div class="djTypeList">
            <div
              class="djTypeItem"
              v-for="(item, index) in djTypeList"
              :key="index"
              @click="toSelectDjs(item)"
            >
              <div class="djTypeImg">
                <img
                  :src="`${ossPath}${item.coverImg}`"
                  alt=""
                  @error="imgError()"
                />
              </div>
              <div class="djTypeName">{{ item.djTypeName }}</div>
            </div>
            <div class="djTypeItem" @click="toDjsList">
              <div class="djTypeImg">
                <img
                  :src="`${ossPath}ASSP/Public/YGDJMoreBtn.png`"
                  @error="imgError()"
                />
              </div>
              <div class="djTypeName">更多</div>
            </div>
          </div>
          <div class="topCase neutralDjswarp">
            <div class="neutralDjs" @click="toDjsList('neutral')">
              <div
                :style="{
                  height: neutralHeight,
                  backgroundImage: `url(/img/neutralTeacher.png)`
                }"
              ></div>
            </div>
            <div class="neutralDjs" @click="toDjsSelf()">
              <div
                :style="{
                  height: neutralHeight,
                  backgroundImage: `url(/img/selfRecommend.png)`
                }"
              ></div>
            </div>
          </div>
          <div class="topCase" v-if="topCaseList.length">
            <div class="topCaseLabel">
              <div class="name">优秀案例</div>
              <div @click="toCaseList" class="more">
                <span>全部案例</span>
                <i class="rightArrow el-icon-arrow-right"></i>
              </div>
            </div>
            <HorizontalScroll ref="horizontalScroll">
              <div class="topCaseList">
                <div
                  v-for="(item, index) in topCaseList"
                  :key="index"
                  class="topCaseItem"
                  @click="toCaseDetail(item)"
                >
                  <div class="itemImg">
                    <img :src="item.cover" alt="" @error="imgError()" />
                  </div>
                </div>
              </div>
            </HorizontalScroll>
          </div>
          <div class="djs" v-if="djslist && djslist.length">
            <div class="djsLabel">
              <div>
                <span class="name">名师推荐</span>
              </div>
              <div
                @click="toDjsList(classify === 'OP-YG0' ? 1 : null)"
                class="more"
              >
                <span>更多老师</span>
                <i class="rightArrow el-icon-arrow-right"></i>
              </div>
            </div>
            <div class="djsList">
              <DjsItem
                v-for="(item, index) in djslist"
                :key="index"
                :item="item"
                @toDj="toDj"
                :multiDetail="toDjDetail"
              ></DjsItem>
            </div>
          </div>
        </div>
      </BScrollPullDown>
    </div>
    <yiguiDjPopup ref="yiguiDjPopup" :classify="classify"></yiguiDjPopup>
    <wxTabber :showListTab="true"></wxTabber>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import DjsItem from "../components/djsItem";
import yiguiDjPopup from "./yiguiDjPopup.vue";
import BScrollPullDown from "@/components/betterScrollCom/PullDownScroll";
import BScrollBanner from "@/components/betterScrollCom/Banner";
import HorizontalScroll from "@/components/betterScrollCom/HorizontalScroll";
import wxTabber from "../components/wxTabber";
import CurrentUser from "@/currentUser.js";
import Permission from "@/mixins/permission.js";
import Vue from "vue";
import portal from "@/api/portal.js";
import {
  Swipe,
  SwipeItem,
  Rate,
  Lazyload,
  PullRefresh,
  Toast,
  Icon
} from "vant";
Vue.use(Swipe);
Vue.use(SwipeItem);
Vue.use(Rate);
Vue.use(Lazyload);
Vue.use(PullRefresh);
export default {
  mixins: [imgError, Permission],
  components: {
    DjsItem,
    BScrollPullDown,
    BScrollBanner,
    yiguiDjPopup,
    wxTabber,
    HorizontalScroll
  },
  props: {
    pageMsg: {
      type: Object,
      default: () => {
        return { classify: "OP-YG0", title: "欧派营销第一事业部点将" };
      }
    }
  },
  data() {
    let classify = this.pageMsg.classify;
    let showTabber =
      this.$route.query.isToLogin ||
      sessionStorage.getItem("isToLogin") === this.$route.name;
    let title = this.pageMsg.title + (showTabber ? "平台" : "");
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      bannerList: [],
      dicDjTypeList: [],
      djTypeList: [],
      otherDjTypeList: [],
      topCaseList: [],
      djslist: [],
      isGetData: false,
      classify,
      showTabber,
      title,
      brandCategory: { brand: "brand_oppein", category: "category_yigui" },
      djTypeObj: { key: "", name: "" },
      isYiGuiDepartment: false,
      isFirstTime: true,
      tabbarActive: 0,
      querys: [
        {
          group: "main",
          operation: "EQUAL",
          property: "business_line_id",
          relation: "AND",
          value: classify
        },
        {
          group: "main",
          operation: "EQUAL",
          property: "dj_type",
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
      ]
    };
  },
  computed: {
    contentStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      const tabbar = this.showTabber ? 50 : 0;
      return `height: calc(100vh - ${header}px - 12px - ${tabbar}px);`;
    },
    neutralHeight() {
      var screenWidth = window.innerWidth;
      return `${((screenWidth - 54) / 420) * 109}px`;
    }
  },
  mounted() {
    this.initData();
  },
  methods: {
    getPermission() {
      return new Promise((resolve, reject) => {
        this.permission = false;
        if (!CurrentUser.isAgent()) {
          if (this.isYiGuiDepartment) this.permission = true;
        } else {
          this.permission = this.hasPermission("mobile_create_dj", "MTDS");
        }
        if (this.permission) {
          resolve(true);
        } else {
          this.$toast("您没有点将权限，请联系管理员！");
          sessionStorage.removeItem("currentUser");
          this.$store.dispatch("login/clearCurrentUserAction");
          setTimeout(() => {
            this.$router.push({
              name: "login",
              query: {
                return_url: encodeURIComponent(location.href)
              }
            });
          }, 2000);
          reject(false);
        }
      });
    },
    async initData() {
      this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
      await this.getPermission();
      this.$refs.bScrollPullDown.toTopBSCroll();
      this.setIsToLoginStorage();
      await this.getDicDjTypeList();
      this.getData();
    },
    setIsToLoginStorage() {
      if (this.$route.query.isToLogin) {
        sessionStorage.setItem("isToLogin", this.$route.query.isToLogin);
      }
    },
    toDjDetail(item, query) {
      this.$refs.yiguiDjPopup.toDjDetail(item, query);
    },
    toDj(item) {
      this.$refs.yiguiDjPopup.toDj(item, this.classify);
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
    async toSelectDjs(item) {
      if (!item.djType) {
        Toast("敬请期待！");
        return;
      }
      if (
        this.classify == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(item.djType)
      ) {
        let user = JSON.parse(sessionStorage.getItem("currentUser"));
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
      if (this.classify == "OP-CG0" && item.djType == "XMZDJ") {
        this.$refs.yiguiDjPopup.toDj({}, this.classify, item.djType);
        return;
      }
      //衣柜集团内部能看到点将列表，直接跳转
      if (this.isYiGuiDepartment) {
        this.$router.push({
          name: "selectDjListNew",
          query: {
            classify: this.classify,
            djType: item.djType
          }
        });
        return;
      }
      this.$loading({ fullscreen: true });
      this.$http
        .post("${portal}/assp/flowSelect/v1/getList", {
          businessOnlineId: this.classify,
          djType: item.djType
        })
        .then(res => {
          this.$loading().close();
          if (
            res.data.status &&
            res.data.data &&
            res.data.data[0] &&
            res.data.data[0].flowDefKey
          ) {
            this.$router.push({
              name: "selectDjListNew",
              query: {
                classify: this.classify,
                djType: item.djType
              }
            });
          } else {
            Toast("您当前商场所属品牌品类无法发起该点将,请联系商场管理员!");
          }
        });
    },
    async getData() {
      await this.getBanner();
      await this.getDjFlow();
      await this.getTopCaseList();
      await this.getDjsList();
      this.refreshBSCroll();
      this.isGetData = true;
      if (this.$refs.horizontalScroll)
        this.$refs.horizontalScroll.toTopBSCroll();
      if (this.$refs.BScrollBanner) this.$refs.BScrollBanner.refreshBanner();
      if (this.$refs.horizontalScroll)
        this.$refs.horizontalScroll.refreshHorizontal();
    },
    async onRefresh() {
      await this.getData();
    },
    refreshBSCroll() {
      this.$refs.bScrollPullDown.refreshBSCroll();
    },
    getDicDjTypeList() {
      return new Promise(resolve => {
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          this.dicDjTypeList = res["sydjlx"];
          let otherKey = `${this.classify}_wei`;
          this.otherDjTypeList = res[otherKey] || [];
          resolve(true);
        });
      });
    },
    toCaseDetail(item) {
      this.$router.push({
        name: "yiguiDjCaseDetail",
        query: {
          detailId: item.id
        }
      });
    },
    toCaseList() {
      this.$router.push({
        name: "yiguiDjCaseList",
        query: {
          classify: this.classify
        }
      });
    },
    toDjsList(type) {
      let query = { classify: this.classify };
      if (type === 1) query.score = "4.5";
      if (type == "neutral") query.neutral = true;
      this.$router.push({
        name: "selectDjListNew",
        query: query
      });
    },
    toHeroList() {
      this.$router.push({
        name: "yiguiDjDataPage",
        params: {
          djTypeList: this.djTypeList,
          classify: this.classify
        }
      });
    },
    getBanner() {
      return new Promise(resolve => {
        const bannerQuery = {
          groupRelation: "AND",
          pageBean: {
            page: 1,
            pageSize: 5
          },
          querys: [
            {
              property: "classify_code",
              value: this.classify,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "status",
              value: "1",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "whether_banner",
              value: "1",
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
          .post(this.portal + "/assp/casePromotion/v1/listJson", bannerQuery)
          .then(response => {
            const result = response.data;
            if (result.status) {
              this.bannerList = result.data.rows;
              if (this.bannerList.length) {
                this.bannerList.forEach(item => {
                  const bannerArr = item.banner ? JSON.parse(item.banner) : [];
                  item.img = bannerArr.length
                    ? `${this.ossPath}${bannerArr[0].url}`
                    : "";
                });
              }
              resolve(true);
            }
          });
      });
    },
    getDjFlow() {
      return new Promise(resolve => {
        const classify = this.classify;
        req
          .get(
            this.portal + "/assp/flowSelect/v1/getByOrgBelongMarketClassify",
            {
              orgBelongMarketClassify: classify
            }
          )
          .then(response => {
            const result = response.data;
            if (result.state) {
              if (result.value && result.value.length) {
                result.value = result.value.filter(
                  x => x.entranceDisplayed === 1
                );
                if (classify === "OP-DJG1") {
                  result.value.forEach(item => {
                    this.dicDjTypeList.forEach(it => {
                      if (item.djType === it.key) {
                        item.djTypeName =
                          it.key == "DSDJ" ? "电商点将" : it.name;
                      }
                    });
                  });
                } else {
                  result.value.forEach(item => {
                    this.dicDjTypeList.forEach(it => {
                      if (item.djType === it.key) {
                        item.djTypeName = it.name;
                      }
                    });
                  });
                }
              }
              result.value.sort((a, b) => {
                return a.sort - b.sort;
              });
              this.djTypeList = this.formatDjTypeList(result.value);
              // this.$store.dispatch("dj/setYiguiDJTypeList", this.djTypeList);
              resolve(true);
            }
          });
      });
    },
    formatDjTypeList(list) {
      this.otherDjTypeList.forEach(item => {
        list.push({
          djTypeName: item.name,
          coverImg: "ASSP/Public/" + item.key.replace("_", ".")
        });
      });
      return list;
    },
    getTopCaseList() {
      return new Promise(resolve => {
        let topCaseQuery = {
          pageBean: {
            page: 1,
            pageSize: 6
          },
          querys: [
            {
              property: "classify_code",
              value: this.classify,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "status",
              value: "1",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "recommend",
              value: "1",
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
          .post(this.portal + "/assp/casePromotion/v1/listJson", topCaseQuery)
          .then(response => {
            this.topCaseList = response.data.data.rows;
            if (this.topCaseList.length) {
              this.topCaseList.forEach(item => {
                const coverArr = item.cover ? JSON.parse(item.cover) : [];
                item.cover = coverArr.length
                  ? `${this.ossPath}${coverArr[0].url}`
                  : "";
              });
            }
            resolve(true);
          });
      });
    },
    getDjsList() {
      return new Promise(resolve => {
        let querys = [
          {
            property: "business_line_id",
            value: this.classify,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "whetherCrossRegional",
            relation: "AND",
            value: false
          }
        ];
        if (this.classify === "OP-YG0") {
          querys.push({
            property: "satisfaction",
            value: "4.5",
            group: "main",
            operation: "GREAT_EQUAL",
            relation: "AND"
          });
        } else {
          querys.push({
            property: "is_top",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
        let topDjsQuery = {
          pageBean: {
            page: 1,
            pageSize: 10
          },
          querys,
          sorter: [
            {
              direction: "DESC",
              property: "satisfaction"
            },
            {
              direction: "DESC",
              property: "UPDATE_TIME_"
            }
          ]
        };
        req
          .post(this.portal + "/assp/djsInfo/v1/selectDjsList", topDjsQuery)
          .then(response => {
            this.djslist = response.data.rows;
            resolve(true);
          });
      });
    },
    toDjsSelf() {
      this.$router.push({
        name: "selectDjsSelf",
        query: { classify: this.classify }
      });
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (vm.isFirstTime) {
        vm.isFirstTime = false;
        return;
      }
      vm.$nextTick(() => {
        setTimeout(() => {
          if (from.name === "selectDjScondition") {
            vm.initData();
          }
        }, 0);
      });
    });
  }
};
</script>

<style lang="scss" scoped>
.yiguiDj {
  font-size: 14px;
  .content {
    height: calc(100vh - 46px - 12px);
    overflow-x: hidden;
    overflow-y: scroll;
    padding: 12px 12px 0 12px;
    background-color: #f5f5f5;
    .banner {
      margin-bottom: 8px;
      background-color: #fff;
      overflow: hidden;
    }
    .djTypeList {
      display: flex;
      flex-wrap: wrap;
      background-color: #fff;
      padding: 5px;
      border-radius: 6px;
      margin-bottom: 8px;
      .djTypeItem {
        position: relative;
        text-align: center;
        padding: 0 5px;
        box-sizing: border-box;
        margin: 4px 0;
        display: flex;
        flex-direction: column;
        font-size: 12px;
        width: 20%;
        // height: 10vh;
        .djTypeImg {
          width: 100%;
          height: 100%;
          padding: 8px 0;
          flex: 1;
          overflow: hidden;
          img {
            display: block;
            // height: 100%;
            object-fit: contain;
            vertical-align: middle;
            margin: auto;
            width: 50%;
          }
        }
        .djTypeName {
          white-space: nowrap;
          overflow: hidden;
          line-height: 1.2;
          color: #000;
        }
      }
    }
    .topCase {
      background-color: #fff;
      margin-bottom: 8px;
      border-radius: 6px;
      padding: 10px 0 10px 10px;
      .topCaseLabel {
        display: flex;
        justify-content: space-between;
        .name {
          font-weight: bold;
          color: #333;
          padding-bottom: 10px;
          font-size: 16px;
        }
        .more {
          padding-right: 10px;
        }
      }
      .topCaseList {
        white-space: nowrap;
        overflow-x: scroll;
        overflow-y: hidden;
        .topCaseItem {
          display: inline-block;
          margin-right: 6px;
          border-radius: 6px;
          img {
            width: 34vw;
            height: 17vw;
            object-fit: cover;
          }
        }
      }
    }
    .djs {
      background-color: #fff;
      margin-bottom: 8px;
      border-radius: 6px;
      padding: 10px;
      .djsLabel {
        font-weight: bold;
        color: #333;
        padding-bottom: 10px;
        display: flex;
        justify-content: space-between;
        font-size: 16px;
        .name {
          padding-left: 4px;
        }
        .iconClass {
          font-size: 20px;
        }
        .more {
          font-size: 14px;
          font-weight: 400;
        }
      }
    }
  }
}
.neutralDjswarp {
  box-sizing: border-box;
  .neutralDjs {
    box-sizing: border-box;
    display: inline-block;
    width: 50%;
    padding-right: 10px;
    div {
      width: 100%;
      background-size: cover;
    }
  }
}
</style>
<style lang="scss">
.yiguiDj {
  .van-swipe__indicator {
    width: 10px;
    height: 3px;
    background-color: #ff7f26;
    border-radius: 3px;
  }
  .van-swipe__indicator--active {
    opacity: 0.6;
  }
}
</style>
