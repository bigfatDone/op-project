<template>
  <div class="fullheight">
    <ht-table
      ref="identityTable"
      @load="loadData"
      height="500px"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      quick-search-props="name,alias"
      :show-export="false"
    >
      <template v-slot:toolbar>
        <el-form :model="formParams" label-width="150px">
          <el-row>
            <el-col :span="6">
              <el-form-item label="是否新关系维护">
                <el-select
                  v-model="formParams.TYPE"
                  placeholder="请选择是否新关系维护"
                  clearable
                  filterable
                >
                  <el-option
                    v-for="item in TYPEList"
                    :label="item.label"
                    :value="item.value"
                    :key="item.label"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="事业线code">
                <el-select
                  v-model="formParams.businessOnlineId"
                  placeholder="请选择事业线code"
                  clearable
                  filterable
                >
                  <el-option
                    v-for="item in classifyArr"
                    :label="item.value"
                    :value="item.key"
                    :key="item.key"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="填报类型">
                <el-select
                  v-model="formParams.businessType"
                  placeholder="请选择填报类型"
                  clearable
                  filterable
                >
                  <el-option
                    v-for="i in Object.keys(businessTypeObj)"
                    :label="businessTypeObj[i]"
                    :value="+i"
                    :key="i"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="流程类型">
                <el-select
                  v-model="formParams.processType"
                  placeholder="请选择流程类型"
                  clearable
                  filterable
                >
                  <el-option label="定期活动" :value="0"></el-option>
                  <el-option label="常用活动" :value="1"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="年份">
                <el-input
                  placeholder="请输入年份"
                  v-model="formParams.year"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="流程名称">
                <el-input
                  placeholder="请输入流程名称"
                  v-model="formParams.flowDefName"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6" :offset="1">
              <el-button type="primary" icon="el-icon-search" @click="search()"
                >搜索</el-button
              >
              <el-button
                icon="el-icon-plus"
                @click="handleCommand({ command: 'add' })"
                >添加</el-button
              >
              <ht-delete-button
                :url="identityDeleteUrl"
                :htTable="$refs.identityTable"
                >删除</ht-delete-button
              >
            </el-col>
          </el-row>
        </el-form>
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column
          prop="flowDefName"
          label="流程名称"
          width="300"
          :show-overflow-tooltip="true"
        >
          <template v-slot="{ row }">
            <el-link
              @click="handleCommand({ row: row, command: 'edit' })"
              type="primary"
              >{{ row.flowDefName }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="type" label="是否新关系维护">
          <template slot-scope="scope">
            <span>{{ scope.row.type === 1 ? "是" : "否" }}</span>
          </template>
        </ht-table-column>
        <ht-table-column prop="businessType" label="填报类型code">
          <template slot-scope="scope">
            <span>{{ businessTypeObj[scope.row.businessType] }}</span>
          </template>
        </ht-table-column>
        <ht-table-column prop="flowDefKey" label="流程KEY" />
        <ht-table-column prop="businessOnlineId" label="事业线Code" />
        <ht-table-column prop="businessOnline" label="事业线" />
        <ht-table-column prop="formKey" label="活动表单key" />
        <ht-table-column prop="flowFormKey" label="流程表单key" />
        <ht-table-column prop="boAlias" label="数据建模别名" />
        <ht-table-column prop="coverPicture" label="封面" />
        <ht-table-column prop="year" label="年份" />
        <ht-table-column label="流程类型" v-slot="{ row }">
          <template>
            <span v-if="row.processType === 1">常用活动</span>
            <span v-if="row.processType === 0">定期活动</span>
          </template>
        </ht-table-column>
      </template>
    </ht-table>

    <el-dialog
      width="50%"
      :title="identiyTitle"
      :visible="dialogVisible"
      :before-close="handleClose"
    >
      <el-form
        :disabled="identityDisabled"
        v-model="identity"
        label-position="right"
        data-vv-scope="editIdentityForm"
      >
        <ht-form-item
          label="是否新关系维护"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-select
            v-model="identity.type"
            :validate="{ required: true }"
            placeholder="请选择"
            :options="[
              { value: '是', key: 1 },
              { value: '否', key: 0 }
            ]"
          >
          </ht-select>
        </ht-form-item>
        <ht-form-item
          label="事业线code"
          prop="businessOnlineId"
          label-width="230px"
          class="identity-item-bottom"
        >
          <!-- 这个组建key和value是反着的，最终的值是取key的值，宏天遗留的雷，改又不能改，改了之前的都坏了 -->
          <ht-select
            v-model="identity.businessOnlineId"
            :validate="{ required: true }"
            placeholder="事业线code"
            filterable
            :options="classifyArr"
            @change="changeClassify"
          >
          </ht-select>
        </ht-form-item>
        <ht-form-item
          label="填报类型"
          label-width="230px"
          class="identity-item-bottom"
        >
          <el-select
            v-model="identity.businessType"
            filterable
            @change="onBusinessTypeChange"
          >
            <el-option
              v-for="i in Object.keys(businessTypeObj)"
              :label="businessTypeObj[i]"
              :value="+i"
              :key="i"
            ></el-option>
          </el-select>
        </ht-form-item>
        <ht-form-item
          label="流程名称"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: true }"
            v-model="identity.flowDefName"
            placeholder="请输入流程名称"
          />
        </ht-form-item>
        <ht-form-item
          label="流程key"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: true }"
            v-model="identity.flowDefKey"
            placeholder="请输入流程key"
          />
        </ht-form-item>
        <ht-form-item
          label="活动表单key"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: true }"
            v-model="identity.formKey"
            placeholder="请输入活动表单key"
          />
        </ht-form-item>
        <ht-form-item
          label="流程表单key"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: identityType }"
            v-model="identity.flowFormKey"
            placeholder="请输入流程表单key"
          />
        </ht-form-item>
        <ht-form-item
          label="数据建模别名"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: true }"
            v-model="identity.boAlias"
            placeholder="请输入数据建模别名"
          />
        </ht-form-item>
        <ht-form-item
          label="封面"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            v-model="identity.coverPicture"
            placeholder="请输入封面路径"
          />
        </ht-form-item>
        <ht-form-item
          label="年份"
          label-width="230px"
          class="identity-item-bottom"
        >
          <ht-input
            width="100%"
            :validate="{ required: identityType }"
            v-model="identity.year"
            placeholder="请输入年份"
          />
        </ht-form-item>
        <ht-form-item
          label="流程类型"
          label-width="230px"
          class="identity-item-bottom"
        >
          <el-select v-model="identity.processType">
            <el-option label="定期活动" :value="0"></el-option>
            <el-option label="常用活动" :value="1"></el-option>
          </el-select>
        </ht-form-item>
        <ht-form-item
          label="拓展属性"
          label-width="230px"
          class="identity-item-bottom"
        >
          <el-input type="textarea" v-model="identity.prop1"></el-input>
        </ht-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <ht-submit-button
          v-show="!identityDisabled"
          :url="saveIdentityUrl()"
          :model="identity"
          :is-submit="isSubmit"
          :request-method="requestMethod"
          scope-name="editIdentityForm"
          @before-save-data="beforeSaveData"
          @after-save-data="afterSaveData"
          >{{ $t("eip.common.save") }}</ht-submit-button
        >
        <el-button @click="dialogCancle('dialogVisible')">{{
          $t("eip.common.cancel")
        }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
import uc from "@/api/uc.js";
export default {
  name: "meta-identity",
  components: {},
  data() {
    return {
      portal: req.getContext().portal,
      identityDisabled: false,
      identiyTitle: "",
      loadDataUrl: "",
      dialogVisible: false,
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      isSubmit: true,
      classifyArr: [],
      identity: {
        businessOnline: "",
        businessOnlineId: "",
        name: "",
        regulation: "",
        genType: "",
        noLength: "",
        initValue: "",
        step: "",
        activityAlias: "",
        businessType: 1,
        businessTypeName: "营销补贴",
        processType: 0,
        formKey: "",
        flowFormKey: "",
        boAlias: "",
        coverPicture: "",
        type: "",
        year: "",
        prop1: ""
      },
      genTypes: [
        { key: 1, value: "每天生成 " },
        { key: 0, value: "递增" }
      ],
      businessTypeObj: {
        1: "营销补贴",
        2: "申报填报",
        3: "稽核填报",
        4: "广告补贴",
        5: "装修填报",
        6: "促销物料",
        7: "样品补贴",
        8: "其他填报",
        9: "装修/样品补贴",
        10: "卖场补贴",
        11: "通用补贴(集团)",
        12: "通用补贴(经销商)",
        14: "特批申请",
        15: "返利补贴(集团)"
      },
      formParams: {},
      TYPEList: [
        {
          label: "全部",
          value: ""
        },
        {
          label: "是",
          value: 1
        },
        {
          label: "否",
          value: 0
        }
      ]
    };
  },
  computed: {
    requestMethod: function() {
      return "POST";
    },
    identityDeleteUrl: function() {
      return window.context.portal + "/assp/shopFlowSelect/v1/remove";
    },
    identityType() {
      return this.identity.type ? true : false;
    }
  },
  methods: {
    onBusinessTypeChange(val) {
      this.identity.businessTypeName = this.businessTypeObj[val];
    },
    changeClassify() {
      this.identity.businessOnline = arguments[1].value;
    },
    beforeSaveData() {
      this.isSubmit = true;
    },
    saveIdentityUrl: function() {
      return window.context.portal + "/assp/shopFlowSelect/v1/save";
    },
    afterSaveData() {
      this.dialogVisible = false;
      this.$refs.identityTable.load();
    },
    afterLoadData(data) {
      // 编辑流水号
      if (this.dialogVisible) {
        setTimeout(() => this.$validator.validateAll("editIdentityForm"));
      }
    },
    dialogCancle(dialogVisible) {
      this.loadDataUrl = "";
      this[dialogVisible] = false;
      setTimeout(() => (this.identityDisabled = false), 500);
    },
    handleClose() {
      this.loadDataUrl = "";
      this.dialogVisible = false;
      setTimeout(() => (this.identityDisabled = false), 500);
    },
    showDialog(row) {
      if (row !== undefined) {
        this.identity = row;
      }
      this.dialogVisible = true;
      if (row) {
        this.loadDataUrl = `/assp/flowSelect/v1/getJson?id=${row.id}`;
      }
    },
    handleNodeClick(node) {},
    search() {
      this.pageResult.total = 0;
      let params = {
        querys: []
      };
      params.pageBean = this.pageResult;
      for (const key in this.formParams) {
        if (
          this.formParams[key] !== "" &&
          this.formParams[key] !== null &&
          this.formParams[key] !== undefined
        ) {
          if (key == "flowDefName") {
            params.querys.push({
              property: key,
              value: this.formParams[key],
              group: "main",
              operation: "LIKE",
              relation: "AND"
            });
          } else {
            params.querys.push({
              property: key,
              value: this.formParams[key],
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
        }
      }
      this.loadData(params);
    },
    loadData(param, cb) {
      req
        .post(this.portal + "/assp/shopFlowSelect/v1/listJson", param)
        .then(response => {
          this.data = response.data.rows;
          this.pageResult = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => {
          if (cb) cb();
        });
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.identiyTitle = "编辑营销补贴关系";
          this.showDialog(params.row);
          break;
        case "add":
          this.identity = {
            businessOnlineId: "",
            businessOnline: "",
            brand: "",
            category: "",
            flowDefKey: "",
            flowDefName: "",
            activityAlias: "",
            businessType: 1,
            processType: 0,
            formKey: "",
            boAlias: "",
            coverPicture: ""
          };
          this.identiyTitle = "添加营销补贴关系";
          this.showDialog();
          break;
        case "get":
          this.identiyTitle = "查看流水号";
          this.isSubmit = false;
          this.identityDisabled = true;
          this.showDialog(params.row);
          break;
        default:
          break;
      }
    }
  },
  mounted() {
    uc.getBelongClassify({}).then(res => {
      this.classifyArr = res.data.map(item => {
        return {
          value: item.name,
          key: item.belongMarketClassify
        };
      });
    });
  }
};
</script>
<style scoped>
ul {
  padding: 0px;
  margin: 0px;
}

li {
  list-style-type: none;
}

.identity-item-bottom {
  margin-bottom: 30px;
}

.identity-input-width .inputs {
  width: 100%;
}
.fullheight {
  height: 100%;
}
</style>
