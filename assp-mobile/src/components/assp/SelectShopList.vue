<template>
  <div class="shopPopup">
    <div class="loading" v-if="loading"><van-loading /></div>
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
          <van-radio-group v-model="currentShop.shopId">
            <van-cell-group>
              <van-cell
                v-for="item in shopList"
                :title="item.shopName"
                clickable
                @click="selectShop(item)"
              >
                <template #right-icon>
                  <van-radio :name="item.shopId" disabled />
                </template>
              </van-cell>
            </van-cell-group>
          </van-radio-group>
          <div v-if="!shopList.length" class="noData">当前暂无门店</div>
        </van-list>
      </van-pull-refresh>
    </div>
    <div class="shopFooter">
      <div class="selectShop">
        当前门店：<span class="currentShop">{{ currentShop.shopName }}</span>
      </div>
      <div class="confirmBtn" @click.stop="confirmShop">确定</div>
      <!--<van-button color="#ff976a" block @click.stop="confirmShop">确定</van-button>-->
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
  name: "SelectShopList",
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
    },
    getShopList() {
      this.loading = true;
      if (this.isInvented) this.shopIsPhysical = 0;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let params = {
        searchStr: this.searchValue,
        shopIsPhysicalShop: this.shopIsPhysical,
        shopBelongMarketClassify: this.flowClassifyCode,
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        orgId: user.attributes.orgId
      };
      // 加上 事业部编码入参
      if (this.ganged) {
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          if (key === "businessLineId" && this.ganged.bind[key] && value) {
            params.shopBelongMarketClassify = value;
          } else if (key === "orgId" && this.ganged.bind[key] && value) {
            params.orgId = value;
          }
        });
      }
      this.$http
        .post("${ucenterapi}/internal/shop/getShopPageListByConToPost", params)
        .then(res => {
          this.loading = false;
          if (res.data.status) {
            if (this.pageNo == 1) {
              this.shopList = res.data.data.records;
            } else {
              this.shopList = this.shopList.concat(res.data.data.records);
            }
            if (
              res.data.data.current == res.data.data.pages ||
              res.data.data.records.length == 0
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
.shopPopup {
  display: flex;
  flex-direction: column;
  height: 80vh;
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
.shopPopup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup >>> .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
.shopPopup >>> .van-cell__title,
.shopFooter {
  text-align: left;
}
.shopPopup >>> .van-radio--disabled .van-icon {
  background-color: #fff;
}
.shopPopup >>> .disabled {
  color: gray;
  background-color: #f8f8f8;
}
.shopPopup .disabled >>> .van-radio--disabled .van-icon {
  background-color: rgb(233, 233, 233);
}
.shopPopup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup >>> .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
</style>
