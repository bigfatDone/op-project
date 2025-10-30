<template>
  <div class="yigui-shopInfo-manager">
    <el-tabs v-model="activeName">
      <el-tab-pane label="店面管理" name="shop" lazy>
        <YiguiShopSampleList></YiguiShopSampleList>
      </el-tab-pane>
      <el-tab-pane label="商场管理" name="market" lazy>
        <YiguiMarketList :hide-search="isMtds"></YiguiMarketList>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { defineComponent, ref } from "vue-demi";
import YiguiShopSampleList from "@/views/yiguiShopSample/yiguiShopSampleList";
import YiguiMarketList from "@/views/yiguiShopSample/yiguiMarketList";

import useSystemType from "@/views/yiguiShopSample/hooks/useSystemType";
import useUserInfo from "@/hooks/useUserInfo";

export default defineComponent({
  name: "yigui-shopInfo-manager",
  components: {
    YiguiShopSampleList,
    YiguiMarketList
  },
  setup() {
    const activeName = ref("shop");
    const { orgId } = useUserInfo();

    const { isMtds } = useSystemType();
    return {
      activeName,
      isMtds,
      orgId
    };
  }
});
</script>
<style lang="scss" scoped></style>
