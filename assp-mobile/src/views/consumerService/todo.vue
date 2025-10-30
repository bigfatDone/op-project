<template>
  <div class="page">
    <el-scrollbar style="height: calc(100vh - 40px);">
      <ConsumerServiceDetail
        ref="consumerServiceDetail"
        @on-detail="onDetail"
        title="售服单处理"
      />
    </el-scrollbar>
    <div class="action-panel" id="action" v-show="!show">
      <van-cell
        title="工作台"
        is-link
        arrow-direction="down"
        @click="show = true"
        class="popup-title"
      />
    </div>
    <van-popup
      class="worker-panel"
      v-model="show"
      position="bottom"
      round
      get-container="body"
      :overlay="false"
      :safe-area-inset-bottom="true"
    >
      <div class="popup-content">
        <van-cell
          title="工作台"
          is-link
          arrow-direction="up"
          @click="show = false"
          class="popup-title"
        />
        <van-tabs
          style="margin: 10px 0;"
          v-model="activeName"
          color="#fd8a2c"
          type="card"
          :ellipsis="false"
        >
          <van-tab title="回复客户" name="1" style="padding-top: 5px;">
            <van-cell
              style="display: flex;align-items: center;"
              title="问题处理时间："
              :value="format(solutionDt) || '请选择'"
              @click="showCalendar = true"
              is-link
            >
            </van-cell>
            <van-field
              class="reply-content"
              v-model="msgContent"
              rows="2"
              label=""
              type="textarea"
              maxlength="200"
              :autosize="{ maxHeight: 120, minHeight: 60 }"
              placeholder="回复客户内容···"
              show-word-limit
            />
            <div style="padding: 15px 16px 10px;color: red;font-size: 14px;">
              注意：消费者可见，且不能编辑和删除，请谨慎填写。
            </div>
            <div style="padding: 10px;">
              <van-button
                type="primary"
                color="#FF7F26"
                @click="reply"
                round
                block
                >回复客户</van-button
              >
            </div>
          </van-tab>
          <!--售服单状态待评价-->
          <van-tab
            title="解决"
            name="2"
            :disabled="detail && ['BE_EVALUATED'].includes(detail.orderStatus)"
          >
            <div
              style="padding: 15px 16px 10px;color: #323233;font-size: 14px;"
            >
              最终处理方案：
            </div>
            <van-field
              class="reply-content"
              v-model="processDescription"
              rows="4"
              label=""
              type="textarea"
              maxlength="200"
              :autosize="{ maxHeight: 120, minHeight: 60 }"
              placeholder="请输入···"
              show-word-limit
            />
            <div
              style="padding: 15px 16px 10px;color: #666666;font-size: 14px;"
            >
              售服单解决后，客户将进行评价。是否确认已解决？
            </div>
            <div style="padding: 10px;">
              <van-button
                type="primary"
                color="#FF7F26"
                @click="solve('solve')"
                block
                >解决</van-button
              >
            </div>
          </van-tab>
          <van-tab title="申请内务支持" name="3">
            <div
              style="padding: 15px 16px 10px;color: #323233;font-size: 14px;"
            >
              说明缘由或希望如何解决：
            </div>
            <van-field
              class="reply-content"
              v-model="insideUpgradeMsm"
              rows="4"
              label=""
              type="textarea"
              maxlength="200"
              :autosize="{ maxHeight: 120, minHeight: 60 }"
              placeholder="请输入···"
              show-word-limit
            />
            <div
              style="padding: 15px 16px 10px;color: #666666;font-size: 14px;"
            >
              集团营销内务将介入处理。<br />
              是否确认继续申请？
            </div>
            <div style="padding: 10px;">
              <van-button type="primary" color="#FF7F26" @click="upgrade" block
                >确定</van-button
              >
            </div>
          </van-tab>
          <van-tab
            title="申请服务商售后"
            name="4"
            v-if="
              detail &&
                detail.otherCategory === CDBH &&
                !detail.supplierProcessStatus
            "
          >
            <div
              style="padding: 15px 16px 10px;color: #323233;font-size: 14px;"
            >
              说明缘由或希望如何解决：
            </div>
            <van-field
              class="reply-content"
              v-model="outsideUpgradeMsm"
              rows="4"
              label=""
              type="textarea"
              maxlength="200"
              :autosize="{ maxHeight: 120, minHeight: 60 }"
              placeholder="请输入···"
              show-word-limit
            />
            <div
              style="padding: 15px 16px 10px;color: #666666;font-size: 14px;"
            >
              申请服务商售后，若是保外，将产生费用。<br />
              申请后，将由集团售后相关人员审核后派单给外部服务商。<br />
              是否确认继续申请？
            </div>
            <div style="padding: 10px;">
              <van-button
                type="primary"
                color="#FF7F26"
                @click="supplierUpgrade"
                block
                >确定</van-button
              >
            </div>
          </van-tab>
        </van-tabs>
      </div>
    </van-popup>
    <van-popup
      v-model="showPicker"
      position="bottom"
      round
      get-container="body"
      :safe-area-inset-bottom="true"
    >
      <van-picker
        title="回复类型"
        show-toolbar
        :columns="columns"
        @confirm="onConfirm"
        @cancel="onCancel"
      />
    </van-popup>
    <van-calendar
      v-model="showCalendar"
      color="var(--primary-color)"
      @confirm="onCalendarConfirm"
    />
  </div>
