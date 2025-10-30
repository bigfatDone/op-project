<template>
  <el-container>
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main>
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="标题">
            <el-input v-model="querys[0].value" placeholder="标题"></el-input>
          </el-form-item>
          <el-form-item label="是否已读">
            <el-select v-model="querys[1].value" placeholder="全部">
              <el-option value="1" label="未读"></el-option>
              <el-option value="2" label="已读"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="发送时间">
            <el-date-picker
              v-model="dateStr"
              type="daterange"
              value-format="yyyy-MM-dd"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width:200px"
            ></el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-button
              style="margin-left: 20px"
              size="small"
              type="primary"
              icon="el-icon-search"
              @click="search('find')"
              >查询</el-button
            >
            <el-button @click="setRead">标志为已读</el-button>
            <ht-delete-button
              style="margin-left: 20px"
              url="${portal}/innermsg/messageReceiver/v1/remove"
              :htTable="$refs.tableRef"
              @after-delete="search()"
              >删除</ht-delete-button
            >
          </el-form-item>
        </el-form>
        <el-table
          :data="rows"
          ref="tableRef"
          stripe
          :max-height="maxHeight"
          border
          style="width: 100%"
          header-cell-class-name="todo-header-row"
          row-class-name="todo-row"
          size="medium"
          v-loading.fullscreen.lock="fullscreenLoading"
          @selection-change="handleChecked"
        >
          <el-table-column
            type="selection"
            sortable
            width="50"
          ></el-table-column>
          <el-table-column
            type="index"
            sortable
            width="50"
            label="序号"
          ></el-table-column>
          <el-table-column
            prop="owner"
            label="发送者"
            align="center"
          ></el-table-column>
          <el-table-column
            prop="subject"
            label="标题"
            align="center"
          ></el-table-column>
          <el-table-column
            prop="createTime"
            label="发送时间"
            align="center"
          ></el-table-column>
          <el-table-column prop="receiveTime" label="阅读时间" align="center">
            <template slot-scope="scope">
              <span v-if="scope.row.receiveTime">{{
                scope.row.receiveTime
              }}</span>
              <span v-else>未读</span>
            </template>
          </el-table-column>
          <el-table-column prop label="操作" align="center" width="290">
            <template slot-scope="scope">
              <el-button
                @click="operating(scope.row.id)"
                size="small"
                icon="el-icon-tickets"
                plain
                >{{ $t("common.detail") }}</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="45px">
        <el-row type="flex" justify="end">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 30, 40]"
            :page-size="10"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>

    <el-dialog
      width="50%"
      title="消息详情"
      :visible.sync="dialogVisible"
      :before-close="closeDialog"
    >
      <el-form label-width="120px">
        <el-form-item label="主题"> {{ detail.subject }} </el-form-item>
        <el-form-item label="发信人"> {{ detail.owner }} </el-form-item>
        <el-form-item label="发信时间"> {{ detail.createTime }} </el-form-item>
        <el-form-item label="发信内容">
          <div v-html="detail.content"></div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="closeDialog">关 闭</el-button>
      </div>
    </el-dialog>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  name: "approvalItemList",
  components: {},
  data() {
    return {
      maxHeight: 400,
      queryStr: "",
      fullscreenLoading: true,
      dialogVisible: false,
      checkBoxData: [],
      dateStr: [],
      rows: [],
      detail: {},
      querys: [
        {
          property: "subject",
          value: "",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "receiveTime",
          value: "",
          operation: "EQUAL",
          relation: "AND"
        }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        showTotal: true
      }
    };
  },
  computed: mapState({}),
  methods: {
    initHeight() {
      setTimeout(() => {
        if (window.innerHeight) {
          this.maxHeight = window.innerHeight;
        } else if (document.body && document.body.clientHeight) {
          this.maxHeight = document.body.clientHeight;
        }
        this.maxHeight = this.maxHeight - (window !== top ? 125 : 250)
      });
    },
    setRead() {
      // this.$refs.tableRef.selection
      let ids = [];
      for (let item of this.$refs.tableRef.selection) {
        ids.push(item.id);
      }
      ids = ids.join(",");
      if (ids) {
        this.$http
          .get("${portal}/innermsg/messageReceiver/v1/setRead?ids=" + ids)
          .then(res => {
            this.search();
          });
      } else {
        this.$message.warning("请选择");
      }
    },
    showDialog(id) {
      this.dialogVisible = true;
      this.$http
        .get("${portal}/innermsg/messageReceiver/v1/get?id=" + id)
        .then(res => {
          this.detail = res.data;
        });
    },
    closeDialog() {
      this.dialogVisible = false;
      this.search();
    },
    handleChecked(value) {
      this.checkBoxData = value;
    },
    //Loading 加载中
    openFullScreen() {
      this.fullscreenLoading = true;
    },
    // 查询
    search(str) {
      let propQuerys = [];
      let params = { pageBean: this.pagination, querys: propQuerys };
      this.querys.forEach(item => {
        if (item.value) {
          propQuerys.push(item);
        }
      });

      if (this.dateStr && this.dateStr.length == 2) {
        let dateStrArr = [
          {
            property: "beginCreateTime",
            value: this.dateStr[0],
            operation: "LESS",
            group: "datetime",
            relation: "AND"
          },
          {
            property: "endCreateTime",
            value: this.dateStr[1],
            operation: "GREAT",
            group: "datetime",
            relation: "AND"
          }
        ];
        params.querys = params.querys.concat(dateStrArr);
      }

      this.openFullScreen();

      this.$http
        .post("${portal}/innermsg/messageReceiver/v1/list", params)
        .then(res => {
          this.rows = res.data.rows;
          this.pagination.page = res.data.page;
          this.pagination.pageSize = res.data.pageSize;
          this.pagination.total = res.data.total;
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.queryStr = "";
      this.search("find");
    },
    operating(id) {
      this.showDialog(id);
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page;
      this.search();
    }
  },
  created() {
    this.search();
    this.initHeight();
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.todo-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.todo-row {
  font-size: 13px;
  color: #000;
}

.el-container {
  background-color: #fff;
}

.el-row {
  margin-bottom: 20px;
}

.el-header {
  border-bottom: 1.5px solid #ededed;
}

.todo-subject {
  cursor: pointer;
}

.todo-subject {
  color: #2761ff;
}

.el-dropdown {
  vertical-align: top;
}

.el-dropdown + .el-dropdown {
  margin-left: 15px;
}

.el-icon-arrow-down {
  font-size: 12px;
}
</style>
