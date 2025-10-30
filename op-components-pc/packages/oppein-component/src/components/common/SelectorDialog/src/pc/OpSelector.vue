<template>
  <div style="background: #fff; width: 100%; border: 1px solid #eee">
    <el-row>
      <el-col :span="20">
        <el-row :gutter="10" style="margin: 10px 0">
          <el-col :span="7">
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
          <el-col :span="6">
            <slot name="search">
              <div>&nbsp;</div>
            </slot>
          </el-col>
          <el-col :span="11" style="text-align: right">
            <el-button size="small" type="primary" icon="el-icon-search" :disabled="loading" @click="search">查询</el-button>
            <el-button size="small" :disabled="loading" icon="el-icon-refresh" @click="reset">重置</el-button>
            <slot name="rightAction" :params="getQueryFilter"></slot>
          </el-col>
        </el-row>
        <el-row>
          <el-table
            ref="selectorTable"
            v-loading="loading"
            :data="data"
            stripe
            border
            height="450"
            :highlight-current-row="single"
            :reserve-selection="true"
            class="selector-table"
            size="small"
            @row-click="handleRowClick"
            @select="handleTableSelect"
            @select-all="handleAllTableSelect"
          >
            <el-table-column v-if="!single" type="selection" align="center" width="45"></el-table-column>
            <el-table-column v-if="single" align="center" width="60">
              <template slot-scope="scope">
                <el-radio v-model="selectedId" :label="scope.row[checkedStatusKey]" class="form-radio"></el-radio>
              </template>
            </el-table-column>
            <el-table-column type="index" width="60" align="center" label="序号"></el-table-column>
            <el-table-column
              v-for="(column, index) in tableColumns"
              :key="index"
              :prop="column.prop"
              :label="column.label"
              :width="column.width"
              show-overflow-tooltip
              :formatter="($row, $column) => formatter($row, $column, column)"
            >
              <!-- <template slot-scope="scope">
                <div v-if="column.type == 'timestamp'" class="cell">
                  {{ scope.row[column.prop] | dateformat('YYYY-MM-DD HH:mm:ss') }}
                </div>
                <div v-else class="cell">{{ scope.row[column.prop] }}</div>
              </template> -->
            </el-table-column>
            <template #empty>
              <slot :params="getQueryFilter" name="empty"></slot>
            </template>
          </el-table>
        </el-row>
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
      </el-col>
      <!-- 搜索 -->

      <!-- 已选择 -->
      <el-col :span="4">
        <el-row class="select-aside">
          <el-col :span="24" class="select-header">
            <span>已选择</span>
          </el-col>
          <el-col :span="24">
            <div class="select-tree-div">
              <el-tag v-for="item of selectedPreview" :key="item[checkedStatusKey]" style="margin: 2px 0" class="item" closable @close="removeItem(item)">
                {{ item.previewName }}
              </el-tag>
            </div>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { computed, defineComponent, reactive, ref, nextTick, watch, toRefs } from 'vue-demi'
import { dataFilter } from '@/filters/date'

