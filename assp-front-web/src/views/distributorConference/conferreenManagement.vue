<template>
  <el-container>
    <el-main>
      <keep-alive>
        <search-area
          :params.sync="searchParams"
          :paramsConfig="paramsConfig"
          @handle-search="search"
          @handle-select="handleSelect"
          :showAdvanceBtn="false"
          ref="searchArea"
        >
          <template v-slot:button>
            <el-button
              type="primary"
              size="small"
              @click="turnToOther"
              v-if="hasPermission('meeting_delegate')"
              >转办</el-button
            >
            <el-button type="primary" size="small" @click="sendMessage"
              >发送短信通知</el-button
            >
            <el-button
              type="primary"
              size="small"
              @click="openChangeStatus('all')"
              >变更状态</el-button
            >
            <el-button type="primary" size="small" @click="addPerson"
              >新增人员</el-button
            >
            <el-dropdown style="margin-left:8px;">
              <el-button type="primary" size="small">
                导入导出<i class="el-icon-arrow-down el-icon--right"></i>
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item @click.native="getTemplate"
                  >获取导入模版</el-dropdown-item
                >
                <el-dropdown-item>
                  <input
                    type="file"
                    accept="xlsx/xls"
                    name="file"
                    v-show="false"
                    ref="fileToUpload"
                    @change="fileSelected"
                  />
                  <span @click="importExcel">导入数据</span>
                </el-dropdown-item>
                <el-dropdown-item @click.native="exportData"
                  >导出信息</el-dropdown-item
                >
              </el-dropdown-menu>
            </el-dropdown>
          </template>
        </search-area>
      </keep-alive>
      <div class="content">
        <el-table
          :data="tableData"
          border
          style="width: 100%"
          height="70vh"
          header-cell-class-name="header-row"
          @selection-change="handleSelectionChange"
          size="medium"
          v-loading="loading"
        >
          <el-table-column type="selection" width="55" fixed="left">
          </el-table-column>
          <el-table-column label="操作" width="265" fixed="left" align="center">
            <template v-slot="{ row }">
              <el-button type="primary" size="small" @click="view(row)"
                >查看</el-button
              >
              <el-button
                type="primary"
                size="small"
                @click="examine(row)"
                :disabled="row.status !== '2'"
                >审核</el-button
              >
              <el-dropdown style="margin-left:8px;">
                <el-button type="primary" size="small">
                  更多<i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item @click.native="deleted(row)"
                    >删除</el-dropdown-item
                  >
                  <el-dropdown-item @click.native="edit(row)"
                    >编辑</el-dropdown-item
                  >
                  <el-dropdown-item @click.native="openChangeStatus('one', row)"
                    >变更状态</el-dropdown-item
                  >
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
          <el-table-column label="当前节点" prop="nodeNames">
            <template slot-scope="scope">
              {{ scope.row.nodeNames }}
              <span v-if="scope.row.nodeNames === null">流程已结束</span>
            </template>
          </el-table-column>
          <el-table-column
            label="状态"
            prop="status"
            width="120px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-tag :type="Number(row.status) > 3 ? 'warning' : 'success'">{{
                row.status | showStatusName
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="提交者" prop="submitter"></el-table-column>
          <el-table-column label="商场" prop="orgName"> </el-table-column>
          <el-table-column label="商场编码" prop="orgNo" align="center">
          </el-table-column>
          <el-table-column
            label="姓名"
            prop="applicantName"
            align="center"
          ></el-table-column>
          <el-table-column label="类别" prop="applicantType" align="center">
            <template v-slot="{ row }">
              <div>{{ row.applicantType | getTypeName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="性别" prop="applicantGender" align="center">
            <template v-slot="{ row }">
              <div>{{ row.applicantGender | sexName }}</div>
            </template></el-table-column
          >
          <el-table-column
            label="手机号码"
            prop="applicantMobile"
          ></el-table-column>
          <el-table-column
            label="身份证号"
            prop="applicantIdCard"
          ></el-table-column>
          <el-table-column
            label="来程交通工具"
            prop="transportationType"
            align="center"
          >
            <template v-slot="{ row }">
              <div>{{ row.transportationType | transportationType }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="到达站名"
            prop="arrivedSite"
          ></el-table-column>
          <el-table-column
            label="预计到达日期"
            prop="expectedArrivalDate"
          ></el-table-column>
          <el-table-column
            label="预计到达时间"
            prop="expectedArrivalTime"
          ></el-table-column>
          <el-table-column
            label="原指定人"
            prop="formerApplicantName"
          ></el-table-column>
          <el-table-column
            label="原指定人身份证号"
            prop="formerApplicantIdCard"
          >
          </el-table-column>
        </el-table>
        <el-dialog :visible.sync="dialogFormVisible">
          <el-form>
            <el-form-item label="状态">
              <el-select v-model="status" placeholder="请选择">
                <el-option label="确认出席" value="3"></el-option>
                <el-option label="确认缺席" value="4"></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="dialogFormVisible = false">取 消</el-button>
            <el-button type="primary" @click="changeStatus">确 定</el-button>
          </div>
        </el-dialog>
        <el-dialog
          title="发送短信通知"
          @close="cancelMessage"
          :visible.sync="dialogFormVisibleTemplate"
        >
          <el-form :model="messageInfo">
            <el-form-item label="选择短信模板">
              <el-select
                v-model="messageInfo.item"
                placeholder="请选择短信模板"
                value-key="id"
                @change="setMessageContent"
              >
                <el-option
                  v-for="item in messageInfo.list"
                  :key="item.id"
                  :label="item.name"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="正文内容">
              <el-input
                type="textarea"
                v-model="messageInfo.content"
                disabled
              ></el-input>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="cancelMessage()">取 消</el-button>
            <el-button type="primary" @click="beginStart">确 定</el-button>
          </div>
        </el-dialog>

        <el-pagination
          class="pagination"
          :page-size="params.pageSize"
          :current-page.sync="params.pageNum"
          :pager-count="5"
          @current-change="getData()"
          layout="total, prev, pager, next, jumper"
          :total="params.total"
        >
        </el-pagination>
      </div>
    </el-main>
  </el-container>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import { getAsspApiParams } from "@/helper";
import req from "@/request.js";
import formContent from "@/api/formContent.js";
import flow from "@/api/flow.js";
import { Base64 } from "js-base64";
import { mapState } from "vuex";
import Permission from "@/mixins/permission";
import { Loading } from "element-ui";

export default {
  mixins: [Permission],
  components: {
    SearchArea
  },
  filters: {
    showStatusName(val) {
      const nameList = [
        "待商场确认",
        "待补全信息",
        "待审核",
        "确认出席",
        "确认缺席"
      ];
      if (val) {
        return nameList[val];
      }
      return "";
    },
    sexName(val) {
      const map = ["男", "女"];
      return map[parseInt(val)] || "未知";
    },
    getTypeName(val) {
      const nameList = ["参观人员", "参会人员", "参观参会人员"];
      return nameList[val] || "";
    },
    transportationType(val) {
      const nameList = ["飞机", "高铁", "长途客车", "自驾"];
      return nameList[val] || "";
    }
  },
  data: function() {
    return {
      tableData: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "请输入会议名称",
          key: "MEETING_ID_",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "请选择节点",
          key: "NODE_NAMES_",
          type: "base",
          options: [
            {
              label: "新增人员审核",
              value: "新增人员审核"
            },
            {
              label: "商场确认参与者信息",
              value: "商场确认参与者信息"
            },
            {
              label: "商场管理员确认行程信息",
              value: "商场管理员确认行程信息"
            },
            {
              label: "商场管理员审核",
              value: "商场管理员审核"
            }
          ]
        },
        {
          formType: "select",
          placeholder: "请选择状态",
          key: "STATUS_",
          type: "base",
          options: [
            {
              label: "待商场确认",
              value: "0"
            },
            {
              label: "待补全信息",
              value: "1"
            },
            {
              label: "待审核",
              value: "2"
            },
            {
              label: "确认出席",
              value: "3"
            },
            {
              label: "确认缺席",
              value: "4"
            }
          ]
        },
        {
          formType: "input",
          placeholder: "请输入关键字",
          query: "ORG_NAME_,ORG_NO_,APPLICANT_MOBILE_,APPLICANT_NAME_",
          type: "base",
          canSearch: true
        }
      ],
      params: {
        pageNum: 1, //类型：Number  可有字段  备注：当前页
        pageSize: 10,
        meetingId: "",
        total: 0
      },
      currentMeetingId: "",
      currentTaskId: "",
      dialogFormVisible: false,
      status: "4",
      id: "",
      ids: [],
      changeStatusType: "",
      list: [],
      lists: [],
      searchParams: {},
      dialogFormVisibleTemplate: false,
      messageInfo: {
        list: "",
        content: "",
        item: ""
      },
      dataModel: {},
      participationType: "", //报名类型,
      flowId: "",
      meetingItem: {},
      messageFlowKey: "dxfssplc",
      messageFlowId: "",
      loading: false
    };
  },
  watch: {
    currentMeetingId(val, old) {
      if (val) {
        this.searchParams.NODE_NAMES_ = "";
        this.searchParams.STATUS_ = "";
        sessionStorage.setItem("meetingInfo", val);
        this.getMeetingLists(val);
      }
    },
    $route(to) {
      if (to.query) {
        this.getData();
      }
    },
    participationType(val, old) {
      if (val === "ZDCY") {
        this.paramsConfig[1].options = [
          {
            label: "管理员审核",
            value: "管理员审核"
          }
        ];
      } else {
        this.paramsConfig[1].options = [
          {
            label: "新增人员审核",
            value: "新增人员审核"
          },
          {
            label: "商场确认参与者信息",
            value: "商场确认参与者信息"
          },
          {
            label: "商场管理员确认行程信息",
            value: "商场管理员确认行程信息"
          },
          {
            label: "商场管理员审核",
            value: "商场管理员审核"
          }
        ];
      }
    }
  },
  computed: mapState({
    userInfo: state => state.login.currentUser || {}
  }),
  methods: {
    // 搜索
    search(param) {
      this.getData(param);
    },
    handleSelect(param) {
      if (param.key === "MEETING_ID_") {
        this.currentMeetingId = param.val;
        this.getData();
      }
    },
    // 转办
    turnToOther() {
      window.location.href = `${window.context.manage}/taskManager`;
    },
    // 发送短信
    sendMessage() {
      if (this.lists.length > 0) {
        this.dialogFormVisibleTemplate = true;
      } else {
        return false;
      }
      let person = this.lists.map(item => {
        return {
          name: item.applicantName,
          phone: item.applicantMobile
        };
      });
      let phone = [];
      this.lists.map(item => {
        phone.push(item.applicantMobile);
      });
      this.dataModel.fsdxsqjbxx.SEND_TARGET_ = JSON.stringify(person);
      this.dataModel.fsdxsqjbxx.SEND_TARGET_TOOL_ = phone.join("，");
      this.dataModel.fsdxsqjbxx.SUBMIT_SUM_ = this.lists.length;
      this.dataModel.fsdxsqjbxx.DRAFTER_ = this.userInfo.fullname;
      this.dataModel.fsdxsqjbxx.SUBMITTER_ = this.userInfo.fullname;
      this.dataModel.fsdxsqjbxx.SUBMITTER_ID_ = this.userInfo.userId;
      let params = {
        querys: [
          getAsspApiParams("STATUS_", "1", "main", "EQUAL", "AND"),
          getAsspApiParams("TYPE_", "1", "main", "EQUAL", "AND")
        ]
      };
      this.$store.dispatch("shortMessageManage/list", params).then(res => {
        this.messageInfo.list = res.data.value;
      });
    },
    getBpmData() {
      let data = { defId: this.messageFlowId };
      formContent.getFormAndBO(data, handler);
      let _this = this;
      function handler(res) {
        _this.dataModel = res.data;
      }
    },
    // 发起短信流程
    beginStart() {
      this.dialogFormVisibleTemplate = false;
      Loading.service();
      let data = {
        defId: this.messageFlowId,
        data: Base64.encode(JSON.stringify(this.dataModel)),
        supportMobile: 0
      };
      let _this = this;
      function callback(res) {
        Loading.service().close();
        if (res) {
          _this.$message.success("短信流程已发送审批");
        }
      }
      flow.start(data, callback);
      this.messageInfo = {
        list: "",
        content: "",
        item: ""
      };
    },
    // 回填获取模板信息，翻译短信模板变量
    setMessageContent(item) {
      let varibleList = item.content.match(/{(.*?)}/g);
      let varible = [];
      varibleList.map(item => {
        varible.push(item.replace(/{|}/g, ""));
      });
      let templateParamLists = [];
      varible.forEach(element => {
        let templateParam = {
          name: element,
          value: this.meetingItem[element]
        };
        templateParamLists.push(templateParam);
      });
      templateParamLists.forEach(list => {
        item.content = item.content.replace(/{(.*?)}/, list.value);
      });
      this.dataModel.fsdxsqjbxx.SUBJECT_ = item.name;
      this.dataModel.fsdxsqjbxx.CONTENT_ = item.content;
      this.dataModel.fsdxsqjbxx.BELONG_ACTIVITY_ = this.currentMeetingId;
      this.dataModel.fsdxsqjbxx.MESSAGE_TEMPLATE_ID_ = item.id;
      this.dataModel.fsdxsqjbxx.TYPE_ = 1;
      this.dataModel.fsdxsqjbxx.STATUS_ = "0";
      this.dataModel.fsdxsqjbxx.TEMPLATE_PLACEHOLDER_ = JSON.stringify(
        templateParamLists
      );
      this.messageInfo.content = item.content;
    },
    // 改变状态
    openChangeStatus(type, row) {
      this.changeStatusType = type;
      if (type === "all" && this.ids.length < 1) {
        return false;
      }
      this.dialogFormVisible = true;
      if (row) {
        this.id = row.id;
        this.list = row;
      }
    },
    changeStatus() {
      this.dialogFormVisible = false;
      let idLists = [];
      let instIdLists = [];
      if (this.changeStatusType === "one") {
        idLists.push(this.id);
        instIdLists.push(this.list.instId);
      } else {
        this.lists.map(item => {
          idLists.push(item.id);
          instIdLists.push(item.instId);
        });
      }
      let params = {
        ids: idLists,
        key: "status",
        value: this.status
      };
      this.$store
        .dispatch("meetingManage/updateOneColumn", params)
        .then(res => {
          if (res.status) {
            this.$message.success("变更状态成功");
            let _this = this;
            setTimeout(() => {
              _this.getData();
            }, 1000);
          }
        });
      let data = {
        ids: instIdLists
      };
      this.$store
        .dispatch("meetingManage/doEndProcessByIdList", data)
        .then(res => {
          if (res.data.state) {
            this.getMeetingLists(this.currentMeetingId);
          }
        });
    },
    // 批量改变状态
    mulChangeStatus() {},
    // 增加人员
    addPerson() {
      if (!this.currentMeetingId) {
        this.$message.error("请先选择会议");
        return;
      }
      const flowKey = this.meetingItem.flowDefKey;
      let querys = [getAsspApiParams("defKey", flowKey, "main", "IN", "AND")];
      this.$store
        .dispatch("oftenFlow/getFlowList", {
          querys
        })
        .then(res => {
          if (res.data && res.data.rows.length > 0) {
            const flowId = res.data.rows[0].defId;
            this.$router.push({
              path: `/agentStart/${flowId}/0?name=changeSent}`,
              query: { name: "changeSent" }
            });
          }
        });
    },
    // 获取导入模板
    getTemplate() {
      window.location.href =
        "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/templateFiles/%E6%89%B9%E9%87%8F%E5%AF%BC%E5%85%A5%E6%B4%BB%E5%8A%A8%E4%BA%BA%E5%91%98%E4%BF%A1%E6%81%AF%E8%A1%A8.xlsx";
    },
    // 导出
    exportData() {
      let param = this.searchParams;
      let exportParam = {
        meetingId: this.currentMeetingId,
        nodeNames: param.NODE_NAMES_,
        status: param.STATUS_,
        orgName: param.keyWord,
        orgNo: param.keyWord,
        org: param.keyWord,
        applicantMobile: param.keyWord,
        applicantName: param.keyWord
      };
      this.getData(this.searchParams);
      this.$store
        .dispatch("meetingManage/excelExport", exportParam)
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "导出列表.xls");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "导出列表.xls";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
            this.loading = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    },
    // 导入
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    // 表格批量选择
    handleSelectionChange(val) {
      this.lists = val;
      this.ids = val.map(item => {
        return {
          id: item.id
        };
      });
    },
    // 删除
    deleted(row) {
      let params = {
        ids: row.id
      };
      this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$store.dispatch("meetingManage/remove", params).then(res => {
          if (res.status) {
            this.$message.success("删除成功");
            this.getData();
          }
        });
      });
    },
    // 编辑
    edit(row) {
      this.$router.push("/formManage/" + row.instId + "/manage");
    },
    // 审核
    examine(row) {
      const { taskId } = row;
      if (taskId) {
        this.$router.push("/task/" + taskId + "/0");
      } else {
        this.$message.warning("获取不到任务id");
      }
    },
    // 查看
    view(row) {
      const { instId } = row;
      this.$router.push("/inst/" + instId + "/request");
    },
    getData(querysObj) {
      var paramsObj = {};
      if (querysObj) {
        paramsObj = JSON.parse(JSON.stringify(querysObj));
      }
      this.loading = true;
      this.params.nodeNames = paramsObj.NODE_NAMES_ || "";
      this.params.status = paramsObj.STATUS_ || "";
      this.params.keyWord = paramsObj.keyWord || "";
      this.params.meetingId = this.currentMeetingId;
      this.$store.dispatch("meetingManage/pageList", this.params).then(res => {
        if (res.status === 200) {
          this.loading = false;
          this.tableData = res.data.rows;
          this.params = {
            pageNum: res.data.page,
            pageSize: res.data.pageSize,
            total: res.data.total
          };
        }
      });
    },
    getMeetingLists(id) {
      this.loading = true;
      const params = {
        querys: []
      };
      if (id) {
        params.querys.push(getAsspApiParams("ID_", id, "main", "EQUAL", "AND"));
      } else {
        params.querys.push(
          getAsspApiParams("DELETED_", "0", "main", "EQUAL", "AND")
        );
      }
      this.$store.dispatch("meetingManage/listJson", params).then(res => {
        if (res.status === 200) {
          this.loading = false;
          if (id) {
            this.paramsConfig[0].defVal = res.data.rows[0].id;
            this.participationType = res.data.rows[0].participationType;
            this.meetingItem = res.data.rows[0];
          } else {
            this.paramsConfig[0].options = res.data.rows.map(item => {
              return {
                label: item.subject,
                value: item.id
              };
            });
            //初次登录的时候localStorage没有id
            if (this.currentMeetingId == "") {
              this.paramsConfig[0].defVal = res.data.rows[0].id;
              this.currentMeetingId = res.data.rows[0].id;
              this.searchParams.MEETING_ID_ = this.currentMeetingId;
            }
          }
        }
      });
    },
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      let API = `${window.context.portal}/assp/meetingApplyBase/v1/excelImport`;
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      var formData = new FormData();
      formData.append("file", file);
      formData.append("meetingInfoId", this.currentMeetingId);
      req.post(API, formData).then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.getData();
        }
      });
    },
    getMessageflowId() {
      let querys = [
        {
          property: "defKey",
          value: this.messageFlowKey,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "is_main_",
          value: "Y",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        }
      ];
      let data = {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys
      };
      this.$store.dispatch("oftenFlow/getFlowId", data).then(res => {
        if (res.status === 200) {
          this.messageFlowId = res.data.rows[0].defId;
          this.getBpmData();
        }
      });
    },
    cancelMessage() {
      this.dialogFormVisibleTemplate = false;
      this.messageInfo = {
        list: "",
        content: "",
        item: ""
      };
    }
  },
  mounted() {
    this.getMeetingLists();
    this.getMessageflowId();
  },
  created() {
    let id = this.$route.query.id || sessionStorage.getItem("meetingInfo");
    if (id !== undefined && id !== null) {
      this.currentMeetingId = id;
      this.paramsConfig[0].defVal = id;
      this.getData();
    }
  }
};
</script>
<style lang="scss" scoped>
.content {
  margin-top: 1em;
  .is {
    font-size: 24px;
    color: green;
  }
  .is-not {
    font-size: 24px;
    color: red;
  }
}
.el-table ::v-deep th.header-row {
  background-color: #fafafa;
  font-size: 13px;
}
.pagination {
  float: right;
}
</style>
