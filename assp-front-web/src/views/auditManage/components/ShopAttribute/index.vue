<template>
  <div class="shop-value">
    <div class="tips">
      <div>
        <span
          >1.配置需要排查的店面字段，系统将会以【实体门店列表】菜单维护的数据为基准，比对事业线的实际填报数据，与基准不符的，视为异常。</span
        >
      </div>
      <div>
        <span>2.若需要多个字段同时满足的，请多选。</span>
      </div>
    </div>
    <div class="configuration">
      <el-checkbox-group v-model="checkboxGroup" size="small" @change="checkChange">
        <el-checkbox
          style="margin:0 8px 8px 0"
          v-for="it in shopList"
          :key="it.field_name"
          :label="it.field_name"
          border
          >{{ it.field_desc }}</el-checkbox
        >
      </el-checkbox-group>
    </div>
  </div>
</template>
<script>
import { useRouter } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted, computed } from "vue-demi";

import configList from "./configList.json";

export default defineComponent({
  name: "shopAttribute",
  props: {
    shopScanConfig: {
      type: Object,
      default: () => {}
    }
  },
  setup(props, { emit }) {
    const checkboxGroup = ref([]);
    const shopScanConfig = ref(props.shopScanConfig);
    const shopList = ref(configList);
    function checkChange() {
      let compareFields = configList.filter(item =>
        checkboxGroup.value.includes(item.field_name)
      );
      shopScanConfig.value.def.compare_fields = compareFields;
      emit("update:shopScanConfig", shopScanConfig.value);
    }
    onMounted(() => {
      checkboxGroup.value = shopScanConfig.value.def.compare_fields.map(
        item => {
          return item.field_name;
        }
      );
    });
    return {
      checkboxGroup,
      checkChange,
      shopList
    };
  }
});
</script>
<style lang="scss" scoped>
.shop-value {
  .tips {
    div {
      padding: 3px 0px;
    }
  }
  .configuration {
    margin-top: 10px;
  }
}
</style>
