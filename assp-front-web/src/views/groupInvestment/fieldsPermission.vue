<template>
  <div class="fields-permission-container" v-loading.fullscreen.lock="loading">
    <div class="header">
      <h3>{{ route.query.belongMarketClassifyName }} - 字段权限配置</h3>
      <div class="actions">
        <el-input
          v-model="searchText"
          placeholder="输入字段名关键词搜索"
          size="small"
          style="width: 200px; margin-right: 30px;"
          clearable
        >
          <i slot="prefix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <template v-if="hasPermission('groupInvestment_system_show')">
          <el-switch
            v-model="showSystemFields"
            size="small"
            style="margin-right: 10px;"
            @change="toggleSystemFields"
          ></el-switch>
          <span style="margin-right: 30px;">显示/隐藏系统字段</span>
        </template>
        <el-button type="primary" size="small" @click="save" v-if="isEdit">
          保存
        </el-button>
        <el-button size="small" @click="goBack">
          返回
        </el-button>
      </div>
    </div>

    <!-- <div class="batch-actions" v-if="isEdit">
      <span>批量操作:</span>
      <el-button size="mini" @click="batchSetNode('FORM', true)"
        >全部显示-招商信息</el-button
      >
      <el-button size="mini" @click="batchSetNode('FORM', false)"
        >全部隐藏-招商信息</el-button
      >
      <el-button size="mini" @click="batchSetNode('COLLECT', true)"
        >全部显示-资料收集</el-button
      >
      <el-button size="mini" @click="batchSetNode('COLLECT', false)"
        >全部隐藏-资料收集</el-button
      >
      <el-button size="mini" @click="batchSetNode('JOIN', true)"
        >全部显示-加盟收集</el-button
      >
      <el-button size="mini" @click="batchSetNode('JOIN', false)"
        >全部隐藏-加盟收集</el-button
      >
      <el-button size="mini" @click="batchSetNode('COLLECT_PROCESS', true)"
        >全部显示-资质审批</el-button
      >
      <el-button size="mini" @click="batchSetNode('COLLECT_PROCESS', false)"
        >全部隐藏-资质审批</el-button
      >
      <el-button size="mini" @click="batchSetNode('JOIN_PROCESS', true)"
        >全部显示-加盟审批</el-button
      >
      <el-button size="mini" @click="batchSetNode('JOIN_PROCESS', false)"
        >全部隐藏-加盟审批</el-button
      >
    </div> -->

    <div class="table-container">
      <el-collapse v-model="activeGroups" accordion>
        <el-collapse-item
          v-for="group in filteredGroups"
          :key="group.name"
          :title="`${group.label} (${group.fields.length}个字段)`"
          :name="group.name"
        >
          <el-table
            :data="group.fields"
            style="width: auto;margin: 10px 40px;"
            size="small"
            border
            stripe
          >
            <el-table-column
              prop="label"
              label="表单字段"
              width="200"
              fixed="left"
            >
              <template slot-scope="scope">
                <span :title="scope.row.label">
                  {{ scope.row.label }}
                  <el-tag
                    v-if="scope.row.systemKey"
                    type="primary"
                    size="mini"
                    style="margin-left: 6px;"
                    >系统</el-tag
                  >
                </span>
              </template>
            </el-table-column>

            <el-table-column label="招商信息字段" width="120" align="center">
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.nodes.FORM"
                  active-color="#13ce66"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column label="资质收集字段" width="120" align="center">
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.nodes.COLLECT"
                  active-color="#13ce66"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column label="加盟收集字段" width="120" align="center">
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.nodes.JOIN"
                  active-color="#13ce66"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column
              label="资质审批流程字段"
              width="120"
              align="center"
            >
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.nodes.COLLECT_PROCESS"
                  active-color="#13ce66"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column
              label="加盟审批流程字段"
              width="120"
              align="center"
            >
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.nodes.JOIN_PROCESS"
                  active-color="#13ce66"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column
              label="系统字段"
              width="100"
              align="center"
              v-if="hasPermission('groupInvestment_form_system_config')"
            >
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.systemKey"
                  active-color="#409EFF"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column
              label="必填"
              width="80"
              align="center"
              v-if="hasPermission('groupInvestment_form_required')"
            >
              <template slot-scope="scope">
                <el-switch
                  v-model="scope.row.required"
                  active-color="#E6A23C"
                  inactive-color="#C0C4CC"
                  :disabled="!isEdit"
                ></el-switch>
              </template>
            </el-table-column>

            <el-table-column
              label="字段类型"
              width="180"
              v-if="hasPermission('groupInvestment_system_show')"
            >
              <template slot-scope="scope">
                <el-tag
                  size="mini"
                  :type="getFieldTypeColor(scope.row.fieldType)"
                >
                  {{ scope.row.fieldType }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              label="字段Key"
              v-if="hasPermission('groupInvestment_system_show')"
            >
              <template slot-scope="scope">
                <code>{{ scope.row.key }}</code>
              </template>
            </el-table-column>

            <el-table-column
              label="操作"
              width="80"
              align="center"
              v-if="isEdit && hasPermission('groupInvestment_form_delete')"
            >
              <template slot-scope="scope">
                <el-button
                  type="danger"
                  size="mini"
                  icon="el-icon-delete"
                  @click="deleteField(scope.row, scope.$index)"
                  title="删除"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, getCurrentInstance } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import {
  fieldsConfig,
  fieldGroups,
  processNodes
} from "./constract/fieldsConfig";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import investment from "@/api/investment";
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "FieldsPermission",
  mixins: [Permission],
  setup() {
    const vm = getCurrentInstance();
    const router = useRouter();
    // 响应式数据
    const route = useRoute();
    const isEdit = ref(route.query.type == "edit");
    const searchText = ref("");
    const activeGroups = ref(["basic"]);
    const showSystemFields = ref(true);
    const loading = ref(false);
    // 字段配置数据结构
    const fieldsConfigData = ref(null);

    // 计算属性
    const filteredGroups = computed(() => {
      let groups = fieldsConfigData.value;
      if (!groups) {
        return [];
      }
      // 过滤系统字段
      if (!showSystemFields.value) {
        groups = groups.map(group => ({
          ...group,
          fields: group.fields.filter(field => !field.systemKey)
        }));
      }

      // 搜索过滤
      if (searchText.value) {
        groups = groups.map(group => ({
          ...group,
          fields: group.fields.filter(
            field =>
              field.label
                .toLowerCase()
                .includes(searchText.value.toLowerCase()) ||
              field.key.toLowerCase().includes(searchText.value.toLowerCase())
          )
        }));
      }

      return groups.filter(group => group.fields.length > 0);
    });

    // 方法
    const getFieldTypeColor = fieldType => {
      const colorMap = {
        Input: "primary",
        Select: "success",
        Radio: "warning",
        Upload: "info",
        Date: "danger",
        DateTime: "danger",
        Number: "primary",
        Textarea: "warning",
        Table: "success",
        Cascading: "info",
        MultiSelect: "success",
        Dialog: "warning",
        FileList: "info",
        UserSelector: "danger",
        Text: "info",
        Hidden: "info",
        Display: "success",
        Object: "info"
      };
      return colorMap[fieldType] || "primary";
    };

    const toggleSystemFields = () => {
      // 可以在这里添加额外的逻辑
    };

    const batchSetNode = (nodeKey, value) => {
      fieldsConfigData.value.forEach(group => {
        group.fields.forEach(field => {
          if (field.nodes[nodeKey] !== undefined) {
            field.nodes[nodeKey] = value;
          }
        });
      });
      const nodeNames = processNodes;
      Message.success(`已批量设置${nodeNames[nodeKey]}节点权限`);
    };

    const generateFinalConfig = () => {
      const finalConfig = [];

      fieldsConfigData.value.forEach(group => {
        group.fields.forEach(field => {
          const permission = {};
          for (const nodeKey in field.nodes) {
            permission[nodeKey] = field.nodes[nodeKey] ? "w" : "n";
          }

          finalConfig.push({
            key: field.key,
            label: field.label,
            fieldType: field.fieldType,
            permission: permission,
            required: field.required,
            systemKey: field.systemKey,
            group: group.name
          });
        });
      });

      return finalConfig;
    };
    const save = async () => {
      loading.value = true;
      const params = {
        id: route.query.id,
        belongMarketClassify: route.query.belongMarketClassify,
        belongMarketClassifyName: route.query.belongMarketClassifyName,
        confJson: JSON.stringify(generateFinalConfig())
      };
      const res = await investment.formConfModify(params);
      if (res.status) {
        Message.success("保存成功");
      } else {
        Message.error(res.message);
      }
      loading.value = false;
    };
    const goBack = () => {
      router.back();
    };

    const deleteField = async (field, index) => {
      try {
        await MessageBox.confirm(
          `确定要删除字段 "${field.label}" 吗？删除后将无法恢复。`,
          "删除确认",
          {
            confirmButtonText: "确定删除",
            cancelButtonText: "取消",
            type: "warning"
          }
        );

        // 找到对应的分组并删除字段
        fieldsConfigData.value.forEach(group => {
          const fieldIndex = group.fields.findIndex(f => f.key === field.key);
          if (fieldIndex !== -1) {
            group.fields.splice(fieldIndex, 1);
          }
        });

        Message.success("字段删除成功");
      } catch (error) {
        // 用户取消删除，不做任何操作
      }
    };
    async function getDetailConfig() {
      loading.value = true;
      const params = {
        pageNo: 1,
        pageSize: 10,
        belongMarketClassify: route.query.belongMarketClassify
      };
      const res = await investment.pageFindByCriteria(params);
      if (res.status && res.data.records.length) {
        let flatConfig = JSON.parse(res.data.records[0].confJson);

        // 将扁平结构转换为 fieldsConfig 结构
        let groupMap = {};
        flatConfig.forEach(item => {
          const groupName = item.group || "default";
          if (!groupMap[groupName]) {
            groupMap[groupName] = {
              name: groupName,
              label: fieldGroups[groupName] || "", // 根据fieldsConfig.js的label做映射
              fields: []
            };
          }
          // 将permission字段转换为nodes结构
          let nodes = {};
          if (item.permission) {
            Object.keys(item.permission).forEach(nodeKey => {
              // 只要有权限（如"w"），就视为true，否则false
              nodes[nodeKey] = item.permission[nodeKey] === "w";
            });
          }
          groupMap[groupName].fields.push({
            key: item.key,
            label: item.label,
            fieldType: item.fieldType,
            nodes: nodes,
            required: item.required,
            systemKey: item.systemKey
          });
        });
        // 转换为数组
        let fieldsConfig = Object.values(groupMap);
        fieldsConfigData.value = fieldsConfig;
      }
      loading.value = false;
    }
    getDetailConfig();
    return {
      searchText,
      activeGroups,
      showSystemFields,
      fieldsConfig: fieldsConfigData,
      filteredGroups,
      getFieldTypeColor,
      toggleSystemFields,
      batchSetNode,
      generateFinalConfig,
      save,
      route,
      loading,
      goBack,
      isEdit,
      deleteField
    };
  }
});
</script>

<style scoped>
.fields-permission-container {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px 20px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header h3 {
  margin: 0;
  color: #333;
}

.batch-actions {
  margin-bottom: 20px;
  padding: 15px 20px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.batch-actions span {
  margin-right: 10px;
  font-weight: bold;
}

.table-container {
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.footer {
  margin-top: 20px;
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.el-collapse-item__header {
  background: #f8f9fa;
  font-weight: bold;
}

.el-table {
  margin-bottom: 0;
}

.el-table code {
  background: #f1f2f6;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 12px;
  color: #666;
}

.el-switch {
  margin: 0 auto;
}

.dialog-footer {
  text-align: center;
}

.el-input__inner {
  font-family: monospace;
  font-size: 12px;
}
::v-deep .el-table .cell {
  line-height: 1.5 !important;
}
</style>
