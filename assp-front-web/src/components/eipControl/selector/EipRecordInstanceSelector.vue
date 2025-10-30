<template>
  <div>
    <record-instance-selector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :ganged="ganged"
      :single="single"
      :name="name"
      :permission="permission"
      :data="data"
      :table-columns="tableColumns"
      :pagination="pagination"
      @load="onLoadData"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></record-instance-selector>
  </div>
</template>

<script>
import RecordInstanceSelector from "@/components/selector/RecordInstanceSelector.vue";
import utils from "@/hotent-ui-util.js";

export default {
  name: "EipRecordInstanceSelector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: { RecordInstanceSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: "instSubject", label: "标题", width: "280" },
        { prop: "instId", label: "编码", width: "160" },
        { prop: "processName", label: "名称", width: "160" },
        { prop: "createDt", label: "创建时间", width: "160" }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        showTotal: true
      }
    };
  },
  mounted() {},
  created() {},
  methods: {
    onConfirm(data) {
      if (!data.length) {
        this.$emit("input", "");
        return;
      }
      const { instSubject } = data[0];
      this.$emit("input", instSubject);
    },
    onRemove() {
      this.$emit("input", "");
    },
    onLoadData(param, callback) {
      console.log(param);
      let postData = {
        pageBean: this.pagination,
        querys: [
          {
            property: "inst_status",
            value: "end",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "process_key",
            value: "ggbtbatb",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      if (param && param.pageBean) {
        postData.pageBean = param.pageBean;
      }
      if (param && param.querys && param.querys.length > 0) {
        postData.querys.push({
          property: "inst_subject",
          value: param.querys[0].value,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      // 加上 组织编码和事业线
      if (this.ganged) {
        Object.keys(this.ganged.bind).map(key => {
          const value = utils.getValueByConfigKey(this, this.ganged.bind, key);
          console.log(key, value);
          if (this.ganged.bind[key] && value) {
            postData.querys.push({
              property: key,
              value: value,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            });
          }
        });
      }
      this.$http
        .post(
          "${portal}/assp/activityApplyBase/v1/listJson?isBatch=false&isMobile=true",
          postData
        )
        .then(resp => {
          console.log(resp);
          let result = resp.data;
          if (result) {
            this.data = result.rows;
            this.pagination.page = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
            this.data.map(item => {
              item.id = item.instId;
            });
          }
        })
        .finally(() => {
          callback && callback();
        });
    }
  }
};
</script>

<style scoped></style>
