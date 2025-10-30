<template>
  <el-container class="op-selector" style="background: #fff; width: 100%; border: 1px solid #eee">
    <el-container>
      <el-header style="height: auto">
        <el-row :gutter="10" style="margin: 10px 0">
          <el-col :span="16">
            <el-input
              v-model="searchStr"
              size="small"
              style="width: 100%"
              clearable
              :placeholder="searchPlaceholder"
              prefix-icon="el-icon-search"
              @keyup.enter.native="search"
            ></el-input>
          </el-col>
          <el-col :span="8" style="text-align: right">
            <el-button
              size="small"
              type="primary"
              icon="el-icon-search"
              :disabled="loading"
              @click="search"
              >查询</el-button
            >
            <el-button size="small" :disabled="loading" icon="el-icon-refresh" @click="reset"
              >重置</el-button
            >
            <slot name="rightAction"></slot>
          </el-col>
        </el-row>
        <slot name="search"></slot>
      </el-header>
      <el-main style="padding: 0">
        <!-- TODO: 这里要换成op-table -->
        <el-table
          ref="selectorTable"
          v-loading="loading"
          :data="data"
          stripe
          border
          height="490"
          :highlight-current-row="single"
          :row-key="(row) => row.id + row.departmentId"
          :reserve-selectio="true"
          class="selector-table"
          size="small"
          @row-click="handleRowClick"
          @select="handleTableSelect"
          @select-all="handleAllTableSelect"
        >
          <el-table-column
            v-if="!single"
            type="selection"
            align="center"
            width="45"
          ></el-table-column>
          <el-table-column v-if="single" align="center" width="60">
            <template slot-scope="scope">
              <el-radio v-model="selectedId" :label="scope.row.id" class="form-radio"></el-radio>
            </template>
          </el-table-column>
          <el-table-column type="index" width="60" align="center" label="序号"></el-table-column>
          <el-table-column
            v-for="(column, index) in tableColumns"
            :key="index"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
          >
            <template slot-scope="scope">
              <div v-if="column.type == 'timestamp'" class="cell">
                {{ scope.row[column.prop] | dateformat("YYYY-MM-DD HH:mm:ss") }}
              </div>
              <div v-else class="cell">{{ scope.row[column.prop] }}</div>
            </template>
          </el-table-column>
          <template #empty>
            <slot :params="getQueryFilter" name="empty"></slot>
          </template>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end" style="height: 50px; align-items: center">
          <el-pagination
            small
            :disabled="loading"
            :current-page="pagination.pageNo"
            :page-sizes="[20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            :pager-count="5"
            layout="total, sizes, prev, pager, next"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
    <el-aside width="170px" class="select-aside">
      <el-header class="select-header">
        <span style="font-size: 14px">已选择</span>
      </el-header>
      <div class="select-tree-div">
        <el-tag
          v-for="item of selectedPreview"
          :key="item.id"
          class="item"
          closable
          @close="removeItem(item)"
          >{{ item.previewName }}</el-tag
        >
      </div>
    </el-aside>
  </el-container>
</template>
<script>
import { computed, defineComponent, reactive, ref, nextTick, watch, toRefs } from "vue-demi";

