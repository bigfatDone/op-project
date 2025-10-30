<template>
  <ht-select
    v-model="inputVal"
    :validate="validate"
    :options="selectlist"
    :placeholder="placeholder"
    :permission="permission"
    clearable
    :filterable="true"
    :props="{ key: 'value', value: 'label' }"
    :disabled="disabled"
    @change="changeVal"
    :multiple="multiple ? true: false"
  />
</template>

<script>
import req from "@/request.js";
import utils from "@/hotent-ui-util.js";

export default {
  name: "UCSelectDic",
  props: [
    "value",
    "dickey",
    "placeholder",
    "validate",
    "permission",
    "tobeTree",
    "disabled",
    "multiple",
    "getChange"
  ],
  data() {
    return {
      selectlist: []
    };
  },
  watch: {
    dickey: {
      handler: function(newV) {
        if (newV) {
          this.selectlist = [];
          req
            .get("${ucenterapi}/dict/getDictListByTypeToMTDS?type=" + newV)
            .then(res => {
              if (res && res.data && res.data.data)
                this.selectlist = res.data.data;
            });
        }
      },
      immediate: true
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
    },
    changeVal(val) {
      console.log(val);
      if (this.getChange) {
        if (this.multiple) {
          var choList = [];
          if (val && val.length) {
            this.selectlist.forEach(item => {
              if (val.indexOf(item.value) != -1)
                choList.push(item);
            });
          }
          this.$emit("change", choList);
          return;
        }
        var choItem = this.selectlist.find(item => {
          return item.value == val;
        });
        console.log(choItem);
        this.$emit("change", choItem);
      }
    }
  },
  mounted() {
    if (this.dickey) {
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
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
