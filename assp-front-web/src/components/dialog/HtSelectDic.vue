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
    :multiple="multiple ? true : false"
    @change="changeVal"
  />
</template>

<script>
import utils from "@/hotent-ui-util.js";

export default {
  name: "htSelectDic",
  props: [
    "value",
    "defaultDicKey",
    "dickey",
    "placeholder",
    "validate",
    "permission",
    "tobeTree",
    "disabled",
    "multiple",
    "callBackData",
    "getChange",
    "defaultList"
  ],
  data() {
    return {
      selectlist: [],
      inputVal: ""
    };
  },
  watch: {
    dickey: function(newV) {
      newV && this.getSelectlist(newV);
    },
    inputVal: function(newV) {
      if (this.value !== newV) {
        this.$emit("input", newV);
      }
    },
    value: function(newV) {
      if (this.inputVal !== newV) {
        this.inputVal = this.value;
      }
    }
  },
  methods: {
    getSelectlist(newV, type) {
      this.selectlist = [];
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        if (this.tobeTree) {
          const newRes = JSON.parse(JSON.stringify(res[newV] || []));
          const tree = utils.tile2nest(newRes, "id", "parentId", "children");
          this.selectlist = tree;
        } else {
          this.selectlist = res[newV];
          if (
            (!this.selectlist || !this.selectlist.length) &&
            this.defaultDicKey
          ) {
            this.selectlist = res[this.defaultDicKey];
          }
        }
        if (type && this.value !== null && this.value !== undefined) {
          this.findDesc(res);
        }
        if (
          this.defaultList &&
          !this.defaultList.some(i => this.selectlist.some(j => j.key == i.key))
        ) {
          this.selectlist.unshift(...this.defaultList);
        }
      });
    },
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
    },
    changeVal(val) {
      if (this.getChange) {
        if (this.multiple) {
          var choList = [];
          if (val && val.length) {
            this.selectlist.forEach(item => {
              if (val.indexOf(item.key) != -1) choList.push(item);
            });
          }
          this.$emit("change", choList);
          return;
        }
        var choItem = this.selectlist.find(item => {
          return item.key == val;
        });
        if (this.callBackData) {
          this.$emit("change", choItem, this.callBackData);
          return;
        }
        this.$emit("change", choItem);
      }
    }
  },
  mounted() {
    if (this.dickey) {
      this.getSelectlist(this.dickey, 1);
    }
    this.inputVal = this.value;
  }
};
</script>

<style scoped></style>
