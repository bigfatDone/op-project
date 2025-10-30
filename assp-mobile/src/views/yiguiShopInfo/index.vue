<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">店面信息</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <div class="searchSeciton">
        <van-search
          class="search"
          v-model="params.searchOrgStr"
          left-icon=""
          placeholder="输入商场简称/编码/关键字"
        />
        <van-search
          v-model="params.searchStr"
          show-action
          left-icon=""
          placeholder="输入门店名称/编码关键字"
          class="search"
        >
          <template #action>
            <div @click="getListFun('search')" class="filter">
              <van-icon name="search" />
            </div>
          </template>
        </van-search>
      </div>
      <div class="list">
        <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            :immediate-check="false"
            @load="onLoad"
          >
            <ul>
              <li>
                <van-row class="enroll header">
                  <van-col span="10">商场简称</van-col>
                  <van-col span="14">店面名称</van-col>
                </van-row>
              </li>
              <li v-for="item in list" :key="item.id">
                <div class="card" @click="goToEnrollDetail(item)">
                  <van-row class="enroll">
                    <van-col span="10">{{ item.orgSimpleName }}</van-col>
                    <van-col span="14" class="right">
                      <p>
                        <span class="text">{{ item.shopName }}</span>
                        <van-icon name="arrow" />
                      </p>
                    </van-col>
                  </van-row>
                </div>
              </li>
            </ul>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import yiguiShopInfo from "@/api/yiguiShopInfo";
import uc from "@/api/uc";
import { Search, Icon, Card, PullRefresh, Toast, List, Cell } from "vant";
Vue.use(Search);
Vue.use(Icon);
Vue.use(Card);
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Cell);
export default {
  components: {},
  filters: {
    showStatusName(val) {
      const nameList = ["未开始", "报名中", "报名截止", "进行中", "已结束"];
      if (val || val == 0) {
        return nameList[val];
      }
      return "";
    }
  },
  data() {
    return {
      searchVal: "",
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      enrollStatus: 0,
      params: {
        pageNo: 1,
        pageSize: 20,
        searchOrgStr: "",
        searchStr: "",
        shopIsPhysicalShop: 1,
        shopBelongMarketClassifyList: ["OP-YG0"],
        shopClosed: "0"
      },
      classidyLists: ""
    };
  },
  created() {},
  mounted() {
    this.getClassify();
    this.onLoad();
    this.$nextTick(() => {
      document.querySelector(".el-main.base-main").style.height = "100%";
      document.querySelector(".el-main.base-main").style.overflow = "hidden";
    });
  },
  methods: {
    goToEnrollDetail(obj) {
      this.$router.push({
        path: "shopInfoDetail",
        query: { shopId: obj.shopId }
      });
    },
    getListFun(key) {
      if (key) {
        this.params.pageNo -= 1;
      }
      yiguiShopInfo
        .getShopInfoList(this.params)
        .then(response => {
          this.loading = false;
          if (this.params.pageNo === 1) {
            this.list = response.data.rows;
          } else {
            this.list = this.list.concat(response.data.rows);
          }
          if (
            response.page == Math.ceil(response.total / response.pageSize) ||
            response.data.rows.length == 0
          ) {
            //数据全部加载完成
            this.finished = true;
          } else {
            this.finished = false;
            this.params.pageNo += 1;
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    },
    onLoad() {
      this.getListFun();
    },
    onRefresh() {
      this.params.pageNo = 1;
      // 清空列表数据
      this.finished = false;
      this.loading = true;
      this.onLoad();
    },
    // 获取全部事业部
    getClassify() {
      uc.getLineTreeList().then(res => {
        if (res) {
          this.classidyLists = {};
          res.forEach(v => {
            this.classidyLists[v.belongMarketClassify] = v.belongDepartmentName;
          });
        }
      });
    }
  }
};
</script>
<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 46px);
}
.list {
  height: calc(100% - 56px);
  overflow: auto;
}
.search .van-search__content {
  border: 1px solid #d7d7d7;
  border-radius: 5px;
  background: white;
}
.filter {
  border: 1px solid #d7d7d7;
  height: 34px;
  line-height: 34px;
  width: 35px;
  border-radius: 5px;
  text-align: center;
  font-size: 24px;
}
.filter .van-icon {
  line-height: 34px;
  color: #f59a23;
}
.card {
  margin: 0 10px;
  font-size: 14px;
}
.card:nth-child(1) {
  margin-top: 1px;
}
.img_box {
  height: 225px;
  padding: 5px;
  padding-bottom: 0px;
  position: relative;
}
.img_box img {
  height: 100%;
  width: 100%;
}
.img_box .img {
  height: calc(100% - 2px);
  width: calc(100% - 2px);
  border: 1px dotted #c0c4cc;
  font-size: 30px;
  font-weight: 900;
  text-align: center;
  color: #eee;
  line-height: 150px;
}
.img_box .desc {
  position: absolute;
  bottom: 1px;
  width: calc(100% - 20px);
  background: rgb(0 0 0 / 0.5);
  color: white;
  line-height: 25px;
  padding: 5px 5px 0 5px;
}
.img_box .desc p {
  margin: 0;
}
.img_box .desc p:nth-child(1) {
  font-size: 16px;
  font-weight: 900;
}
.img_box .desc label {
  position: absolute;
  right: 5px;
  top: 12px;
  display: block;
  background: #95f204;
  border-radius: 5px;
  padding: 2px 10px;
}
.img_box .desc label.green {
  background: #95f204;
}
.img_box .desc label.orange {
  background: #facd91;
}
.img_box .desc label.gray {
  background: #aaaaaa;
}
.enroll {
  border-top: 1px solid #eee;
  margin: 4px 5px;
  padding: 5px 0 3px 0;
  text-align: center;
  color: #333;
}
.header {
  font-weight: 500;
  font-size: 15px;
}
.enroll .right {
  text-align: right;
  padding-right: 5px;
}
.enroll .right .text {
  padding-right: 15px;
}
.enroll p {
  margin: 0;
  line-height: 22px;
}
.enroll p .tag {
  display: inline-block;
  padding: 2px;
  background: #02a7f0;
  height: 15px;
  width: 15px;
  line-height: 15px;
  text-align: center;
  border-radius: 5px;
  color: white;
  font-size: 12px;
  margin: 2px;
  vertical-align: initial;
}
.searchSeciton {
  padding: 0 5px;
  display: flex;
  justify-content: space-around;
}
.van-search__action {
  padding: 0;
  padding-left: 10px;
}
.van-search {
  padding: 10px 0;
}
</style>
