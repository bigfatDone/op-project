<template>
  <div class="recordPopup">
    <div class="loading" v-if="loading"><van-loading /></div>
    <h3 class="title">选择督导备案</h3>
    <van-search
      class="searchShop"
      placeholder="请输入门店名称"
      v-model="searchValue"
      :clearable="clearable"
      @search="onSearch"
    />
    <div class="shopList">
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
          <van-radio-group class="record-radio" v-model="currentShop.instId">
            <van-cell-group>
              <van-cell
                v-for="(item, itemIndex) in shopList"
                :title="item.instSubject"
                :key="itemIndex"
                clickable
                @click="selectShop(item)"
              >
                <template #label>
                  <div class="label-detail">
                    <span>{{ item.processName }}</span>
                    <span>{{ item.createDt }}</span>
                  </div>
                </template>
                <template #right-icon>
                  <van-radio :name="item.instId" disabled />
                </template>
              </van-cell>
            </van-cell-group>
          </van-radio-group>
          <div v-if="!shopList.length" class="noData">当前暂无数据</div>
        </van-list>
      </van-pull-refresh>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { mapState } from "vuex";
import utils from "@third-part/hotent-ui/src/utils.js";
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
  Notify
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
Vue.use(Notify);
export default {
  name: "SelectRecordList",
  data() {
    return {
      searchValue: "",
      shopIsPhysical: 1,
      shopList: [],
      currentShop: {},
      loading: false,
      clearable: false,
      refreshing: false,
      finished: false,
      pageNo: 1,
      pageSize: 10
    };
  },
  props: {
    isInvented: {
      type: Boolean,
      default: false
    },
    ganged: Object,
    isDialog: {
      type: Boolean,
      default: false
    }
  },
  computed: mapState({
    flowClassifyCode: state => {
      return state.oftenFlow.flowClassifyCode;
    }
  }),
  methods: {
    onLoad() {
      this.getShopList();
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
      this.shopList = [];
      this.onLoad();
    },
    selectShop(item) {
      this.currentShop = item;
      this.$emit("handleDialogSure", this.currentShop);
    },
    getShopList() {
      this.loading = true;
      let postData = {
        pageBean: {
          page: this.pageNo,
          pageSize: 20,
          total: 0,
          showTotal: true
        },
        querys: [
          {
            property: "inst_status",
            value: "end",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "process_key",
            value: "ggbtbatb",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      if (this.searchValue) {
        postData.querys.push({
          property: "inst_subject",
          value: this.searchValue,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      // 加上 组织编码和事业部
      if (this.ganged) {
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          console.log(key, value);
          if (this.ganged.bind[key] && value) {
            postData.querys.push({
              property: key,
              value: value,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
        });
      }
      this.$http
        .post(
          "${portal}/assp/activityApplyBase/v1/listJson?isBatch=false&isMobile=true",
          postData
        )
        .then(res => {
          this.loading = false;
          this.finished = true;
          console.log(res);
          if (res.status) {
            if (this.pageNo == 1) {
              this.shopList = res.data.rows;
            } else {
              this.shopList = this.shopList.concat(res.data.rows);
            }
            if (
              res.data.page * res.data.pageSize > res.data.total ||
              !res.data.rows.length
            ) {
              //数据全部加载完成
              this.finished = true;
            } else {
              this.finished = false;
              this.pageNo += 1;
            }
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    confirmShop() {
      this.$emit("handleDialogSure", this.currentShop);
    }
  },
  created() {
    this.onLoad();
  }
};
</script>

<style scoped>
.recordPopup {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.searchShop {
  height: 54px;
  z-index: 99;
}
.shopList {
  flex: 2;
  /*height: calc(100% - 54px);*/
  overflow: scroll;
}
.shopFooter {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 16px;
  border-top: 1px solid #eee;
}
.currentShop {
  color: #ff976a;
}
.title {
  text-align: left;
  margin: 0;
  padding: 10px;
  background: #fd8a2c;
  color: #fff;
}
.selectShop {
  flex: 1;
  font-weight: bold;
}
.confirmBtn {
  display: flex;
  width: 100%;
  height: 50px;
  background: #ff976a;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #fff;
}
.loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.noData {
  padding: 10px;
  color: #666;
  text-align: center;
}
.recordPopup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.recordPopup >>> .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
.recordPopup >>> .van-cell__title,
.shopFooter {
  text-align: left;
}
.label-detail {
  display: flex;
  justify-content: space-between;
}
.record-radio >>> .van-icon {
  background-color: #fff;
  border-color: #fd8a2c;
}
</style>
