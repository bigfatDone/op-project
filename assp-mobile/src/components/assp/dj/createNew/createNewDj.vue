<template>
  <div class="createNewDj">
    <HeaderBar
      ><span slot="title">{{
        showTabber ? "欧派点将台" : "我要点将"
      }}</span></HeaderBar
    >
    <div class="content" :style="contentStyle">
      <BScrollPullDown @refreshData="onRefresh" ref="bScrollPullDown">
        <div v-if="isGetData">
          <div class="banner">
            <BScrollBanner
              :bannerData="bannerList"
              :paddingPx="12"
              @refreshScroll="refreshBSCroll"
              @toProjectDetail="toProjectDetail"
            ></BScrollBanner>
          </div>
          <div class="projectList">
            <div
              v-for="(item, index) in projectArr"
              :key="index"
              class="projectItem"
            >
              <template v-if="item.arr.length">
                <div class="itemLabel">
                  <svg-icon
                    :icon-class="item.icon"
                    class-name="iconClass"
                  ></svg-icon>
                  <span class="name">{{ item.name }}</span>
                </div>
                <ScrollBar :ref="`scrollBar${index}`" class="scrollBar">
                  <div class="ninePalace">
                    <div class="ninePalace_wrapper">
                      <div
                        class="ninePalace_wrapper-item"
                        v-for="(it, idx) in item.arr"
                        :key="idx"
                        @click="toProjectDetail(it)"
                      >
                        <div class="image">
                          <img
                            @load="loadImg(item, index)"
                            :src="`${ossPath}${it.icoUrl}`"
                            alt=""
                            @error="imgError()"
                          />
                        </div>
                        <div class="title">{{ it.name }}</div>
                      </div>
                    </div>
                  </div>
                </ScrollBar>
              </template>
            </div>
          </div>
          <div class="topDjs" v-if="topDjslist.length">
            <div class="topDjsLabel">
              <svg-icon
                icon-class="tuijianlaoshi"
                class-name="iconClass"
              ></svg-icon>
              <span class="name">推荐老师</span>
            </div>
            <HorizontalScroll ref="horizontalScroll">
              <div class="topDjsList">
                <div
                  v-for="(item, index) in topDjslist"
                  :key="index"
                  class="topDjsItem"
                  @click="toDjsDetail(item)"
                >
                  <div class="itemImg">
                    <img
                      @load="loadTopDjsImg(topDjslist)"
                      :src="`${ossPath}${item.photo}`"
                      alt=""
                      @error="imgError('/img/u833.png')"
                    />
                  </div>
                  <div class="title">{{ item.fullName }}</div>
                </div>
              </div>
            </HorizontalScroll>
          </div>
          <div class="djs" v-if="djslist.length">
            <div class="djsLabel">
              <div>
                <svg-icon
                  icon-class="youxiulaoshi"
                  class-name="iconClass"
                ></svg-icon>
                <span class="name">优秀老师</span>
              </div>
              <div @click="toDjsList" class="more">
                <span>更多</span>
                <i class="rightArrow el-icon-arrow-right"></i>
              </div>
            </div>
            <div class="djsList">
              <DjsItem
                v-for="(item, index) in djslist"
                :key="index"
                :item="item"
                @toDj="toDj"
              ></DjsItem>
            </div>
          </div>
        </div>
      </BScrollPullDown>
    </div>
    <DjServicePopup ref="djServicePopup"></DjServicePopup>
    <wxTabber></wxTabber>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import ScrollBar from "@/components/common/scrollBar.vue";
