<script>
import { Button, Divider, Cell, Popup, Search } from "vant";
import { ref } from "@vue/composition-api";
import ProductModelPopup from "@/views/constructionPunch/components/ProductModelPopup.vue";
import ProductBrandPopup from "@/views/constructionPunch/components/ProductBrandPopup.vue";
import {
  CDBH,
  SPECIFICATION,
  TYPE,
  ZNMT
} from "@/views/constructionPunch/components/constants";

export default {
  name: "InstallationDetailCell",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: [Object, Array],
      default: () => {}
    },
    otherCategorys: {
      type: Array,
      default: () => []
    }
  },
  components: {
    [Button.name]: Button,
    [Cell.name]: Cell,
    [Popup.name]: Popup,
    [Search.name]: Search,
    [Divider.name]: Divider,
    ProductBrandPopup,
    ProductModelPopup
  },
  setup(props, ctx) {
    const CDBH_list = ref([]);
    const ZNMT_list = ref([]);
    const productModelPopup = ref(null);
    const productBrandPopup = ref(null);
    function addNew(type) {
      const list = type === CDBH ? CDBH_list.value : ZNMT_list.value;
      // const popup = type === CDBH ? productBrandPopup : productModelPopup; 删除品牌、分类逻辑
      productModelPopup.value.showPopup({
        [TYPE]: type,
        [SPECIFICATION]: list
      });
    }

    return {
      ZNMT_list,
      CDBH_list,
      CDBH,
      ZNMT,
      productModelPopup,
      productBrandPopup,
      addNew
    };
  },
  watch: {
    standardDetails: {
      immediate: true,
      deep: true,
      handler: function(val) {
        if (val) {
          this.ZNMT_list = val[ZNMT];
          this.CDBH_list = val[CDBH];
        }
      }
    }
  },
  computed: {
    standardDetails: {
      get: function() {
        const _standardDetails = {
          [ZNMT]: [],
          [CDBH]: []
        };
        this.value.map(item => {
          if (item.otherCategory === ZNMT) {
            _standardDetails[ZNMT].push(item);
          }
          if (item.otherCategory === CDBH) {
            _standardDetails[CDBH].push(item);
          }
          return item;
        });
        return _standardDetails;
      },
      set: function(val) {
        this.$emit("update", val);
      }
    }
  },
  methods: {
    onConfirm(_value) {
      if (typeof _value !== "object") {
        return this.$toast("数据异常！");
      }
      const _SPECIFICATION = _value[SPECIFICATION];
      if (_value[TYPE] === CDBH) {
        this.CDBH_list = _SPECIFICATION;
      }
      if (_value[TYPE] === ZNMT) {
        this.ZNMT_list = _SPECIFICATION;
      }
      this.standardDetails = [
        ...this.CDBH_list.map(item => {
          item.otherCategory = CDBH;
          return item;
        }),
        ...this.ZNMT_list.map(item => {
          item.otherCategory = ZNMT;
          return item;
        })
      ];
    }
  }
};
</script>
<template>
  <div class="form">
    <template v-if="otherCategorys.includes(CDBH)">
      <div class="cell-title">
        <div style="width: 70%">
          仅支持非飞利浦厨电产品的安装打卡；<br />飞利浦厨电产品在PC端【mtds-电器百货售后】报装
        </div>
        <van-button
          color="#ff976a"
          size="small"
          type="primary"
          plain
          style="margin-left: auto;"
          @click="addNew(CDBH)"
          >添加厨电百货</van-button
        >
      </div>
      <div
        class="cell-item"
        v-for="(field, index) in CDBH_list"
        :key="index + CDBH"
      >
        <van-cell
          style="width: 85%;"
          label-width="15px"
          border
          :title="index + 1"
          :value="
            field ? field.productName || field.productModel : '请选择型号'
          "
          is-link
        />
        <van-button
          v-if="index !== 0"
          type="primary"
          color="#ff976a"
          size="small"
          plain
          @click="CDBH_list.splice(index, 1)"
          >删除</van-button
        >
      </div>
    </template>
    <template v-if="otherCategorys.includes(ZNMT)">
      <van-divider />
      <div class="cell-title">
        <div style="width: 70%"></div>
        <van-button
          color="#ff976a"
          size="small"
          type="primary"
          plain
          style="margin-left: auto;"
          @click="addNew(ZNMT)"
          >添加智能马桶</van-button
        >
      </div>
      <div
        class="cell-item"
        v-for="(field, index) in ZNMT_list"
        :key="index + ZNMT"
      >
        <van-cell
          style="width: 85%;"
          label-width="15px"
          border
          class="spu"
          :title="index + 1"
          :value="
            field ? field.productName || field.productModel : '请选择型号'
          "
        />
        <van-button
          v-if="index !== 0"
          type="primary"
          color="#ff976a"
          size="small"
          plain
          @click="ZNMT_list.splice(index, 1)"
          >删除</van-button
        >
      </div>
    </template>
    <product-model-popup ref="productModelPopup" @onConfirm="onConfirm" />
    <product-brand-popup ref="productBrandPopup" @onConfirm="onConfirm" />
  </div>
</template>

<style lang="scss" scoped>
.cell-title {
  display: flex;
  font-size: 12px;
  color: #888;
}
.cell-item {
  display: flex;
  align-items: center;
}
.spu .van-cell__title {
  flex: 0.1;
}
</style>
