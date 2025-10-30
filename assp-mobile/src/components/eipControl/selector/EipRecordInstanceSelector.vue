<template>
  <div>
    <RecordInstanceSelecor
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
    ></RecordInstanceSelecor>
  </div>
</template>

<script>
import RecordInstanceSelecor from "@/components/selector/RecordInstanceSelecor.vue";

export default {
  name: "EipRecordInstanceSelecor",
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
  components: { RecordInstanceSelecor },
  data() {
    return {
      data: []
    };
  },
  methods: {
    onConfirm(data) {
      // if (!data.length) return;
      // const item = data[0];
      // const { instSubject } = item;
      this.$emit("input", data);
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
