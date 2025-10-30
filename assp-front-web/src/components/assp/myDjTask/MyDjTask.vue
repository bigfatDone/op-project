<template>
  <el-container>
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main>
        <el-form
          :inline="true"
          label-position="right"
          size="small"
          label-width="80px;"
          label-suffix=":"
        >
          <el-form-item label="点将类型">
            <HtSelectDic
              style="display:inline-block;"
              v-model="querys[0].value"
              dickey="djlx"
              placeholder="全部"
            ></HtSelectDic>
          </el-form-item>
          <el-form-item label="状态">
            <el-select placeholder="全部" v-model="querys[1].value" clearable>
              <el-option
                v-for="(item, index) in statusArray"
                :key="index"
                :label="item.text"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="阅读状态" v-if="activeName == 'notice'">
            <el-select placeholder="全部" v-model="readStatusModel" clearable>
              <el-option
                v-for="item in readStatus"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              style="width:380px"
              clearable
              placeholder="请输入标题名称、商场名称、组织编码关键词"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              style="margin-left: 20px"
              size="small"
              type="primary"
              @click="search(true)"
              >搜索
            </el-button>
            <el-button
              style="margin-left: 20px"
              type="text"
              @click="downloadQrcode(false)"
              >下载APP待办二维码
            </el-button>
          </el-form-item>
        </el-form>
        <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
          <el-tab-pane label="待办任务" name="pending">
            <MyDjPendingTask
              ref="pending"
              v-if="activeName == 'pending'"
            ></MyDjPendingTask>
          </el-tab-pane>
          <el-tab-pane label="已办任务" name="done">
            <MyDjDoneTask ref="done" v-if="activeName == 'done'"></MyDjDoneTask>
          </el-tab-pane>
          <el-tab-pane label="传阅任务" name="notice">
            <MyDjNoticeList
              ref="notice"
              v-if="activeName == 'notice'"
            ></MyDjNoticeList>
          </el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import req from "@/request.js";
import QRCode from "qrcode";
import { mapState, mapActions } from "vuex";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import MyDjPendingTask from "@/components/assp/myDjTask/MyDjPendingTask.vue";
import MyDjDoneTask from "@/components/assp/myDjTask/MyDjDoneTask.vue";
import MyDjNoticeList from "@/components/assp/myDjTask/MyDjNoticeList.vue";

export default {
  name: "myDjTask",
  components: {
    HtSelectDic,
    MyDjPendingTask,
    MyDjDoneTask,
    MyDjNoticeList
  },
  data() {
    return {
      activeName: "pending",
      queryStr: "",
      querys: [
        {
          property: "DJS_TYPE_",
          value: "",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "bpm_pro_inst_status_",
          value: "",
          operation: "LIKE",
          relation: "AND"
        }
      ],
      readStatus: [
        { value: "未读", label: "未读" },
        { value: "已读", label: "已读" }
      ],
      readStatusModel: null,
      propQuerys: []
    };
  },
  created() {
    let activeName = localStorage.getItem("activeName");
    if (activeName) {
      this.activeName = activeName;
    }
  },
  computed: mapState({
    statusArray: function() {
      if (this.activeName == "pending") {
        return [
          { text: "运行中", value: "running", type: "success" },
          { text: "驳回", value: ["back", "backToStart"], type: "danger" }
          // { text: "驳回到发起人", value: "backToStart", type: "danger" },
          // { text: "撤回", value: "revoke", type: "warning" }
        ];
      } else {
        return [
          { text: "运行中", value: "running", type: "success" },
          { text: "结束", value: "end", type: "info" },
          { text: "驳回", value: ["back", "backToStart"], type: "danger" },
          // { text: "驳回到发起人", value: "backToStart", type: "danger" },
          // { text: "撤回", value: "revoke", type: "warning" },
          // { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
          { text: "撤销", value: "cancel", type: "warning" },
          { text: "终止", value: "manualend", type: "info" }
        ];
      }
    }
  }),
  methods: {
    // 查询
    search(resetPage) {
      this.propQuerys = [];
      this.querys.forEach(item => {
        item.operation = item.value.includes("back") ? "IN" : "LIKE";
        if (item.value) {
          this.propQuerys.push(item);
        }
      });
      if (this.activeName == "notice" && this.readStatusModel) {
        this.propQuerys.push({
          property: "bpm_task_notice_done_id_",
          value: "",
          operation: this.readStatusModel == "已读" ? "NOTNULL" : "IS_NULL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        let queryStrArr = [
          {
            property: "bpm_pro_inst_subject_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "org_name_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "ORG_ID_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          }
        ];
        this.propQuerys = this.propQuerys.concat(queryStrArr);
      }
      this.$refs[this.activeName].search(this.propQuerys, resetPage);
    },
    handleClick(tab, event) {
      this.activeName = tab.name;
      localStorage.setItem("activeName", this.activeName);
    },
    downloadQrcode() {
      QRCode.toDataURL(req.getContext().mobile + "/home").then(res => {
        this.downloadImg(res);
      });
    },
    downloadImg(value) {
      const img = new Image();
      img.src = value;
      img.setAttribute("crossOrigin", "Anonymous");
      img.onload = function() {
        const canvas = document.createElement("canvas");
        canvas.width = 230;
        canvas.height = 230;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
          console.log("blob", blob);
          let blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = "APP待办二维码.png";
          a.click();
        });
      };
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.todo-header-row {
	background-color: #fafafa;
	font-size: 13px;
}

.el-table >>> tr.todo-row {
	font-size: 13px;
	color: #000;
}

.el-container {
	background-color: #fff;
}

.el-row {
	margin-bottom: 20px;
}

.el-header {
	border-bottom: 1.5px solid #ededed;
}

.todo-subject {
	cursor: pointer;
}

.todo-subject {
	color: #2761ff;
}

.el-dropdown {
	vertical-align: top;
}

.el-dropdown + .el-dropdown {
	margin-left: 15px;
}

.el-icon-arrow-down {
	font-size: 12px;
}
</style>
