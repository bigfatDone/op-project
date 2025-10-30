<template>
  <div>
    <el-table
      :height="tableHeight"
      :data="tableData"
      :border="true"
      style="width: 100%"
    >
      <el-table-column type="index" width="50" label="序号" align="center" />
      <el-table-column
        v-for="(item, index) in tableHeadList"
        :fixed="item.fixed"
        :key="index"
        :type="item.type"
        :prop="item.prop"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="scope">
          <div v-if="item.render">
            <expand-dom :row="scope.row" :render="item.render"></expand-dom>
          </div>
          <div v-else-if="item.openUrl">
            <el-link @click="handleOpenPage(scope.row, item)" type="primary"
              >{{
                item.format
                  ? item.format(scope.row[item.prop], scope.row)
                  : scope.row[item.prop]
              }}
            </el-link>
          </div>
          <div v-else-if="item.openFiles">
            <el-button
              v-if="scope.row[item.prop]"
              type="text"
              @click="handleFiles(scope.row[item.prop])"
              >查看附件
            </el-button>
          </div>
          <div v-else-if="item.format">
            {{ item.format(scope.row[item.prop], scope.row) }}
          </div>
          <div v-else-if="item.formatType">
            {{ formatItem(scope.row[item.prop], scope.row, item) }}
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
      <el-table-column
        v-if="btnWarpWidth"
        label="操作"
        fixed="right"
        :width="btnWarpWidth"
        align="center"
      >
        <template v-slot="{ row }">
          <slot :row="row"></slot>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog title="文件查看" :visible.sync="dialogVisible" width="60%">
      <div class="no-show-delete">
        <op-file-upload
          v-model="attachments"
          :isDelete="false"
          business-type="Public"
          :isUpload="false"
        ></op-file-upload>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import dayjs from "dayjs";
export default {
  components: {
    expandDom: {
      functional: true,
      props: {
        row: Object,
        render: Function,
        index: Number,
        column: {
          type: Object,
          default: null
        }
      },
      render: (h, ctx) => {
        const params = {
          row: ctx.props.row,
          index: ctx.props.index
        };
        if (ctx.props.column) params.column = ctx.props.column;
        return ctx.props.render(h, params);
      }
    }
  },
  props: {
    tableHeight: {
      type: Number,
      default: 400
    },
    btnWarpWidth: {
      type: String,
      default: null
    },
    hasBpmDic: {
      type: Boolean,
      default: false
    },
    handleFunc: {
      type: Function,
      default: () => {}
    },
    tableData: {
      type: Array,
      default: () => []
    },
    tableHeadList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      bpmDic: {},
      dialogVisible: false,
      attachments: []
    };
  },
  mounted() {
    if (this.hasBpmDic) {
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.bpmDic = res;
      });
    }
  },
  methods: {
    formatJson(filterVal, jsonData) {
      let that = this;
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key.trim()], v);
          } else if (j.formatType) {
            return that.formatItem(v[j.key.trim()], v, j);
          } else {
            return v[j.key.trim()];
          }
        })
      );
    },
    formatItem(value, row, filter) {
      if (value === "" || value === null || value === undefined) return "";
      let formatValue = filter.formatValue; //formatValue辅助formatType使用
      let formatType = filter.formatType; //formatType类型"time":时间，"dic":字典，"data":本地data/props，"method"方法
      if (formatType == "dic") {
        const dicList = this.bpmDic[formatValue];
        if (dicList && dicList.length) {
          let item = dicList.find(v => {
            return v.key == value;
          });
          return item ? item.name : value;
        }
      } else if (formatType == "time") {
        //formatValue: "YYYY-MM-DD HH:mm:ss"//默认格式YYYY-MM-DD HH:mm:ss
        return dayjs(value).format(formatValue || "YYYY-MM-DD HH:mm:ss");
      } else if (formatType == "method") {
        this.handleFunc && this.handleFunc(formatValue, value, row);
      } else if (formatType == "data") {
        const filterList = this[formatValue] || filter.formatValue2;
        let formatValue1 = filter.formatValue1; //formatValue1 用于formatType == “data”，且匹配对象为Object的时候使用，例如{key: "key", name: "name"},
        if (filterList) {
          if (!formatValue1) {
            return filterList[value] || value;
          } else {
            let fKey = formatValue1.key || "key";
            let fName = formatValue1.name || "name";
            let item = filterList.find(v => {
              return v[fKey] == value;
            });
            return item ? item[fName] : value;
          }
        }
      }
      return value;
    },
    handleOpenPage(row, item) {
      item.handleOpenUrl(this, row, item);
    },
    handleFiles(item) {
      this.dialogVisible = true;
      this.attachments = JSON.parse(item);
      this.attachments.forEach(item => {
        const files = JSON.parse(item.response.value);
        item.url = files.filePath;
      });
    }
  }
};
</script>
