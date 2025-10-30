<template>
  <div class="projectList">
    <HeaderBar><span slot="title">{{ title }}</span></HeaderBar>
    <div class="searchBox" v-if="!$route.query.index">
      <Search
        class="search"
        @getSearchModel="getSearchModel"
        @getSearchData="getSearchData"
        placeholder="可输入项目/课程名称关键词进行搜索"
        :keyWords="querys.querys && querys.querys[4] && querys.querys[4].value"
      ></Search>
    </div>
    <div class="scrollList" :style="scrollListStyle">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="pullDownlist"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
        loadFinishedText="没有更多数据..."
      >
        <div class="list" v-if="projectList.length">
          <div
            class="item"
            v-for="(item, index) in projectList"
            :key="index"
            @click="toProjectDetail(item)"
          >
            <div class="image">
              <img :src="`${ossPath}${item.icoUrl}`" alt="" @error="imgError()"/>
            </div>
            <div class="projectCon op-nowrap">
              <div class="title">{{ item.name }}</div>
              <div class="jiazhi op-2nowrap">{{ item.modelDesc }}</div>
            </div>
          </div>
        </div>
      </PullDownUpScroll>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
import Search from "../components/search.vue";
import { imgError } from "@/mixins/imgError.js";
export default {
  mixins: [imgError],
  name: "projectList",
  components: {
    PullDownUpScroll,
    Search,
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      title: "",
      refreshStatus: "none",
      loadStatus: "none",
      querys: {},
      categoryArr: ["", "点对点帮扶", "提升类培训", "计件类服务"],
      projectList: [],
      keyWorks: "",
      startSearch: false,
    }
  },
  computed: {
    scrollListStyle() {
      let searchHeight = 0;
      if (!this.$route.query.index) {
        searchHeight = 52;
      }
      return `height: calc(100vh - 46px - 12px - ${searchHeight}px)`;
    }
  },
  async activated() {
    this.title = this.categoryArr[this.$route.query.index] || "欧派制造点将";
  },
  methods: {
    resetData() {
      this.projectList = [];
      this.initData();
    },
    getSearchModel(val) {
      this.querys.querys[4].value = val;
    },
    getSearchData() {
      this.querys.pageBean.page = 1;
      if (!this.querys.querys[4].value) {
        this.$toast("请输入项目/课程名称关键词进行搜索");
        return
      }
      this.startSearch = true;
      this.onLoad();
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
    getMarkerClassArr() {
      return new Promise((resolve) => {
        this.$store.dispatch("user/loadMarketClassify").then((res) => {
          this.querys.querys.push({
            property: "markets",
            value: res.join(","),
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
          this.querys.querys.push({
            property: "name",
            value: "",
            group: "main",
            operation: "LIKE",
            relation: "AND"
          });
          if (this.$route.query.index) {
            this.querys.querys.push({
              property: "category",
              value: this.categoryArr[this.$route.query.index],
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
          resolve(true);
        });
      });
    },
    async initData() {
      this.querys = {
        groupRelation: "AND",
        pageBean: {
          page: 1,
          pageSize: 20,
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
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "last_update_dt"
          }
        ]
      };
      await this.getMarkerClassArr();
      this.loadStatus = "loading";
      this.refreshStatus = "refreshing";
      if (this.$route.query.index) {
        await this.onLoad();
      }
    },
    onRefresh() {
      this.initData();
    },
    onInfinite() {
      this.querys.pageBean.page += 1;
      this.loadStatus = "loading";
      this.onLoad();
    },
    onLoad() {
      return new Promise((resolve, reject) => {
        this.$toast.loading({
          duration: 0,
          message: "加载中",
          forbidClick: true
        });
        if (this.querys.pageBean.page === 1) {
          this.loadStatus = "none";
          this.refreshStatus = "none";
          this.$refs.pullDownUpScroll.scrollToTop();
          this.projectList = [];
        }
        let projectQuery = Object.assign(this.querys, {});
        let projectQueryQuery = projectQuery.querys;
        projectQueryQuery = projectQueryQuery.filter(x => x.value);
        projectQuery.querys = projectQueryQuery;
        req
          .post(this.portal + "/assp/serviceProject/v1/listJson", projectQuery)
          .then(response => {
            const result = response.data;
            if (result.status) {
              if (this.querys.pageBean.page === 1) {
                this.projectList = result.data.rows;
              } else {
                this.projectList = this.projectList.concat(result.data.rows);
              }
              this.$toast.clear();
              this.$nextTick(() => {
                this.refreshStatus = "success";
                if (result.data.total == this.projectList.length) {
                  this.loadStatus = "finished";
                } else {
                  this.loadStatus = "success";
                }
              });
              resolve(true);
            } else {
              this.$toast.clear();
              this.$toast(result.message);
              reject(false);
            }
          });
      })
    },
  },
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      if (vm.$route.query.index) {
        vm.initData();
      } else if (from.name === "zzaoDj") {
        vm.resetData();
      }
    });
  },
}
</script>

<style lang="scss" scoped>
.projectList {
  .searchBox {
    background-color: #fff;
    .search {
      padding: 9px 12px 9px 12px;
    }
    .van-search {
      background-color: #efefef;
      padding: unset;
      border-radius: 0 5px 5px 0;
    }
    .van-search__content {
      border-radius: 0 5px 5px 0;
      padding: unset;
    }
    .van-field {
      background-color: #efefef;
      padding-left: 10px;
      border-radius: 5px 0 0 5px;
    }
  }
  .scrollList {
    height: calc(100vh - 46px - 12px);
    overflow-x: hidden;
    overflow-y: scroll;
    padding: 12px 12px 0 12px;
    border-radius: 6px;
    background-color: #f5f5f5;
    .list {
      background-color: #fff;
      padding: 6px 12px 0 12px;
      .item {
        display: flex;
        padding: 14px 0;
        border-bottom: 1px solid #e7e7e7;
        .image {
          height: 56px;
          img {
            height: 56px;
            width: 56px;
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
            font-size: 12px;
          }
        }
      }
      .item:last-child {
        border: unset;
      }
    }
  }
}
</style>
