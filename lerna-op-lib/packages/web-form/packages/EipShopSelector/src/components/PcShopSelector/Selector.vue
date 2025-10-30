<template>
  <el-container>
    <el-container>
      <el-main>
        <el-row :gutter="10" style="margin-bottom: 8px">
          <el-col :span="8">
            <el-input
              size="small"
              style="width: 100%"
              clearable
              @clear="clear"
              placeholder="请输入门店名称"
              prefix-icon="el-icon-search"
              @keyup.enter.native="onSearch"
              v-model="searchValue"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-button size="small" type="primary" icon="el-icon-search" @click="onSearch" :disabled="loading"
              >查询</el-button
            >
          </el-col>
        </el-row>
        <el-table
          :data="shopList"
          v-loading="loading"
          ref="selectorTable"
          stripe
          border
          :highlight-current-row="single"
          @row-click="handleRowClick"
          @select="(selection, row) => handleSelect(row)"
          @select-all="handleAllTableSelect"
          :max-height="500"
        >
          <el-table-column type="selection" align="center" width="45" v-if="!this.single"></el-table-column>
          <el-table-column align="center" width="50" v-if="this.single">
            <template slot-scope="scope">
              <el-radio v-model="singleVal" :label="scope.row.shopNo" :disable="scope.row.disabled"></el-radio>
            </template>
          </el-table-column>
          <el-table-column type="index" width="60" align="center" label="序号"></el-table-column>
          <el-table-column
            align="center"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            v-for="(column, index) in tableColumns"
            :key="index"
          >
          </el-table-column>
        </el-table>
        <el-row type="flex" justify="end" style="margin-bottom: 8px">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageNo"
            :page-sizes="[10, 50, 100, 200, 300]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next ,jumper"
            :total="total"
          ></el-pagination>
        </el-row>
      </el-main>
      <el-aside width="200px" class="select-aside">
        <el-header>
          <span style="margin-right: 16px">已选择</span>
          <el-button @click="clearAllSelected">清空</el-button>
        </el-header>
        <div style="padding: 0 1em">
          <el-tag v-for="tag in selected" :key="tag.shopNo" closable type="warning" @close="removeItem(tag)">
            {{ tag.shopName }}
          </el-tag>
        </div>
      </el-aside>
    </el-container>
    <el-footer height="50px" style="margin-top: 8px; text-align: center">
      <el-button type="primary" size="small" @click="onConfirm">确 定</el-button>
      <el-button size="small" @click="onCancel">取 消</el-button>
    </el-footer>
  </el-container>
</template>
<script>
import { defineComponent, ref } from '@vue/composition-api'
import { useShopList, useTableSelect } from '../../composables/useShopList'

export default defineComponent({
  name: 'shop-selector-pc',
  props: {
    value: {
      type: Array,
      default: () => {
        return []
      },
    },
    data: Array,
    single: {
      type: Boolean,
      default: false,
    },
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
  setup(props, { emit }) {
    const { searchValue, pageNo, pageSize, total, loading, shopList, getShopListByPagation } = useShopList(
      props.listFunc
    )

    const {
      singleVal,
      selected,
      selectorTable,
      handleAllTableSelect,
      handleRowClick,
      handleSelect,
      clearAllSelected,
      removeItem,
    } = useTableSelect(shopList, props.single)

    const tableColumns = ref([
      { prop: 'shopName', label: '门店名称', width: 160 },
      { prop: 'shopNo', label: '门店编码', width: 160 },
      { prop: 'shopLocationAddress', label: '定位信息' },
      { prop: 'realShopAddress', label: '门店地址' },
    ])

    function onShow(data) {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!data) {
        selected.value = [...this.value]
      } else {
        selected.value = data
      }
      onSearch()
    }

    function onCancel() {
      emit('cancal')
    }
    function onConfirm() {
      emit('input', selected.value)
      emit('confirm', selected.value)
    }

    function onSearch() {
      getShopListByPagation()
    }
    function handleSizeChange(val) {
      pageNo.value = 1
      pageSize.value = val
      getShopListByPagation()
    }
    function handleCurrentChange(val) {
      pageNo.value = val
      getShopListByPagation()
    }
    function reset() {
      searchValue.value = ''
      pageNo.value = 1
      getShopListByPagation()
    }
    function clear() {
      reset()
    }

    getShopListByPagation()

    return {
      selectorTable,
      loading,
      tableColumns,
      searchValue,
      pageNo,
      pageSize,
      total,

      shopList,

      onShow,
      onSearch,
      handleCurrentChange,
      handleSizeChange,
      clear,

      singleVal,
      selected,
      handleRowClick,
      handleSelect,
      handleAllTableSelect,
      clearAllSelected,
      removeItem,

      onCancel,
      onConfirm,
    }
  },
})
</script>
<style lang="scss" scoped>
.right-aside,
.select-aside {
  border-left: 1px solid #eee;
}

::v-deep span.el-radio__label {
  display: none;
}
</style>
