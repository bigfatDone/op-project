<template>
  <el-tabs v-model="activeElTabs" type="border-card">
    <el-tab-pane label="参数库" name="params">
      <div class="search">
        <template v-if="isGroup">
            <el-tooltip class="item" effect="dark" content="需先选择可用事业部此处才可选择，选择后下方则显示哪个事业部的参数。" placement="top">
            <i style="font-size: 16px;margin-right: 5px;cursor: pointer;" class="el-icon-question"></i>
          </el-tooltip>
          <el-select
            style="width: 180px;margin-right: 5px"
            v-model="formParams.belongMarketClassify"
            placeholder="请选择事业部"
            @change="handleMarketClassifyChange"
          >
            <el-option 
              v-for="item in classifyList" 
              :key="item.orgBelongMarketClassify" 
              :label="item.orgBelongMarketClassifyName" 
              :value="item.orgBelongMarketClassify"
            ></el-option>
          </el-select>
        </template>
        <el-input
          v-model="formParams.keyword"
          style="width: 180px;margin-right: 5px"
          placeholder="请输入参数名/参数编码"
          clearable
        ></el-input>
        <el-button type="primary" @click="handleParamsLibraryList"
          >搜索</el-button
        >
      </div>
      <op-table class="paramsLibraryList" :data="currentparamsList">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
        >
          <template slot-scope="scope">
            <div v-if="column.key === 'paramsName'">
              <Draggable
                @end="handleMoveEnd(scope.row, 'params')"
                @start="handleMoveStart(scope.row)"
              >
                <span class="dragItem">{{ scope.row[column.key] }}</span>
              </Draggable>
            </div>
            <span v-else-if="column.key === 'paramsType'">{{
              paramsTypeDic[scope.row[column.key]]
            }}</span>
            <span v-else>{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        :current-page.sync="paramsTableData.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="paramsTableData.pageSize"
        :total="paramsTableData.list.length"
        layout="total, prev, pager, next"
        class="pagination"
      ></el-pagination>
    </el-tab-pane>
    <el-tab-pane v-if="isEleTemplate || needSeal" label="配置区" name="sign">
      <el-collapse v-model="signCollapse">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            签章
          </template>
          <div class="signArea">
            <div class="signAreaMsg">请拖动下方图标到文档签章/签名区域</div>
            <Draggable
              @end="handleSignMoveEnd($parent)"
              @start="handleSignMoveStart()"
            >
              <div class="signAreaBox">签章/签名域</div>
            </Draggable>
          </div>
        </el-collapse-item>
      </el-collapse>
      <el-collapse v-model="signListCollapse">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span>签章信息</span>
            <span style="color: red"
              >（按照以下顺序签章，可进行拖拽，集团章请移到最后签）</span
            >
          </template>
          <ElTableDraggable>
            <op-table
              :data="copySealsList"
              ref="signListRef"
              :maxHeight="signListHeight"
            >
              <op-column
                v-for="column in signTableHeader"
                :key="column.key"
                :type="column.type"
                :width="column.width"
                :template="column.template"
                :min-width="column.minWidth"
                :label="column.name"
                :prop="column.key"
                :showTooltip="column.showTooltip"
              >
                <template slot-scope="scope">
                  <span class="dragItem" v-if="column.key2">{{
                    scope.row[column.key2]
                      ? scope.row[column.key2][column.key]
                      : "无"
                  }}</span>
                  <span class="dragItem" v-else>{{
                    scope.row[column.key]
                  }}</span>
                </template>
              </op-column>
            </op-table>
          </ElTableDraggable>
        </el-collapse-item>
      </el-collapse>
      <el-dialog
        title="添加签章信息"
        :visible.sync="addSignDialog"
        width="550px"
      >
        <el-form
          ref="addSignRef"
          :model="addSign"
          :rules="addSignRules"
          label-width="150px"
        >
          <el-form-item label="签属主体" prop="qszt">
            <el-select
              v-model="addSign.qszt"
              placeholder="请选择"
              clearable
              @change="getAddSignName($event, qsztList, 'qsztName')"
            >
              <el-option
                v-for="(item, index) in qsztList"
                :key="index"
                :label="item.name"
                :value="item.key"
                :disabled="item.disabled"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="签章用户分类" prop="qzyhfl">
            <el-select
              v-model="addSign.qzyhfl"
              placeholder="请选择"
              clearable
              @change="getAddSignName($event, qzyhflList, 'qzyhflName')"
            >
              <el-option
                v-for="(item, index) in qzyhflList"
                :key="index"
                :label="item.name"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="签属日期" prop="qsrq">
            <el-select
              v-model="addSign.qsrq"
              placeholder="请选择"
              @change="getAddSignName($event, qsrqList, 'qsrqName')"
            >
              <el-option
                v-for="(item, index) in qsrqList"
                :key="index"
                :label="item.name"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="['GROUP_PERSION', 'GROUP_COMPANY'].includes(addSign.qzyhfl)"
            label="签属方"
            prop="qsf"
          >
            <el-input
              style="width: 215px"
              readonly="readonly"
              placeholder="请选择"
              v-model="addSign.qsf"
            >
              <el-button
                slot="append"
                icon="el-icon-search"
                @click="handleSelectSignDialog"
              ></el-button>
            </el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="addSignDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddSign">确认</el-button>
        </span>
      </el-dialog>
      <el-dialog
        title="选择签署方"
        :visible.sync="selectSignDialog"
        width="800px"
      >
        <div style="padding-bottom: 10px">
          <el-input
            style="width: 400px;margin-right: 10px"
            placeholder="为集团印章需输入印章关键词进行模糊搜索"
            class="input-with-select"
            clearable
            v-model="searchSealName"
          >
          </el-input>
          <el-button type="primary" @click="handleSelectSignList"
            >搜索</el-button
          >
        </div>
        <op-table :data="currentSelectSignList" :maxHeight="400">
          <op-column
            v-for="column in selectSignTableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :showTooltip="column.showTooltip"
          >
            <template slot-scope="scope">
              <span v-if="column.key === 'paramsType'">{{
                paramsTypeDic[scope.row[column.key]]
              }}</span>
              <span v-else>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="80">
            <template slot-scope="scope">
              <el-button type="text" @click="handleSelectSign(scope.row)"
                >选择</el-button
              >
            </template>
          </op-column>
        </op-table>
        <el-pagination
          :current-page.sync="selectSignTableData.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="selectSignTableData.pageSize"
          :total="selectSignTableData.list.length"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
        <span slot="footer" class="dialog-footer">
          <el-button @click="selectSignDialog = false">关闭</el-button>
        </span>
      </el-dialog>
    </el-tab-pane>
    <el-tab-pane label="参数顺序配置" name="paramsSort">
      <ParamsSort @setPoiList="setPoiList"></ParamsSort>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import { computed, defineComponent, ref, watch, toRefs } from "vue-demi";
import { Message } from "element-ui";
import deepmerge from "deepmerge";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { useRoute, useStore } from "@/hooks/useVueApi";
import Draggable from "vuedraggable";
import { useElementBounding, useMouse } from "@vueuse/core";
import { judgePoiInPdf } from "@/views/infoFeedbackManage/utils";
import projectMixins from "@/views/electronicSignature/mixins/index";
import ElTableDraggable from "element-ui-el-table-draggable";
import electronicSignature from "@/api/electronicSignature";
import ParamsSort from "@/views/infoFeedbackManage/components/paramsSort";

export default defineComponent({
  name: "paramsLibrary",
  mixins: [projectMixins],
  components: {
    Draggable,
    ElTableDraggable,
    ParamsSort
  },
  props: {
    belongMarketClassify: {
      type: String,
      default: ""
    },
    needSeal: {
      type: Boolean,
      default: false
    },
    tmpType: {
      type: String,
      default: ""
    },
    allMarketClassify: {
      type: Array,
      default: () => []
    },
    currentMarketClassify: {
      type: String,
      default: ""
    },
    isGroup: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    belongMarketClassify: {
      deep: true,
      immediate: true,
      handler: function(val) {
        this.formParams.belongMarketClassify = val;
        this.formParams.pageNo = 1;
        if (val && this.formParams.type) {
          this.getParamsLibrary();
        }
      }
    },
    tmpType: {
      deep: true,
      immediate: true,
      handler: function(val) {
        this.formParams.type = val === "LETTER" ? "NOTIFY" : val;
        this.formParams.pageNo = 1;
        if (val && this.formParams.belongMarketClassify) {
          this.getParamsLibrary();
        }
      }
    },
    needSeal: {
      handler: function(val) {
        if (!val) {
          this.activeElTabs = "params";
        }
      }
    },
    currentMarketClassify: {
      deep: true,
      immediate: true,
      handler: function(val) {
        if (this.isGroup) {
          let classifyList = val.split(',');
          this.formParams.belongMarketClassify = classifyList[0];
        }
      }
    }
  },
  setup(props, { emit, parent }) {
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    const store = useStore();
    const { x: poix, y: poiy } = useMouse();
    const signListRef = ref(null);
    const { top } = useElementBounding(signListRef);
    const activeElTabs = ref("params");
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "参数名", key: "paramsName" },
      { name: "参数编码", key: "paramsCode" },
      { name: "参数字段类型", key: "paramsType" }
    ];
    const formParams = ref({
      pageNo: 1,
      pageSize: 20,
      keyword: "",
      belongMarketClassify: "",
      type: "",
      orderDescs: [
        {
          col: "params_code",
          desc: false
        }
      ]
    });
    const paramsLibraryList = ref([]);
    const total = ref(0);
    const isEleTemplate = computed(() => {
      return route.name.includes("EleTemplate");
    });
    const signCollapse = ref("1");
    const signListCollapse = ref("1");
    const signListHeight = computed(() => {
      return window.innerHeight - top.value - 40;
    });
    const { sealsList } = toRefs(store.state.electronicSignature);
    const copySealsList = ref([]);
    watch(
      sealsList,
      (newVal, oldVal) => {
        const copyNewVal = JSON.parse(JSON.stringify(newVal));
        copySealsList.value = copyNewVal;
      },
      { deep: true }
    );
    watch(copySealsList, (newVal, oldVal) => {
      emit("setSealsList", newVal);
    });
    const signTableHeader = [
      { name: "签署主体", key: "signMainBody" },
      { name: "签章用户分类", key: "sealUserType" },
      { name: "签署日期", key: "dateFormat", key2: "signTime" },
      { name: "签署方", key: "sealName", showTooltip: true }
    ];
    const qsztList = [
      { name: "甲方签署", key: "signedByPartyA", disabled: false },
      { name: "甲方签署-授权书", key: "signedByPartyAAuth", disabled: false },
      { name: "乙方签署", key: "signedByPartyB", disabled: false },
      { name: "丙方签署", key: "signedByPartyC", disabled: false },
      { name: "丁方签署", key: "signedByPartyD", disabled: false },
      { name: "戊方签署", key: "signedByPartyE", disabled: false },
      { name: "己方签署", key: "signedByPartyF", disabled: false },
      { name: "庚方签署", key: "signedByPartyG", disabled: false }
    ];
    const qsrqList = [
      { name: "无", key: "1" },
      { name: "YYYY-MM-DD", key: "2" },
      { name: "YYYY/MM/DD", key: "3" },
      { name: "YYYY年MM月DD日", key: "4" }
    ];
    const addSignDialog = ref(false);
    const addSign = ref({
      qszt: "",
      qsztName: "",
      qzyhfl: "",
      qzyhflName: "",
      qsrq: "1",
      qsrqName: "无",
      qsf: "",
      qsfType: "",
      qsfId: "",
      x: "",
      y: ""
    });
    const addSignRules = {
      qszt: [{ required: true, message: "请选择签署主体", trigger: "change" }],
      qzyhfl: [
        { required: true, message: "请选择签章用户分类", trigger: "change" }
      ],
      qsf: [{ required: true, message: "请选择签署方", trigger: "change" }]
    };
    const selectSignDialog = ref(false);
    const selectSignTableHeader = [
      { name: "序号", type: "index", width: "50" },
      { name: "印章名称", key: "sealName" },
      { name: "印章类型", key: "typeName" }
    ];
    const selectSignTableData = ref({
      allList: [],
      list: [],
      pageNo: 1,
      pageSize: 10,
      total: 0
    });
    const currentSelectSignList = computed(() => {
      const startIndex =
        (selectSignTableData.value.pageNo - 1) *
        selectSignTableData.value.pageSize;
      const endIndex =
        selectSignTableData.value.pageNo * selectSignTableData.value.pageSize;
      const list = selectSignTableData.value.list.slice(startIndex, endIndex);
      return list;
    });
    const searchSealName = ref("");
    const paramsTableData = ref({
      allList: [],
      list: [],
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    const classifyList = computed(() => {
      if (props.isGroup) {
        const classifyList = props.currentMarketClassify.split(',');
        return props.allMarketClassify.filter(x => classifyList.includes(x.orgBelongMarketClassify));
      } else {
        return [];
      }
    });
    const currentparamsList = computed(() => {
      const startIndex =
        (paramsTableData.value.pageNo - 1) * paramsTableData.value.pageSize;
      const endIndex =
        paramsTableData.value.pageNo * paramsTableData.value.pageSize;
      const list = paramsTableData.value.list.slice(startIndex, endIndex);
      return list;
    });
    const paramsType = ref(null);

    const getParamsLibrary = type => {
      paramsType.value = type;
      paramsTableData.value.pageNo = 1;
      paramsTableData.value.list = [];
      paramsTableData.value.allList = [];
      paramsTableData.value.total = 0;
      // if (type === "PROMISE") {
      //   promiseGetData();
      // } else {
      //   noPromiseGetData();
      // }
      noPromiseGetData();
    };
    const promiseGetData = () => {
      electronicSignature
        .getByTypeInfoTemalateLibList({ typeList: ["PUBLIC", "INVESTMENT"] })
        .then(res => {
          if (res.status) {
            res.data = res.data.filter(x => !x.forbid);
            let systemList = res.data.filter(x => x.paramsType === "PUBLIC");
            systemList.sort((a, b) => {
              return b.paramsCode - a.paramsCode;
            });
            let businessList = res.data.filter(
              x => x.paramsType === "INVESTMENT"
            );
            businessList.sort((a, b) => {
              return b.paramsCode - a.paramsCode;
            });
            // formParams.value.name = res.data.name;
            paramsTableData.value.list = systemList.concat(businessList);
            paramsTableData.value.allList = systemList.concat(businessList);
            paramsTableData.value.total = paramsTableData.value.allList.length;
          }
        });
    };
    const noPromiseGetData = () => {
      let belongMarketClassify = "";
      if (formParams.value.belongMarketClassify) {
        belongMarketClassify = formParams.value.belongMarketClassify.split(',')[0];
      }
      let ajaxParams = {
        belongMarketClassify: belongMarketClassify,
        type: formParams.value.type,
        keyword: formParams.value.keyword
      };
      electronicSignature.getInfoTemalateLibList(ajaxParams).then(res => {
        if (
          res.status &&
          res.data &&
          res.data.records &&
          res.data.records.length
        ) {
          electronicSignature
            .getByIdInfoTemalateLibList({ id: res.data.records[0].id })
            .then(res => {
              if (res.status) {
                res.data.paramList = res.data.paramList.filter(x => !x.forbid);
                let systemList = res.data.paramList.filter(
                  x => x.paramsType === "SYSTEM"
                );
                systemList.sort((a, b) => {
                  return b.paramsCode - a.paramsCode;
                });
                let businessList = res.data.paramList.filter(
                  x => x.paramsType === "BUSINESS"
                );
                businessList.sort((a, b) => {
                  return b.paramsCode - a.paramsCode;
                });
                formParams.value.name = res.data.name;
                paramsTableData.value.list = systemList.concat(businessList);
                paramsTableData.value.allList = systemList.concat(businessList);
                paramsTableData.value.total =
                  paramsTableData.value.allList.length;
              }
            });
        }
      });
    };
    const handleParamsLibraryList = () => {
      paramsTableData.value.pageNo = 1;
      paramsTableData.value.list = paramsTableData.value.allList.filter(x =>
        x.paramsName.includes(formParams.value.keyword)
      );
    };
    const getCoordinateParams = (params, type) => {
      const emitParams = Object.assign({}, params, { type: type });
      emit("setCoordinateParams", emitParams);
    };
    const handleCurrentChange = () => {
      getParamsLibrary();
    };
    const resetAddSign = () => {
      for (let key in addSign.value) {
        addSign.value[key] = "";
      }
      addSign.value.qsrq = "1";
      addSign.value.qsrqName = "无";
      $refs.addSignRef.resetFields();
    };
    const getQsztListDiabled = () => {
      qsztList.forEach(item => {
        if (sealsList.value.find(x => x.signMainBody === item.name)) {
          item.disabled = true;
        } else {
          item.disabled = false;
        }
      });
    };
    const getAddSignName = (value, list, key) => {
      let obj = list.find(item => item.key == value);
      if (obj) {
        addSign.value[key] = obj.name;
      } else {
        addSign.value[key] = "";
      }
    };
    const getSelectSignList = () => {
      electronicSignature.getSealsList().then(res => {
        if (res.status) {
          selectSignTableData.value.allList = res.data;
          selectSignTableData.value.list = res.data;
        }
      });
    };
    const handleSelectSignDialog = () => {
      selectSignDialog.value = true;
      searchSealName.value = "";
      selectSignTableData.value.list = selectSignTableData.value.allList;
    };
    const handleSelectSignList = () => {
      selectSignTableData.value.pageNo = 1;
      selectSignTableData.value.list = selectSignTableData.value.allList.filter(
        x => x.sealName.includes(searchSealName.value)
      );
    };
    const handleSelectSign = row => {
      addSign.value.qsf = row.sealName;
      addSign.value.qsfType = row.type;
      addSign.value.qsfId = row.sealId;
      selectSignDialog.value = false;
    };
    const handleMoveStart = () => {};
    const handleMoveEnd = (params, type) => {
      const emitParams = Object.assign({}, params, { type: type });
      emit("setCoordinateParams", emitParams);
    };
    const handleSignMoveStart = () => {};
    const handleSignMoveEnd = async e => {
      if (!e.$refs.maskPdf) {
        return;
      }
      addSign.value.x = poix.value;
      addSign.value.y = poiy.value;
      const { left, bottom } = e.$refs.maskPdf.translatePoi(
        addSign.value.x,
        addSign.value.y
      );
      if (!judgePoiInPdf(left, bottom)) {
        return;
      }
      addSignDialog.value = true;
      getQsztListDiabled();
    };
    const handleAddSign = () => {
      $refs.addSignRef.validate(valid => {
        if (valid) {
          let copyAddSign = deepmerge({}, addSign.value, { clone: true });
          resetAddSign();
          Message.success("添加成功");
          addSignDialog.value = false;
          const emitParams = Object.assign({}, copyAddSign, { type: "sign" });
          emit("setCoordinateParams", emitParams);
        }
      });
    };
    const handleMarketClassifyChange = val => {
      getParamsLibrary();
    };
    const setPoiList = val => {
      emit("setPoiList", val);
    };
    getSelectSignList();
    return {
      activeElTabs,
      tableHeader,
      formParams,
      paramsLibraryList,
      total,
      isEleTemplate,
      signCollapse,
      signListCollapse,
      sealsList,
      copySealsList,
      signListRef,
      top,
      signListHeight,
      signTableHeader,
      qsztList,
      qsrqList,
      addSignDialog,
      addSign,
      addSignRules,
      selectSignDialog,
      selectSignTableData,
      currentSelectSignList,
      selectSignTableHeader,
      searchSealName,
      paramsTableData,
      currentparamsList,
      getCoordinateParams,
      getParamsLibrary,
      handleParamsLibraryList,
      handleCurrentChange,
      getAddSignName,
      getQsztListDiabled,
      handleAddSign,
      getSelectSignList,
      handleSelectSignDialog,
      handleSelectSign,
      handleSelectSignList,
      handleMoveEnd,
      handleMoveStart,
      handleSignMoveStart,
      handleSignMoveEnd,
      setPoiList,
      classifyList,
      handleMarketClassifyChange
    };
  }
});
</script>

<style lang="scss" scoped>
.search {
  margin-bottom: 10px;
}
.pagination {
  text-align: right;
}
.qsfSelectBox {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 15px;
  width: 185px;
  line-height: 32px;
  font-size: 14px;
  color: #c0c4cc;
}
.qsfSelectBoxActive {
  color: #606266;
}
.dragItem {
  cursor: pointer;
}
.dragItem:hover {
  color: var(--primary-color);
}
.collapsetitle {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
  height: 15px;
}
.signArea {
  text-align: center;
  .signAreaMsg {
    color: #999;
  }
  .signAreaBox {
    width: 100px;
    height: 100px;
    line-height: 100px;
    margin: 10px auto;
    color: #f56c6c;
    background-color: #fcebed;
  }
}
</style>
