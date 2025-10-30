<template>
  <el-main>
    <table-search>
      <template v-slot:simple>
        <el-col :span="6">
          <el-input
            class="quick-search"
            v-model.lazy="searchKeyword"
            @keyup.enter.native="quickSearch"
            @clear="quickSearch"
            :placeholder="searchPlaceholder"
            :autofocus="true"
            :disabled="loading || showAdvancedSearch"
            ref="quickSearch"
            clearable
            :debounce="2000"
          >
            <el-button
              slot="append"
              :disabled="loading || showAdvancedSearch"
              icon="el-icon-search"
              @click="quickSearch"
            ></el-button>
          </el-input>
        </el-col>
      </template>
      <template v-slot:topControl>
        <el-col :offset="1" :span="11" class="mt-2">
          <el-button-group>
            <slot name="tools" v-if="$slots.tools"></slot>
          </el-button-group>
        </el-col>
        <el-col class="flex justify-end" :span="6">
          <slot name="toolsRight"> </slot>
        </el-col>
      </template>
    </table-search>
    <op-table :data="tableData">
      <slot></slot>
    </op-table>
    <el-row class="pt-5">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="pageInfo.pageNo"
        :page-sizes="[15, 30, 50]"
        :page-size="pageInfo.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="pageInfo.total"
      ></el-pagination>
    </el-row>
  </el-main>
</template>

<script>
import { OpTable, TableSearch } from '@/components/TableWrap';
export default {
  name: 'listWrap',
  components: {
    TableSearch,
    OpTable
  },
  props: {
    searchPlaceholder: {
      type: String,
      default: '请输入关键字'
    },
    showAdvancedSearch: {
      type: Boolean,
      default: false
    },
    tableData: Array
  },
  data() {
    return {
      loading: false,
      searchKeyword: '',
      pageInfo: {
        pageNo: 1,
        pageSize: 15,
        total: 0
      }
    };
  },
  methods: {
    quickSearch() {
      console.log(this.searchKeyword);
      this.$emit('load', {
        ...this.pageInfo,
        name: this.searchKeyword
      });
    },
    load() {
      this.$emit('load', {
        ...this.pageInfo
      });
    },
    handleCurrentChange(val) {
      this.pageInfo.pageNo = val;
      this.load();
    },
    handleSizeChange(val) {
      this.pageInfo.pageSize = val;
      this.load();
    }
  },
  mounted() {
    this.load();
  }
};
</script>

<style scoped></style>
