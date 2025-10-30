<template>
  <div class="goBackHeader">
    <el-button @click="goBack">返回</el-button>
    <slot></slot>
  </div>
</template>

<script>
import { defineComponent } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import { Message } from "element-ui";

export default defineComponent({
  name: "goBackHeader",
  props: ["noBack", "noBackMessage", "routerName"],
  setup(props) {
    const router = useRouter();
    const goBack = () => {
      if (props.noBack) {
        Message(props.noBackMessage);
        return;
      }
      if (props.routerName) {
        router.push({
          name: props.routerName
        });
      }
      router.back();
    };
    return {
      router,
      goBack
    };
  }
});
</script>

<style lang="scss" scoped>
.goBackHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #e9eef3;
  padding: 10px 0;
}
</style>
