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
        >
          <template v-slot:button>
            <el-button
              type="primary"
              size="small"
              @click="messageStatusDialog = true"
              >从模板库添加模板</el-button
            >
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
          size="medium"
        >
          <el-table-column label="操作" width="240" fixed="left" align="center">
            <template v-slot="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="changeTemplate(row)"
                >修改</el-button
              >
              <el-button
                type="primary"
                size="small"
                @click="addBusinessTemplate(row, 'changeStatus')"
                >禁用</el-button
              >
              <el-button
                type="danger"
                size="small"
                @click="removeBusinessTemplate(row)"
                >删除
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="id" prop="id" align="center">
          </el-table-column>
          <el-table-column label="模板名称" prop="name" align="center">
          </el-table-column>
          <el-table-column
            label="消息中心模板id"
            prop="messageId"
            align="center"
          >
          </el-table-column>
          <el-table-column
            label="提交状态"
            prop="status"
            width="120px"
            align="center"
          >
            <template slot-scope="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'">{{
                scope.row.status | showStatusName
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="所属功能模块"
            prop="belongActivity"
            align="center"
          ></el-table-column>

          <el-table-column
            label="所属事业部"
            prop="orgBelongClassifyName"
            align="center"
          ></el-table-column>
          <el-table-column label="内容" prop="content"></el-table-column>
        </el-table>
        <el-dialog title="消息中心模板库" :visible.sync="messageStatusDialog">
          <keep-alive>
            <search-area
              :params.sync="searchParams"
              :paramsConfig="paramsConfig"
              @handle-search="searchMessageCenter"
              @handle-select="handleSelect"
              :showAdvanceBtn="false"
            >
              <template v-slot:button>
                <el-button
                  type="primary"
                  size="small"
                  @click="openMessageCenterDialog()"
                  >新增消息中心模板</el-button
                >
              </template>
            </search-area>
          </keep-alive>
          <el-table
            :data="messageCenterList"
            border
            class="content"
            height="400px"
          >
            <el-table-column prop="id" label="id" width="150"></el-table-column>
            <el-table-column
              prop="title"
              label="模板名称"
              align="center"
              width="200"
            ></el-table-column>
            <el-table-column prop="status" label="状态"></el-table-column>
            <el-table-column prop="content" label="内容"></el-table-column>
            <el-table-column
              prop="sysModule"
              align="center"
              label="功能模块"
            ></el-table-column>
            <el-table-column
              prop="sysNode"
              label="推送节点"
              align="center"
            ></el-table-column>
            <el-table-column label="操作" align="center">
              <template slot-scope="scope">
                <el-button
                  type="primary"
                  size="small"
                  @click="openAddBusinessTemplate(scope.row)"
                  >添加</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            class="pagination"
            :page-size="messageCenter.pageSize"
            :current-page.sync="messageCenter.pageNo"
            @current-change="pageFind()"
            layout="total, prev, pager, next, jumper"
            :total="messageCenter.total"
          >
          </el-pagination>
        </el-dialog>
        <el-dialog
          :title="businessTemplateTitle"
          :visible.sync="businessTemplateDialog"
          width="20%"
        >
          <el-form :model="businessTemplateForm" class="templateDialog">
            <el-form-item
              label="模板名称"
              :label-width="formLabelWidth"
              width="100"
            >
              <el-input
                v-model="businessTemplateForm.name"
                autocomplete="off"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="关联消息中心模板"
              :label-width="formLabelWidth"
            >
              <el-select v-model="businessTemplateForm.messageId" disabled>
                <el-option
                  :label="thisTemplateTitle"
                  :value="businessTemplateForm.messageId"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="所属功能模块" :label-width="formLabelWidth">
              <el-select v-model="businessTemplateForm.belongActivit">
                <el-option
                  :label="list.name"
                  :value="list.key"
                  v-for="(list, index) in shortTemplateDicData"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="短信发送方式" :label-width="formLabelWidth">
              <el-select v-model="businessTemplateForm.type">
                <el-option label="系统自动发送短信模板" :value="0"></el-option>
                <el-option label="人工群发短信模板" :value="1"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="所属事业部" :label-width="formLabelWidth">
              <el-select
                v-model="businessTemplateForm.orgBelongClassifyName"
                placeholder="请选择事业部"
              >
                <el-option
                  v-for="(list, index) in classidyLists"
                  :label="list.name"
                  :value="list.code"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="businessTemplateDialog = false">取 消</el-button>
            <el-button type="primary" @click="addBusinessTemplate"
              >确 定</el-button
            >
          </div>
        </el-dialog>
        <el-dialog
          title="新增消息中心模板"
          :visible.sync="messageCenterTemplateDialog"
          width="20%"
        >
          <el-form :model="meessageCenterForm" class="templateDialog">
            <el-form-item label="模板名称" label-width="92px">
              <el-input
                v-model="meessageCenterForm.title"
                autocomplete="off"
              ></el-input>
            </el-form-item>

            <el-form-item label="系统平台" label-width="92px">
              <el-select v-model="meessageCenterForm.sysPlatform" disabled>
                <el-option label="ASSP" value="ASSP"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="功能模块" label-width="92px">
              <el-select v-model="meessageCenterForm.sysModule">
                <el-option
                  :label="list.name"
                  :value="list.key"
                  v-for="(list, index) in shortTemplateDicData"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="推送节点" label-width="92px">
              <el-select v-model="meessageCenterForm.sysNode">
                <el-option
                  label="经销商报名通过"
                  value="DEALERS_AUDIT_PASS"
                ></el-option>
                <el-option label="人工群发短信模板" value="1"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="模板内容" label-width="92px">
              <el-button
                type="primary"
                size="mini"
                class="selectVar"
                @click="selectVarDialog = true"
                >选择变量</el-button
              >
              <el-input
                v-model="meessageCenterForm.content"
                type="textarea"
                autocomplete="off"
                rows="5"
              ></el-input>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="messageCenterTemplateDialog = false"
              >取 消</el-button
            >
            <el-button type="primary" @click="addTemplate">确 定</el-button>
          </div>
        </el-dialog>
        <el-dialog title="选择变量" :visible.sync="selectVarDialog" width="20%">
          <el-form :model="businessTemplateForm" class="templateDialog">
            <el-form-item label="选择数据建摸" label-width="120px">
              <el-select v-model="dataTemplate" value-key="id">
                <el-option
                  v-for="(list, index) in dataTemplateLists"
                  :key="index"
                  :label="list.description"
                  :value="list"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="120px">
              <el-select
                v-model="varItemValue"
                filterable
                placeholder="请输入关键词"
                :remote-method="getVarList"
              >
                <el-option
                  v-for="item in varLists"
                  :key="item.id"
                  :label="item.comment"
                  :value="item.name"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="selectVarDialog = false">取 消</el-button>
            <el-button type="primary" @click="selectedVarItme">确 定</el-button>
          </div>
        </el-dialog>
        <el-pagination
          class="pagination"
          :page-size="params.pageBean.pageSize"
          :current-page.sync="params.pageBean.page"
          :pager-count="5"
          @current-change="getData()"
          layout="total, prev, pager, next, jumper"
          :total="params.pageBean.total"
        >
        </el-pagination>
      </div>
    </el-main>
  </el-container>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import { getAsspApiParams } from "@/helper";
import { mapState } from "vuex";
import uc from "@/api/uc";

export default {
  components: {
    SearchArea
  },
  filters: {
    showStatusName(val) {
      const nameList = ["禁用", "启用"];
      if (val !== null) {
        return nameList[val];
      }
      return "";
    }
  },
  computed: mapState({
    role: state => state.login.currentUser.authorities || {}
  }),
  data: function() {
    return {
      tableData: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "请选择功能模块",
          key: "MEETING_ID_",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "请选择事业部",
          key: "orgBelongClassifyName",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "请选择状态",
          key: "status",
          type: "base",
          options: [
            {
              label: "禁用",
              value: 0
            },
            {
              label: "启用",
              value: 1
            }
          ]
        },
        {
          formType: "input",
          placeholder: "请输入关键字",
          // key: "",
          query: "name",
          type: "base",
          canSearch: true
        }
      ],
      params: {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: []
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
      messageStatusDialog: false,
      messageCenterList: [],
      messageCenter: {
        pageSize: 10,
        pageNo: 1,
        total: 0
      },
      businessTemplateForm: {
        name: "",
        belongActivity: "",
        messageId: "",
        orgBelongClassifyName: "",
        type: 0,
        content: ""
      },
      varItemValue: "",
      thisTemplateTitle: "",
      businessTemplateDialog: false,
      messageCenterTemplateDialog: false,
      formLabelWidth: "125px",
      classidyLists: [],
      businessTemplateTitle: "新增业务模板",
      dataTemplate: {},
      // 消息中心弹窗
      meessageCenterForm: {
        sysPlatform: "ASSP",
        sysModule: "DEALERS_APPLY",
        sysNode: "DESIGNEE_AUDIT_PASS_TEST1",
        sysNodeCategory: "OTHER",
        title: "",
        content: "",
        businessLabel: "",
        channels: "sms_2"
      },
      // 变量弹窗
      selectVarDialog: false,
      dataTemplateLists: [],
      varLists: [],
      varListLoading: false,
      shortTemplateDicData: []
    };
  },
  watch: {
    currentMeetingId(val, old) {
      if (val) {
        sessionStorage.setItem("meetingInfo", val);
      }
    },
    $route(to) {
      if (to.query) {
        this.getData();
      }
    },
    dataTemplate(val) {
      if (val) {
        this.getVarList(val.id);
      }
    }
  },
  methods: {
    // 搜索
    search(param) {
      this.getData(param);
    },
    handleSelect(param) {
      if (param.key === "MEETING_ID_") {
        this.currentMeetingId = param.val;
      }
    },
    // 审核
    examine(row, type) {
      const { proInstId, taskId } = row;
      let handleType = taskId ? taskId : proInstId;
      if (type === "view") {
        this.$router.push("/inst/" + proInstId + "/request");
      } else {
        this.$router.push("/task/" + handleType + "/0");
      }
    },
    getData(querysObj) {
      this.loading = true;
      let querys = [];
      if (querysObj !== undefined) {
        let paramsObj = JSON.parse(JSON.stringify(querysObj));
        if (paramsObj.keyWordAttr) {
          let keyWord = paramsObj.keyWordAttr;
          let keyWordVal = paramsObj.keyWord;
          keyWord.forEach(element => {
            querys.push(
              getAsspApiParams(element, keyWordVal, "queryStr", "LIKE", "OR")
            );
          });
          delete paramsObj.keyWordAttr;
          delete paramsObj.keyWord;
          for (const key in paramsObj) {
            if (paramsObj[key] !== "") {
              querys.unshift(
                getAsspApiParams(key, paramsObj[key], "main", "LIKE", "AND")
              );
            }
          }
        } else {
          for (const key in paramsObj) {
            if (paramsObj[key] !== "") {
              querys.push(
                getAsspApiParams(key, paramsObj[key], "main", "LIKE", "AND")
              );
            }
          }
        }
      } else {
        // querys.push(getAsspApiParams("TYPE_", "1", "mian", "LIKE", "OR"));
      }
      this.params.querys = querys;
      this.$store
        .dispatch("shortMessageManage/listJson", this.params)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            this.tableData = res.data.rows;
            this.params.pageBean = {
              page: res.data.page,
              pageSize: res.data.pageSize,
              total: res.data.total
            };
          }
        });
    },
    pageFind(row) {
      // this.messageStatusDialog = true;
      let params = {
        ...this.messageCenter
      };
      this.$store.dispatch("shortMessageManage/pageFind", params).then(res => {
        if (res.status) {
          this.messageCenterList = res.data.data.records;
          this.messageCenter.total = res.data.data.total;
        }
      });
    },
    openAddBusinessTemplate(row) {
      this.businessTemplateTitle = "新增业务模板";
      this.businessTemplateForm.messageId = row.id;
      this.businessTemplateForm.content = row.content;
      this.thisTemplateTitle = row.title;
      this.businessTemplateDialog = true;
    },
    // 获取全部事业部
    getClassify() {
      uc.getLineTreeList().then(res => {
        if (res) {
          this.classidyLists = res.map(item => {
            return {
              name: item.belongDepartmentName,
              code: item.belongMarketClassify
            };
          });
          this.paramsConfig[1].options = res.map(item => {
            return {
              label: item.belongDepartmentName,
              value: item.belongMarketClassify
            };
          });
        }
      });
    },
    addBusinessTemplate(row, type) {
      console.log(row);
      let params = {};
      if (type === "changeStatus") {
        params = {
          status: row.status === 1 ? 0 : 1,
          id: row.id
        };
      } else {
        params = this.businessTemplateForm;
      }
      this.$store.dispatch("shortMessageManage/save", params).then(res => {
        if (res.status) {
          this.businessTemplateDialog = false;
          this.messageStatusDialog = false;
          if (type === "changeStatus") {
            this.$message({
              type: "success",
              message: "状态修改成功!"
            });
          } else {
            this.$message({
              type: "success",
              message: "添加业务模板成功!"
            });
          }
          this.getData();
        }
      });
    },
    removeBusinessTemplate(row) {
      this.$confirm("是否确定删除?", "提示", {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning"
      })
        .then(() => {
          let params = {};
          params = {
            ids: row.id
          };
          this.$store
            .dispatch("shortMessageManage/remove", params)
            .then(res => {
              if (res.status === 200) {
                this.$message({
                  type: "success",
                  message: "删除成功!"
                });
                this.getData();
              }
            });
        })
        .catch();
    },
    changeTemplate(row) {
      this.businessTemplateTitle = "修改业务模板";
      this.businessTemplateDialog = true;
      this.businessTemplateForm = JSON.parse(
        JSON.stringify(row, [
          "name",
          "belongActivity",
          "messageId",
          "orgBelongClassifyName",
          "type",
          "content",
          "id"
        ])
      );
    },
    getDataTemplateLists() {
      let params = {
        pageBean: { page: 1, pageSize: 50, total: 1 },
        sorter: [{ direction: "DESC", property: "createTime" }]
      };
      this.$store.dispatch("shortMessageManage/varList", params).then(res => {
        this.dataTemplateLists = res.data.rows;
      });
    },
    getVarList(id) {
      let params = {
        id: id
      };
      this.$store
        .dispatch("shortMessageManage/varGetJson", params)
        .then(res => {
          if (res.status === 200) {
            let varLists = res.data.ents;
            console.log("varLists: ", varLists);
            let lists = [];
            varLists.forEach(item => {
              lists = lists.concat(item.attributeList);
            });
            this.varLists = lists;
          }
          // this.dataTemplateLists =res.data.rows
        });
    },
    selectedVarItme() {
      this.meessageCenterForm.value = this.varItemValue;
      this.selectVarDialog = false;
      console.log(this.varItemValue);
      this.meessageCenterForm.content =
        this.meessageCenterForm.content + `{${this.varItemValue}}`;
    },
    // 添加消息中心模板
    addTemplate() {
      let params = this.meessageCenterForm;
      this.$store.dispatch("shortMessageManage/create", params).then(res => {
        if (res.status && res.code === "100000")
          this.$message({
            type: "success",
            message: "添加消息中心模板成功!"
          });
        this.messageCenterTemplateDialog = false;
      });
    },
    openMessageCenterDialog() {
      this.messageCenterTemplateDialog = true;
      this.getDataTemplateLists();
    },
    searchMessageCenter() {
      this.pageFind();
    },
    getDicData() {
      let data = JSON.parse(sessionStorage.getItem("bpmDic")).shortTemplate;
      const map = {};
      const val = [];
      data.forEach(item => {
        map[item.id] = item;
      });
      data.forEach(item => {
        const parent = map[item.parentId];
        if (parent) {
          (parent.children || (parent.children = [])).push(item);
        } else {
          val.push(item);
        }
      });
      data = data.filter(val => val.children.length > 0);
      this.shortTemplateDicData = data;
    }
  },
  mounted() {
    this.getDicData();
    this.getData();
    this.pageFind();
    this.getClassify();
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
.el-table >>> th.header-row {
  background-color: #fafafa;
  font-size: 13px;
}
>>> .templateDialog {
  .el-input,
  .el-textarea {
    width: 220px;
  }
  .selectVar {
    margin-left: 140px;
  }
}
.pagination {
  float: right;
}
</style>