import BScrollScrollBar from "@/components/betterScrollCom/ScrollBar/index.vue";
import DjsItem from "../components/djsItem";
import DjServicePopup from "../components/djServicePopup";
import BScrollPullDown from "@/components/betterScrollCom/PullDownScroll";
import BScrollBanner from "@/components/betterScrollCom/Banner";
import HorizontalScroll from "@/components/betterScrollCom/HorizontalScroll";
import wxTabber from "../components/wxTabber";
import Vue from "vue";
import Permission from "@/mixins/permission.js";
import {
  Swipe,
  SwipeItem,
  Rate,
  Lazyload,
  PullRefresh,
  Tabbar,
  TabbarItem
} from "vant";
Vue.use(Swipe);
Vue.use(SwipeItem);
Vue.use(Rate);
Vue.use(Lazyload);
Vue.use(PullRefresh);
Vue.use(Tabbar);
Vue.use(TabbarItem);
export default {
  mixins: [imgError, Permission],
  name: "createNewDj",
  components: {
    ScrollBar,
    DjsItem,
    BScrollPullDown,
    BScrollBanner,
    BScrollScrollBar,
    DjServicePopup,
    wxTabber,
    HorizontalScroll
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      bannerList: [],
      projectArr: [
        { icon: "tesexiangmu", name: "特色项目", arr: [], loadImg: 0 },
        { icon: "redianxiangmu", name: "热点项目", arr: [], loadImg: 0 },
        { icon: "changguixiangmu", name: "常规项目", arr: [], loadImg: 0 }
      ],
      projectLength: 0,
      loadImgLength: 0,
      topDjslist: [],
      djslist: [],
      isGetData: false,
      classify: "OP-CXFZ0",
      djType: "JTCXMSDJ",
      djTypeObj: { key: "JTCXMSDJ", name: "" },
      querys: [
        {
          group: "main",
          operation: "EQUAL",
          property: "BUSINESS_LINE_ID_",
          relation: "AND",
          value: "OP-CXFZ0"
        },
        {
          group: "main",
          operation: "EQUAL",
          property: "DJ_TYPE_",
          relation: "AND",
          value: "JTCXMSDJ"
        },
        {
          group: "main",
          operation: "EQUAL",
          property: "whetherCrossRegional",
          relation: "AND",
          value: false // 所有点将列表 是否跨区 whetherCrossRegional 默认 false
        }
      ],
      isOppein: false,
      permission: false,
      tabbarActive: 0,
      loadTopDjsImgQty: 0
    };
  },
  computed: {
    contentStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      const tabbar = this.showTabber ? 50 : 0;
      return `height: calc(100vh - ${header}px - 12px - ${tabbar}px);`;
    },
    showTabber() {
      return (
        this.$route.query.isToLogin ||
        sessionStorage.getItem("isToLogin") === "createNewDj"
      );
    }
  },
  async mounted() {
    const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
    if (userInfo && userInfo.attributes && userInfo.attributes.departmentNo) {
      const isOppeinArr = ["oppein.com", "mtds.oppein.com"];
      if (
        isOppeinArr.includes(userInfo.attributes.departmentNo.toLowerCase())
      ) {
        this.isOppein = true;
      }
    }
    // 权限
    await this.getPermission();
    this.setIsToLoginStorage();
    await this.getDicDjTypeList();
    await this.setRouterObjectStorage();
    this.getData();
  },
  methods: {
    getPermission() {
      // 权限
      return new Promise((resolve, reject) => {
        this.permission = false;
        if (this.isOppein) {
          this.permission = true;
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
    setIsToLoginStorage() {
      if (this.$route.query.isToLogin) {
        sessionStorage.setItem("isToLogin", this.$route.query.isToLogin);
      }
    },
    toDj(item) {
      this.$refs.djServicePopup.toDj(item);
    },
    async getData() {
      this.loadImgLength = 0;
      this.loadTopDjsImgQty = 0;
      await this.getBanner();
      await this.getCreateNewDjData();
      await this.getTopDjsList();
      await this.getDjsList();
      this.refreshBSCroll();
      if (this.$refs.horizontalScroll)
        this.$refs.horizontalScroll.toTopBSCroll();
      this.isGetData = true;
    },
    loadTopDjsImg(list) {
      this.loadTopDjsImgQty++;
      if (this.loadTopDjsImgQty === list.length) {
        this.$refs.horizontalScroll.toTopBSCroll();
      }
    },
    async onRefresh() {
      if (!this.permission) return;
      await this.getData();
    },
    refreshBSCroll() {
      this.$refs.bScrollPullDown.refreshBSCroll();
    },
    getDicDjTypeList() {
      return new Promise((resolve, reject) => {
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          const dicDjTypeList = res["djlx"];
          const djTypeList = dicDjTypeList.filter(item => {
            return item.key === this.djType;
          });
          if (djTypeList.length) {
            this.djTypeObj.name = djTypeList[0].name;
            resolve(true);
          } else {
            this.$toast("获取点将类型失败");
            reject(false);
          }
        });
      });
    },
    setRouterObjectStorage() {
      return new Promise(resolve => {
        this.$loading({ fullscreen: true });
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: this.classify,
            djType: this.djType
          })
          .then(res => {
            this.$loading().close();
            if (
              res.data.status &&
              res.data.data &&
              res.data.data[0] &&
              res.data.data[0].flowDefId
            ) {
              const routerObject = {
                querys: this.querys,
                flowDefId: res.data.data[0].flowDefId,
                flowSelect: res.data.data[0],
                selectDjType: this.djTypeObj
              };
              sessionStorage.setItem(
                "routerObjectStorage",
                encodeURIComponent(Base64.encode(JSON.stringify(routerObject)))
              );
              resolve(true);
            }
          });
      });
    },
    toDjsDetail(item) {
      const routerObjectStorage = JSON.parse(
        Base64.decode(
          decodeURIComponent(sessionStorage.getItem("routerObjectStorage"))
        )
      );
      let query = {
        whetherCrossRegional:
          routerObjectStorage.flowSelect.whetherCrossRegional, // 是否跨区
        whetherOverlap: routerObjectStorage.flowSelect.whetherOverlap, // 是否重叠点将
        isCreateNew: true
      };
      this.$refs.djServicePopup.toDjDetail(item, query);
    },
    toProjectDetail(item) {
      this.$router.push({
        name: "createNewProjectDetail",
        query: {
          detailId: item.id,
          title: item.name
        }
      });
    },
    toDjsList() {
      this.$router.push({
        name: "createNewDjsList"
      });
    },
    loadImg(item, index) {
      this.$toast.loading({
        message: "加载中...",
        forbidClick: true,
        duration: 0
      });
      this.loadImgLength++;
      item.loadImg++;
      if (item.loadImg === item.arr.length) {
        if (
          this.$refs[`scrollBar${index}`] &&
          this.$refs[`scrollBar${index}`][0]
        ) {
          this.$refs[`scrollBar${index}`][0].initBscroll();
        }
      }
      if (this.projectLength === this.loadImgLength) {
        this.refreshBSCroll();
        this.$toast.clear();
      }
    },
    getBanner() {
      return new Promise(resolve => {
        const bannerQuery = {
          groupRelation: "AND",
          pageBean: {
            page: 1,
            pageSize: 3,
            showTotal: true
          },
          querys: [
            {
              property: "classify_code",
              value: "OP-CXFZ0",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "dj_type",
              value: "JTCXMSDJ",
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
              property: "home_ad",
              value: "1",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "project_scope",
              value: this.isOppein ? "1" : "0",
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
          .post(this.portal + "/assp/serviceProject/v1/listJson", bannerQuery)
          .then(response => {
            const result = response.data;
            if (result.status) {
              this.bannerList = result.data.rows;
              if (this.bannerList.length) {
                this.bannerList.forEach(item => {
                  item.img = `${this.ossPath}${item.homeAdImg}`;
                });
              }
              resolve(true);
            }
          });
      });
    },
    getCreateNewDjData() {
      return new Promise(resolve => {
        this.projectArr = [
          { icon: "tesexiangmu", name: "特色项目", arr: [], loadImg: 0 },
          { icon: "redianxiangmu", name: "热点项目", arr: [], loadImg: 0 },
          { icon: "changguixiangmu", name: "常规项目", arr: [], loadImg: 0 }
        ];
        const projectQuery = {
          groupRelation: "AND",
          querys: [
            {
              property: "classify_code",
              value: "OP-CXFZ0",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "dj_type",
              value: "JTCXMSDJ",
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
              property: "project_scope",
              value: this.isOppein ? "1" : "0",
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
              if (result.data.rows && result.data.rows.length) {
                this.projectLength = result.data.rows.length;
                result.data.rows.forEach(item => {
                  this.projectArr.forEach(it => {
                    if (item.category === it.name) {
                      it.arr.push(item);
                    }
                  });
                });
              }
              resolve(true);
            }
          });
      });
    },
    getTopDjsList() {
      return new Promise(resolve => {
        let topDjsQuery = {
          pageBean: {
            page: 1,
            pageSize: 6
          },
          querys: [
            {
              property: "business_line_id",
              value: "OP-CXFZ0",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "dj_type",
              value: "JTCXMSDJ",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "is_top",
              value: "1",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              group: "main",
              operation: "EQUAL",
              property: "whetherCrossRegional",
              relation: "AND",
              value: this.isOppein ? true : false
            }
          ],
          sorter: [
            {
              direction: "DESC",
              property: "UPDATE_TIME_"
            }
          ]
        };
        req
          .post(this.portal + "/assp/djsInfo/v1/selectDjsList", topDjsQuery)
          .then(response => {
            this.topDjslist = response.data.rows;
            resolve(true);
          });
      });
    },
    getDjsList() {
      return new Promise(resolve => {
        let topDjsQuery = {
          pageBean: {
            page: 1,
            pageSize: 10
          },
          querys: [
            {
              property: "business_line_id",
              value: "OP-CXFZ0",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "dj_type",
              value: "JTCXMSDJ",
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              group: "main",
              operation: "EQUAL",
              property: "whetherCrossRegional",
              relation: "AND",
              value: this.isOppein ? true : false
            }
          ],
          sorter: [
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
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.$nextTick(() => {
        setTimeout(() => {
          if (from.name === "selectDjScondition") {
            vm.$refs.bScrollPullDown.toTopBSCroll();
          }
        }, 0);
      });
    });
  }
};
</script>

<style lang="scss" scoped>
.createNewDj {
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
    .projectList {
      .projectItem {
        background-color: #fff;
        margin-bottom: 8px;
        border-radius: 6px;
        .itemLabel {
          font-weight: bold;
          color: #333;
          padding: 10px 0 4px 10px;
          font-size: 16px;
          .name {
            padding-left: 4px;
          }
          .iconClass {
            font-size: 20px;
          }
        }
        .scrollBar {
          .ninePalace_wrapper {
            background-color: #fff;
            width: 100%;
            padding-bottom: 10px;
            border-radius: 6px;
            margin: 0 auto;
            white-space: nowrap;
            .ninePalace_wrapper-item {
              position: relative;
              text-align: center;
              padding: 0 5px;
              box-sizing: border-box;
              margin: 8px 0;
              font-size: 14px;
              height: 10vh;
              width: calc((100vw - 24px) / 4);
              display: inline-block;
              .image {
                width: 100%;
                height: calc(100% - 1.8em);
                flex: 1;
                overflow: hidden;
                img {
                  display: block;
                  height: 100%;
                  object-fit: contain;
                  vertical-align: middle;
                  margin: auto;
                  width: 100%;
                }
              }
              .title {
                white-space: nowrap;
                overflow: hidden;
                line-height: 1.2;
                color: #333;
                padding-top: 8px;
              }
            }
          }
        }
      }
    }
    .topDjs {
      background-color: #fff;
      margin-bottom: 8px;
      border-radius: 6px;
      padding: 10px 0 10px 10px;
      .topDjsLabel {
        font-weight: bold;
        color: #333;
        padding-bottom: 10px;
        font-size: 16px;
        .name {
          padding-left: 4px;
        }
        .iconClass {
          font-size: 20px;
        }
      }
      .topDjsList {
        white-space: nowrap;
        overflow-x: scroll;
        overflow-y: hidden;
        .topDjsItem {
          display: inline-block;
          margin-right: 6px;
          height: 22.7vw;
          position: relative;
          border-radius: 6px;
          overflow: hidden;
          width: 22.7vw;
          img {
            width: 22.7vw;
            height: 22.7vw;
            object-fit: cover;
          }
          .title {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 20px;
            line-height: 20px;
            text-align: center;
            background-color: #345344;
            color: #fff;
            opacity: 0.8;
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
</style>
<style lang="scss">
.createNewDj {
  .van-swipe__indicator {
    width: 10px;
    height: 3px;
    background-color: #ff7f26;
    border-radius: 3px;
  }
  .van-swipe__indicator--active {
    opacity: 0.6;
  }
  .van-tabbar--fixed {
    position: absolute !important;
  }
}
</style>
