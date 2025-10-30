<template>
  <div class="op-mobile-user">
    <div class="op-mobile-user__header">
      <van-nav-bar
          title="人员选择"
          left-text="返回"
          right-text="选择部门"
          left-arrow
          @click-left="$emit('click-left')"
      />
      <van-search v-model="searchStr"
                  placeholder="请输入搜索关键词"
                  @clear="onsearch"
                  @search="onsearch" />
    </div>
    <van-pull-refresh v-model="isLoading" @refresh="onRefresh">
      <van-list
          v-model="moreLoading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
          style="margin-bottom: 60px;"
      >
        <van-checkbox-group v-model="userIds">
          <van-cell v-for="(item, index) in data"
                    :key="index"
                    @click="toggle(index)"
                    :title="item.name"
                    :value="item.job"
                    is-link>
            <template #icon>
              <van-checkbox :name="item.id" ref="checkboxes"></van-checkbox>
            </template>
          </van-cell>
        </van-checkbox-group>
      </van-list>
    </van-pull-refresh>
    <div class="footer">
      <el-button type="primary" @click="confirm">确定</el-button>
    </div>
    <el-backtop target=".page-component__scroll .el-scrollbar__wrap" :bottom="100" style="z-index: 9999999">
      <div
          style="{
        height: 100%;
        width: 100%;
        background-color: #f2f5f6;
        box-shadow: 0 0 6px rgba(0,0,0, .12);
        text-align: center;
        line-height: 40px;
        color: #1989fa;
      }"
      >
        UP
      </div>
    </el-backtop>
  </div>
</template>

<script>
import Vue from 'vue';
import {
  List, Cell, CheckboxGroup, Checkbox, Search, PullRefresh, NavBar,
} from 'vant';
import { Uc } from '@/api';

Vue.use(List);
Vue.use(Cell);
Vue.use(CheckboxGroup);
Vue.use(Checkbox);
Vue.use(Search);
Vue.use(PullRefresh);
Vue.use(NavBar);
export default {
  name: 'OpMobileUserSelector',
  data() {
    return {
      searchStr: '',
      data: [],
      userIds: [],
      isLoading: false,
      loading: false,
      moreLoading: false,
      checked: false,
      finished: false,
      pagination: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
        showTotal: true,
      },
    };
  },
  methods: {
    toggle(index) {
      this.$refs.checkboxes[index].toggle();
    },
    async onsearch() {
      this.pagination.pageNo = 1;
      this.data = [];
      const loading = this.$loading();
      await this.loadUserData()
        .finally(() => {
          this.isLoading = false;
          this.finished = false;
          loading.close();
        });
    },
    async onRefresh() {
      this.pagination.pageNo = 1;
      this.data = [];
      const loading = this.$loading();
      await this.loadUserData()
        .finally(() => {
          this.isLoading = false;
          this.finished = false;
          loading.close();
        });
    },
    async loadUserData() {
      const _params = {
        searchStr: this.searchStr,
        orgId: '1',
        pageNo: this.pagination.pageNo,
        pageSize: this.pagination.pageSize,
      };
      const resp = await this.$request()
        .post(Uc.getUserPageListByConToPost, _params);
      const { status, data: userData } = resp;
      if (status) {
        const data = userData.records.map((user) => {
          user.checked = false;
          return user;
        });
        if (!userData.records.length) {
          this.finished = true;
        } else {
          this.data = [...this.data, ...data];
        }
        this.pagination.pageSize = userData.size;
        this.pagination.total = userData.total;
      }
      return resp;
    },
    async onLoad() {
      this.pagination.pageNo += 1;
      this.moreLoading = true;
      await this.loadUserData();
      this.moreLoading = false;
    },
    confirm() {
      const userList = this.data.filter((user) => this.userIds.includes(user.id));
      this.$emit('confirm', userList);
    },
  },
};
</script>

<style lang="scss" scoped>
.op-mobile-user{
  padding-top: 100px;
  &__header{
    background-color: #9ccc65;
    height: 100px;
    position: fixed;
    width: 100%;
    top: 0;
    left: 0;
    z-index: 99;
  }
  ::v-deep{
    .van-search{
    }
    .van-cell__title {
      text-align: left;
      padding-left: 20px;
      width: 100px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
    }
    .van-cell__value{
      span{
        width: 300px;
      }
    }
    .van-pull-refresh{
      margin-bottom: 60px;
    }
  }
  .footer{
    height: 60px;
    background-color: #ffffff;
    position: fixed;
    bottom: 0;
    width: 100%;
    border-top: solid 1px #f5f5f5;
    box-sizing: border-box;
    line-height: 60px;
    display: flex;
    padding: 10px 30px;
    button{
      width: 100%;
      border-radius: 45px;
    }
  }
}
</style>
