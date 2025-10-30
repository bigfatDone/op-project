<template>
  <div>
    <van-field class="market-field" v-model="currentMarket.name" readonly @click="show = true" />
    <van-popup v-model="show" position="bottom" :style="{ height: '80vh' }">
      <div class="market-popup">
        <van-search 
          v-model="searchValue" 
          placeholder="请输入商场名称" 
          @search="onSearch"
          @clear="onClear"
        />
        <div class="market-list">
          <van-pull-refresh
            v-model="refreshing"
            @refresh="onRefresh"
            style="padding: 0 10px"
          >
            <van-list
              v-model="loading"
              :finished="finished"
              finished-text="没有更多了"
              :immediate-check="false"
              @load="onLoad"
            >
              <van-radio-group v-model="currentMarket.orgId">
                <van-cell-group>
                  <van-cell
                    v-for="item in marketList"
                    :key="item.orgId"
                    :title="item.name"
                    clickable
                    @click="selectMarket(item)"
                  >
                    <template #right-icon>
                      <van-radio :name="item.orgId" />
                    </template>
                  </van-cell>
                </van-cell-group>
              </van-radio-group>
              <div v-if="!marketList.length" class="no-data">当前暂无商场</div>
            </van-list>
          </van-pull-refresh>
        </div>
        <div class="market-footer">
          <div class="select-market">
            当前商场：<span class="current-market">{{ currentMarket.name || '请选择' }}</span>
          </div>
          <div class="confirm-btn" @click="handleConfirm">确定</div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import {
  Search,
  RadioGroup,
  Radio,
  Cell,
  CellGroup,
  Loading,
  Button,
  PullRefresh,
  Toast,
  List,
  Popup
} from "vant";

Vue.use(Search);
Vue.use(Radio);
Vue.use(RadioGroup);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(Loading);
Vue.use(Button);
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Popup);

export default {
  name: "MarketSelect",
  props: {
    data: {
      type: [String, Object],
      default: ""
    }
  },
  data() {
    return {
      show: false,
      searchValue: "",
      marketList: [],
      currentMarket: {},
      loading: false,
      refreshing: false,
      finished: false,
      pageNo: 1,
      pageSize: 10
    };
  },
  watch: {
    data: {
      handler(newVal) {
        if (newVal && typeof newVal === 'object') {
          this.currentMarket = { ...newVal };
        } else if (newVal && typeof newVal === 'string') {
          // 如果是字符串，尝试解析为对象
          try {
            this.currentMarket = JSON.parse(newVal);
          } catch (e) {
            this.currentMarket = { name: newVal };
          }
        } else {
          this.currentMarket = {};
        }
      },
      immediate: true
    }
  },
  methods: {
    onLoad() {
      this.getMarketList();
    },
    onRefresh() {
      this.pageNo = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onSearch() {
      this.pageNo = 1;
      this.marketList = [];
      this.onLoad();
    },
    onClear() {
      this.searchValue = "";
      this.pageNo = 1;
      this.marketList = [];
      this.onLoad();
    },
    selectMarket(item) {
      this.currentMarket = item;
    },
    async getMarketList() {
      this.loading = true;      
      try {
        const response = await this.$http.post(
          "${ucenterapi}/uc/internal/market/listMarketBaseInfoByCon",
          {
            name: this.searchValue,
            pageNo: this.pageNo,
            pageSize: this.pageSize
          }
        );
        
        this.loading = false;
        if (response.data.status) {
          const records = response.data.data.records || [];
          if (this.pageNo === 1) {
            this.marketList = records;
          } else {
            this.marketList = this.marketList.concat(records);
          }
          
          if (records.length < this.pageSize) {
            this.finished = true;
          } else {
            this.finished = false;
            this.pageNo += 1;
          }
        }
      } catch (error) {
        this.loading = false;
        Toast("获取商场列表失败");
      }
    },
    handleConfirm() {
      if (!this.currentMarket.id) {
        Toast("请选择商场");
        return;
      }
      this.$emit("change", this.currentMarket);
      this.show = false;
    }
  },
  created() {
    this.onLoad();
  }
};
</script>

<style scoped>
.market-popup {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.market-list {
  flex: 2;
  overflow: scroll;
}

.market-footer {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 16px;
  border-top: 1px solid #eee;
}

.current-market {
  color: #ff976a;
}

.select-market {
  flex: 1;
  font-weight: bold;
  text-align: center;
}

.confirm-btn {
  display: flex;
  width: 100%;
  height: 50px;
  background: #ff976a;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #fff;
  border-radius: 4px;
}

.no-data {
  padding: 20px;
  color: #666;
  text-align: center;
}

/* 单选框样式 */
.market-popup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
  border-color: #ff976a;
}

.market-popup >>> .van-radio--disabled .van-icon {
  background-color: #fff;
}

.market-popup >>> .van-cell__title {
  text-align: left;
}
.market-field {
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 2px 5px !important;
}
.market-field >>> .van-field__control {
  text-align: right;
}
</style>