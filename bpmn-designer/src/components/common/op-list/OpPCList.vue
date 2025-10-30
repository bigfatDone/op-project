<template>
  <el-container style=" height: calc(100vh - 80px);width: 100%;">
    <template v-if="isPC">
      <el-main>
        <op-table :data="data">
          <template v-for="column in columnHeader">
            <op-column
              v-if="column.type!=='action'"
              :key="column.key"
              :type="column.type"
              :width="column.width"
              :label="column.name"
              :template="column.template"
              :sortable="column.sortable"
              :tooltipTemplate="column.tooltipTemplate"
              :prop="column.key"
              :showTooltip="column.showTooltip"
            ></op-column>
            <op-column :key="column.key" :label="column.name" fixed="right" :width="column.width" v-else>
              <template slot-scope="scope">
                <el-button
                  v-for="(btn, idx) in column.buttons"
                  :key="idx"
                  type="text"
                  @click="btn.click(scope.row)"
                >{{ btn.name }}</el-button>
              </template>
            </op-column>
          </template>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
          :current-page="pagination.pageNo"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next,jumper"
          :total="pagination.total"
        ></el-pagination>
      </el-footer>
    </template>
    <scroller
      noDataText="没有更多数据了"
      ref="my_scroller"
      style="background-color: #FFFFFF;"
      :on-refresh="refresh"
      :on-infinite="infinite" v-else>
      <el-card v-for="item in data" :key="item.id">
        <template #header>
          <slot name="title" v-bind:row="item"/>
        </template>
        <div @click="onDetail(item)">
          <slot name="descriptions" v-bind:row="item"/>
        </div>
      </el-card>
    </scroller>
  </el-container>
</template>

<script>
import { OpColumn, OpTable } from '@/components/TableWrap';
import Vue from 'vue';
import VueScroller from 'vue-scroller';
Vue.use(VueScroller);
export default {
  name: "OpPCList",
  components: {
    OpColumn,
    OpTable
  },
  props: {
    data: {
      type: Array,
      default: () => []
    },
    columnHeader: {
      type: Array,
      default: () => []
    },
    noPage: {
      type: Boolean,
      default: false
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNo: 1,
          pageSize: 10,
          total: 0,
          pageSizes:　[10, 50, 100]
        }
      }
    },
  },
  computed: {
    isPC() {
      return document.body.clientWidth>1024;
    }
  },
  methods: {
    onDetail(item) {
      this.$emit('on-detail', item)
    },
    handleCurrentChange(pageNo) {
      this.$emit('load', {
        pageNo
      })
    },
    handleSizeChange(pageSize) {
      this.$emit('load', {
        pageSize
      })
    },
    refresh(done) {
      if (this.noPage) done()
      this.$emit('refresh', () => done())
    },
    infinite(done) {
      if (this.noPage) done()
      this.$emit('infinite', () => done())
    },
  }
}
</script>

<style scoped>
::v-deep .el-container {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
::v-deep .el-main{
  margin: 0;
  padding: 0 20px;
  box-sizing: border-box;
}
::v-deep .el-pagination {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 100%;
}
::v-deep .el-card__header {
  justify-content: space-between;
  display: flex;
  font-size: 14px;
}
::v-deep .el-descriptions-item__content {
  text-align: right !important;
  display: inline-block;
}
::v-deep .el-card{
  margin-bottom: 10px;
}
</style>