</template>

<script>
import Vue from "vue";
import { Cell, Picker, Popup, Field, Button, Toast, Calendar } from "vant";
import req from "@/request";
import ConsumerServiceDetail from "@/views/consumerService/detail.vue";
import dayjs from "dayjs";
import { CDBH, ZNMT } from "@/views/constructionPunch/components/constants";
Vue.use(Cell);
Vue.use(Picker);
Vue.use(Popup);
Vue.use(Field);
Vue.use(Button);
Vue.use(Calendar);
export default {
  name: "todo",
  components: { ConsumerServiceDetail },
  data() {
    return {
      activeNames: ["1"],
      active: "1",
      msgContent: "",
      insideUpgradeMsm: "",
      outsideUpgradeMsm: "",
      processDescription: "",
      solutionDt: new Date().valueOf(),
      show: true,
      showPicker: false,
      showCalendar: false,
      columns: [],
      categories: [],
      detail: {},
      currentColumn: null,
      activeName: "1",
      CDBH
    };
  },
  created() {
    this.getUCDictCOTreeListByRegexpLeftCode();
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    }
  },
  methods: {
    format(date) {
      return dayjs(date).format("YYYY-MM-DD");
    },
    onDetail(detail) {
      this.detail = detail;
      console.log("detail has update");
      // console.log(JSON.stringify(detail, null, 8))
    },
    onConfirm(value, index) {
      this.showPicker = false;
      this.currentCategory = this.categories[index];
    },
    onCancel() {
      this.showPicker = false;
    },
    openPicker() {
      this.showPicker = true;
    },
    formValidate(type) {
      if (!this.detail.customerName) {
        Toast("客户姓名不能为空！");
        return false;
      }
      if (!this.detail.customerRegion) {
        Toast("请选择所属区域！");
        return false;
      }
      if (
        this.detail.customerRegionText &&
        this.detail.customerRegionText.split(".").length < 3
      ) {
        Toast("请选择所属区域 的县/市/区!");
        return false;
      }
      if (!this.detail.customerAddress) {
        Toast("请填写详细地址！");
        return false;
      }
      if (this.detail.otherCategory && !this.detail.productModel) {
        Toast("请选择产品型号！");
        return false;
      }
      if (!this.detail.orderType) {
        Toast("请选择反馈类型！");
        return false;
      }
      if (!this.detail.questionType) {
        Toast("请选择问题类型！");
        return false;
      }
      if (!this.detail.marketDescription) {
        Toast("请填写商场判定问题！");
        return false;
      }
      if (this.detail.hasLeaveOrder == null) {
        Toast("请选择是否为已下遗留单！");
        return false;
      }
      if (this.detail.otherCategory && this.detail.inWarranty == null) {
        Toast("请选择是否为过保！");
        return false;
      }
      if (this.detail.otherCategory === CDBH && type !== "solve") {
        if (!this.detail.midChannel) {
          Toast("请选择中渠道！");
          return false;
        }
        if (!this.detail.bigChannel) {
          Toast("请选择大渠道！");
          return false;
        }
      }
      return true;
    },
    async solve(type) {
      // 百货电器的时候，已经转派禁止操作
      if (
        this.detail &&
        this.detail.otherCategory === CDBH &&
        this.detail.supplierTransferStatus === "TRANSFERED"
      ) {
        return this.$dialog.confirm({
          title: "系统提示",
          message: `当前单据已经指派给外部服务商 <strong style='color: var(--primary-color)'>${this.detail.scName} ${this.detail.scCode}</strong>，请静候其处理。若有疑问请联系当前单据的内务处理人咨询。`,
          showCancelButton: false,
          confirmButtonText: "我知道了"
        });
      }
      if (!this.processDescription) {
        return Toast({ message: "请输入最终解决方案！" });
      }
      const option = {
        orderId: this.detail.id, //关联售服单ID
        ...this.detail,
        processDescription: this.processDescription //预计问题解决时间
      };
      // 表单验证
      if (!this.formValidate(type)) return;
      // console.log(JSON.stringify(option))
      // return
      const { data } = await req.post(
        window.apiageway + `/consumerservice/order/process/${this.detail.id}`,
        option
      );
      if (data.status) {
        Toast({ message: "提交成功！" });
        this.msgContent = "";
        this.currentCategory = null;
        await this.$refs.consumerServiceDetail.fetchData(this.detail.id);
        this.show = false;
      } else {
        Toast({ message: data.message });
      }
    },
    async supplierUpgrade() {
      // 保存一次
      const option = {
        orderId: this.detail.id, //关联售服单ID
        ...this.detail
      };
      // 表单验证
      if (!this.formValidate()) return;
      req.put(window.apiageway + `/consumerservice/order`, option);
      if (!this.outsideUpgradeMsm)
        return Toast({ message: "请输入问题缘由！" });
      // 发起升级
      const insideUpgradeOption = {
        msgContent: this.outsideUpgradeMsm,
        orderId: this.detail.id
      };
      const { data } = await req.post(
        window.apiageway + `/consumerservice/order/market/supplierUpgrade`,
        insideUpgradeOption
      );
      if (data.status) {
        Toast({ message: "操作成功！" });
        this.outsideUpgradeMsm = "";
        this.currentCategory = null;
        await this.$refs.consumerServiceDetail.fetchData(this.detail.id);
        this.show = false;
      } else {
        Toast({ message: data.message });
      }
    },
    async upgrade() {
      // 保存一次
      const option = {
        orderId: this.detail.id, //关联售服单ID
        ...this.detail
      };
      // 表单验证
      if (!this.formValidate()) return;
      req.put(window.apiageway + `/consumerservice/order`, option);
      if (!this.insideUpgradeMsm) return Toast({ message: "请输入问题缘由！" });
      // 发起升级
      const insideUpgradeOption = {
        msgContent: this.insideUpgradeMsm,
        orderId: this.detail.id
      };
      const { data } = await req.post(
        window.apiageway + `/consumerservice/order/insideUpgrade`,
        insideUpgradeOption
      );
      if (data.status) {
        Toast({ message: "升级成功！" });
        this.insideUpgradeMsm = "";
        this.currentCategory = null;
        await this.$refs.consumerServiceDetail.fetchData(this.detail.id);
        this.show = false;
      } else {
        Toast({ message: data.message });
      }
    },
    async reply() {
      if (!this.solutionDt) return Toast({ message: "请选择问题处理时间！" });
      if (!this.msgContent) return Toast({ message: "回复内容不能为空！" });
      const option = {
        orderId: this.detail.id, //关联售服单ID
        sourceUserId: this.userInfo.userId, //来源用户ID
        targetUserId: this.detail.customerId, //目标用户ID
        replyType: "M_TO_C", //回复类型;商场->消费者，还是内务->商场
        msgContent: this.msgContent, //消息内容
        // questionType: this.currentCategory.label, //问题类型 删除
        solutionDt: this.solutionDt //预计问题解决时间
      };
      const { data } = await req.post(
        window.apiageway + `/consumerservice/order/reply/`,
        option
      );
      if (data.status) {
        Toast({ message: "回复成功！" });
        this.msgContent = "";
        this.currentCategory = null;
        await this.$refs.consumerServiceDetail.fetchData(this.detail.id);
        this.show = false;
      } else {
        Toast({ message: data.message });
      }
    },
    async fetchData(id) {
      const { status, data } = await req.get(
        window.apiageway + `/consumerservice/order/${id}/detail`,
        {
          type: "MARKET"
        }
      );
      if (status) {
        this.detail = data.data;
      }
    },
    async getUCDictCOTreeListByRegexpLeftCode() {
      const { status, data } = await req.get(
        window.apiageway +
          `/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_question_type`
      );
      if (status) {
        this.categories = data.data[0].children;
        this.columns = this.categories.map(_ => _.label);
      }
    },
    onCalendarConfirm(date) {
      this.showCalendar = false;
      this.solutionDt = dayjs(date).valueOf();
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  overflow: auto;
  background-color: #f1f3f5;
  ::v-deep .van-collapse-item__content {
    padding: 0 16px;
  }
  ::v-deep .van-collapse-item__content .van-cell {
    padding: 12px 0;
  }
  .step {
    &-time {
      color: #666666;
      padding: 5px 0;
    }
    &-title span {
      padding-right: 10px;
    }
  }
  .action-panel {
    background-color: #ffffff;
    height: 40px;
    //position: fixed;
    //bottom: 0;
    //left: 0;
    //z-index: 999;
    border-top: solid 1px #ededed;
    width: 100%;
    border-top-right-radius: 16px;
    border-top-left-radius: 16px;
    overflow: hidden;
    .popup-content {
      min-height: 260px;
      background-color: #ffffff;
    }
  }
  .img-list {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
}

.worker-panel {
  position: absolute !important;
}

::v-deep .van-field__body textarea {
  border-radius: 6px;
  border: solid 1px #ededed !important;
  padding: 6px;
}

.popup-title {
  background-color: rgba(253, 138, 44);
  color: #ffffff;
  font-weight: 600;
}
.popup-title .van-cell__right-icon {
  color: #ffffff;
  font-weight: bold;
}
::v-deep input[type="text"] {
  -webkit-transform: translate3d(0, 0, 0) !important;
}
::v-deep .van-tab {
  font-size: 12px;
}
</style>
