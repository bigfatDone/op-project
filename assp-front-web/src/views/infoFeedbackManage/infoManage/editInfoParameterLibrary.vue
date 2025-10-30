<template>
  <div
    class="createInfoParameterLibrary"
    v-loading.fullscreen.lock="fullscreenLoading"
  >
    <el-form
      ref="form"
      :model="formParams"
      :rules="formRules"
      label-width="150px"
    >
      <el-collapse v-model="baseInfo">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            基本信息
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="所属事业部" prop="belongMarketClassify">
                <classifySelector
                  ref="djRelation"
                  v-model="formParams.belongMarketClassify"
                  :permission="noCreated ? 'r' : 'w'"
                  :showAllClassify="noCreated"
                  :updateClassify="updateClassify"
                  :isList="false"
                  classifyType="infoManage"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="参数库名称" prop="name">
                <el-input
                  v-model="formParams.name"
                  placeholder="请输入参数库名称"
                  maxlength="50"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
      <el-collapse v-model="parameterLibraryInfo">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            参数库信息
          </template>
          <div class="parameterLibraryTable">
            <div class="addBtn">
              <el-button
                type="primary"
                icon="el-icon-plus"
                @click="openAddParamsDialog"
                >添加</el-button
              >
            </div>
            <op-table :data="currentList" :maxHeight="400">
              <op-column
                v-for="column in tableHeader"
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
                  <span v-else-if="column.key === 'mockVal'">{{
                    scope.row.paramsType === "SYSTEM"
                      ? scope.row.paramsName
                      : ""
                  }}</span>
                  <span v-else-if="column.key === 'forbid'">
                    <el-popconfirm
                      title="是否变更？"
                      @confirm="scope.row.forbid = Number(!scope.row.forbid)"
                    >
                      <el-button
                        type="text"
                        :disabled="scope.row.paramsType === 'SYSTEM'"
                        slot="reference"
                        >{{ scope.row.forbid ? "是" : "否" }}</el-button
                      >
                    </el-popconfirm>
                  </span>
                  <span v-else>{{ scope.row[column.key] }}</span>
                </template>
              </op-column>
            </op-table>
            <el-pagination
              :current-page.sync="tableData.pageNo"
              :page-sizes="[10, 20, 50, 100, 200, 300]"
              :page-size.sync="tableData.pageSize"
              :total="tableData.list.length"
              layout="total, sizes, prev, pager, next, jumper"
              class="pagination"
            ></el-pagination>
          </div>
        </el-collapse-item>
      </el-collapse>
      <el-form-item>
        <el-button @click="router.back()">返回</el-button>
        <el-button type="primary" @click="saveInfoParameterLibrary()"
          >确认</el-button
        >
      </el-form-item>
    </el-form>
    <el-dialog title="添加参数库" :visible.sync="addParamsDialog" width="600px">
      <el-form
        ref="addParamsRef"
        :model="addParams"
        :rules="addParamsRules"
        label-width="150px"
      >
        <el-form-item label="参数名" prop="paramsName">
          <el-input
            v-model="addParams.paramsName"
            maxlength="20"
            placeholder="请输入参数名"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item label="参数字段类型" prop="paramsType">
          <el-select
            v-model="addParams.paramsType"
            placeholder="请选择"
            :disabled="true"
          >
            <el-option
              v-for="(item, index) in paramsTypeList"
              :key="index"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="是否禁用" prop="forbid">
          <el-select v-model="addParams.forbid" placeholder="请选择">
            <el-option label="是" :value="1"></el-option>
            <el-option label="否" :value="0"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addParamsDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddParams(true)"
          >确认</el-button
        >
        <el-button type="primary" @click="handleAddParams(false)"
          >继续添加</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { computed, defineComponent, getCurrentInstance, ref } from "vue-demi";
import projectMixins from "../mixins/index";
import deepmerge from "deepmerge";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import electronicSignature from "@/api/electronicSignature";
import { Message } from "element-ui";
import classifySelector from "../components/classifySelector";

