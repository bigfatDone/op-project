<template>
  <div>
    <op-instance-selector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :name="name"
      :permission="permission"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></op-instance-selector>
  </div>
</template>

<script>
import OpInstanceSelector from "@/components/selector/OpInstanceSelector.vue";

export default {
  name: "EipInstanceSelector",
  props: {
    validate: [String, Object],
    value: [String, Array],
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: { OpInstanceSelector },
  data() {
    return {
      data: []
    };
  },
  methods: {
    onConfirm(data) {
      // console.log(data);
      this.$emit("input", data);
    },
    onRemove(data) {
      // console.table(data);
      this.$emit("input", data.length ? data : "");
    }
  }
};
</script>

<style scoped></style>
