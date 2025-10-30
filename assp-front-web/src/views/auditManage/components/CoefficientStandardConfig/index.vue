<template>
  <div class="rule-data-view">
    <el-tabs v-model="activeName" @tab-click="tabClick">
      <el-tab-pane
        :label="`${rule.desc || '制度规则表配置'}`"
        :name="rule.name"
        v-for="rule of ruleDefinationTable"
        :key="rule.name"
        :lazy="true"
      >
        <div class="control-area">
          <el-button type="primary" size="mini" @click="exportTemplate"
            >获取导入模板</el-button
          >
          <el-button type="primary" size="mini" @click="handleImport"
            >导入</el-button
          >
          <el-button type="primary" size="mini" @click="exportRule"
            >导出</el-button
          >
          <input
            type="file"
            accept="xlsx/xls"
            name="file"
            v-show="false"
            ref="fileToUpload"
            @change="fileSelected"
          />
        </div>
        <OpTable
          :data="ruleData"
          :loading="loading"
          :bottomOffset="150"
          :headerCellClassName="headerClass"
        >
          <OpColumn
            v-for="column in rule.config"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :label="column.name"
            :template="column.template"
            :tooltipTemplate="column.tooltipTemplate"
            :prop="column.key"
            :showTooltip="column.showTooltip"
            :ctrlType="column.ctrlType"
            :mutiple="column.mutiple"
          ></OpColumn>
        </OpTable>
      </el-tab-pane>
    </el-tabs>
    <div>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right; margin-top: 10px"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { useRouter } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted, computed } from "vue-demi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

import { signList } from "@/helper/tool";
import moment from "moment";
import { downloadFile } from "@/helper/tool";
import { Message, Loading } from "element-ui";

import audit from "@/api/audit";

