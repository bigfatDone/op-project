<template>
  <el-dialog
    width="400px"
    title="生成二维码"
    :visible.sync="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => handleClose()"
  >
    <div class="qr-container">
      <div id="cdQrcode" class="cdQrcode">
        <div class="title">{{ row.activityName }}</div>
        <div class="des">1-微信扫码 2-填写信息 3-提交</div>
        <div class="qr-content">
          <div class="qr-border">
            <img class="qr-img" :src="qrcode" />
            <div class="qr-txt">扫码提交客户信息</div>
          </div>
        </div>
      </div>
      <div style="text-align: center;">
        <el-button size="mini" @click="handleClose()">取消</el-button>
        <el-button type="primary" size="mini" @click="saveQrcode()"
          >保存图片</el-button
        >
      </div>
    </div>
  </el-dialog>
</template>
<script>
import subsidyMarketing from "@/api/subsidyMarketing";
import html2canvas from "html2canvas";
import QRCode from "qrcode";
export default {
  data() {
    return {
      dialogVisible: false,
      qrcode: null,
      row: {}
    };
  },
  methods: {
    showDialog(row) {
      let userInfo = this.$currentUser.currentUser() || {};
      this.row = row;
      let url = `${
        process.env.VUE_APP_ASSP_MOBILE
      }/proxyEntry/index?title=${encodeURIComponent(
        row.activityName
      )}&startDt=${encodeURIComponent(row.startDt)}&endDt=${encodeURIComponent(
        row.endDt
      )}&id=${row.id}&orgNo=${userInfo.attributes.departmentNo}&orgName=${
        userInfo.attributes.orgName
      }&orgId=${userInfo.attributes.orgId}&classifyCode=${row.classifyCode}`;
      QRCode.toDataURL(url, { width: 100, margin: 1 }).then(res => {
        this.qrcode = res;
        this.dialogVisible = true;
      });
    },
    saveQrcode() {
      const img = document.getElementById("cdQrcode");
      html2canvas(img, { scale: 6.25 }).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = `${this.row.activityName}二维码.png`;
        link.click();
      });
    },
    handleClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.qr-container {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
}
.cdQrcode {
  background-image: url("../../../assets/img/cdbg.jpg");
  background-size: cover;
  background-position: center;
  width: 300px;
  height: 400px;
  .title {
    color: #fcd34d;
    padding-top: 24px;
    margin-bottom: 16px;
    font-size: 18px;
    font-weight: bold;
    text-align: center;
  }
  .des {
    color: #fff;
    font-size: 12px;
    text-align: center;
    margin-bottom: 18px;
    font-weight: bold;
  }
  .qr-content {
    text-align: center;
    margin-bottom: 20px;
    .qr-border {
      width: 59%;
      padding: 10px;
      margin: 0 auto;
      border-style: solid;
      border-color: #e5e7eb;
      border-width: 1px;
      border-radius: 20px;
      background-color: #fff;
      .qr-img {
        width: 100%;
      }
      .qr-txt {
        font-weight: bold;
        margin: 10px 0;
      }
    }
  }
}
</style>
