<template>
  <div
    ref="customerServiceRobot"
    @mousedown="handleMouseDown"
    class="contentBox"
  ></div>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount } from "vue-demi";
import { getOauth2AccessToken } from "@/helper/query";

export default defineComponent({
  name: "customerServiceRobot",
  props: {
    sessionAsk: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const customerServiceRobot = ref(null);
    let mouseupClientX = null;
    let mouseupClientY = null;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let initialY = 0;

    const openRobot = () => {
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      const token = getOauth2AccessToken();
      let href = `https://u-w15018769046.dezhuyun.com/dzfront/web/vChat?token=yAfeqqjaQNje&showChat=true&layout=false&yunpaiQuest=true&sessionAsk=${props.sessionAsk}&oppeinToken=${token}&orgNo=${userInfo.attributes.departmentNo}&NAME=${userInfo.fullname}&PHONE=${userInfo.mobile}&oppeinUserId=${userInfo.id}`;
      window.open(href, "_blank");
    };

    const handleMouseDown = event => {
      mouseupClientX = event.clientX;
      mouseupClientY = event.clientY;
      isDragging = true;
      startX = event.clientX;
      startY = event.clientY;
      const transform = customerServiceRobot.value.style.transform;
      if (transform) {
        const match = transform.match(/translate\((.*)px, (.*)px\)/);
        if (match) {
          initialX = parseFloat(match[1]);
          initialY = parseFloat(match[2]);
        }
      }
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    };

    const handleMouseUp = event => {
      let mousedownClientX = event.clientX;
      let mousedownClientY = event.clientY;
      if (
        mouseupClientX === mousedownClientX &&
        mouseupClientY === mousedownClientY
      ) {
        openRobot();
      }
      isDragging = false;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    const handleMouseMove = event => {
      if (isDragging) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        customerServiceRobot.value.style.transform = `translate(${initialX + dx}px, ${initialY + dy}px)`;
      }
    };

    onMounted(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
    });

    onBeforeUnmount(() => {
      document.removeEventListener("mouseleave", handleMouseLeave);
    });

    const handleMouseLeave = () => {
      isDragging = false;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    return {
      openRobot,
      customerServiceRobot,
      handleMouseDown,
      handleMouseUp,
      handleMouseMove,
      handleMouseLeave
    };
  }
});
</script>

<style lang="scss" scoped>
.contentBox {
  position: fixed;
  cursor: move;
  width: 40px;
  height: 40px;
  right: 40px;
  bottom: 140px;
  z-index: 999;
  background-image: url("../../assets/icon/customerServiceRobot.svg");
  background-size: cover;
  transform: translate(0, 0);
}
</style>
