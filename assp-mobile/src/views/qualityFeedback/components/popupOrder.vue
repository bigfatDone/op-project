<template>
  <div class="page">
    <van-popup
      @close="onClose"
      position="bottom"
      :close-on-click-overlay="false"
      closeable
      v-model="isShow"
    >
      <div class="page_content">
        <iframe
          :src="mscsUrl"
          frameborder="0"
          width="100%"
          height="100%"
        ></iframe>
      </div>
    </van-popup>
  </div>
</template>

<script>
import { defineComponent, onMounted, ref, watch } from "vue-demi";
import req from "@/request.js";
export default defineComponent({
  name: "popupOrder",
  props: {
    isShow: {
      type: Boolean,
      default: false
    },
    orderSelfNum: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const mscsUrl = ref("");
    const isHandleClose = ref(false);
    function onClose() {
      if (!isHandleClose.value) {
        emit("submit", [{}]);
      }
      emit("update:isShow", false);
    }
    watch(
      () => {
        return props.isShow;
      },
      val => {
        if (val) {
          console.log(req.getContext().mscs);
          isHandleClose.value = false;
          mscsUrl.value = `${req.getContext().mscs}?orderSelfNum=${
            props.orderSelfNum
          }`;
        }
      },
      { immediate: true }
    );

    window.addEventListener("message", function(e) {
      if (e.data && e.data.type == "submit") {
        submit(e.data.data);
      }
    });
    function submit(data) {
      emit("submit", data);
      isHandleClose.value = true;
      emit("update:isShow", false);
    }
    return {
      mscsUrl,

      onClose
    };
  }
});
</script>

<style lang="scss" scoped>
.page {
  height: 100%;
  width: 100%;
  &_content {
    width: 100vw;
    height: calc(100vh - 65px);
    padding-top: 65px;
    background: #fff;
    padding: 0px;
    box-sizing: border-box;
  }
}
</style>
