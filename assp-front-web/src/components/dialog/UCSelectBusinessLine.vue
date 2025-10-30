<template>
  <div>
    <ht-select
      v-model="inputVal"
      :validate="validate"
      :options="selectlist"
      :placeholder="placeholder"
      @change="change"
      :permission="permission"
      :filterable="true"
      :props="{ key: 'belongMarketClassify', value: 'name' }"
    />
  </div>
</template>

<script>
import utils from "@/hotent-ui-util.js";
export default {
  name: "UCSelectBusinessLine",
  props: [
    "value",
    "dickey",
    "placeholder",
    "validate",
    "permission",
    "marketClassify"
  ],
  data() {
    return {
      selectlist: []
    };
  },
  computed: {
    inputVal: {
      get: function() {
        if (utils.isEmpty(this.value)) {
          return "";
        }
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  mounted() {
    this.selectlist = this.marketClassify;
  },
  methods: {
    change(value) {
      let selectObj = this.selectlist.find(
        opt => opt.belongMarketClassify === value
      );
      this.$emit("select", selectObj);
    }
  }
};
</script>

<style scoped></style>
