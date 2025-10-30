<template>
  <div class="shop-sample-detail">
    <el-page-header @back="handleBack"></el-page-header>
    <el-tabs v-model="activeName" :stretch="true" @tab-click="handleTabClick">
      <el-tab-pane
        label="店面信息"
        name="first"
        v-if="(isMtds && dialogType === 2) || !isMtds"
      >
        <div class="scroll-container" :style="{ height: autoHeight }">
          <ShopInfo
            :disabled="dialogType == 1"
            :isMtds="isMtds"
            :shopId="shopId"
            @close="handleBack"
          ></ShopInfo>
        </div>
      </el-tab-pane>
      <el-tab-pane
        lazy
        label="整改记录"
        name="second"
        v-if="(dialogType === 1 && isMtds) || !isMtds"
      >
        <ChangeRecords
          :isMtds="isMtds"
          :disabled="dialogType == 1"
          :shopId="shopId"
        ></ChangeRecords>
      </el-tab-pane>
      <el-tab-pane
        lazy
        label="样品信息"
        name="third"
        v-if="(dialogType === 1 && isMtds) || !isMtds"
      >
        <SampleInfo
          :shopId="shopId"
          :isMtds="isMtds"
          :dialogType="dialogType"
        ></SampleInfo>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import ShopInfo from "./components/shopInfo.vue";
import SampleInfo from "./components/sampleInfo.vue";
import ChangeRecords from "./components/changeRecords";
import {
  defineComponent,
  onMounted,
  ref,
  nextTick
} from "vue-demi";

import { useRoute, useRouter } from "@/hooks/useVueApi";
import useSystemType from "@/views/yiguiShopSample/hooks/useSystemType";
import useShopInfo from "@/views/yiguiShopSample/hooks/useShopInfo";
export default defineComponent({
  components: {
    ShopInfo,
    SampleInfo,
    ChangeRecords
  },
  setup() {
    const shopId = ref("");
    const dialogType = ref(1);
    const activeName = ref("first");
    const route = useRoute();
    const router = useRouter();

    shopId.value = route.query.shopId;
    dialogType.value = Number(route.query.dialogType);
    const { isMtds } = useSystemType();
    const { getShopInfoDetail } = useShopInfo(shopId.value);

    const handleTabClick = val => {
      if (val.name === "first") {
        getShopInfoDetail();
      }
    };
    const handleBack = () => {
      router.back();
    };

    if (isMtds.value && dialogType.value == 1) {
      activeName.value = "second";
    }

    const autoHeight = ref("");
    onMounted(() => {
      nextTick(() => {
        const el = document.querySelector(".scroll-container");
        autoHeight.value =
          window.innerHeight - el.getBoundingClientRect().top - 80 + "px";
      });
    });

    return {
      handleTabClick,
      handleBack,

      shopId,
      isMtds,
      dialogType,
      activeName,
      autoHeight
    };
  }
});
</script>
<style lang="scss" scoped>
.scroll-container {
  overflow-y: auto;
}
</style>
