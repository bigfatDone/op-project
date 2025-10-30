<template>
  <div>
    <HeaderBar>
      <span slot="title">自荐老师专区</span>
    </HeaderBar>
    <div class="searchNav">
      <van-search
        class="searchName"
        placeholder="请输入点将师姓名"
        v-model="searchValue"
        @search="onRefresh"
      />
    </div>
    <div class="djsList" :style="djsListStyle">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="dataList"
        :is-empty="dataList.length === 0"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
      >
        <div
          v-for="(item, index) in dataList"
          class="djsItem"
          :key="'item' + index"
          @click="toDetail(item)"
        >
          <div
            class="djsIcon"
            :style="{ backgroundImage: `url(${getImgSrc(item.photo)})` }"
          />
          <div class="djsName">{{ item.fullName }}</div>
        </div>
      </PullDownUpScroll>
    </div>
  </div>
</template>
<script>
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
import req from "@/request.js";
export default {
  components: { PullDownUpScroll },
  data() {
    var classify = this.$route.query.classify || "";
    return {
      searchValue: "",
      refreshStatus: "none",
      loadStatus: "none",
      classify: classify,
      dataList: [],
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        sorter: [
          {
            direction: "DESC",
            property: "UPDATE_TIME_"
          }
        ],
        querys: []
      }
    };
  },
  computed: {
    djsListStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 54 : 100;
      return `height: calc(100vh - ${header}px`;
    }
  },
  watch: {
    $route(to, from) {
      if (to.name === "selectDjsSelf") {
        var classify = this.$route.query.classify;
        if (classify && classify != this.classify) {
          this.classify = classify;
          this.onRefresh();
        }
      }
    }
  },
  created() {
    this.onRefresh();
  },
  methods: {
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
    onLoad() {
      this.query.querys = this.querys();
      req
        .post("${portal}/assp/djsInfo/v1/selectDjsList", this.query)
        .then(response => {
          if (this.query.pageBean.page === 1) {
            this.dataList = response.data.rows;
          } else {
            this.dataList = this.dataList.concat(response.data.rows);
          }
          this.$nextTick(() => {
            this.refreshStatus = "success";
            if (response.data.total == this.dataList.length) {
              this.loadStatus = "finished";
            } else {
              this.loadStatus = "success";
            }
          });
        })
        .catch(err => {
          console.log(err);
        });
    },
    quetyObj(key, value) {
      return {
        group: "main",
        operation: "EQUAL",
        property: key,
        relation: "AND",
        value: value
      };
    },
    querys() {
      let query = [
        this.quetyObj("BUSINESS_LINE_ID_", this.classify),
        this.quetyObj("whetherCrossRegional", false),
        {
          group: "main",
          operation: "NOTNULL",
          property: "selfIntroduction",
          relation: "AND"
        }
      ];
      if (this.searchValue) {
        query.push(this.quetyObj("FULL_NAME_", this.searchValue));
      }
      return query;
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    toDetail(item) {
      let query = {
        BUSINESS_ONLINE_ID_: this.classify,
        whetherCrossRegional: false,
        whetherOverlap: "",
        selfDjs: true
      };
      this.$router.push({
        path: "/pointGeneralGet/" + item.id + "/show",
        query
      });
    }
  }
};
</script>

<style lang="scss" scoped>
* {
  box-sizing: border-box;
}
.djsList {
  height: calc(100vh - 46px - 54px);
  padding: 0 2%;
  .djsItem {
    display: inline-block;
    width: 50%;
    padding: 0 2% 2%;
    .djsIcon {
      width: 100%;
      padding-top: 99%;
      border: 1px solid #e5e5e5;
      background-size: cover;
    }
    .djsName {
      font-family: "Arial Negreta", "Arial Normal", "Arial";
      font-weight: 700;
      font-size: 16px;
      line-height: 36px;
      text-align: center;
    }
  }
}
</style>