export default defineComponent({
  name: "createInfoParameterLibrary",
  mixins: [projectMixins],
  components: {
    classifySelector
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    const baseInfo = ref("1");
    const parameterLibraryInfo = ref("1");
    const formParams = ref({
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      name: ""
    });
    const formRules = {
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      name: [{ required: true, message: "请输入参数库名称", trigger: "change" }]
    };
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      {
        name: "参数名",
        key: "paramsName"
      },
      { name: "参数编码", key: "paramsCode" },
      { name: "参数字段类型", key: "paramsType" },
      { name: "绑定字段", key: "mockVal" },
      { name: "是否禁用", key: "forbid" }
    ];
    const tableData = ref({
      list: [],
      pageNo: 1,
      pageSize: 10,
      total: 0
    });
    const addParamsRef = ref(null);
    const addParamsDialog = ref(false);
    const addParams = ref({
      paramsName: "",
      paramsType: "BUSINESS",
      forbid: 0
    });
    const addParamsRules = {
      paramsName: [
        { required: true, message: "请输入参数名称", trigger: "change" }
      ],
      paramsType: [
        { required: true, message: "请选择参数字段类型", trigger: "change" }
      ]
    };
    const { $refs } = proxyGetCurrentInstance();
    const currentList = computed(() => {
      const startIndex =
        (tableData.value.pageNo - 1) * tableData.value.pageSize;
      const endIndex = tableData.value.pageNo * tableData.value.pageSize;
      const list = tableData.value.list.slice(startIndex, endIndex);
      return list;
    });
    const noCreated = computed(() => {
      return route.query.id;
    });
    const allMarketClassifyList = ref({});

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    const saveInfoParameterLibrary = () => {
      $refs.form.validate(valid => {
        if (valid) {
          fullscreenLoading.value = true;
          let ajaxName = "createInfoTemalateLibList";
          if (route.query.id) {
            ajaxName = "modifyInfoTemalateLibList";
          }
          const classsifyObj = allMarketClassifyList.value.find(
            x =>
              x.orgBelongMarketClassify ===
              formParams.value.belongMarketClassify
          );
          formParams.value.belongMarketClassifyName =
            classsifyObj.orgBelongMarketClassifyName;
          // tableData.value.list.forEach(it)
          if (tableData.value.list.length) {
            tableData.value.list.forEach(item => {
              item.belongMarketClassify = formParams.value.belongMarketClassify;
              item.belongMarketClassifyName =
                formParams.value.belongMarketClassifyName;
            });
          }
          electronicSignature[ajaxName]({
            id: route.query.id,
            belongMarketClassify: formParams.value.belongMarketClassify,
            belongMarketClassifyName: formParams.value.belongMarketClassifyName,
            name: formParams.value.name,
            paramsList: tableData.value.list,
            type: "NOTIFY"
          })
            .then(res => {
              if (res.status) {
                Message.success("更新成功！");
                router.back();
              }
            })
            .finally(() => {
              fullscreenLoading.value = false;
            })
            .catch(() => {
              fullscreenLoading.value = false;
            });
        }
      });
    };
    const getInfoParameterLibraryDetail = () => {
      electronicSignature
        .getByIdInfoTemalateLibList({ id: route.query.id })
        .then(res => {
          if (res.status) {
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
            formParams.value.belongMarketClassify =
              res.data.belongMarketClassify;
            tableData.value.list = systemList.concat(businessList);
          }
        });
    };
    const openAddParamsDialog = () => {
      addParamsDialog.value = true;
    };
    const resetAddParams = () => {
      addParams.value.paramsName = "";
      $refs.addParamsRef.resetFields();
    };
    const handleAddParams = isClose => {
      $refs.addParamsRef.validate(valid => {
        if (valid) {
          let copyAddParams = deepmerge({}, addParams.value, { clone: true });
          tableData.value.list.push(copyAddParams);
          resetAddParams();
          Message.success("添加成功");
          if (isClose) {
            addParamsDialog.value = false;
          }
        }
      });
    };
    if (route.query.id) {
      getInfoParameterLibraryDetail();
    }
    return {
      router,
      route,
      fullscreenLoading,
      baseInfo,
      parameterLibraryInfo,
      formParams,
      formRules,
      tableHeader,
      tableData,
      currentList,
      addParamsRef,
      addParamsDialog,
      addParams,
      addParamsRules,
      noCreated,
      allMarketClassifyList,
      updateClassify,
      openAddParamsDialog,
      handleAddParams,
      saveInfoParameterLibrary,
      getInfoParameterLibraryDetail
    };
  }
});
</script>

<style lang="scss" scoped>
.createInfoParameterLibrary {
  .collapsetitle {
    border-left: 3px solid var(--primary-color);
    font-weight: bold;
    font-size: 14px;
    padding-left: 10px;
    color: #666;
    height: 15px;
  }
  .parameterLibraryTable {
    padding: 10px 40px;
    .addBtn {
      text-align: right;
      padding-bottom: 10px;
    }
    .pagination {
      text-align: right;
      padding-top: 10px;
    }
  }
}
</style>
