<template>
  <div>
    <ht-djs-selector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :ganged="ganged"
      :name="name"
      :permission="permission"
      :isInvented="isInvented"
      :selectCurrent="selectCurrent"
      :placeholder="placeholder"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></ht-djs-selector>
  </div>
</template>

<script>
import HtDjsSelector from "@/components/selector/HtDjsSelector.vue";

export default {
  name: "EipDjsSelector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    isInvented: Boolean,
    selectCurrent: Boolean,
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: { HtDjsSelector },
  data() {
    return {
      data: []
    };
  },
  methods: {
    onConfirm(data) {
      const { fullName, id } = data[0];
      this.$store.dispatch("dj/saveStoreDjsId", id || "");
      this.$emit("input", fullName || "");
    },
    onRemove() {
      this.$store.dispatch("dj/saveStoreDjsId", "");
      this.$emit("input", "");
    }
  }
};
</script>

<style scoped></style>
