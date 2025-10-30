<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="所属事业部">
            <ht-select
              v-model="businessLineId"
              :permission="businessLineIdPermission"
              :options="marketClassify"
              @change="clickClassify"
              :props="{ key: 'businessLineId', value: 'businessLine' }"
              placeholder="全部"
              :filterable="true"
              :clearable="isSuperAdmin || isDjDataAdmin"
            />
          </el-form-item>
          <el-form-item label="点将类型">
            <ht-select
              v-model="djType"
              style="width:150px;"
              :permission="pointWillTypePermission"
              :options="djTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              :filterable="true"
              placeholder="全部"
              :clearable="!isDepartmentAdmin"
            />
          </el-form-item>
          <el-form-item label="计费类型">
            <ht-select
              v-model="queryChargeType"
              clearable
              style="display: inline-block; width: 120px"
              :options="[
                { value: '按项目', key: '1' },
                { value: '按服务天数', key: '2' },
                { value: '㎡', key: '3' }
              ]"
              placeholder="全部"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              clearable
              placeholder="请输入服务牌价关键词"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left:0"
              @click="search(true)"
              >搜索</el-button
            >
          </el-form-item>
          <el-form-item>
            <el-button
              v-if="hasPermission('serviceItemsListAdd')"
              type="primary"
              size="small"
              @click="addServiceItem"
              icon="el-icon-plus"
              >新增服务牌价</el-button
            >
          </el-form-item>
        </el-form>
      </el-header>
      <el-main>
        <el-table
          :data="data"
          border
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <af-table-column prop="id" label="服务牌价ID" />
          <af-table-column prop="serviceItemName" label="服务牌价名称" />
          <el-table-column label="计费类型" prop="chargeType" width="180">
            <template v-slot="{ row }">
              <div class="cell" v-if="row.chargeType == '1'">按项目</div>
              <div class="cell" v-else-if="row.chargeType == '2'">
                按服务天数
              </div>
              <div class="cell" v-else>㎡</div>
            </template>
          </el-table-column>
          <el-table-column
            width="150"
            prop="businessOnlineName"
            label="所属事业部"
          />
          <af-table-column label="点将类型" prop="djType">
            <template v-slot="{ row }">
              <div class="cell">{{ djsList[row.djType] }}</div>
            </template>
          </af-table-column>
          <af-table-column prop="sn" label="排序" />
          <el-table-column width="180" label="操作">
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('serviceItemsListEdit')"
                type="success"
                size="small"
                @click="editData(row)"
                icon="el-icon-edit"
                plain
                >编辑</el-button
              >
              <el-popconfirm
                v-if="
                  row.canDelete == 0 && hasPermission('serviceItemsListDelete')
                "
                @confirm="deleteConfirm(row.id)"
                title="删除后不可恢复，请确认是否继续删除?"
                confirmButtonText="确认"
                cancelButtonText="取消"
              >
                <el-button
                  style="margin-left: 10px;"
                  slot="reference"
                  type="primary"
                  size="small"
                  icon="el-icon-delete"
                  plain
                  >删除</el-button
                >
              </el-popconfirm>
              <el-popconfirm
                v-else-if="hasPermission('serviceItemsListDelete')"
                title="当前服务牌价被点将师使用中，不能删除！"
                cancelButtonText=""
                confirmButtonText="我知道了"
              >
                <el-button
                  style="margin-left: 10px;"
                  slot="reference"
                  type="primary"
                  size="small"
                  icon="el-icon-delete"
                  plain
                  >删除</el-button
                >
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>

    <el-dialog
      width="50%"
      title="服务牌价"
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :before-close="clearServiceItem"
    >
      <el-form
        :model="serviceItem"
        label-width="120px"
        data-vv-scope="serviceItemForm"
      >
        <el-form-item label="服务牌价名称">
          <ht-input
            v-model="serviceItem.serviceItemName"
            :validate="{ required: true }"
            placeholder="请输入服务牌价名称"
          ></ht-input>
        </el-form-item>
        <el-form-item label="计费类型">
          <ht-radio
            v-model="serviceItem.chargeType"
            :validate="{ required: true }"
            placeholder="请选择计费类型"
            :options="[
              { key: '1', value: '按项目' },
              { key: '2', value: '按服务天数' },
              { key: '3', value: '㎡' }
            ]"
          />
        </el-form-item>
        <el-form-item label="所属事业部">
          <UCSelectBusinessLine
            :permission="businessLineIdPermission"
            v-model="serviceItem.businessOnlineId"
            :marketClassify="marketClassify"
            @select="selectBusinessOnline"
          ></UCSelectBusinessLine>
        </el-form-item>
        <el-form-item label="点将类型">
          <HtSelectDic
            :permission="pointWillTypePermission"
            v-model="serviceItem.djType"
            dickey="djlx"
            placeholder="请选择点将类型"
            :validate="{ required: true }"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number
            v-model="serviceItem.sn"
            :min="0"
            label="请输入排序值"
          ></el-input-number>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="clearServiceItem">取 消</el-button>
        <el-button type="primary" @click="save">确 定</el-button>
      </div>
    </el-dialog>
    <service-edit-dialog
      ref="serviceDialog"
      @handleItem="handleItem"
      :businessLineList="marketClassify"
      :djsList="{ djsList }"
    ></service-edit-dialog>
  </div>
</template>

