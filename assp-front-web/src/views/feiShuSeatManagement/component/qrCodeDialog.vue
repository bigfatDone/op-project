<template>
  <el-dialog
    width="400px"
    title="下载二维码"
    :visible.sync="visible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <div class="qr-dialog-container">
      <div id="qrDialogContent" class="qr-dialog-content">
        <!-- 顶部logo和标题 -->
        <img src="@/assets/op-logo.png" class="qr-logo" />
        <div class="qr-title">加入MTDS/OPLINK协作平台</div>
        <div class="qr-steps">
          <div>1 打开微信扫描下方二维码</div>
          <div>2 确认加入组织信息</div>
          <div>3 完成身份验证开始使用</div>
        </div>
        <div class="qr-img-wrap">
          <img :src="qrcode" class="qr-img" />
        </div>
        <div class="qr-info">{{ orgNo }} ｜ {{ orgName }}</div>
      </div>
      <div style="text-align: center; margin-top: 16px;">
        <el-button type="primary" @click="downloadImg">下载图片</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import QRCode from "qrcode";
import html2canvas from "html2canvas";
export default {
  props: {
    visible: Boolean,
    orgNo: String,
    orgName: String,
    qrUrl: String
  },
  data() {
    return {
      qrcode: ""
    };
  },
  watch: {
    visible(val) {
      if (val) this.genQr();
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false);
    },
    genQr() {
      QRCode.toDataURL(this.qrUrl, { width: 180, margin: 1 }).then(res => {
        this.qrcode = res;
      });
    },
    downloadImg() {
      const dom = document.getElementById("qrDialogContent");
      html2canvas(dom, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = `${this.orgName}二维码.png`;
        link.click();
      });
    }
  }
};
</script>

<style scoped lang="scss">
/* 按照你的效果图自定义样式 */
.qr-dialog-content {
  background: #fafbfc;
  border-radius: 16px;
  padding: 24px 0 16px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.qr-logo {
  width: 150px;
  margin-bottom: 4px;
}
.qr-title {
  font-size: 20px;
  font-weight: bold;
  margin: 18px;
  color: black;
}
.qr-steps {
  text-align: left;
  color: #333;
  font-size: 14px;
  div {
    margin-bottom: 12px;
  }
}
.qr-img-wrap {
  margin: 12px 0;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
}
.qr-img {
  width: 180px;
  height: 180px;
}
.qr-info {
  color: #888;
  font-size: 14px;
  margin-top: 8px;
}
</style>