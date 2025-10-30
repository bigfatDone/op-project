<template>
  <div class="market-line-select">
    <el-cascader
      ref="cascader"
      :options="options.data"
      style="width: 100%;"
      :props="config"
      v-model="selected"
      :collapse-tags="true"
      placeholder="线别"
      filterable
      clearable
      @change="changeSelect"
    >
    </el-cascader>
  </div>
</template>

<script>
import {
  defineComponent,
  onMounted,
  reactive,
  ref,
  getCurrentInstance
} from "vue-demi";
import req from "@/request.js";

export default defineComponent({
  props: {
    multiple: Boolean,
    classify: String,
    params: Array
  },
  setup(props, { emit }) {
    const { proxy } = getCurrentInstance();
    let selected = ref([]);
    let config = {
      multiple: props.multiple,
      label: "name",
      value: "id"
    };
    let options = reactive({ data: [] });
    const cascader = ref(null);
    let getData = function() {
      req
        .get(
          "${ucenterapi}/internal/line/selectLineTreeListByOrgBelongMarketClassify",
          {
            orgBelongMarketClassify: props.classify
          }
        )
        .then(res => {
          if (res.data.status && res.data.code == "100000") {
            options.data =
              res.data.data[0].children !== undefined
                ? formatData(res.data.data[0].children)
                : [];
          }
        });
    };
    let formatData = function(data) {
      for (var i = 0; i < data.length; i++) {
        if (data[i].children == null || data[i].children.length <= 0) {
          delete data[i].children;
        } else if (data[i].children.length > 0) {
          formatData(data[i].children);
        }
      }
      return data;
    };
    // 将选中的id组装起来，返回给父元素
    let changeSelect = function() {
      let el = cascader.value.getCheckedNodes();
      let arr = [];
      proxy.$nextTick(() => {
        if (el.length > 0) {
          el.forEach(element => {
            if (element.checked === true) {
              arr.push(element.value);
            }
          });
        }
        emit("update:params", arr);
      });
    };
    onMounted(() => {
      getData();
    });
    return {
      options,
      config,
      selected,
      cascader,
      getData,
      formatData,
      changeSelect
    };
  }
});
</script>

<style lang="scss" scoped>
.market-line-select {
  display: inline-block;
}
</style>
