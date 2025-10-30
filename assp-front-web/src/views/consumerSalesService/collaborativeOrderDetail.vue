<template>
  <div>
    <cooperateDetail
      :tabPage="false"
      :businessNo="route.query.no"
    ></cooperateDetail>
  </div>
</template>

<script>
import cooperateDetail from "@/views/consumerSalesService/components/cooperateDetail";
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { useRoute } from "@/hooks/useVueApi";
export default defineComponent({
  name: "collaborativeOrderDetail",
  components: {
    cooperateDetail
  },
  setup() {
    const route = useRoute();
    console.log(route.query.no);
    return {
      route
    };
  }
});
</script>

<style scoped></style>
