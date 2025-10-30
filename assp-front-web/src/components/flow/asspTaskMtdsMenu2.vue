<!--
本页面集成了任务中心的待办任务、已办任务、待阅任务、已阅任务、我申请的。在assp中不显示，提供外链到mtds2
-->
<template>
  <el-container>
    <el-main>
      <el-row>
        <el-tabs v-model="currentTabComponent" @tab-click="changeTab">
          <el-tab-pane
            :label="tab.label"
            :name="tab.name"
            :key="index"
            v-for="(tab, index) in tabs"
          ></el-tab-pane>
        </el-tabs>
      </el-row>
      <el-row class="main-content">
        <component :is="currentTabComponent"></component>
      </el-row>
    </el-main>
    <TaskToCopyTo ref="taskToCopyTo" :taskId="ids" />
  </el-container>
</template>

<script>
import { mapState } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import { Message } from "element-ui";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import Todo from "@/components/flow/todo.vue";
import Done from "@/components/flow/done.vue";
import MyRequest from "@/components/flow/myRequest.vue";
import TodoRead from "@/components/flow/todoRead.vue";
import DoneRead from "@/components/flow/doneRead.vue";
import MyDraft from "@/components/flow/myDraft.vue";

export default {
  name: "asspTaskMtdsMenu2",
  components: {
    FlowTree,
    TaskToCopyTo,
    Todo,
    Done,
    MyRequest,
    TodoRead,
    DoneRead,
    MyDraft
  },
  watch: {
    activeName(val) {
      if (val) {
        sessionStorage.setItem("activeName", val);
        this.statusData = null;
      }
    }
  },
  data() {
    return {
      tabs: [
        {
          label: "待办任务",
          name: "Todo"
        },
        {
          label: "已办任务",
          name: "Done"
        },
        {
          label: "待阅任务",
          name: "TodoRead"
        },
        {
          label: "已阅任务",
          name: "DoneRead"
        },
        {
          label: "我申请的",
          name: "MyRequest"
        },
        {
          label: "我的草稿",
          name: "MyDraft"
        }
      ],
      currentTabComponent: "Todo",
      tableData: "",
      date: "",
      currentTree: "",
      fullscreenLoading: true,
      urgentStateConf: {},
      urgentStateConfList: [],
      urgentStateVal: "",
      ids: "", //待办任务id集合
      defaultFiledShowConf: {},
      flowQuerys: [],
      options: [
        {
          value: "",
          label: "全部"
        },
        {
          value: "revoke",
          label: "撤回"
        },
        {
          value: "draft",
          label: "草稿"
        },
        {
          value: "back",
          label: "驳回"
        },
        {
          value: "end",
          label: "结束"
        },
        {
          value: "running",
          label: "运行中"
        }
      ],
      statusData: null
    };
  },
  computed: mapState({
    userInfo: state => state.login.currentUser || {},
    rows: state => state.storeProcess.rows,
    pagination: state => state.storeProcess.pagination,
    total: state => state.storeProcess.total,
    url() {
      let url = "";
      if (this.activeName !== undefined) {
        switch (this.activeName) {
          case "first":
            url = "storeProcess/getTodoByPagination";
            break;
          case "second":
            url = "storeProcess/getDoneByPagination";
            break;
          case "third":
            url = "storeProcess/getNoticeTodoReadList";
            break;
          case "fourth":
            url = "storeProcess/getNoticeDoneReadList";
            break;
          case "five":
            url = "storeProcess/getMyRequestByPagination";
            break;
          default:
            break;
        }
      } else {
        url = "storeProcess/getTodoByPagination";
      }
      return url;
    }
  }),
  methods: {
    setIgnoreDataWorkFlow() {
      // 经销商账号登录进来mtds【营销待办】页，待办tab不要显示补贴的单据；集团账号进来正常显示补贴待办单据和制度待办，要能正常跳转至处理页
      const isIgnoreDataWorkFlow =
        this.userInfo.attributes.departmentType !== "oppein" &&
        this.activeName === "Todo";
      this.$store.dispatch(
        "storeProcess/setIgnoreDataWorkFlow",
        isIgnoreDataWorkFlow
      );
    },
    deleteInstr(instId) {
      this.$confirm("是否确定删除点将单?", "提示", {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning"
      })
        .then(() => {
          this.$http
            .remove("${bpmRunTime}/runtime/instance/v1/remove?ids=" + instId)
            .then(res => {
              if (res.data.state) {
                this.search();
                this.$message({
                  type: "success",
                  message: "删除成功!"
                });
              } else {
                this.$message({
                  type: "info",
                  message: "删除失败"
                });
              }
            });
        })
        .catch(() => {});
    },
    //流程传阅
    taskToCopyTo() {
      if (this.ids == "") {
        Message.warning("请选择要传阅的流程");
        return;
      }
      this.$refs.taskToCopyTo.handleClose(); //父组件调用子组件方法
    },
    //批量勾选待办流程获取
    handleSelectionChange(val) {
      this.ids = "";
      if (val.length > 0) {
        for (let i = 0; i < val.length; i++) {
          this.ids = this.ids + val[i].id + ",";
        }
        this.ids = this.ids.substring(0, this.ids.length - 1);
      }
    },
    //Loading 加载中
    openFullScreen() {
      this.fullscreenLoading = true;
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.$store.dispatch("storeProcess/setPaginationSize", size);
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.$store.dispatch("storeProcess/setPaginationPageNum", currentPage);
      this.search();
    },
    //回车查询
    searchEnterFun: function(e) {
      var keyCode = window.event ? e.keyCode : e.which;
      if (keyCode == 13) {
        this.search("find");
      }
    },
    // 查询
    search(str) {
      this.setIgnoreDataWorkFlow();
      if (str == "find") {
        this.$store.dispatch("storeProcess/setPaginationPageNum", 1);
      }
      let querys = []; //查询条件
      let queryFilter = {};
      let pageBean = { pageBean: this.pagination };
      let beginDate = ""; //开始时间
      let endDate = ""; //结束时间
      let group = "main"; //判断条件
      if (this.tableData) {
        querys = [
          {
            property: "subject_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          },
          {
            property: "proc_inst_id_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          },
          {
            property: "proc_def_name_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          }
        ];
      }
      if (this.urgentStateVal) {
        querys.push({
          property: "urgentStateValue",
          value: this.urgentStateVal,
          group: "main",
          operation: "IN",
          relation: "OR"
        });
      }
      if (this.currentTree) {
        querys.push({
          property: "type_id_",
          value: this.currentTree,
          group: "typeId",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.statusData) {
        querys.push({
          property: "status_",
          value: this.statusData,
          group: "status",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.date) {
        beginDate = utils.formatDate(this.date[0].getTime());
        endDate = utils.formatDate(this.date[1].getTime());
        querys.push({
          property: "tmp.create_time_",
          value: [beginDate, endDate],
          group: "time",
          operation: "BETWEEN",
          relation: "AND"
        });
      }
      querys = querys.concat(this.flowQuerys);
      if (this.activeName === "third") {
        querys = [
          {
            property: "IS_READ_",
            value: 0,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
        if (this.tableData) {
          querys = [];
          querys.push({
            property: "bpm_pro_inst.subject_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          });
          querys.push({
            property: "bpm_task_notice.proc_inst_id_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          });
          querys.push({
            property: "bpm_pro_inst.proc_def_name_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          });
        }
      }
      if (this.activeName === "five") {
        if (this.tableData) {
          querys = [];
          querys.push({
            property: "proc_def_name_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          });
          querys.push({
            property: "subject_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          });
          querys.push({
            property: "id_",
            value: this.tableData,
            group: "main",
            operation: "LIKE",
            relation: "OR"
          });
        }
      }
      queryFilter = { pageBean: this.pagination, querys };
      this.openFullScreen();
      this.$store.dispatch(this.url, queryFilter).then(() => {
        this.fullscreenLoading = false;
        this.$store.dispatch("storeProcess/setIgnoreDataWorkFlow", false);
      });
    },
    //重置
    reset() {
      this.tableData = "";
      this.date = "";
      this.search("find");
    },
    handleRowClick(row) {
      // 已办任务和我申请的，查看任务详情
      if (["second", "five"].includes(this.activeName)) {
        if (row.dataType == "1") {
          this.$router.push({
            name: "flowInst",
            query: {
              instId: row.id
            }
          });
        } else if (row.dataType == "2") {
          this.$router.push({
            path: "marketSubsidyDetail/view/one/one",
            query: {
              id: row.businessId
            }
          });
        } else if (row.dataType == "3") {
          this.$router.push("/BSTaskDetailView/" + row.id + "/" + row.boId);
        } else {
          this.$router.push("/inst/" + row.id + "/request");
        }
        return;
      }
      // 已阅任务
      if (this.activeName === "fourth") {
        if (row.dataType === "1") {
          this.$router.push({
            name: "groupReadDone",
            query: {
              toReadId: row.id
            }
          });
        } else {
          this.$router.push("/inst/" + row.procInstId + "/read/done/" + row.id);
        }
        return;
      }
      // 待阅任务
      if (this.activeName === "third") {
        if (row.dataType === "1") {
          console.log(row);
          this.$router.push({
            name: "flowRead",
            query: {
              toReadId: row.id
            }
          });
        } else {
          this.$router.push("/inst/" + row.procInstId + "/read/" + row.id);
        }
        return;
      }
      // 待办任务
      if (row.status == "SHARE" || row.status == "BACKSHARE") {
        if (row.identityList && row.identityList.length == 1) {
          this.$router.push("/task/" + row.id + "/" + row.identityList[0].id);
        } else {
          let html =
            "<select ref=" +
            Math.random() +
            ' id="approvalLeaderSelect" style="width: 200px;height: 30px;border-radius: 4px;margin: 20px 70px;" ><option value="">请选择</option>';
          row.identityList.forEach(identity => {
            html +=
              '<option value="' +
              identity.id +
              '">' +
              identity.name +
              "</option>";
          });
          html += "</select>";
          let this_ = this;
          this.$alert(html, "请选择一个领导代为审批", {
            dangerouslyUseHTMLString: true,
            beforeClose: function(action, instance, done) {
              if (action == "confirm") {
                let se = document.getElementById("approvalLeaderSelect");
                if (se.selectedIndex == 0) {
                  this.$message.warning("请选择代为审批的领导");
                } else {
                  instance.close();
                  this_.$router.push(
                    "/task/" + row.id + "/" + se[se.selectedIndex].value
                  );
                }
              } else {
                instance.close();
              }
            }
          });
        }
      } else if (row.dataType == "1") {
        // dataType === '1', 表示中台工作流的详情
        this.$router.push({
          name: "flowTask",
          query: {
            taskId: row.taskId,
            instId: row.procInstId
          }
        });
      } else if (row.dataType == "2") {
        // dataType === '2', 代表制度审核的详情
        this.$router.push({
          path: "marketSubsidyDetail/audit/one/one",
          query: {
            id: row.taskId
          }
        });
      } else if (row.dataType == "3") {
        this.$router.push("/BSTaskDetailHandle/" + row.taskId + "/" + row.boId);
      } else {
        this.$router.push({
          path: "/task/" + row.id + "/0",
          query: { single: true }
        });
      }
    },
    //子组件传值父组件(待办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store.dispatch(this.url, pageBean).then(() => {
          this.fullscreenLoading = false;
        });
      } else {
        let ids = [];
        this.getFlowTrees(data, ids);
        this.currentTree = ids.join(",");
        this.search("find");
      }
    },
    getFlowTrees(data, ids) {
      ids.push(data.id);
      let arr = data.children;
      for (var i = 0; i < arr.length; i++) {
        this.getFlowTrees(arr[i], ids);
      }
    },
    formatConfListToObj() {
      let editConfObj = {};
      let tempList = JSON.parse(JSON.stringify(this.filedShowConfList));
      tempList.forEach(c => {
        let key = c.name;
        editConfObj[key] = c;
      });
      this.$set(this, "defaultFiledShowConf", editConfObj);
    },
    changeTab() {
      this.tableData = "";
      this.search("find");
    },
    statusChange(value) {
      this.statusData = value;
      this.search("find");
    }
  },
  created() {
    this.setIgnoreDataWorkFlow();
    if (sessionStorage.getItem("activeName")) {
      this.activeName = sessionStorage.getItem("activeName");
    }
    // let this_ = this;
    // this.$http
    //   .get("${portal}/sys/sysProperties/v1/getByAlias?alias=taskListFiledConf")
    //   .then(function(resp) {
    //     if (resp.data) {
    //       this_.filedShowConfList = resp.data;
    //       this_.formatConfListToObj();
    //     }
    //   });
    // let relevantFlow = null;
    // if (sessionStorage.getItem("relevantFlow" !== null)) {
    //   let relevantFlowitem = JSON.parse(sessionStorage.getItem("relevantFlow"))[
    //     "v-todo"
    //   ];
    //   relevantFlow = JSON.parse(relevantFlowitem);
    // }
    // let typeIds = [];
    // let flowIds = [];
    // if (relevantFlow !== null) {
    //   relevantFlow.flowType.forEach(item => {
    //     typeIds.push(item.defKey);
    //   });
    //   relevantFlow.flow.forEach(item => {
    //     flowIds.push(item.defKey);
    //   });
    // }
    // // 流程类型id先写死
    // let flowtypeLists = typeIds.length > 0 ? typeIds : [];
    // let flowLists = flowIds.length > 0 ? flowIds : [];
    // this.flowQuerys = [];
    // if (flowtypeLists.length > 0) {
    //   this.flowQuerys.push(
    //     getAsspApiParams("TYPE_ID_", flowtypeLists, "groupUrgent", "IN", "OR")
    //   );
    // }
    // if (flowLists.length > 0) {
    //   this.flowQuerys.push(
    //     getAsspApiParams("PROC_DEF_KEY_", flowLists, "groupUrgent", "IN", "AND")
    //   );
    // }
    // if (this.activeName === "third") {
    //   this.flowQuerys.push(
    //     getAsspApiParams("IS_READ_", 0, "main", "EQUAL", "AND")
    //   );
    // }
    // let pageBean = {
    //   pageBean: { page: "1", pageSize: "10", showTotal: "true" },
    //   querys: this.flowQuerys
    // }; //初次加载默认pageBean
    //
    // this.$store
    //   .dispatch("storeProcess/getUrgentStateConf", { getConf: true })
    //   .then(data => {
    //     this.$store.dispatch(this.url, pageBean).then(() => {
    //       //页面加载调用tudo.js里面的分页方法
    //       this.fullscreenLoading = false;
    //     });
    //     if (data.conf) {
    //       try {
    //         data.conf = JSON.parse(data.conf);
    //       } catch (error) {
    //         data.conf = eval("(" + data.conf + ")");
    //       }
    //       this.urgentStateConfList = data.conf;
    //       let conf = {};
    //       for (let index = 0, c; (c = data.conf[index++]); ) {
    //         if (c.default) {
    //           this.urgentStateConf.defaultValue = c.state;
    //         }
    //         conf[c.state] = c;
    //       }
    //       this.urgentStateConf.conf = conf;
    //     }
    //   });
  }
};
</script>

<style lang="stylus" scoped>
::v-deep .main-content .el-main {
  padding: 0;
  overflow-x: hidden;
}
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

.top-title {
  line-height:58px;
  margin-left:20px;
  font-size :16px;
  color: #a2a2a2;
}
>>>.el-tree {
    position: relative;
    cursor: default;
    background: #FFF;
    color: #303133;
    font-size :13px;
}
.searchButton {
  margin-left: 20px
}
</style>
