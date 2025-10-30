<template>
  <el-dialog
    :modal="false"
    v-loading="dialogLoading"
    :close-on-click-modal="false"
    :title="dialogTitle + '服务项目'"
    @close="handleClose"
    class="recordDialog"
    width="550px"
    :visible.sync="dialogFormVisible"
  >
    <el-form :model="serveForm" ref="serveForm" :rules="serveProjectRules">
      <el-row>
        <el-form-item label="服务项目名称:" prop="name">
          <el-input
            v-model="serveForm.name"
            placeholder="输入服务项目名称"
            clearable
            maxlength="20"
            autocomplete="off"
            size="small"
          ></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="所属事业部:" prop="classifyCode">
          <ht-select
            v-model="serveForm.classifyCode"
            :permission="businessLineIdPermission"
            clearable
            style="display: inline-block"
            :options="marketClassify"
            :props="{ key: 'belongMarketClassify', value: 'name' }"
            placeholder="请选择事业部"
          />
        </el-form-item>
      </el-row>
      <el-row v-if="isZZ">
        <el-form-item label="管理部门:" prop="departments">
          <ht-select
            v-model="serveForm.departments"
            clearable
            style="display: inline-block"
            :options="departmentsList"
            :props="{ key: 'key', value: 'name' }"
            placeholder="请选择管理部门"
          />
        </el-form-item>
      </el-row>

      <el-form-item label="点将类型:" prop="djType" class="serveFormStyle">
        <ht-select
          v-model="serveForm.djType"
          placeholder="全部"
          :permission="pointWillTypePermission"
          :options="djTypeSelect"
          :props="{ key: 'key', value: 'name' }"
          :filterable="true"
        />
      </el-form-item>
      <el-form-item label="所属分类:" prop="category" class="serveFormStyle">
        <ht-select
          v-model="serveForm.category"
          :disabled="!['OP-CXFZ0', 'OP-ZZAO'].includes(serveForm.classifyCode)"
          placeholder="全部"
          :options="belongTypeSelect"
          :props="{ key: 'key', value: 'name' }"
          :filterable="true"
        />
      </el-form-item>
      <el-form-item
        label="项目所属组织:"
        prop="projectOrg"
        class="serveFormStyle"
        v-if="['OP-CXFZ0'].includes(serveForm.classifyCode)"
      >
        <el-select v-model="serveForm.projectOrg" multiple placeholder="请选择">
          <el-option
            v-for="item in belongOrg"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-row v-if="isZZ">
        <el-form-item label="开放商场:" prop="markets">
          <div class="markets-list">
            <span v-for="(market, index) in serveForm.markets" :key="index"
              >{{ market.businessName }};</span
            >
          </div>
          <el-button
            type="primary"
            style="width: 100px"
            size="small"
            @click="onChooseMarkets"
            >选择开放商场</el-button
          >
        </el-form-item>
      </el-row>
      <el-form-item
        label="项目服务对象:"
        v-if="isCX"
        prop="projectScope"
        class="serveFormStyle"
      >
        <ht-select
          v-model="serveForm.projectScope"
          placeholder="请选择"
          :options="projectScopeList"
          :props="{ key: 'key', value: 'name' }"
          :filterable="true"
        />
      </el-form-item>
      <el-form-item
        label="是否为项目点将:"
        v-if="isCX"
        prop="whetherProject"
        class="serveFormStyle"
      >
        <ht-select
          v-model="serveForm.whetherProject"
          placeholder="请选择"
          :options="booleanList"
          :props="{ key: 'key', value: 'name' }"
          :filterable="true"
        />
      </el-form-item>
      <el-form-item label="所属流程:" v-if="isCX" prop="flowKey">
        <ht-select
          v-model="serveForm.flowKey"
          placeholder="全部"
          :disabled="flowPermission"
          :options="flowList"
          :props="{ key: 'key', value: 'name' }"
          :filterable="true"
        />
      </el-form-item>
      <el-form-item label="所属点将师:" v-if="isShowProject" prop="djsIdList">
        <template v-if="dialogFormVisible">
          <OpDjsSelect
            @sentSelectedLists="receivedSelectedList"
            :isShowSearch="isZZ || isCX"
            :djsIdList="serveForm.djsIdList"
            :query="{
              businessLineId: serveForm.classifyCode,
              djType: serveForm.djType
            }"
            :permission="{
              businessLineId: 'r',
              djType: isZZ && !serveForm.djType ? 'w' : 'r'
            }"
          ></OpDjsSelect>
        </template>
      </el-form-item>
      <el-form-item label="项目图标:" v-if="isShowProject" prop="attachments">
        <el-button
          v-if="isZZ"
          type="plain"
          size="small"
          style="width: 100px; margin-bottom: 10px"
          @click="onChooseIcon"
          >选择图标</el-button
        >
        <template v-if="dialogFormVisible">
          <op-file-upload
            appCode="ASSP"
            ref="opFileUpload"
            subAppCode="ASSPPC001"
            sysPlatForm="ASSP"
            accept="jpg,png,ico,jpeg"
            businessType="Public"
            v-model="serveForm.attachments"
            :props="propsFn"
            :maxLength="1"
            size="small"
            class="upload-style"
          ></op-file-upload>
        </template>
        <div>（只能上传图片，只能上传一张，建议尺寸1:1）</div>
      </el-form-item>
      <el-form-item label="是否上线:" prop="status">
        <el-select v-model="serveForm.status" placeholder="请选择">
          <el-option :value="1" label="是"></el-option>
          <el-option :value="0" label="否"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogFormVisible = false">取 消</el-button>
      <el-button type="primary" @click="addServeProjectConfirm()"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import OpDjsSelect from "@/components/selector/OpDjSelect.vue";
