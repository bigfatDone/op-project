<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{ eleSignatureDetail.docTitle }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="detail">
      <div class="detailInfo">
        <div class="cell" v-for="(item, index) in detailCell" :key="index">
          <div class="label">{{ item.label }}</div>
          <div class="value">
            <span
              v-if="item.type === 'status'"
              class="flowStatus"
              :class="item.flowStatus"
              >{{ flowStatusDic[eleSignatureDetail[item.value]] }}</span
            >
            <span v-else-if="item.type === 'time'">{{
              eleSignatureDetail[item.value] | dateformat
            }}</span>
            <span v-else>{{ eleSignatureDetail[item.value] }}</span>
          </div>
        </div>
      </div>
      <div class="detailBtn">
        <van-button
          type="primary"
          size="small"
          v-if="getSignBtnAuth()"
          @click="toSign"
          >签署</van-button
        >
        <van-button type="primary" size="small" @click="toPreview"
          >预览</van-button
        >
        <van-button type="primary" size="small" @click="toSignProcess"
          >签署进度</van-button
        >
      </div>
    </div>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      :dialogTitle="dialogTitle"
    ></fullViewPdf>
  </div>
</template>

<script>
import dayjs from "dayjs";
import req from "@/request";
import fullViewPdf from "./components/fullViewPdf";
export default {
  name: "eleSignatureDetail",
  components: {
    fullViewPdf
  },
  data() {
    return {
      eleSignatureDetail: {},
      detailCell: [
        { label: "流程标题：", value: "id" },
        { label: "文档标题：", value: "docTitle" },
        { label: "待签署人：", value: "signer" },
        { label: "待签署人手机号码：", value: "signerMobile" },
        { label: "所属事业线：", value: "belongMarketClassifyName" },
        { label: "商场组织编码：", value: "orgNo" },
        { label: "商场名称：", value: "orgName" },
        { label: "商场省份：", value: "orgProvince" },
        { label: "签署方：", value: "flowSigners" },
        { label: "状态：", value: "flowStatus", type: "status" },
        { label: "发起时间：", value: "flowStartDt", type: "time" }
      ],
      flowStatusDic: {
        null: "签署中",
        SIGNING: "签署中",
        SIGNED: "签署完成",
        FREEZE: "已冻结",
        CANCEL: "已作废"
      },
      pdfUrl: "",
      dialogTitle: ""
    };
  },
  filters: {
    dateformat(date) {
      if (date) {
        return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
      } else {
        return "";
      }
    }
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    },
    isMarket() {
      return this.userInfo.attributes.departmentType.toLowerCase() !== "oppein";
    }
  },
  methods: {
    async getEleSignatureDetail() {
      if (this.$route.query.formType === "firstPai") {
        const {
          status,
          data
        } = await req.get(
          `${window.apiageway}/comprehensive/elec/contract/pub/instance/getInsByNodeId`,
          { nodeId: this.$route.query.detailId }
        );
        if (status) {
          this.eleSignatureDetail = data.data;
        }
      } else {
        this.eleSignatureDetail = JSON.parse(
          sessionStorage.getItem("eleSignatureDetail")
        );
      }
    },
    getSignBtnAuth() {
      let hadAuth = false;
      if (this.isMarket) {
        if (
          this.eleSignatureDetail.flowStatus === "SIGNING" &&
          this.eleSignatureDetail.signerMobile &&
          this.eleSignatureDetail.signerMobile.length === 11
        ) {
          hadAuth = true;
        }
      } else {
        if (
          this.eleSignatureDetail.flowStatus === "SIGNING" &&
          this.eleSignatureDetail.signerMobile === this.userInfo.account
        ) {
          hadAuth = true;
        }
      }
      return hadAuth;
    },
    async toSign() {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/current/signUrl`,
        {
          id: this.eleSignatureDetail.id
        }
      );
      if (status) {
        this.pdfUrl = `${data.data}&t=${new Date().getTime()}`;
        this.dialogTitle = "签署";
        if (window.plus) {
          window.plus.runtime.openURL(this.pdfUrl);
        } else {
          this.$refs.fullViewPdf.openDialog();
        }
      }
    },
    async toPreview() {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/org/preAndDown`,
        {
          id: this.eleSignatureDetail.id
        }
      );
      if (status) {
        this.pdfUrl = `${data.data}&t=${new Date().getTime()}`;
        this.dialogTitle = "预览";
        this.$refs.fullViewPdf.openDialog();
      }
    },
    toSignProcess() {
      this.$router.push({
        path: "/eleSignProcess",
        query: {
          detailId: this.eleSignatureDetail.id
        }
      });
    }
  },
  mounted() {
    this.getEleSignatureDetail();
  }
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  ::v-deep .van-button--primary {
    background-color: var(--primary-color);
    border-color: var(--primary-color);
    width: 30%;
  }
}
.detail {
  padding: 10px;
  font-size: 14px;
  .detailInfo {
    height: calc(100vh - 100px);
    overflow-x: hidden;
    overflow-y: scroll;
    .cell {
      display: flex;
      line-height: 34px;
      .label {
        color: #666;
      }
      .value {
        flex: 1;
        color: #333;
        text-align: right;
        word-break: break-all;
      }
      .flowStatus,
      .SIGNING {
        color: #f59a23;
      }
      .SIGNED {
        color: #02a7f0;
      }
      .CANCEL {
        color: #d7d7d7;
      }
      .FREEZE {
        color: #000;
      }
    }
  }
  .detailBtn {
    display: flex;
    justify-content: space-between;
  }
}
</style>
