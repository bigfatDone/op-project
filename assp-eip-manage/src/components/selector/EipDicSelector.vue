<template>
  <ht-select
    v-model="inputVal"
    :validate="validate"
    :options="selectlist"
    :placeholder="placeholder"
    :permission="permission"
    clearable
    :filterable="true"
    :props="{ key: 'key', value: 'name' }"
    :disabled="disabled"
  />
</template>

<script>
import utils from "@/utils.js";

export default {
  name: "eipDicSelector",
  props: [
    "value",
    "dickey",
    "placeholder",
    "validate",
    "permission",
    "tobeTree",
    "disabled"
  ],
  data() {
    return {
      selectlist: []
    };
  },
  watch: {
    dickey: function(newV) {
      if (newV) {
        this.selectlist = [];
        this.$store.dispatch("menu/actionLoadBpmDic").then(res => {
          if (this.tobeTree) {
            const newRes = JSON.parse(JSON.stringify(res[newV] || []));
            const tree = utils.tile2nest(newRes, "id", "parentId", "children");
            this.selectlist = tree;
          } else {
            this.selectlist = res[newV];
          }
        });
      }
    }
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
  methods: {
    findDesc(list) {
      if (list && list.length > 0) {
        list.forEach(l => {
          if (l.key == this.value) {
            this.valueDesc = l.name;
            return;
          }
          if (l.children) {
            this.findDesc(l.children);
          }
        });
      }
    }
  },
  mounted() {
    if (this.dickey) {
      this.$store.dispatch("menu/actionLoadBpmDic").then(res => {
        if (this.tobeTree) {
          const newRes = JSON.parse(JSON.stringify(res[this.dickey] || []));
          const tree = utils.tile2nest(newRes, "id", "parentId", "children");
          this.selectlist = tree;
        } else {
          this.selectlist = res[this.dickey];
        }

        if (this.value !== null && this.value !== undefined) {
          this.findDesc(res);
        }
      });
    }
  }
};
</script>

<style scoped></style>