<script>
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCSelectBusinessLine from "@/components/dialog/UCSelectBusinessLine.vue";
import CurrentUser from "@/currentUser.js";
import deepmerge from "deepmerge";
import ServiceEditDialog from "./ServiceEditDialog.vue";
import Permission from "@/mixins/permission.js";
export default {
  name: "ServiceItemsList",
  mixins: [Permission],
  components: { HtSelectDic, UCSelectBusinessLine, ServiceEditDialog },
  data() {
    return {
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      loading: false,
      businessLineId: "",
      serviceItemId: "",
      djTypeSelect: [], // 筛选条件
      dicDjTypeList: [], // 原始值
      queryChargeType: "",
      djType: "",
      queryStr: "",
      marketClassify: [],
      dialogVisible: false,
      serviceItem: {},
      djsList: [],
      data: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      }
    };
  },
  created() {
    this.$validator = this.$root.$validator;
    this.isSuperAdmin =
      this.$currentUser.isAsspAdmin() ||
      this.$currentUser.isAsspGroupAdmin() ||
      this.$currentUser.isAsspSysAdmin();
    if (!this.isSuperAdmin)
      this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
    if (!this.isSuperAdmin && !this.isClassifyManager)
      this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
    if (
      !this.isSuperAdmin &&
      !this.isClassifyManager &&
      !this.isDepartmentAdmin
    )
      this.isDjDataAdmin = this.$currentUser.isDjGroupAdmin();
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
          this.djsList = resp;
          if (this.isSuperAdmin || this.isDjDataAdmin) {
            this.search(true);
          } else if (this.isClassifyManager || this.isDepartmentAdmin) {
            if (this.marketClassify[0]) {
              this.businessLineId = this.marketClassify[0].businessLineId;
              this.djTypeSelect = this.marketClassify[0].djTypeList;
            }
            if (this.isDepartmentAdmin) {
              if (this.djTypeSelect[0]) {
                this.djType = this.djTypeSelect[0].djType;
              }
            }
            this.search(true);
          }
        });
      });
  },
  computed: {
    businessLineIdPermission: function() {
      return !this.isSuperAdmin && this.marketClassify.length < 2 ? "r" : "w";
    },
    pointWillTypePermission: function() {
      return this.isDepartmentAdmin &&
        this.marketClassify.length < 2 &&
        this.djTypeSelect.length < 2
        ? "r"
        : "w";
    }
  },
  methods: {
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (this.isSuperAdmin) {
        return true;
      } else if (this.isClassifyManager) {
        if (this.businessLineId) {
          return true;
        } else {
          this.$message.warning("未选择所属事业部!");
          return false;
        }
      } else if (this.isDepartmentAdmin) {
        if (this.djType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
          return false;
        }
      } else if (this.isDjDataAdmin) {
        return true;
      }
      return false;
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          if (this.isDepartmentAdmin) {
            if (this.djTypeSelect[0]) {
              this.djType = this.djTypeSelect[0].djType;
              return;
            }
          }
          this.djType = "";
          return;
        }
      }
      this.djType = "";
      this.djTypeSelect = [];
    },
    addServiceItem() {
      let businessLineId = this.businessLineId;
      let obj = this.marketClassify.find(
        item => item.businessLineId == businessLineId
      );
      if (obj) {
        this.serviceItem = {
          businessOnlineId: businessLineId,
          businessOnlineName: obj.businessLine,
          djType: this.djType,
          isAdd: 1
        };
      } else {
        //超级管理员 事业部和点将类型自己选
        this.serviceItem = { isAdd: 2 };
      }
      this.$refs.serviceDialog.openDialog(this.serviceItem);
      // this.dialogVisible = true;
    },
    editData(row) {
      this.serviceItem = deepmerge({}, row, {
        clone: true
      });
      this.$refs.serviceDialog.openDialog(row);
      // this.dialogVisible = true;
      if (this.pointWillTypePermission == "r") {
        if (!this.serviceItem.businessOnlineId) {
          let businessLineId = this.businessLineId;
          let obj = this.marketClassify.find(
            item => item.businessLineId == businessLineId
          );
          if (obj) {
            this.serviceItem.businessOnlineId = this.businessLineId;
            this.serviceItem.businessOnlineName = obj.businessLine;
          }
        }
        if (!this.serviceItem.djType) {
          this.serviceItem.djType = this.djType;
        }
      }
    },
    deleteConfirm(id) {
      let url =
        `${window.context.portal}/assp/serviceItems/v1/remove?ids=` + id;
      req.remove(url).then(res => {
        this.$message.success(res.data.message);
        this.search();
      });
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    selectBusinessOnline(data) {
      this.serviceItem.businessOnlineId = data.belongMarketClassify;
      this.serviceItem.businessOnlineName = data.name;
    },
    clearServiceItem() {
      this.dialogVisible = false;
      this.serviceItem = {};
    },
    search(resetPage) {
      if (!this.hasPower()) {
        this.loading = false;
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      this.loading = true;
      let pageBean = { pageBean: this.pagination };
      let querys = [];
      if (this.serviceItemId) {
        querys.push({
          property: "deptId",
          value: this.serviceItemId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessLineId) {
        querys.push({
          property: "businessOnlineId",
          value: this.businessLineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryChargeType) {
        querys.push({
          property: "chargeType",
          value: this.queryChargeType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djType) {
        querys.push({
          property: "djType",
          value: this.djType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "serviceItemName",
          value: this.queryStr,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      pageBean.querys = querys;
      req
        .post("${portal}/assp/serviceItems/v1/listJson", pageBean)
        .then(response => {
          this.data = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => {
          this.loading = false;
        });
    },
    save() {
      this.$validator.validateAll("serviceItemForm").then(result => {
        if (!result) {
          this.$message.error("表单校验不通过");
        } else {
          req
            .post("${portal}/assp/serviceItems/v1/save", this.serviceItem)
            .then(response => {
              if (response.data.state) {
                this.$message.success(response.data.message);
                this.dialogVisible = false;
                this.search();
              }
            });
        }
      });
    },
    handleItem() {
      this.search();
    }
  }
};
</script>

<style scoped></style>
