<script>
import { Popup, Toast } from "vant";
import req from "@/request.js";

export default {
  name: "QrCodePopup",
  model: {
    prop: "value",
    event: "show-value"
  },
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [Popup.name]: Popup
  },
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showQr: false,
      orderDetail: null
    };
  },
  computed: {
    isShow: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("show-value", val);
      }
    }
  },
  methods: {
    onclose() {
      this.$emit("show-value", false);
      this.$emit("close", false);
      this.showQr = false;
    },
    getText(serviceId) {
      return req
        .get(window.context.ConsumerService + "/installOrder/shortUrl", {
          id: serviceId
        })
        .then(res => res.data);
    },
    async show(item) {
      this.orderDetail = item;
      this.isShow = true;
      const _loading = Toast.loading();
      const { status, data } = await this.getText(item.id);
      if (!status) {
        return;
      }
      this.$nextTick(() => {
        let canvas = this.$refs.qrcode;
        const qrcode = new window.QRCode(canvas, {
          width: 280,
          height: 280,
          correctLevel: window.QRCode.CorrectLevel.H
        });
        qrcode.clear(); // clear the code.
        qrcode.makeCode(data);
        this.showQr = true;
        _loading.clear();
      });
    }
  }
};
</script>

<template>
  <van-popup
    v-model="isShow"
    :close-on-click-overlay="false"
    position="center"
    round
    @close="onclose"
    closeable
  >
    <div class="qr-content" :style="{ opacity: showQr ? 1 : 0 }">
      <div id="qrcode" ref="qrcode" v-if="isShow"></div>
      <div class="desc">系统会自动推动短信邀请客户评价~</div>
      <div class="desc">也可出示此二维码邀请客户进行评价~</div>
      <div class="phone" v-if="orderDetail && orderDetail.evaluateCategorys">
        客户评价品类：<span>{{ orderDetail.evaluateCategorys }}</span>
      </div>
      <div class="phone">
        客户手机号：<span v-if="orderDetail && orderDetail.customerMobile">{{
          orderDetail && orderDetail.customerMobile
        }}</span>
      </div>
    </div>
  </van-popup>
</template>

<style lang="scss" scoped>
.van-popup {
  background-color: transparent;
}
.qr-content {
  width: calc(100vw - 30px);
  background-color: #ffffff;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
  padding-bottom: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  #qrcode {
    background-color: rgba(170, 119, 0, 0.3);
    margin: 50px 50px 30px;
  }
  .desc {
    color: #333333;
    line-height: 24px;
  }
  .phone {
    font-size: 14px;
    font-weight: 500;
    line-height: 24px;
    color: #999999;
    span {
      color: #333333;
    }
  }
}
::v-deep .van-popup__close-icon {
  color: #666666;
}
</style>
