<template>
  <el-container class="content">
    <el-main>
      <div class="tab-bar">
        <HeaderBar>
          <span slot="title">ASSP点将</span>
        </HeaderBar>
        <div class="list_content">
          <van-search
            v-model="searchVal"
            show-action
            placeholder="请输入活动名称"
            class="search"
          >
            <template #action>
              <div @click="onSearch" class="filter">
                <van-icon name="filter-o" />
              </div>
            </template>
          </van-search>
          <div class="list">
            <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
              <van-list
                v-model="loading"
                :finished="finished"
                finished-text="没有更多了"
                @load="onLoad"
              >
                <ul>
                  <li v-for="item in list" :key="item.id">
                    <div class="card" @click="goToEnrollDetail(item)">
                      <div class="img_box">
                        <img src="https://img.yzcdn.cn/vant/ipad.jpeg" alt="" />
                        <div class="desc">
                          <p>2020集成家居经销商大会</p>
                          <p>集成家居事业部</p>
                          <label
                            :class="{
                              orange:
                                item.enrollTitle == '未开始' ||
                                item.enrollTitle == '报名截止',
                              green:
                                item.enrollTitle == '报名中' ||
                                item.enrollTitle == '进行中',
                              gray: item.enrollTitle == '已结束'
                            }"
                          >
                            {{ item.enrollTitle }}
                          </label>
                        </div>
                      </div>
                      <van-row class="enroll">
                        <van-col span="12">报名时间</van-col>
                        <van-col span="12" class="right">
                          <p>
                            <span class="tag">起</span>
                            <span>2020-01-01 18:00:00</span>
                          </p>
                          <p>
                            <span class="tag">止</span>
                            <span>2020-01-01 18:00:00</span>
                          </p>
                        </van-col>
                      </van-row>
                      <van-row class="enroll">
                        <van-col span="12">会议时间</van-col>
                        <van-col span="12" class="right">
                          <p>
                            <span class="tag">起</span>
                            <span>2020-01-01 18:00:00</span>
                          </p>
                          <p>
                            <span class="tag">止</span>
                            <span>2020-01-01 18:00:00</span>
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
    </el-main>
  </el-container>
</template>

<script>
import { Search, Icon, Card, PullRefresh, Toast, List, Cell } from "vant";
import Vue from "vue";
Vue.use(Search);
Vue.use(Icon);
Vue.use(Card);
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Cell);
export default {
  components: {},
  data() {
    return {
      searchVal: "",
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      enrollStatus: 0
    };
  },
  created() {},
  methods: {
    goToEnrollDetail(obj) {
      this.$router.push({ path: "closetEnrollDetail", query: { id: obj.id } });
    },
    onLoad() {
      setTimeout(() => {
        if (this.refreshing) {
          this.list = [];
          this.refreshing = false;
        }
        for (let i = 0; i < 5; i++) {
          let obj = {
            id: this.list.length + 1,
            name: this.list.length + 1,
            enrollTitle: "已结束"
          };
          this.list.push(obj);
        }
        this.loading = false;

        if (this.list.length >= 10) {
          this.finished = true;
        }
      }, 1000);
    },
    onRefresh() {
      // 清空列表数据
      this.finished = false;

      // 重新加载数据
      // 将 loading 设置为 true，表示处于加载状态
      this.loading = true;
      this.onLoad();
    },
    onSearch() {}
  }
};
</script>
<style scoped>
.content {
  height: 100%;
}
.tab-bar {
  height: 100%;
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
  margin-top: 0;
}
.img_box {
  height: 225px;
  padding: 5px;
  position: relative;
}
.img_box img {
  height: 100%;
  width: 100%;
}
.img_box .desc {
  position: absolute;
  bottom: 0;
  width: calc(100% - 15px);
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
