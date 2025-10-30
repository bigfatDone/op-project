<template>
  <div class="customerListPopup">
    <div class="customerListPopupContent">
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>招商渠道</span>
      </div>
      <van-radio-group v-model="params.channel">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in [
              { label: '全部', value: '' },
              ...investmentChannels
            ]"
            :key="index"
            :title="item.label"
            clickable
            @click="handleSelect('channel', item)"
          >
            <template #right-icon>
              <van-radio :name="item.value" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>客户意向</span>
      </div>
      <van-radio-group v-model="params.hasCustomerIntend">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in [
              { label: '全部', value: '' },
              ...customerIntentions
            ]"
            :key="index"
            :title="item.label"
            clickable
            @click="handleSelect('hasCustomerIntend', item)"
          >
            <template #right-icon>
              <van-radio :name="item.value" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>品牌品类</span>
      </div>
      <van-radio-group v-model="params.intendedBrandCategoryCodes">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in [
              { label: '全部', value: '' },
              ...brandCategories
            ]"
            :key="index"
            :title="item.label"
            clickable
            @click="handleSelect('intendedBrandCategoryCodes', item)"
          >
            <template #right-icon>
              <van-radio :name="item.value" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
    </div>
    <div class="customerListPopupFooter">
      <van-row>
        <van-col span="12">
          <van-button type="default" block @click="cancel()">取消</van-button>
        </van-col>
        <van-col span="12">
          <van-button type="warning" block @click="toSearch()">确认</van-button>
        </van-col>
      </van-row>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import {
  investmentChannels,
  customerIntentions,
  brandCategories
} from "@/views/groupInvestment/constract/dic";
export default defineComponent({
  props: ["list", "hasPower"],
  setup(props, { emit }) {
    const params = ref({
      channel: "",
      hasCustomerIntend: "",
      intendedBrandCategoryCodes: ""
    });

    function handleSelect(type, item) {
      if (type === "channel") {
        params.value.channel = item.value;
      } else if (type === "hasCustomerIntend") {
        params.value.hasCustomerIntend = item.value;
      } else if (type === "intendedBrandCategoryCodes") {
        params.value.intendedBrandCategoryCodes = item.value;
      }
    }
    function cancel() {
      emit("popCancel");
    }
    function toSearch() {
      emit("popSearch", params.value);
    }
    return {
      params,
      investmentChannels,
      customerIntentions,
      brandCategories,
      handleSelect,
      cancel,
      toSearch
    };
  }
});
</script>

<style scoped>
.customerListPopup {
  color: #333;
  height: 100vh;
  display: flex;
  flex-direction: column;
}
.customerListPopup .header {
  height: 40px;
  display: flex;
  align-items: center;
  font-weight: bold;
}
.appsIcon {
  font-size: 24px;
  padding: 0 6px 0 8px;
}
.customerListPopup >>> .van-radio__icon .van-icon {
  border: none;
}
.customerListPopup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
  border: none;
}
.customerListPopupContent {
  flex: 1;
  overflow: scroll;
}
</style>
