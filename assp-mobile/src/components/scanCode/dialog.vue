<template>
  <van-popup v-model="showPopup" class="popup-container">
    <div class="title">扫码</div>
    <div class="content"></div>
    <div class="footer">
      <!-- <van-button
        @click="submitTest"
        plain
        round
        type="primary"
        style="width:100%;"
        >测试</van-button
      > -->
      <van-button @click="close" plain round style="width:100%;"
        >取消</van-button
      >
    </div>
  </van-popup>
</template>
<script>
import { defineComponent, onMounted, ref } from "vue-demi";
import {
  replaceCurrentPageDefaultBackbuttonEvent,
  delBackbuttonEvent
} from "@oppein/oppein-utils";
import { Toast } from "vant";
export default defineComponent({
  setup(props, { emit }) {
    const showPopup = ref(true);

    function close() {
      closeAppScan();
      showPopup.value = false;
      emit("close");
    }

    function submitTest() {
      returnScanResult({
        type: "扫码",
        result: "1,2,22092268292550"
      });
    }

    function returnScanResult(data) {
      emit("returnValue", data);
      close();
    }

    onMounted(() => {
      openScan();
    });

    /**
     *  扫码相关逻辑
     */
    const filters = window.plus
      ? [
          plus.barcode.QR,
          plus.barcode.EAN13,
          plus.barcode.EAN8,
          plus.barcode.AZTEC,
          plus.barcode.DATAMATRIX,
          plus.barcode.UPCA,
          plus.barcode.UPCE,
          plus.barcode.CODABAR,
          plus.barcode.CODE39,
          plus.barcode.CODE93,
          plus.barcode.CODE128,
          plus.barcode.ITF,
          plus.barcode.PDF417
        ]
      : [];
    const startOption = {
      vibrate: true
    };
    const styles = {
      top: "50px",
      left: "0px",
      width: "100%",
      height: "60%",
      position: "static",
      frameColor: "#f58e18",
      scanbarColor: "#f58e18"
    };

    function openScan() {
      if (window.plus) {
        replaceCurrentPageDefaultBackbuttonEvent(close);
        openAppScan();
      }
    }

    // app扫码
    const barcodeId = "barcode";

    // 执行plus唤起扫码逻辑
    function handleAppScan(opt) {
      const { onerror, onmarked, filters, styles, startOption } = opt;
      const oldBarcode = plus.barcode.getBarcodeById(barcodeId);
      if (oldBarcode) {
        oldBarcode.start(startOption);
      } else {
        const barcode = plus.barcode.create(barcodeId, filters, styles);
        barcode.onmarked = onmarked;
        barcode.onerror = onerror;
        plus.webview.currentWebview().append(barcode);
        barcode.start(startOption);
      }
    }
    // 打开app扫码
    function openAppScan() {
      function onmarked(type, result) {
        const scanData = {
          type: `扫码:${type}`,
          result
        };
        returnScanResult(scanData);
      }
      function onerror(e) {
        Toast.fail("打开扫码失败");
        returnScanResult(null);
      }

      handleAppScan({
        onmarked,
        onerror,
        filters,
        styles,
        startOption
      });
    }
    // 关闭app扫码
    function closeAppScan() {
      if (window.plus) {
        delBackbuttonEvent(close);
        const oldBarcode = plus.barcode.getBarcodeById(barcodeId);
        if (oldBarcode) {
          oldBarcode.close();
        }
      }
    }

    // 选择图片
    async function selectImage() {}
    // 选择图片后扫码
    function openScanImg(opt) {}

    return {
      showPopup,
      close,
      submitTest
    };
  }
});
</script>
<style lang="scss" scoped>
.popup-container {
  font-size: 16px;
  width: 100%;
  height: 100%;
  .title {
    border-bottom: 1px solid #eee;
    text-align: center;
    padding: 10px;
  }
  .content {
    height: 70%;
  }
  .footer {
    padding: 10px;
  }
}
</style>