export default defineComponent({
  name: 'CommonSelector',
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    searchPlaceholder: {
      type: String,
      default: ''
    },
    checkedStatusKey: {
      type: String,
      default: 'id'
    },
    tableColumns: {
      type: Array,
      default: () => {
        return []
      }
    },
    value: {
      type: Array,
      default: () => {
        return []
      }
    },
    data: Array,
    single: {
      type: Boolean,
      default: false
    },
    //服务端分页
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNo: 1,
          pageSize: 50,
          total: 0
        }
      }
    },
    quickSearchProps: {
      type: [String, Array],
      required: true
    },
    nameConfig: Array
  },
  setup(props, { emit }) {
    // refs
    const selectorTable = ref(null)

    const { data } = toRefs(props)

    const formatter = (row, column, config) => {
      if (config.type === 'timestamp' && row[column.property]) {
        return dataFilter(row[column.property], 'YYYY-MM-DD HH:mm:ss')
      }
      return row[column.property]
    }

    const selectedPreview = computed(() => {
      if (selects.value && selects.value.length > 0) {
        return selects.value.map((item) => {
          // nameConfig是一个数组，用来配置回显时要用哪几个字段拼接
          if (props.nameConfig && Array.isArray(props.nameConfig) && props.nameConfig.length > 0) {
            item.previewName = props.nameConfig.reduce((prev, next) => {
              prev += `${prev ? '-' : ''}${item[next]}`
              return prev
            }, '')
          } else {
            item.previewName = item.name
          }
          return item
        })
      } else {
        return []
      }
    })

    // action
    const onShow = (initSelectors) => {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        selects.value = [...props.value]
        syncCheckedStatus()
      } else {
        selects.value = initSelectors
      }
      reset()
    }
    const onHide = (sure) => {
      // 在隐藏选择器时，如果点击的是确定按钮，则将当前选中数据更新到外部的v-model对象上
      if (sure) {
        emit('input', selects.value)
      }
    }

    // 搜索
    const searchStr = ref(null)
    let paging = ref({
      pageNo: 1,
      pageSize: 20
    })
    const cachePaging = { ...paging.value }
    const getQueryFilter = computed(() => {
      let queryFilter = {
        querys: {},
        ...paging.value
      }
      if (props.quickSearchProps && props.quickSearchProps.constructor == String && searchStr.value) {
        //有搜索条件时重置分页
        let params = props.quickSearchProps.split(',')
        params.forEach((item) => {
          let query = {
            [item]: searchStr.value
          }
          queryFilter.querys = Object.assign(queryFilter.querys, query)
        })
      }
      return queryFilter
    })
    function load() {
      emit('load', getQueryFilter.value)
    }
    const search = () => {
      paging.value = { ...cachePaging }
      paging.value.pageNo = 1
      load()
    }
    const handleSizeChange = (size) => {
      paging.value.pageSize = size
      load()
    }
    const handleCurrentChange = (currentPage) => {
      paging.value.pageNo = currentPage
      load()
    }
    const reset = () => {
      searchStr.value = null
      paging.value.pageNo = 1
      emit('reset', getQueryFilter.value)
    }

    // 选择
    const selectedId = ref(null)
    const selects = ref([])

    // 根据当前的multipleSelection得到对应选中的pkId
    const curSelectedRowIds = computed(() => {
      if (selects.value && selects.value.length > 0) {
        return selects.value.map((item) => item[props.checkedStatusKey])
      } else {
        return []
      }
    })

    const handleRowClick = (row) => {
      if (props.single) {
        selects.value = [row]
        selectedId.value = row[props.checkedStatusKey]
      } else {
        if (!selectorTable.value || !selectorTable.value.selection) {
          throw '未获取到数据列表，无法选择数据。'
        }
        let _tag = true
        selectorTable.value.selection.forEach((m) => {
          if (m === row) {
            // 已选中该行时，取消选中状态
            selectorTable.value.toggleRowSelection(row, false)
            _tag = false
          }
        })
        // 非取消选中情况下，将当前行设置为选中状态
        _tag && selectorTable.value.toggleRowSelection(row)
        // 如选中列表已存在则是反选，需要主动移除此项
        const index = selects.value.findIndex((item) => item[props.checkedStatusKey] === row[props.checkedStatusKey])
        if (index !== -1) {
          selects.value.splice(index, 1)
        } else {
          selects.value.push(row)
        }
      }
    }
    const handleTableSelect = (selection, val) => {
      const index = selects.value.findIndex((item) => item[props.checkedStatusKey] === val[props.checkedStatusKey])
      if (index !== -1) {
        selects.value.splice(index, 1)
      } else {
        selects.value.push(val)
      }
    }
    const handleAllTableSelect = (val) => {
      const currentTableData = data.value
      // selects是所有分页的选择数据，currentTableData是当前分页的数据，
      if (val.length === currentTableData.length) {
        // 当val的长度等于当前分页的数据长度时，说明当前分页的数据全部选中
        // 此时需要将所有分页的数据都选中
        selects.value = [...selects.value, ...currentTableData]
        // 去重
        selects.value = selects.value.filter((item, index, self) => {
          return self.findIndex((n) => n[props.checkedStatusKey] === item[props.checkedStatusKey]) === index
        })
      } else {
        // 当val的长度不等于当前分页的数据长度时，说明当前分页的数据没有全部选中
        // 此时需要将所有分页的数据都取消选中
        selects.value = selects.value.filter((item) => {
          return currentTableData.findIndex((n) => n[props.checkedStatusKey] === item[props.checkedStatusKey]) === -1
        })
      }
    }
    const removeItem = (item) => {
      selects.value.remove(item)
      syncCheckedStatus()
    }

    // 同步已选数据在Table中的选中状态
    function syncCheckedStatus() {
      selectedId.value = null
      if (props.single) {
        selects.value.length === 1 && (selectedId.value = selects.value[0][props.checkedStatusKey])
      } else {
        if (!selectorTable.value || !selectorTable.value.selection) {
          throw '未获取到数据列表，无法选择数据。'
        }
        selectorTable.value.clearSelection()
        selects.value.length > 0 &&
          nextTick(() => {
            data.value.some((n) => {
              if (curSelectedRowIds.value.indexOf(n[props.checkedStatusKey]) > -1) {
                selectorTable.value.toggleRowSelection(n, true)
              }
            })
          })
      }
    }

    // watch
    watch(
      () => data.value,
      (newVal) => {
        if (newVal && newVal.length > 0) {
          syncCheckedStatus()
        }
      }
    )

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
      formatter
    }
  }
})
</script>
<style lang="postcss" scoped>
.select-aside {
  border-left: 1px solid #eee;
  border-bottom: 1px solid #eee;
  text-align: center;
}
.select-header {
  border-bottom: 1px solid #eee;
  height: 52px !important;
  line-height: 52px !important;
  span {
    font-size: 14px;
    font-weight: 500;
  }
}
.select-tree-div {
  padding: 8px;
  height: 432px;
  overflow-y: auto;
}

.form-radio {
  ::v-deep .el-radio__label {
    display: none !important;
  }
}
</style>
