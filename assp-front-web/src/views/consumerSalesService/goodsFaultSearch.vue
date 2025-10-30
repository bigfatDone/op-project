<template>
  <div>
    <template>
      <el-tabs v-model="activeName">
        <el-tab-pane label="查询外部服务商商品" name="goodsSearch">
          <goodsSearch v-if="activeName === 'goodsSearch'"></goodsSearch>
        </el-tab-pane>
        <el-tab-pane label="查询外部服务故障库编码" name="faultSearch">
          <faultSearch v-if="activeName === 'faultSearch'"></faultSearch>
        </el-tab-pane>
      </el-tabs>
    </template>
  </div>
</template>

<script>
import { defineComponent, onMounted, ref } from "@vue/composition-api";
import goodsSearch from "./components/goodsSearch";
import faultSearch from "./components/faultSearch";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  components: {
    goodsSearch,
    faultSearch
  },
  setup(props, { emit }) {
    const route = useRoute();
    const activeName = ref("goodsSearch");
    const isFaultSearch = ref(false);
    onMounted(() => {
      if (route.name === "faultSearch") {
        activeName.value = "faultSearch";
      }
    });
    return {
      activeName,
      isFaultSearch
    };
  }
});
</script>

<style lang="scss" scoped></style>
