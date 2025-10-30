<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">会议活动列表</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <van-search
        v-model="searchVal"
        show-action
        placeholder="请输入活动名称"
        class="search"
      >
        <template #action>
          <div @click="onSearch" class="filter">
            <van-icon name="search" />
          </div>
        </template>
      </van-search>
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
              <li v-for="item in list" :key="item.id">
                <div class="card" @click="goToEnrollDetail(item)">
                  <div class="img_box">
                    <img :src="item.cover" alt="" v-if="item.cover" />
                    <div class="img" v-else>暂无封面</div>
                    <div class="desc">
                      <p>{{ item.subject }}&nbsp;</p>
                      <p>
                        {{ classidyLists[item.orgBelongClassifyCode] }}&nbsp;
                      </p>
                      <label
                        :class="{
                          orange: item.status == 0 || item.status == 2,
                          green: item.status == 1 || item.status == 3,
                          gray: item.status == 4
                        }"
                      >
                        {{ Number(item.status) | showStatusName }}
                      </label>
                    </div>
                  </div>
                  <van-row class="enroll">
                    <van-col span="8">报名时间</van-col>
                    <van-col span="16" class="right">
                      <p>
                        <span class="tag">起</span>
                        <span>{{ item.applyStaretTime }}</span>
                      </p>
                      <p>
                        <span class="tag">止</span>
                        <span>{{ item.applyEndDate }}</span>
                      </p>
                    </van-col>
                  </van-row>
                  <van-row class="enroll">
                    <van-col span="8">会议时间</van-col>
                    <van-col span="16" class="right">
                      <p>
                        <span class="tag">起</span>
                        <span>{{ item.meetingStaretTime }}</span>
                      </p>
                      <p>
                        <span class="tag">止</span>
                        <span>{{ item.meetingEndDate }}</span>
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
import meetingManage from "@/api/meetingManage";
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
        pageNum: 1,
        pageSize: 10,
        deleted: "0",
        show: "1",
        publish: "1",
        orgBelongClassifyCode: "OP-YG0" // 按线别区分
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
        path: "closetEnrollDetail",
        query: { id: obj.id }
      });
    },
    getListFun() {
      meetingManage
        .getMeetingList(this.params)
        .then(response => {
          this.loading = false;
          response.rows.map(item => {
            if (JSON.parse(item.cover).length > 0) {
              item.cover = JSON.parse(item.cover)[0].url;
            } else {
              item.cover = "";
            }
            return item;
          });
          if (this.params.pageNum == 1) {
            this.list = response.rows;
          } else {
            this.list = this.list.concat(response.rows);
          }
          if (
            response.page == Math.ceil(response.total / response.pageSize) ||
            response.rows.length == 0
          ) {
            //数据全部加载完成
            this.finished = true;
          } else {
            this.finished = false;
            this.params.pageNum += 1;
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
      this.params.pageNum = 1;
      // 清空列表数据
      this.finished = false;
      this.loading = true;
      this.onLoad();
    },
    onSearch() {
      if (this.searchVal) {
        this.params = {
          pageNum: 1,
          pageSize: 10,
          subject: this.searchVal,
          deleted: "0",
          show: "1",
          publish: "1",
          orgBelongClassifyCode: "OP-YG0"
        };
      } else {
        this.params = {
          pageNum: 1,
          pageSize: 10,
          deleted: "0",
          show: "1",
          publish: "1",
          orgBelongClassifyCode: "OP-YG0"
        };
      }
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
  box-shadow: 1px 2px 5px #00000059;
  margin: 10px;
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
  border-top: 1px solid #d7d7d7;
  margin: 4px 5px;
  padding: 5px 0 3px 0;
}
.enroll .right {
  text-align: right;
  padding-right: 5px;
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
</style>
