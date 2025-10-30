<template>
  <OpShopSelector
    v-model="value"
    :validate="validate"
    :isInvented="isInvented"
    :name="name"
    :labelName="$attrs.labelName"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :config="config"
    :ganged="ganged"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    @load="getShopList"
    @valueChange="valueChange"
    @onConfirm="onConfirm"
    select-label="shopName"
    quick-search-props="shopName"
  />
</template>
<script>
import utils from "@/hotent-ui-util.js";
import { mapState } from "vuex";
import OpShopSelector from "@/components/assp/shopSelect/OpShopSelector.vue";
export default {
  name: "eip-shop-selector",
  props: {
    validate: [String, Object],
    value: [String, Object],
    name: String,
    placeholder: String,
    permission: String,
    single: {
      type: Boolean,
      default: true
    },
    config: Object,
    ganged: Object,
    isInvented: Boolean,
    appendToBody: {
      type: Boolean,
      default: false
    },
    // 这个 resultArray 是啥？
    resultArray: {
      type: Boolean,
      default: true
    },
    selectCurrent: Boolean
  },
  components: { OpShopSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: "shopName", label: "门店名称" },
        { prop: "shopNo", label: "门店编码" },
        { prop: "shopLocationAddress", label: "门店地址" }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  computed: mapState({
    flowClassifyCode: state => {
      return state.oftenFlow.flowClassifyCode;
    }
  }),
  mounted() {},
  methods: {
    initCurrentValue(current) {
      this.$emit("input", current.shopName);
      // 同时更新绑定的字段
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", current.id);
        }
        // 配置了 shopNo 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("shopNo")) {
          console.log(current.shopNo);
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopNo",
            current.shopNo
          );
        }
        // 配置了 orgId 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("orgId")) {
          console.log(current.orgId);
          utils.setValueByConfigKey(this, this.config, "orgId", current.orgId);
        }
        // 配置了shopId的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("shopId")) {
          utils.setValueByConfigKey(this, this.config, "shopId", current.id);
        }
        // 配置了shopName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("shopName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopName",
            current.shopName
          );
        }
        // 配置了shopAddr的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("shopAddr")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopAddr",
            current.shopLocationAddress
          );
        }
      }
    },
    getShopList(param, cb) {
      let searchStr = "";
      let shopIsPhysical = 1;
      if (this.isInvented) shopIsPhysical = 0;
      if (param.querys && param.querys.length > 0) {
        searchStr = param.querys[0].value;
      }
      if (param.pageBean) {
        this.pagination.page = param.pageBean.page;
        this.pagination.pageSize = param.pageBean.pageSize;
      }
      let _params = {
        searchStr: searchStr,
        shopIsPhysicalShop: shopIsPhysical,
        shopBelongMarketClassify: this.flowClassifyCode,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize
      };
      // 加上 事业线编码入参
      if (this.ganged) {
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          if (key === "businessLineId" && this.ganged.bind[key] && value) {
            _params.shopBelongMarketClassify = value;
          } else if (key === "orgId" && this.ganged.bind[key] && value) {
            _params.orgId = value;
          }
        });
      }
      this.$http
        .post("${ucenterapi}/internal/shop/getShopPageListByConToPost", _params)
        .then(resp => {
          let result = resp.data.data;
          if (result) {
            this.data = result.records;
            this.pagination.page = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
            this.data.map(item => {
              item.id = item.shopId;
            });
          }
        })
        .finally(() => {
          cb();
        });
    },
    valueChange(value) {
      // if (!this.resultArray) {
      this.$emit("input", value);
      // }
    },
    onConfirm(selection) {
      // if (this.resultArray) {
      this.$emit("onConfirm", selection, this.name);
      // }
    }
  }
};
</script>
