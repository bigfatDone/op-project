<template>
  <div class="djsInput">
    <el-row class="tag-area">
      <el-col :span="24" class="tags">
        <el-tag
          :class="[{ cursor: list.fullName === '...更多' }, 'tag-item']"
          size="mini"
          type="text"
          v-for="(list, index) in selectedListsMore"
          :key="index"
          @click="openTable(list)"
          >{{ list.fullName }}</el-tag
        >
      </el-col>
      <el-col :span="24">
        <el-button type="primary" size="small" @click="openTable()">
          选择点将师
        </el-button>
      </el-col>
    </el-row>
    <el-dialog
      width="60%"
      title="请选择点将师"
      :visible.sync="dialogTableVisible"
      modal-append-to-body
      :show-close="false"
      :close-on-click-modal="false"
      append-to-body
    >
      <el-form
        v-if="isShowSearch"
        :model="serveForm"
        ref="serveForm"
        :inline="true"
        size="small"
      >
        <el-form-item label="所属事业部:" prop="businessLineId">
          <ht-select
            v-model="serveForm.businessLineId"
            :permission="permission.businessLineId"
            clearable
            style="display: inline-block"
            :options="marketClassify"
            :props="{ key: 'belongMarketClassify', value: 'name' }"
            placeholder="请选择事业线"
          />
        </el-form-item>
        <el-form-item
          label="点将类型:"
          prop="djType"
          class="serveFormStyle"
          v-if="serveForm.businessLineId !== 'OP-CXFZ0'"
        >
          <ht-select
            v-model="serveForm.djType"
            placeholder="全部"
            :permission="permission.djType"
            :options="djTypeSelect"
            :props="{ key: 'key', value: 'name' }"
            :filterable="true"
          />
        </el-form-item>
        <el-form-item
          label="点将师分类:"
          prop="classification"
          class="serveFormStyle"
          v-if="serveForm.businessLineId === 'OP-CXFZ0'"
        >
          <ht-select
            clearable
            v-model="serveForm.classification"
            placeholder="全部"
            :options="classification"
            :props="{ key: 'key', value: 'name' }"
            :filterable="true"
          />
        </el-form-item>
        <el-form-item label="" prop="searchKey" class="serveFormStyle">
          <el-input
            v-model="serveForm.searchKey"
            placeholder="请输入点将师姓名或工号关键词搜索"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button icon="search" @click="search()">搜索</el-button>
        </el-form-item>
      </el-form>
      <el-table
        :data="data"
        ref="djsTable"
        row-key="id"
        border
        v-loading.fullscreen.lock="loading"
        style="width: 100%"
        :max-height="400"
        @select="handleSelect"
        @select-all="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
          :reserve-selection="true"
        />
        <el-table-column type="index" width="50" align="center" label="序号" />
        <el-table-column
          width="100"
          prop="fullName"
          label="姓名"
          align="center"
        >
          <template v-slot="{ row }">
            <el-link @click="operating(row.id)" type="primary">{{
              row.fullName
            }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="sex" label="性别" width="80" align="center">
          <template v-slot="{ row }">
            <div class="cell" v-if="row.sex == 'MALE'">男</div>
            <div class="cell" v-if="row.sex == 'FEMALE'">女</div>
          </template>
        </el-table-column>
        <el-table-column
          prop="jobNumber"
          label="工号"
          width="100"
          align="center"
        />
        <af-table-column label="所属部门" width="300" align="center">
          <template v-slot="{ row }">
            <div
              v-for="(item, index) in formatDeptName(row.deptName)"
              :key="index"
            >
              {{
                item && item.indexOf("/") == -1
                  ? row.businessLineName + "/" + item
                  : item
              }}
            </div></template
          >
        </af-table-column>
        <el-table-column label="点将类型" align="center" width="200">
          <template v-slot="{ row }">
            <div class="cell">{{ djsList[row.djType] }}</div>
          </template>
        </el-table-column>
        <el-table-column label="点将师分类" align="center" width="200">
          <template v-slot="{ row }">
            <div class="cell">
              {{ row.classification | translateclassification }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="是否可点" align="center" width="120">
          <template v-slot="{ row }">
            <div class="cell">
              {{
                row.djsServiceInfoList &&
                row.djsServiceInfoList.length &&
                row.djsServiceInfoList[0].canStartFlow == "1"
                  ? "是"
                  : "否"
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="是否置顶" align="center" width="120">
          <template v-slot="{ row }">
            <div class="cell">
              {{
                row.djsServiceInfoList &&
                row.djsServiceInfoList.length &&
                row.djsServiceInfoList[0].isTop == 1
                  ? "是"
                  : "否"
              }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <el-row type="flex" justify="end">
        <el-pagination
          value-format="yyyy-MM-dd"
          small
          :disabled="loading"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[5, 10, 20, 50, 100, 200, 300]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </el-row>
      <el-row>
        <div class="dialog-footer">
          <el-button @click="cancel()">取消</el-button>
          <el-button @click="confirm()" type="primary">确认</el-button>
        </div>
      </el-row>
    </el-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
import { mapState } from "vuex";
import { getAsspApiParams } from "@/helper";

export default {
  name: "opDjSelect",
  props: {
    isShowSearch: {
      type: Boolean,
      default: false
    },
    query: {
      type: Object,
      default() {
        return {
          businessLineId: "OP-CXFZ0",
          djType: "JTCXMSDJ"
        };
      }
    },
    // 参数是否必填，控制父组件的传参
    required: {
      type: Object,
      default() {
        return {
          businessLineId: true, // 事业部必填
          djType: false // 点将类型不必填
        };
      }
    },
    // 权限
    permission: {
      type: Object,
      default() {
        return {
          businessLineId: "r",
          djType: "w"
        };
      }
    },
    djsIdList: [],
    pageName: null //调用这个组件的页面
  },
  watch: {
    djsIdList: {
      handler(val) {
        if (val.length > 0) {
          this.selectedLists = val.map(val => {
            return {
              id: val.djsId,
              fullName: val.djsName
            };
          });
        }
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    selectedListsMore() {
      let list = [];
      let selectedLists = JSON.parse(JSON.stringify(this.selectedLists));
      if (this.selectedLists.length > 5) {
        list = selectedLists.splice(0, 5);
        list.push({
          fullName: "...更多"
        });
      } else {
        list = this.selectedLists;
      }
      return list;
    }
  },
  data() {
    return {
      dialogTableVisible: false,
      data: [],
      loading: false,
      serveForm: {
        businessLineId: "",
        djType: "",
        searchKey: "",
        classification: this.pageName === "teamManageModalDetails" ? 3 : ""
      },
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      selectedLists: [],
      dicDjTypeList: [],
      djTypeSelect: [],
      djsList: {},
      oldSelectLists: [],
      marketClassify: [],
      classification: [
        {
          name: "集团外部",
          key: 3
        },
        {
          name: "集团内部",
          key: 0
        },
        {
          name: "创新发展",
          key: 2
        },
        {
          name: "终端商场",
          key: 1
        }
      ]
    };
  },
  filters: {
    translateclassification(val) {
      let classification = [
        {
          name: "集团外部",
          key: 3
        },
        {
          name: "集团内部",
          key: 0
        },
        {
          name: "创新发展",
          key: 2
        },
        {
          name: "终端商场",
          key: 1
        }
      ];
      let obj = classification.find(item => item.key === val);
      return obj ? obj["name"] : "";
    }
  },
  created() {
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp1 => {
          this.djsList = resp1;
        });
      });
  },
  methods: {
    formatDeptName(value) {
      return value ? value.split(",") : [];
    },
    initParams() {
      // 初始化，默认读组件传的参数
      Object.keys(this.query).map(key => {
        if (this.query[key]) {
          this.serveForm[key] = this.query[key];
        }
      });
      if (this.serveForm.businessLineId) {
        this.clickClassify(this.serveForm.businessLineId);
      }
    },
    clickClassify(orgBelongMarketClassify) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (this.marketClassify[i].businessLineId == orgBelongMarketClassify) {
          this.djTypeSelect = this.marketClassify[i].djTypeList;
          return;
        }
      }
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search("changePage");
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search("changePage");
    },
    search(type) {
      let pageBean = { pageBean: this.pagination };
      let querys = [];
      Object.keys(this.serveForm).map(key => {
        if (
          this.serveForm[key] !== null &&
          this.serveForm[key] !== undefined &&
          this.serveForm[key] !== ""
        ) {
          // 关键字模糊搜索 名字或者工号
          if (key === "searchKey") {
            ["full_name_", "job_number_"].map(item => {
              querys.push(
                getAsspApiParams(
                  item,
                  this.serveForm.searchKey,
                  "queryStr",
                  "LIKE",
                  "OR"
                )
              );
            });
          } else if (key === "classification") {
            querys.push(
              getAsspApiParams(
                "classification",
                this.serveForm[key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          } else {
            let key1 = key;
            if (key == "businessLineId") key1 = "business_line_id";
            else if (key == "djType") key1 = "dj_type";
            querys.push(
              getAsspApiParams(
                key1,
                this.serveForm[key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          }
        }
      });
      pageBean.querys = querys;
      this.loading = true;
      req
        .post("${portal}/assp/djsInfo/v1/listJson", pageBean)
        .then(response => {
          this.data = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
          this.selectedShow(type);
        })
        .finally(() => {
          setTimeout(() => {
            this.loading = false;
          }, 500);
        });
    },
    // 全选选中/取消
    handleSelectionChange(val) {
      if (val.length > 1) {
        for (let i = 0; i < val.length; i++) {
          let index = this.selectedLists.findIndex(
            list => list.id === val[i].id
          );
          if (index === -1) {
            this.selectedLists.push(val[i]);
          }
        }
      }
      if (val.length === this.selectedLists.length - this.data.length) {
        for (let i = 0; i < this.data.length; i++) {
          let index = this.selectedLists.findIndex(
            list => list.id === this.data[i].id
          );
          if (index !== -1) {
            this.selectedLists.splice(index, 1);
          }
        }
      }
      this.$emit("sentSelectedLists", this.selectedLists);
    },
    // 单个选中取消
    handleSelect(val, row) {
      let index = this.selectedLists.findIndex(list => list.id === row.id);
      if (index !== -1 && this.selectedLists.length > 0) {
        this.selectedLists.splice(index, 1);
      } else {
        this.selectedLists.push(row);
      }
      this.$emit("sentSelectedLists", this.selectedLists);
    },
    cancel() {
      this.$refs.djsTable.clearSelection();
      this.selectedLists = JSON.parse(JSON.stringify(this.oldSelectLists));
      this.$emit("sentSelectedLists", this.oldSelectLists);
      this.dialogTableVisible = false;
    },
    confirm() {
      this.$emit("sentSelectedLists", this.selectedLists);
      this.dialogTableVisible = false;
    },
    openTable(list) {
      if (this.required.businessLineId && !this.query.businessLineId) {
        this.$message.warning("请选择事业部");
        return;
      }
      if (this.required.djType && !this.query.djType) {
        this.$message.warning("请选择点将类型");
        return;
      }
      if ((list && list.fullName === "...更多") || list === undefined) {
        this.dialogTableVisible = true;
        this.initParams();
        this.search();
      }
    },
    // 回显
    selectedShow(type) {
      let _this = this;
      this.$nextTick(() => {
        for (let i = 0; i < this.djsIdList.length; i++) {
          for (let j = 0; j < this.data.length; j++) {
            if (this.djsIdList[i].djsId === this.data[j].id) {
              _this.$refs.djsTable.toggleRowSelection(this.data[j], true);
            }
          }
        }
        if (type !== "changePage") {
          this.oldSelectLists = JSON.parse(JSON.stringify(this.selectedLists));
        }
      });
    },
    removeTag(index) {
      this.selectedLists.splice(index, 1);
      this.$emit("sentSelectedLists", this.selectedLists);
    }
  }
};
</script>
<style scoped lang="scss">
.tag-area {
  width: 300px;
  .tags {
    width: 100%;
    .tag-item {
      margin-right: 4px;
      &.cursor {
        cursor: pointer;
      }
    }
  }
}
.dialog-footer {
  text-align: center;
  margin-top: 25px;
}
::v-deep {
  .el-input__prefix {
    top: 8px;
    .el-tag {
      margin-right: 3px;
    }
  }
  .el-autocomplete {
    width: 385px;
  }
}
</style>