import { OpFileUpload } from "@oppein/oppein-component";
import AddIcon from "../addIcon";
import AddMarkerClassify from "../addMarkerClassify";
export default {
  components: {
    OpDjsSelect,
    OpFileUpload
  },
  props: [
    "businessLineIdPermission",
    "marketClassify",
    "pointWillTypePermission",
    "defaultData",
    "djsList",
    "actionType"
  ],
  data() {
    return {
      dialogLoading: false,
      dialogFormVisible: true,
      flowPermission: false, // 所属流程 disabled
      rootMarketClassify: [], // UC 所有营销线
      departmentsList: [], // 管理部门
      projectScopeList: [
        {
          name: "经销商人员点将",
          key: 0
        },
        {
          name: "集团人员点将",
          key: 1
        }
      ],
      booleanList: [
        {
          name: "是",
          key: 1
        },
        {
          name: "否",
          key: 0
        }
      ],
      flowList: [
        {
          name: "先收费-经销商",
          key: "cxfzbxsf"
        },
        {
          name: "后收费-经销商",
          key: "cxfzbhsf"
        },
        {
          name: "项目点将-经销商",
          key: "jxsxmdj"
        },
        {
          name: "集团内部点将-集团",
          key: "jtnbdj"
        }
      ],
      serveProjectRules: {
        name: [
          { required: true, message: "请输入服务项目名称", trigger: "blur" }
        ],
        classifyCode: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        departments: [
          { required: true, message: "请选择管理部门", trigger: "blur" }
        ],
        markets: [
          { required: true, message: "请选择开放商场", trigger: "blur" }
        ],
        attachments: [
          { required: true, message: "请上传项目图标", trigger: "blur" }
        ],
        djType: [
          { required: true, message: "请选择点将类型", trigger: "blur" }
        ],
        category: [
          { required: true, message: "请选择所属分类", trigger: "blur" }
        ],
        projectScope: [
          { required: true, message: "请选择项目所属范围", trigger: "change" }
        ],
        whetherProject: [
          { required: true, message: "请选择是否为项目点将", trigger: "change" }
        ],
        flowKey: [
          { required: true, message: "请选择所属流程", trigger: "blur" }
        ],
        status: [
          { required: true, message: "请选择是否上线", trigger: "blur" }
        ],
        projectOrg: [{ required: true, message: "请选择组织", trigger: "blur" }]
      },
      serveForm: {
        projectOrg: [],
        name: "",
        classifyCode: "",
        departments: "", // 管理部门
        markets: [], // 开放商场
        status: null,
        djType: "",
        category: "",
        projectScope: "",
        whetherProject: 0,
        flowKey: "",
        classifyItem: "",
        djsIdList: [],
        attachments: [],
        icoUrl: ""
      },
      propsFn: {
        src: "fullPath",
        name: "attachmentName"
      },
      djTypeSelect: [],
      belongOrg: [
        {
          label: "创新发展",
          value: 0
        },
        {
          label: "终端商场",
          value: 1
        },
        {
          label: "集团内部",
          value: 2
        },
        {
          label: "集团外部",
          value: 3
        }
      ]
    };
  },
  created() {
    let serveForm = Object.assign({}, this.serveForm, this.defaultData);
    serveForm.projectOrg && serveForm.projectOrg.length > 0
      ? (serveForm.projectOrg = serveForm.projectOrg.split(",").map(Number))
      : [];
    this.serveForm = serveForm;
    this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
      this.rootMarketClassify = resp.ROOT_market_classify;
    });
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.departmentsList = res["fwxmgl"];
    });
  },
  watch: {
    "serveForm.classifyCode": {
      handler: function(nval, old) {
        if (nval) {
          this.clickClassify(nval);
          const classifyItem = this.marketClassify.find(x => {
            return x.belongMarketClassify === nval;
          });
          this.serveForm.classifyName = classifyItem && classifyItem.name;
          this.serveForm.classifyItem = {
            label: classifyItem && classifyItem.name,
            value: classifyItem && classifyItem.belongMarketClassify
          };
        }
        if (old && nval !== old) {
          this.serveForm.category = ""; // 所属分类
          this.serveForm.djType = ""; // 点将类型
          this.serveForm.departments = ""; // 管理部门
          this.serveForm.projectScope = "";
          this.serveForm.djsIdList = [];
          this.serveForm.whetherProject = 0;
        }
      },
      deep: true
    },
    "serveForm.djType"(val, old) {
      if (val && this.serveForm.classifyCode !== "OP-CXFZ0") {
        if (this.serveForm.id && !old) return; // 编辑项目时，且不是新旧值切换时， category 不执行默认值或清空操作
        this.serveForm.category = val;
        if (val === "XMDJ") {
          this.serveForm.category = "点对点帮扶";
        } else if (val === "KCDJ") {
          this.serveForm.category = "";
        }
      }
      if (!val && !this.isShowProject) {
        this.belongType = "";
      }
    },
    "serveForm.projectScope"(nval, old) {
      if (old && nval !== old) {
        this.serveForm.flowKey = "";
      }
      this.rulesOfFlow();
    },
    "serveForm.whetherProject"(nval, old) {
      if (old && nval !== old) {
        this.serveForm.flowKey = "";
      }
      this.rulesOfFlow();
    }
  },
  computed: {
    isShowProject() {
      return ["OP-CXFZ0", "OP-ZZAO"].includes(this.serveForm.classifyCode);
    },
    isCX() {
      return ["OP-CXFZ0"].includes(this.serveForm.classifyCode);
    },
    isZZ() {
      return ["OP-ZZAO"].includes(this.serveForm.classifyCode);
    },
    dialogTitle() {
      return this.actionType === "add" ? "新增" : "编辑";
    },
    belongTypeSelect() {
      let options = [];
      if (this.isCX) {
        options = [
          {
            key: "特色项目",
            name: "特色项目"
          },
          {
            key: "热点项目",
            name: "热点项目"
          },
          {
            key: "常规项目",
            name: "常规项目"
          },
          {
            key: "新渠道",
            name: "新渠道"
          },
          {
            key: "新模式",
            name: "新模式"
          },
          {
            key: "新媒体",
            name: "新媒体"
          },
          {
            key: "新工具",
            name: "新工具"
          },
          {
            key: "牛运营",
            name: "牛运营"
          },
          {
            key: "牛销售",
            name: "牛销售"
          },
          {
            key: "牛设计",
            name: "牛设计"
          },
          {
            key: "牛安装",
            name: "牛安装"
          }
        ];
      } else if (this.isZZ) {
        if (this.serveForm.djType === "XMDJ") {
          options = [
            {
              key: "点对点帮扶",
              name: "点对点帮扶"
            }
          ];
        } else {
          options = [
            {
              key: "计件类服务",
              name: "计件类服务"
            },
            {
              key: "提升类培训",
              name: "提升类培训"
            }
          ];
        }
      } else {
        return this.djTypeSelect;
      }

      return options;
    }
  },
  methods: {
    async onChooseIcon() {
      this.serveForm.attachments = await AddIcon({
        value: this.serveForm.icoUrl
      });
    },
    async onChooseMarkets() {
      const markets = await AddMarkerClassify({
        rootMarketClassify: this.rootMarketClassify,
        value: this.serveForm.markets.reduce((prev, cur) => {
          prev.push(cur.businessId);
          return prev;
        }, [])
      });
      this.serveForm.markets = this.rootMarketClassify.reduce((prev, cur) => {
        if (markets.includes(cur.value)) {
          prev.push({
            businessId: cur.value,
            businessName: cur.label
          });
        }
        return prev;
      }, []);
    },
    rulesOfFlow() {
      this.flowPermission = false;
      this.flowList = [
        {
          name: "先收费-经销商",
          key: "cxfzbxsf"
        },
        {
          name: "后收费-经销商",
          key: "cxfzbhsf"
        },
        {
          name: "项目点将-经销商",
          key: "jxsxmdj"
        },
        {
          name: "集团内部点将-集团",
          key: "jtnbdj"
        }
      ];
      if (this.serveForm.projectScope === 1) {
        // ①当”项目所属范围“字段值为”集团“时，默认值为”集团内部点将-集团“，不可编辑；
        this.serveForm.flowKey = "jtnbdj";
        this.flowPermission = true;
        return;
      }
      if (this.serveForm.projectScope === 0) {
        // 当”项目所属范围“字段值为”经销商人员点将“，
        if (this.serveForm.whetherProject === 1) {
          // “是否为项目点将”字段值为“是”时，默认值为“项目点将-经销商“，不可编辑。
          this.serveForm.flowKey = "jxsxmdj";
          this.flowPermission = true;
          return;
        }
        if (this.serveForm.whetherProject === 0) {
          // “是否为项目点将”字段值为“否”时，默认值为“请选择”，下拉框包含“先收费-集团创新模式点将-经销商”“后收费-集团创新模式点将-经销商”，单选，必填；
          this.flowList = [
            {
              name: "先收费-经销商",
              key: "cxfzbxsf"
            },
            {
              name: "后收费-经销商",
              key: "cxfzbhsf"
            }
          ];
        }
      }
    },
    receivedSelectedList(val) {
      let _this = this;
      _this.serveForm.djsIdList = val.map(val => {
        return {
          djsId: val.id,
          djsName: val.fullName
        };
      });
    },
    addServeProjectConfirm() {
      this.$refs["serveForm"].validate(valid => {
        if (valid) {
          const department = this.departmentsList.find(item => {
            return item.key === this.serveForm.departments;
          });
          if (department) {
            this.serveForm.departments = [
              {
                businessId: this.serveForm.departments,
                businessName: department && department.name
              }
            ];
          }
          let params = JSON.parse(JSON.stringify(this.serveForm));
          params.projectOrg =
            params.projectOrg && params.projectOrg.length
              ? params.projectOrg.join(",")
              : "";
          this.$emit("returnValue", params);
          this.handleClose();
        }
      });
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    clickClassify(businessLineId) {
      this.djType = "";
      this.djType = "";
      this.djTypeSelect = [];
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djTypeSelect = this.marketClassify[i]["djTypeList"] || [];
        }
      }
    }
  }
};
</script>
<style lang="scss">
.recordDialog {
  .el-form-item__content {
    display: flex;
    flex-direction: column;
    .markets-list {
      line-height: 10px;
      span {
        margin-top: 10px;
        margin-bottom: 10px;
        display: inline-block;
      }
    }
  }
  .el-form-item__label {
    width: 130px;
    text-align: right;
  }
  .el-date-editor {
    width: 300px;
  }
  .upload-style {
    display: flex;
  }
}
</style>