export default defineComponent({
  name: "coefficientStandardConfig",
  props: {
    definition: {
      type: Array,
      default: () => []
    },
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const { $refs } = proxyGetCurrentInstance();
    const fileToUpload = ref(null);
    const activeName = ref("rule1");
    const loading = ref(false);
    const allRuleData = ref([]);
    const definition = ref(props.definition);
    const id = ref(props.id);
    const dictTypeList = ref([]);
    const tableData = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });

    const ruleData = computed(() => {
      const _list = allRuleData.value.filter(
        item => item.name === activeName.value
      );
      return _list.map(item => item.rule);
    });
    const currentDef = computed(() => {
      const _item = definition.value.filter(x => x.name === activeName.value);
      if (_item.length > 0) {
        return _item[0].def;
      } else {
        return null;
      }
    });
    const ruleDefinationTable = computed(() => {
      const tableList = definition.value.map(item => {
        const _header = {};
        _header.name = item.name;
        _header.desc = item.desc;
        _header.config = [
          { name: "序号", key: "ruleNo", fixed: "left" },
          ...(item.def.condition_fields || []).map(item => {
            return {
              ctrlType: item.ctrl_type,
              name: handleName(item),
              key: item.field_name,
              width: 120,
              fixed: "left",
              mutiple: item.mutiple,
              template: handleSelect(item, "condition_fields")
            };
          }),
          ...(item.def.callback_fields || []).map(item => {
            return {
              ctrlType: item.ctrl_type,
              name: handleName(item),
              key: item.field_name,
              mutiple: item.mutiple,
              template: handleSelect(item, "callback_fields")
            };
          }),
          ...(item.def.compare_fields || []).map(item => {
            return {
              ctrlType: item.ctrl_type,
              name: handleName(item),
              key: item.field_name,
              mutiple: item.mutiple,
              template: handleSelect(item, "compare_fields")
            };
          }),
          { name: "审计备注", key: "auditDesc", width: "180" }
        ];
        return _header;
      });
      return tableList;
    });

    function search() {
      const params = {
        auditInstConfigId: id.value,
        ruleName: activeName.value,
        pageBean: {
          pageSize: pageParams.value.pageSize,
          page: pageParams.value.pageNo
        }
      };
      loading.value = true;
      audit
        .getAuditInstRuleList(params)
        .then(res => {
          tableData.value = res.rows;
          pageParams.value.total = res.total;
          allRuleData.value = (res.records || res.rows).map(item => {
            const newItem = JSON.parse(item.content);
            newItem.id = item.id;
            newItem.rule.id = item.id;
            newItem.rule.ruleNo = item.ruleNo;
            newItem.rule.auditDesc = item.auditDesc;
            return newItem;
          });
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function reset() {
      pageParams.value.pageNo = 1;
      search();
    }
    function tabClick(tab, event) {
      console.log(tab, event);
      reset();
    }
    // 获取规则定义数据
    function getDefinition() {
      let dictTypeArr = [];
      for (const rule of definition.value) {
        // 适配uc字典选项
        for (const index in rule.def) {
          Array.isArray(rule.def[index]) &&
            rule.def[index].forEach(it => {
              if (it.ctrl_type === "select" && it.dict_type) {
                let dic = it.dict_type.split(",");
                dictTypeArr = dictTypeArr.concat(dic);
              }
            });
        }
      }
      getDicFromUc(dictTypeArr);
    }
    // 获取uc字典数据
    async function getDicFromUc(dictTypeArr) {
      if (dictTypeArr.length === 0) return;
      const res = await audit.getDicfromUc({
        dictTypeList: dictTypeArr
      });
      dictTypeList.value = Array.isArray(res)
        ? res.map(item => {
            return {
              label: item.label,
              value: item.value,
              code: item.code
            };
          })
        : [];
    }
    // 修改条件字段的表头样式
    function headerClass(val) {
      const { columnIndex } = val;
      if (currentDef.value) {
        if (columnIndex < currentDef.value.condition_fields.length + 1)
          return "condition-header";
      }
    }
    // 处理表头名称
    function handleName(item) {
      return `${item.required ? "*" : ""}${item.field_desc}${
        item.append ? item.append : ""
      }`;
    }
    // 处理下拉框数据显示
    function handleSelect(item, type) {
      let template;
      if (item.ctrl_type === "select") {
        template = (h, props) => {
          const row = props.row[type];
          let originText = row[item.field_name];
          // 判断配置字典
          if (!Array.isArray(originText) && originText) {
            originText = [originText];
          }
          if (item.dict_type && Array.isArray(originText)) {
            let dicText = [];
            dictTypeList.value.forEach(item => {
              if (originText.some(i => item.value === i)) {
                dicText.push(item.label);
              }
            });
            originText = dicText;
          }
          return h(
            "span",
            {},
            Array.isArray(originText) ? originText.join(",") : originText
          );
        };
      } else if (item.ctrl_type.indexOf("range") !== -1) {
        template = (h, props) => {
          const row = props.row[type];
          if (
            row[item.field_name] &&
            row[item.field_name].val &&
            row[item.field_name].type
          ) {
            const { val, type } = row[item.field_name];
            const _sign = signList.filter(x => x.value === type);
            if (type && type.length > 3) {
              return h(
                "div",
                {
                  style: {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }
                },
                item.ctrl_type === "range"
                  ? `${val[0]}${_sign[0] ? _sign[0].label : ""}${val[1]} `
                  : `${moment(val[0]).format("YYYY-MM-DD HH:mm:ss")}${
                      _sign[0] ? _sign[0].label : ""
                    }${moment(val[1]).format("YYYY-MM-DD HH:mm:ss")} `
              );
            } else {
              return h(
                "div",
                {
                  style: {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }
                },
                `${_sign[0] ? _sign[0].label : ""}${
                  item.ctrl_type === "range"
                    ? val[0]
                    : moment(val[0]).format("YYYY-MM-DD HH:mm:ss")
                }`
              );
            }
          } else {
            return "";
          }
        };
      } else {
        template = (h, props) => {
          const row = props.row[type];
          let originText = row[item.field_name];
          return h("span", originText);
        };
      }
      return template;
    }
    function exportTemplate() {
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit.exportRuleTemplate({ auditInstId: id.value }).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, "制度导入模版.xlsx");
      });
    }
    const handleImport = () => {
      $refs.fileToUpload[0].value = "";
      $refs.fileToUpload[0].click();
    };
    const fileSelected = () => {
      const file = $refs.fileToUpload[0].files[0];
      const array = file.name.split(".");
      const ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message("请上传xlsx或xls文件");
        return;
      }
      let formData = new FormData();
      formData.append("auditInstId", id.value);
      formData.append("file", file);
      // 导入接口
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit
        .importRuleExcel(formData)
        .then(res => {
          Message.success("导入制度成功");
          reset();
        })
        .finally(() => {
          loadingInstance.close(); // 结束
        });
    };
    function exportRule() {
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit.exportRule({ auditInstId: id.value }).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, "审计制度规则表.xlsx");
      });
    }
    onMounted(async () => {
      await getDefinition();
      search();
    });
    return {
      pageParams,
      activeName,
      fileToUpload,
      loading,
      tableData,
      headerClass,
      ruleData,
      ruleDefinationTable,
      tabClick,
      exportTemplate,
      handleImport,
      exportRule,
      fileSelected,
      search
    };
  }
});
</script>
<style lang="scss" scoped>
.rule-data-view {
  .control-area {
    text-align: right;
    padding-right: 20px;
    margin-bottom: 20px;
  }
  .condition-header {
    background-color: #fdf6ed !important;
  }
}
</style>
<style lang="postcss">
.rule-data-view {
  .condition-header {
    background-color: #fdf6ed !important;
  }
}
</style>
