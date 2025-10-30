<template>
  <div class="djsList">
    <HeaderBar><span slot="title">优秀老师</span></HeaderBar>
    <div class="content">
      <div class="searchBox">
        <Search
          class="search"
          @getSearchModel="getSearchModel"
          @getSearchData="getSearchData"
          placeholder="请输入点将师姓名进行搜索"
          :keyWords="query.querys[2].value"
        ></Search>
      </div>
      <div class="searchList">
        <div
          v-for="(item, index) in searchList"
          :key="index"
          class="searchItem"
          :class="{ searchItemActive: query.sorter[0].property === item.code }"
          @click="changeSearch(item)"
        >
          <span class="searchName">{{ item.name }}</span>
          <i class="el-icon-caret-bottom"></i>
        </div>
      </div>
      <div class="list" :style="listStyle">
        <van-pull-refresh v-model="refreshing" @refresh="onRefresh()">
          <van-list
            v-model="loading"
            :finished="finished"
            :finished-text="'没有更多了'"
            @load="onLoad"
          >
            <div v-for="(item, index) in list" :key="index" class="listItem">
              <DjsItem :item="item" @toDj="toDj"></DjsItem>
            </div>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
    <DjServicePopup ref="djServicePopup"></DjServicePopup>
  </div>
</template>

<script>
import req from "@/request.js";
import Search from "../components/search.vue";
import DjsItem from "../components/djsItem";
import DjServicePopup from "../components/djServicePopup";
import CurrentUser from "@/currentUser.js";
export default {
  name: "djsList",
  components: {
    Search,
    DjsItem,
    DjServicePopup
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      searchList: [
        { name: "默认", code: "UPDATE_TIME_" },
        { name: "满意度", code: "SCORE_" },
        { name: "服务单数", code: "SELECT_COUNT" },
        { name: "牌价", code: "QUOTATION_PRICE_" }
      ],
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "business_line_id",
            relation: "AND",
            value: "OP-CXFZ0"
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "dj_type",
            relation: "AND",
            value: "JTCXMSDJ"
          },
          {
            group: "queryStr",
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
            direction: "DESC",
            property: "UPDATE_TIME_"
          }
        ]
      },
      list: [],
      loading: false,
      finished: false,
      refreshing: false
    };
  },
  computed: {
    listStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px - 52px - 45px);`;
    }
  },
  mounted() {
    // this.onLoad();
  },
  methods: {
    toDj(item) {
      this.$refs.djServicePopup.toDj(item);
    },
    getSearchModel(val) {
      this.query.querys[2].value = val;
    },
    getSearchData() {
      this.query.pageBean.page = 1;
      this.onLoad();
    },
    changeSearch(item) {
      this.query.pageBean.page = 1;
      this.query.sorter[0].property = item.code;
      this.onLoad();
    },
    onRefresh() {
      this.query.pageBean.page = 1;
      this.onLoad();
    },
    onLoad() {
      if (this.query.pageBean.page === 1) this.list = [];
      if (!CurrentUser.isAgent()) {
        this.query.querys[3].value = true;
      }
      req
        .post(this.portal + "/assp/djsInfo/v1/selectDjsList", this.query)
        .then(response => {
          if (response.status) {
            if (this.query.pageBean.page === 1) {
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
            console.log(this.list);
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    }
  }
};
</script>

<style lang="scss" scoped>
.djsList {
  height: 100vh;
  overflow: hidden;
  .content {
    background-color: #f5f5f5;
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
    .searchList {
      display: flex;
      height: 45px;
      line-height: 45px;
      background-color: #fff;
      .searchItem {
        flex: 1;
        text-align: center;
        color: #666;
      }
      .searchItemActive {
        color: #ff7f26;
        font-weight: bold;
      }
    }
    .list {
      margin: 12px 12px 0 12px;
      height: calc(100vh - 46px - 52px - 45px);
      overflow-x: hidden;
      overflow-y: scroll;
      .listItem {
        padding: 0 12px;
        background-color: #fff;
        margin-bottom: 8px;
        border-radius: 8px;
      }
    }
  }
}
</style>
