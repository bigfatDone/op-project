<template>
  <div class="market-select">
    <div @click="showDialog">
      <div class="el-input el-input--mini" :class="{ 'is-disabled': disabled }">
        <div class="el-input__inner">
          <template v-if="currentVal.length">
            <el-tag
              v-for="(item, index) in currentVal"
              :key="item.id"
              style="margin-right: 5px"
              size="mini"
              closable
              class="mr-5 tag"
              @close="removeSelected(item, index)"
            >
              {{ item.name }}
            </el-tag>
          </template>
          <template v-else>
            <div style="color: #c0c4cc">{{ placeholder }}</div>
          </template>
        </div>
      </div>
    </div>

    <!-- 弹出层 -->
    <el-dialog :title="title" append-to-body :visible.sync="visible" width="1200px" top="8vh">
      <el-container>
        <el-main class="market-select-chooseArea">
          <div class="market-select-chooseArea__search">
            <el-form v-if="searchConfig" ref="form" :label-width="searchConfig.labelWidth" :label-position="searchConfig.align">
              <el-row>
                <el-col v-for="formItem in searchConfig.formItem" :key="formItem.key" :span="formItem.span">
                  <el-form-item :label="formItem.label" :label-width="formItem.labelWidth">
                    <el-input v-if="formItem.type == 'input'" v-model="formItem.value" :placeholder="formItem.placeholder"></el-input>
                    <el-select
                      v-else-if="formItem.type === 'select'"
                      v-model="formItem.value"
                      :disabled="formItem.disabled"
                      :clearable="formItem.clearable"
                      :multiple="formItem.multiple"
                      :filterable="formItem.filterable"
                    >
                      <el-option v-for="o in formItem.options" :key="o.value" :label="o.label" :value="o.value" :disabled="o.disabled"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="5">
                  <el-form-item>
                    <el-button type="primary" @click="onSearch">搜索</el-button>
                    <el-button @click="onSearch('clear')">重置</el-button>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
          <el-table
            v-if="visible"
            ref="multipleTable"
            v-loading="loading"
            border
            :data="tableData"
            row-key="id"
            :height="height"
            @row-click="rowClick"
            @selection-change="handleSelectionChange"
            @current-change="handleCurrent"
          >
            <el-table-column v-if="multiple" type="selection" width="55" :reserve-selection="true"></el-table-column>
            <el-table-column v-else label="" width="55">
              <template scope="scope">
                <el-radio v-model="singleValue.id" :label="scope.row.id" style="padding-left: 10px; margin-right: -25px">&nbsp;</el-radio>
              </template>
            </el-table-column>
            <el-table-column v-for="item in tableHead" :key="item.id" :label="item.label" align="center" :min-width="item.width">
              <template slot-scope="scope">{{ scope.row[item.value] }}</template>
            </el-table-column>
          </el-table>
          <el-pagination
            :current-page.sync="params.pageNo"
            :page-sizes="[10, 20, 30, 40]"
            :page-size.sync="params.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            class="market-select-chooseArea__pagination"
            @current-change="getMarketUser(params)"
            @size-change="getMarketUser(params)"
          ></el-pagination>
        </el-main>
        <el-aside v-if="multiple" width="250px" class="market-select-choosed">
          <el-card class="box-card">
            <div slot="header" class="clearfix">
              <span>已选择</span>
            </div>
            <div :style="`height:${height - 24}px;overflow: auto;`">
              <div v-for="(item, index) in selected" :key="item.id">
                <el-tag size="medium" closable class="market-select-choosed__tag" @close="removeDialogSelected(item, index)">
                  {{ item.name }}
                </el-tag>
              </div>
            </div>
          </el-card>
        </el-aside>
      </el-container>
      <el-footer class="market-select-button">
        <el-button @click="close">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </el-footer>
    </el-dialog>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, nextTick } from 'vue-demi'
import { getMarketUserData, variablesAndMethodsCollect } from '../hooks/useMarketSelect'
import useModal from '@/hooks/useModal'
import props from '../props'
export default defineComponent({
  name: 'OpMarketSelect',
  props: { ...props },
  setup(props, { emit }) {
    const height = ref(500)

    const { loading, tableData, total, getMarketUser, initParams, onSearch, params } = getMarketUserData(props)

    const {
      visible,
      currentVal,
      selected,
      singleValue,
      searchConfig,
      removeSelected,
      multipleTable,

      rowClick,
      removeDialogSelected,
      handleCurrent,
      handleSelectionChange,
      close,
      submit
    } = variablesAndMethodsCollect(emit, props)

    onMounted(() => {
      currentVal.value = props.value
    })

    /**
     * methods
     */
    const showDialog = () => {
      visible.value = true
      initParams()
      getMarketUser(params.value)

      nextTick(() => {
        if (props.value && props.value.length > 0) {
          multipleTable.value.selection.push(...props.value)
          selected.value = props.value
          if (!props.multiple) {
            singleValue.value = props.value && props.value.length && props.value[0]
          }
        }
      })
      searchConfig.value = { ...props.defaultSearchConfig }
    }

    return {
      multipleTable,
      height,
      loading,
      tableData,
      total,
      visible,
      currentVal,
      searchConfig,
      params,
      selected,
      singleValue,

      getMarketUser,
      removeSelected,
      showDialog,
      onSearch,
      rowClick,
      removeDialogSelected,
      handleCurrent,
      handleSelectionChange,
      close,
      submit,
      initParams
    }
  }
})
</script>
<style lang="postcss" scoped>
.market-select {
  &-chooseArea {
    height: auto;
    padding: 0;
    padding-right: 10px;
    &__pagination {
      text-align: right;
      margin-top: 20px;
    }
    &__search {
      margin-bottom: 10px;
    }
  }
  &-choosed {
    &__tag {
      margin-bottom: 5px;
    }
  }
  &-button {
    text-align: center;
    padding-top: 10px;
  }
}
</style>
