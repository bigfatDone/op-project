<template>
  <div>
    <OpShopSelector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :ganged="ganged"
      :validate="validate"
      :name="name"
      :permission="permission"
      :isInvented="isInvented"
      :labelName="labelName"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></OpShopSelector>
  </div>
</template>

<script>
import OpShopSelector from "@/components/selector/OpShopSelector.vue";

export default {
  name: "EipShopSelector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false
    },
    isInvented: Boolean,
    labelName: String
  },
  components: { OpShopSelector },
  data() {
    return {
      data: []
    };
  },
  methods: {
    onConfirm(data) {
      const { shopName } = data;
      this.$emit("input", shopName || "");
    },
    onRemove() {
      this.$emit("input", "");
    }
  },
  created() {
    this.$store.dispatch("oftenFlow/setIsShowShopSelectErrorCode", false);
  }
};
</script>

<style scoped></style>