export default defineComponent({
  name: "op-selector",
  props: {
    loading: {
      type: Boolean,
      default: false,
    },
    searchPlaceholder: {
      type: String,
      default: "",
    },
    checkedStatusKey: {
      type: String,
      default: "id",
    },
    tableColumns: {
      type: Array,
      default: () => {
        return [];
      },
    },
    value: {
      type: Array,
      default: () => {
        return [];
      },
    },
    data: Array,
    single: {
      type: Boolean,
      default: false,
    },
    //服务端分页
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNo: 1,
          pageSize: 50,
          total: 0,
        };
      },
    },
    quickSearchProps: {
      type: [String, Array],
      required: true,
    },
    nameConfig: Array,
  },
  setup(props, { emit }) {
    // refs
    const selectorTable = ref(null);

    const { data } = toRefs(props);

    const selectedPreview = computed(() => {
      if (selects.value && selects.value.length > 0) {
        return selects.value.map((item) => {
          // nameConfig是一个数组，用来配置回显时要用哪几个字段拼接
          if (props.nameConfig && Array.isArray(props.nameConfig) && props.nameConfig.length > 0) {
            item.previewName = props.nameConfig.reduce((prev, next) => {
              prev += `${prev ? "-" : ""}${item[next]}`;
              return prev;
            }, "");
          } else {
            item.previewName = item.name;
          }
          return item;
        });
      } else {
        return [];
      }
    });

    // action
    const onShow = (initSelectors) => {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        selects.value = [...props.value];
        syncCheckedStatus();
      } else {
        selects.value = initSelectors;
      }
      reset();
      load();
    };
    const onHide = (sure) => {
      // 在隐藏选择器时，如果点击的是确定按钮，则将当前选中数据更新到外部的v-model对象上
      if (sure) {
        emit("input", selects.value);
      }
    };

    // 搜索
    const searchStr = ref(null);
    let paging = reactive({
      pageNo: 1,
      pageSize: 20,
    });
    const getQueryFilter = computed(() => {
      let queryFilter = {
        querys: {},
        pageNo: paging.pageNo,
        pageSize: paging.pageSize,
      };
      if (
        props.quickSearchProps &&
        props.quickSearchProps.constructor == String &&
        searchStr.value
      ) {
        //有搜索条件时重置分页
        let params = props.quickSearchProps.split(",");
        params.forEach((item) => {
          let query = {
            [item]: searchStr.value,
          };
          queryFilter.querys = Object.assign(queryFilter.querys, query);
        });
      }
      return queryFilter;
    });
    function load() {
      const params = getQueryFilter.value;
      emit("load", params);
    }
    const search = () => {
      paging.pageNo = 1;
      load();
    };
    const handleSizeChange = (size) => {
      paging.pageSize = size;
      load();
    };
    const handleCurrentChange = (currentPage) => {
      paging.pageNo = currentPage;
      load();
    };
    const reset = () => {
      searchStr.value = null;
      paging.pageNo = 1;
      emit("reset", getQueryFilter.value);
    };

    // 选择
    const selectedId = ref(null);
    const selects = ref([]);

    // 根据当前的multipleSelection得到对应选中的pkId
    const curSelectedRowIds = computed(() => {
      if (selects.value && selects.value.length > 0) {
        return selects.value.map((item) => item[props.checkedStatusKey]);
      } else {
        return [];
      }
    });

    const handleRowClick = (row) => {
      if (props.single) {
        selects.value = [row];
        selectedId.value = row.id;
      } else {
        if (!selectorTable.value || !selectorTable.value.selection) {
          throw "未获取到数据列表，无法选择数据。";
        }
        let _tag = true;
        selectorTable.value.selection.forEach((m) => {
          if (m === row) {
            // 已选中该行时，取消选中状态
            selectorTable.value.toggleRowSelection(row, false);
            _tag = false;
          }
        });
        // 非取消选中情况下，将当前行设置为选中状态
        _tag && selectorTable.value.toggleRowSelection(row);
        // 如选中列表已存在则是反选，需要主动移除此项
        const index = selects.value.findIndex((item) => item.id === row.id);
        if (index !== -1) {
          selects.value.splice(index, 1);
        } else {
          selects.value.push(row);
        }
      }
    };
    const handleAllTableSelect = (val) => {
      const currentTableData = data.value
      // selects是所有分页的选择数据，currentTableData是当前分页的数据，
      if (val.length === currentTableData.length) {
        // 当val的长度等于当前分页的数据长度时，说明当前分页的数据全部选中
        // 此时需要将所有分页的数据都选中
        selects.value = [...selects.value, ...currentTableData]
        // 去重
        selects.value = selects.value.filter((item, index, self) => {
          return self.findIndex((n) => n.id === item.id) === index
        })
      } else {
        // 当val的长度不等于当前分页的数据长度时，说明当前分页的数据没有全部选中
        // 此时需要将所有分页的数据都取消选中
        selects.value = selects.value.filter((item) => {
          return currentTableData.findIndex((n) => n.id === item.id) === -1
        })
      }
    }
    const handleTableSelect = (selection, val) => {
      const index = selects.value.findIndex((item) => item.id === val.id);
      if (index !== -1) {
        selects.value.splice(index, 1);
      } else {
        selects.value.push(val);
      }
    };
    const removeItem = (item) => {
      selects.value.remove(item);
      syncCheckedStatus();
    };

    // 同步已选数据在Table中的选中状态
    function syncCheckedStatus() {
      selectedId.value = null;
      if (props.single) {
        selects.value.length === 1 && (selectedId.value = selects.value[0].id);
      } else {
        if (!selectorTable.value || !selectorTable.value.selection) {
          throw "未获取到数据列表，无法选择数据。";
        }
        selectorTable.value.clearSelection();
        selects.value.length > 0 &&
          nextTick(() => {
            data.value.some((n) => {
              if (curSelectedRowIds.value.indexOf(n[props.checkedStatusKey]) > -1) {
                selectorTable.value.toggleRowSelection(n, true);
              }
            });
          });
      }
    }

    // watch
    watch(
      () => data.value,
      (newVal) => {
        if (newVal && newVal.length > 0) {
          syncCheckedStatus();
        }
      }
    );

    return {
      selectorTable,

      searchStr,
      getQueryFilter,
      paging,
      search,
      reset,
      handleCurrentChange,
      handleSizeChange,

      selectedId,
      selects,
      selectedPreview,
      curSelectedRowIds,
      onHide,
      onShow,
      handleRowClick,
      handleTableSelect,
      handleAllTableSelect,
      removeItem,
    };
  },
});
</script>
<style lang="postcss" scoped>
.op-selector {
  .selector-table {
    width: 100%;
  }

  .select-aside {
    border-left: 1px solid #eee;
  }

  .select-header {
    border-bottom: 1px solid #eee;
    height: 52px !important;
  }

  .select-header > span {
    padding: 10px 0;
    line-height: 53px;
  }

  .select-tree-div {
    height: 500px;
    overflow-y: auto;
    .item {
      margin-top: 6px;
      margin-left: 4px;
    }
  }

  >>> .el-footer {
    padding: 10px 20px;
    overflow: hidden;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    -ms-flex-negative: 0;
    flex-shrink: 0;
  }

  >>> .el-tree__empty-text {
    font-size: 13px;
  }

  >>> .el-pagination__sizes {
    margin-top: -2px;
  }

  >>> span.el-radio__label {
    display: none;
  }

  .pagination-class >>> {
    padding: 10px;
  }

  .pagination-class >>> .el-pagination__total {
    margin-right: 5px;
  }

  .pagination-class >>> .el-pagination__sizes {
    margin-right: 5px;
  }

  .pagination-class >>> .el-pagination__jump {
    margin-left: 10px;
  }

  .form-radio {
    ::v-deep .el-radio__label {
      display: none !important;
    }
  }
}
</style>
