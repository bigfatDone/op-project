<script>
import {
  Button,
  Col,
  Icon,
  List,
  PullRefresh,
  Row,
  Sticky,
  Tag,
  Toast
} from "vant";
import DatetimePicker from "../components/DatetimePicker.vue";
import dayjs from "dayjs";
import QrCodePopup from "../components/QrCodePopup.vue";
import routeName from "../../../routers/constructionPunch/routeName";
import req from "@/request.js";
import { mapState } from "vuex";
export default {
  name: "punchList",
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [Sticky.name]: Sticky,
    // eslint-disable-next-line vue/no-unused-components
    [Button.name]: Button,
    // eslint-disable-next-line vue/no-unused-components
    [Row.name]: Row,
    // eslint-disable-next-line vue/no-unused-components
    [Col.name]: Col,
    // eslint-disable-next-line vue/no-unused-components
    [Icon.name]: Icon,
    // eslint-disable-next-line vue/no-unused-components
    [PullRefresh.name]: PullRefresh,
    // eslint-disable-next-line vue/no-unused-components
    [List.name]: List,
    // eslint-disable-next-line vue/no-unused-components
    [Tag.name]: Tag,
    DatetimePicker,
    QrCodePopup
  },
  filters: {
    statusText(status) {
      const list = {
        NOT_COMMIT: "未提交",
        BE_EVALUATED: "待评价",
        FINISHED: "已完结"
      };
      return list[status];
    }
  },
  data() {
    return {
      currentDate: "",
      currentDateKey: "",
      show: false,
      showQrCode: false,
      currentServiceId: null,
      startTime: dayjs()
        .startOf("day")
        .format("YYYY-MM-DD HH:mm:ss"),
      endTime: dayjs()
        .endOf("day")
        .format("YYYY-MM-DD HH:mm:ss"),
      isLoading: false,
      loading: false,
      finished: false,
      list: [],
      routeName,
      searchParams: {
        status: "",
        pageNo: 1,
        pageSize: 10,
        orderDescs: [{ col: "create_dt", desc: true }],
        startTime: dayjs()
          .startOf("day")
          .valueOf(),
        endTime: dayjs()
          .endOf("day")
          .valueOf()
      }
    };
  },
  computed: mapState({
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    }
  }),
  mounted() {
    this.fetchData();
  },
  methods: {
    onShowQrcode(item) {
      this.currentServiceId = item.id;
      this.$refs.qrCodePopup.show(item);
    },
    dateformat(date, type = "YYYY-MM-DD HH:mm:ss") {
      if (!date) return "";
      return dayjs(date).format(type);
    },
    onConfirm(val) {
      if (this.currentDateKey === "startTime") {
        this[this.currentDateKey] = dayjs(val)
          .startOf("day")
          .format("YYYY-MM-DD HH:mm:ss");
        this.searchParams.startTime = dayjs(val)
          .startOf()
          .valueOf();
      } else {
        this[this.currentDateKey] = dayjs(val)
          .endOf("day")
          .format("YYYY-MM-DD HH:mm:ss");
        this.searchParams.endTime = dayjs(val)
          .endOf()
          .valueOf();
      }
    },
    pickerTime(field) {
      this.show = true;
      this.currentDateKey = field;
    },
    async onRefresh() {
      this.isLoading = true;
      this.finished = false;
      this.searchParams.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    async onLoad() {
      this.loading = true;
      this.searchParams.pageNo++;
      await this.fetchData();
      this.loading = false;
    },
    onsearch() {
      this.searchParams.pageNo = 1;
      this.fetchData();
    },
    async fetchData() {
      const _loading = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      const { data, status, message } = await req
        .post(window.context.ConsumerService + "/installOrder/page", {
          ...this.searchParams,
          installerId: this.currentUser.id
        })
        .then(res => res.data)
        .finally(() => _loading.clear());
      if (!status) {
        return Toast.fail(message || "数据异常！");
      }
      if (!data.records.length) {
        this.finished = true;
      }
      // 未提交数据要求手机号脱敏
      data.records = data.records.map(_ => {
        if (_.status !== "NOT_COMMIT") {
          _.customerMobile = (_.customerMobile + "")
            .split("")
            .map((number, index) => {
              if (index >= 3 && index <= 6) {
                return "*";
              }
              return number;
            })
            .join("");
        }
        return _;
      });
      if (data.current === 1) {
        this.list = data.records;
      } else {
        this.list.push(...data.records);
      }
    }
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">我的安装单</span>
      </HeaderBar>
      <div class="filter">
        <div class="filter-title">
          安装师傅：<span>{{
            currentUser.fullname || currentUser.usernmae
          }}</span>
        </div>
        <div
          class="filter-group"
          style="margin-bottom: 10px;justify-content: flex-start;"
        >
          <i class="el-select__caret el-input__icon el-icon-date"></i>
          <div class="filter-item" style="margin:0 10px">
            <span @click="pickerTime('startTime')">{{
              dateformat(startTime, "YYYY-MM-DD")
            }}</span>
            <transition name="el-zoom-in-bottom">
              <i
                class="el-select__caret el-input__icon el-icon-arrow-up"
                v-if="show && currentDateKey === 'startTime'"
              ></i>
              <i
                class="el-select__caret el-input__icon el-icon-arrow-down"
                v-else
              ></i>
            </transition>
          </div>
          ~
          <div class="filter-item" style="margin:0 10px">
            <span @click="pickerTime('endTime')">{{
              dateformat(endTime, "YYYY-MM-DD")
            }}</span>
            <i
              class="el-select__caret el-input__icon el-icon-arrow-up"
              v-if="show && currentDateKey === 'endTime'"
            ></i>
            <i
              class="el-select__caret el-input__icon el-icon-arrow-down"
              v-else
            ></i>
          </div>
        </div>
        <div class="filter-group">
          <div style="display: flex;">
            <i class="el-select__caret el-input__icon el-icon-s-operation"></i>
            <el-select
              v-model="searchParams.status"
              placeholder="请选择状态"
              style="margin-left: 10px"
            >
              <el-option label="全部状态" value="" />
              <el-option label="未提交" value="NOT_COMMIT" />
              <el-option label="待评价" value="BE_EVALUATED" />
              <el-option label="已完结" value="FINISHED" />
            </el-select>
          </div>
          <van-button type="primary" color="rgb(253, 138, 44)" @click="onsearch"
            >查询</van-button
          >
        </div>
      </div>
    </van-sticky>
    <van-pull-refresh v-model="isLoading" @refresh="onRefresh">
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        :immediate-check="false"
        @load="onLoad"
        style="min-height: calc(100vh - 200px)"
      >
        <div
          class="card-item"
          v-for="(item, index) in list"
          :key="index"
          @click="
            $router.push({
              name: routeName.MY_PUNCH_DETAIL,
              query: { id: item.id, serviceId: item.serviceId }
            })
          "
        >
          <van-cell
            :title="`【${item.customerName}  ${item.customerMobile}】`"
          />
          <van-cell :title="`安装完成时间 : ${dateformat(item.completeDt)}`" />
          <div class="button-group" @click.stop="() => {}">
            <van-tag color="var(--primary-color)" plain round>{{
              item.status | statusText
            }}</van-tag>
            <van-button
              @click="onShowQrcode(item)"
              v-if="item.status === 'BE_EVALUATED'"
              >二维码</van-button
            >
            <van-button
              v-if="item.status === 'NOT_COMMIT'"
              @click="
                $router.push({
                  name: routeName.MY_PUNCH_UPDATE_DETAIL,
                  query: { id: item.id, serviceId: item.serviceId }
                })
              "
              >编辑</van-button
            >
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
    <datetime-picker v-model="show" @confirm="onConfirm" />
    <qr-code-popup ref="qrCodePopup" v-model="showQrCode" />
  </div>
</template>

<style lang="scss" scoped>
.page {
  background-color: #f3f3f3;
  min-height: 100vh;
  .filter {
    background-color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 10px 15px;
    flex-direction: column;
    &-title {
      text-align: left;
      width: 100%;
      line-height: 28px;
      padding-bottom: 5px;
      color: #666666;
      span {
        font-weight: 600;
      }
    }
    &-group {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }
    &-item {
      padding: 0 10px;
      border: 1px solid #dcdfe6;
      color: #606266;
      box-sizing: border-box;
      border-radius: 4px;
      height: 32px;
      line-height: 32px;
      display: flex;
      align-content: center;
      flex-direction: row;
      font-size: 13px;
      justify-content: space-between;
      .el-input__icon {
        width: 15px;
        font-size: 13px !important;
        height: 32px;
        line-height: 32px;
        color: #c0c4cc;
      }
    }
    .el-input__icon {
      width: 15px;
      font-size: 18px;
      height: 32px;
      line-height: 32px;
    }
    .van-button {
      height: 34px;
      line-height: 34px;
    }
    .el-select,
    .filter-item {
      width: 120px;
      font-size: 14px;
    }
  }
  .card-item {
    margin: 10px;
    border-radius: 6px;
    position: relative;
    &__content {
      line-height: 28px;
    }
    .button-group {
      position: absolute;
      right: 15px;
      top: 0;
      display: flex;
      flex-direction: column;
      background-color: #ffffff;
      justify-content: space-between;
      align-items: flex-end;
      height: 100%;
      padding: 10px 0;
      box-sizing: border-box;
      .van-button {
        height: 30px;
      }
      .van-button:last-child {
        //margin-top: 10px;
      }
    }
  }
}
</style>
