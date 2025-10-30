<template>
  <div class="zzaoDj">
    <HeaderBar>
      <template slot="title">欧派制造点将</template>
      <template slot="right">
        <van-icon class="searchBtn" name="search" @click="toProjectList()"/>
      </template>
    </HeaderBar>
    <div class="content" :style="contentStyle">
      <BScrollPullDown @refreshData="onRefresh" ref="bScrollPullDown">
        <div v-if="isGetData">
          <div class="banner">
            <BScrollBanner
              ref="bScrollBanner"
              :bannerData="bannerList"
              :paddingPx="12"
              @refreshScroll="refreshBSCroll"
              @toProjectDetail="toProjectDetail"
            ></BScrollBanner>
          </div>
          <div class="projectList">
            <div v-for="(item, index) in projectArr" :key="index" class="projectItem">
              <div class="itemLabel">
                <div class="labelLeft">
                  <svg-icon :icon-class="item.icon" class-name="iconClass"></svg-icon>
                  <span class="name">{{item.name}}</span>
                </div>
                <div class="labelRight" @click="toProjectList(index + 1)">
                  <span>更多</span>
                  <svg-icon icon-class="youjiantou" class-name="iconClass"></svg-icon>
                </div>
              </div>
              <div class="itemList">
                <div
                  class="item"
                  v-for="(it, idx) in item.arr"
                  :key="idx"
                  @click="toProjectDetail(it)"
                >
                  <div class="image">
                    <img :src="`${ossPath}${it.icoUrl}`" alt="" @error="imgError()"/>
                  </div>
                  <div class="projectCon op-nowrap">
                    <div class="title">{{ it.name }}</div>
                    <div class="jiazhi op-nowrap">{{ it.modelDesc }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </BScrollPullDown>
    </div>
    <DjServicePopup ref="djServicePopup"></DjServicePopup>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import DjServicePopup from "../components/djServicePopup";
import BScrollPullDown from "@/components/betterScrollCom/PullDownScroll";
import BScrollBanner from "@/components/betterScrollCom/Banner";
export default {
  mixins: [imgError],
  name: "zzaoDj",
  components: {
    BScrollPullDown,
    BScrollBanner,
    DjServicePopup,
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      bannerList: [],
      projectArr: [
        { icon: "dianduidian", name: "点对点帮扶", arr: [] },
        { icon: "tishenglei", name: "提升类培训", arr: [] },
        { icon: "jijianlei", name: "计件类服务", arr: [] }
      ],
      projectLength: 0,
      isGetData: false,
      classify: "OP-ZZAO",
      djType: ["XMDJ", "KCDJ"],
      querys: {
        groupRelation: "AND",
        pageBean: {
          page: 1,
          pageSize: 6,
          showTotal: true
        },
        querys: [
          {
            property: "classify_code",
            value: "OP-ZZAO",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "dj_type",
            value: ["XMDJ", "KCDJ"],
            group: "main",
            operation: "IN",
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
            property: "category",
            value: "点对点帮扶",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "top",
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
      },
      categoryArr: ["点对点帮扶", "提升类培训", "计件类服务"],
      markerClassArr: [],
    };
  },
  computed: {
    contentStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px - 24px);`;
    },
  },
  async mounted() {
    this.setIsToLoginStorage();
    await this.getMarkerClassArr();
    this.getData();
  },
  methods: {
    setIsToLoginStorage() {
      if (this.$route.query.isToLogin) {
        sessionStorage.setItem("isToLogin", this.$route.query.isToLogin);
      }
    },
    getMarkerClassArr() {
      return new Promise((resolve) => {
        this.$store.dispatch("user/loadMarketClassify").then((res) => {
          this.markerClassArr = res;
          this.querys.querys.push({
            property: "markets",
            value: res.join(","),
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          })
          resolve(true);
        })
      })
    },
    toDj(item) {
      this.$refs.djServicePopup.toDj(item);
    },
    async getData() {
      await this.getBanner();
      await this.getProjectArr(0);
      await this.getProjectArr(1);
      await this.getProjectArr(2);
      this.isGetData = true;
      this.refreshBSCroll();
      if (this.$refs.BScrollBanner) this.$refs.BScrollBanner.refreshBanner();
    },
    async onRefresh() {
      await this.getData();
    },
    refreshBSCroll() {
      this.$refs.bScrollPullDown.refreshBSCroll();
    },
    toProjectList(index) {
      let query = {}
      if (index) {
        query.index = index;
      }
      this.$router.push({
        name: "zzaoDjProjectList",
        query: query
      });
    },
    toProjectDetail(item) {
      this.$router.push({
        name: "zzaoDjProjectDetail",
        query: {
          detailId: item.id,
          title: item.name
        }
      });
    },
    getBanner() {
      return new Promise((resolve) => {
        // ③服务项目”开放商场“值与当前登录商场所属事业部可匹配;获取当前登录用户所属事业部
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
              value: this.classify,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "dj_type",
              value: this.djType,
              group: "main",
              operation: "IN",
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
              property: "markets",
              value: this.markerClassArr.join(","),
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
                this.bannerList.forEach((item) => {
                  item.img = `${this.ossPath}${item.homeAdImg}`
                })
              }
              resolve(true)
            }
          });
      })
    },
    getProjectArr(qty) {
      return new Promise((resolve) => {
        const projectQuery = Object.assign(this.querys, {})
        projectQuery.querys[3].value = this.categoryArr[qty];
        req
          .post(this.portal + "/assp/serviceProject/v1/listJson", projectQuery)
          .then(response => {
            const result = response.data;
            if (result.status) {
              this.projectArr[qty].arr = result.data.rows;
              resolve(true);
            }
          });
      })
    },
  },
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      vm.$nextTick(() => {
        setTimeout(() => {
          if (from.name === "selectDjScondition") {
            vm.$refs.bScrollPullDown.toTopBSCroll();
          }
        }, 0);
      });
    });
  },
};
</script>

<style lang="scss" scoped>
.zzaoDj {
  font-size: 14px;
  .searchBtn {
    font-size: 20px;
    color: #eee;
  }
  .content {
    height: calc(100vh - 46px - 24px);
    overflow-x: hidden;
    overflow-y: scroll;
    padding: 12px;
    background-color: #f5f5f5;
    .banner {
      margin-bottom: 8px;
      background-color: #fff;
      overflow: hidden;
      border-radius: 6px;
    }
    .projectList {
      .projectItem {
        background-color: #fff;
        padding: 12px 12px 6px 12px;
        margin-bottom: 8px;
        border-radius: 6px;
        .itemLabel {
          display: flex;
          justify-content: space-between;
          padding-bottom: 5px;
          .labelLeft {
            font-weight: bold;
            color: #333;
            font-size: 16px;
            .name {
              padding-left: 4px;
            }
            .iconClass {
              font-size: 20px;
            }
          }
          .labelRight {
            color: #999;
            font-size: 12px;
            display: flex;
            align-items: center;
            .iconClass {
              color: #999;
              font-size: 14px;
            }
          }
        }
        .itemList {
          background-color: #fff;
          .item {
            border-bottom: 1px solid #e7e7e7;
            display: flex;
            padding: 13px 0;
            .image {
              height: 44px;
              img {
                height: 44px;
                width: 44px;
                object-fit: cover;
              }
            }
            .projectCon {
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              padding-left: 12px;
              .title {
                color: #333;
                font-size: 17px;
              }
              .jiazhi {
                color: #666;
                font-size: 13px;
              }
            }
          }
          .item:last-child {
            border-bottom: unset;
          }
        }
      }
    }
  }
}
</style>
<style lang="scss">
.zzaoDj {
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
    position: fixed !important;
  }
  .renwuTab {
    .van-tabbar-item__icon {
      margin: unset;
      .renwuIcon {
        font-size: 27px;
      }
    }
  }
}
</style>
