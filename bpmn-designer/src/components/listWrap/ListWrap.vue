<template>
  <div class="list-wrap">
    <el-form>
      <div class="list-wrap__header">
        <search-box
          :show-reset="showReset"
          :search-fields="searchFields"
          @on-submit="quickSearch"
        />
        <el-button-group style="padding-left: 20px" v-if="$slots.tools">
          <slot name="tools"></slot>
        </el-button-group>
        <el-button-group style="margin-left: auto" v-if="$slots.tools">
          <slot name="rightTool"></slot>
        </el-button-group>
      </div>
    </el-form>

    <op-table :data="tableData" :max-height="maxHeight">
      <slot></slot>
    </op-table>
    <el-pagination
      class="list-wrap__footer"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
      :current-page="pageInfo.pageNo"
      :page-sizes="pageSizes"
      :page-size="pageInfo.pageSize"
      layout="total, sizes, prev, pager, next,jumper"
      :total="pageInfo.total"
    ></el-pagination>
  </div>
</template>

<script>
import { OpTable } from "@/components/TableWrap";
import SearchBox from "@/components/listWrap/SearchBox";

export default {
  name: "listWrap",
  components: {
    OpTable,
    SearchBox,
  },
  props: {
    searchPlaceholder: {
      type: String,
      default: "请输入关键字",
    },
    searchFields: {
      type: Array,
      default: () => [],
    },
    showAdvancedSearch: {
      type: Boolean,
      default: false,
    },
    maxHeight: Number,
    pageSizes: {
      type: Array,
      default: () => [15, 30, 50],
    },
    tableData: Array,
    showReset: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      keyword: "",
      pageInfo: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
      },
    };
  },
  watch: {
    pageInfo(nVal, oVal) {
      if (nVal) this.page = nVal;
    },
  },
  methods: {
    quickSearch(data) {
      this.$emit(
        "load",
        Object.assign(this.pageInfo, {
          pageNo: 1,
          ...data,
        })
      );
    },
    load(pageInfo) {
      this.$emit("load", {
        ...pageInfo,
      });
    },
    handleCurrentChange(val) {
      this.pageInfo.pageNo = val;
      this.load(Object.assign(this.pageInfo, { pageNo: val }));
    },
    handleSizeChange(val) {
      this.load(Object.assign(this.pageInfo, { pageSize: val }));
    },
  },
  mounted() {
    this.load(this.pageInfo);
  },
};
</script>

<style lang="scss" scoped>
.list-wrap {
  min-width: 0;
  margin: 20px;
  width:100%;
  &__main {
    padding: 20px 20px 0 20px;
  }
  &__header {
    line-height: 50px;
    text-align: left;
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }
  &__footer {
    margin-top: 12px;
    text-align: right;
  }
}
</style>
