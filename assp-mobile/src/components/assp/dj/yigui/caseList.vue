<template>
  <div class="caseList">
    <HeaderBar><span slot="title">全部案例</span></HeaderBar>
    <div class="scrollList" :style="scrollListStyle">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="list"
        :is-empty="caseList === 0"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
      >
        <div class="caseListData">
          <div
            v-for="(item, index) in caseList"
            :key="index"
            class="listItem"
            @click="toCaseDetail(item)"
          >
            <div class="images">
              <img :src="item.cover" alt="" @error="imgError()" />
            </div>
            <div class="name">{{ item.name }}</div>
          </div>
        </div>
      </PullDownUpScroll>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
export default {
  mixins: [imgError],
  name: "caseList",
  components: {
    PullDownUpScroll
  },
  data() {
    console.log(this.$router);
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      caseList: [],
      loading: false,
      finished: false,
      refreshing: false,
      refreshStatus: "none",
      loadStatus: "none",
      caseListParams: {
        pageBean: {
          page: 1,
          pageSize: 20
        },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "classify_code",
            relation: "AND",
            value: this.$route.query.classify || "OP-YG0"
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "status",
            relation: "AND",
            value: "1"
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "last_update_dt"
          }
        ]
      }
    };
  },
  computed: {
    scrollListStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px)`;
    }
  },
  mounted() {
    this.initData();
  },
  methods: {
    async initData() {
      this.$toast.loading({
        duration: 0,
        message: "加载中",
        forbidClick: true
      });
      this.loadStatus = "loading";
      this.refreshStatus = "refreshing";
      this.caseListParams.pageBean.page = 1;
      await this.onLoad();
      this.$toast.clear();
    },
    toCaseDetail(item) {
      this.$router.push({
        name: "yiguiDjCaseDetail",
        query: {
          detailId: item.id
        }
      });
    },
    onRefresh() {
      this.initData();
    },
    onInfinite() {
      this.caseListParams.pageBean.page += 1;
      this.loadStatus = "loading";
      this.onLoad();
    },
    async onLoad() {
      return new Promise(resolve => {
        if (this.caseListParams.pageBean.page === 1) {
          this.loadStatus = "none";
          this.refreshStatus = "none";
          this.$refs.pullDownUpScroll.scrollToTop();
          this.caseList = [];
        }
        req
          .post(
            this.portal + "/assp/casePromotion/v1/listJson",
            this.caseListParams
          )
          .then(response => {
            if (response.status) {
              if (response.data.data.rows.length) {
                response.data.data.rows.forEach(item => {
                  const coverArr = item.cover ? JSON.parse(item.cover) : [];
                  item.cover = coverArr.length
                    ? `${this.ossPath}${coverArr[0].url}`
                    : "";
                });
              }
              if (this.caseListParams.pageBean.page === 1) {
                this.caseList = response.data.data.rows;
              } else {
                this.caseList = this.caseList.concat(response.data.data.rows);
              }
              this.$nextTick(() => {
                this.refreshStatus = "success";
                if (response.data.data.total == this.caseList.length) {
                  this.loadStatus = "finished";
                } else {
                  this.loadStatus = "success";
                }
              });
            }
            resolve(true);
          });
      });
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        from.name === "yiguiDj" ||
        from.name === "chuguiDj" ||
        from.name === "dajiajuDj"
      ) {
        vm.initData();
      }
    });
  }
};
</script>

<style lang="scss" scoped>
.caseList {
  .scrollList {
    height: calc(100vh - 46px);
    overflow-x: hidden;
    overflow-y: scroll;
    background-color: #f5f5f5;
    .caseListData {
      padding: 12px;
      .listItem {
        background-color: #fff;
        margin-bottom: 10px;
        border-radius: 8px;
        img {
          width: calc(100vw - 24px);
          height: calc(50vw - 12px);
          object-fit: cover;
        }
        .name {
          height: 26px;
          line-height: 26px;
          text-align: center;
          font-size: 14px;
        }
      }
    }
  }
}
</style>
