<template>
  <div class="uc-selector">
    <div class="tags-area" v-if="isShowTagList" @click="isDialogVisible = true">
      <div class="tags-area__content">
        <el-tag
          type="warning"
          class="tags-area__content-tag"
          v-for="(item, index) in tagList"
          :key="index"
          size="small"
        >
          {{ item.label }}
        </el-tag>
      </div>
      <div class="tags-area-text">请选择范围</div>
    </div>
    <el-dialog
      title="范围选择"
      :visible.sync="isDialogVisible"
      :before-close="onCancel"
      fullscreen
      class="selector"
    >
      <el-radio-group v-model="selectType" size="small" class="selector__type">
        <template v-if="showAllSelectType">
          <el-radio label="all" border>全部用户</el-radio>
          <el-radio label="oppein" border>全部集团用户</el-radio>
          <el-radio label="agent" border>全部经销商用户</el-radio>
        </template>
        <el-radio
          label="collection"
          border
          v-if="showOppeinTab || showAgentTab"
          @click.native="toSelectorTabs"
          >指定范围</el-radio
        >
      </el-radio-group>
      <el-container
        v-if="selectType === 'collection'"
        class="selector__container"
      >
        <el-main>
          <el-tabs
            v-model="accountType"
            style="height:64vh;overflow-x: hidden;overflow-y: auto"
            tab-position="left"
            @tab-click="changeAccountType"
          >
            <el-tab-pane label="集团" name="oppein" v-if="showOppeinTab">
              <el-tabs type="card" v-model="oppeinSubType">
                <el-tab-pane
                  label="部门"
                  name="oppein_department"
                  v-if="tabsConfig.includes('oppein_department')"
                >
                  <department-tree-select
                    ref="departmentTreeSelect"
                    :selectList.sync="oppeinDepartmentData"
                  ></department-tree-select>
                </el-tab-pane>
                <el-tab-pane
                  label="人员"
                  name="oppein_person"
                  v-if="tabsConfig.includes('oppein_person')"
                >
                  <person-select
                    type="oppein"
                    :selectList.sync="oppeinPersonData"
                  ></person-select>
                </el-tab-pane>
              </el-tabs>
            </el-tab-pane>
            <el-tab-pane label="经销商" name="agent" v-if="showAgentTab">
              <el-tabs type="card" v-model="agentSubType">
                <el-tab-pane
                  label="岗位"
                  name="agent_position"
                  v-if="tabsConfig.includes('agent_position')"
                >
                  <position-select :selectList.sync="agentPositionData">
                  </position-select>
                </el-tab-pane>
                <el-tab-pane
                  label="专业技能"
                  name="agent_skill"
                  v-if="tabsConfig.includes('agent_skill')"
                >
                  <brand-category-select
                    v-model="agentSkillsData"
                  ></brand-category-select>
                </el-tab-pane>
                <el-tab-pane
                  label="人员"
                  name="agent_person"
                  v-if="tabsConfig.includes('agent_person')"
                >
                  <person-select
                    type="agent"
                    :selectList.sync="agentPersonData"
                  ></person-select>
                </el-tab-pane>
                <el-tab-pane
                  label="线别"
                  name="agent_classify"
                  v-if="tabsConfig.includes('agent_classify')"
                >
                  <classify-select
                    :classify="classify"
                    :selectList.sync="agentClassifyData"
                  ></classify-select>
                </el-tab-pane>
                <el-tab-pane
                  label="商场"
                  name="agent_market"
                  v-if="tabsConfig.includes('agent_market')"
                >
                  <market-select
                    :classify="classify"
                    :config="config"
                    :selectList.sync="agentMarketData"
                  ></market-select>
                </el-tab-pane>
                <el-tab-pane
                  label="招商渠道"
                  name="agent_channel"
                  v-if="tabsConfig.includes('agent_channel')"
                >
                  <channel-select :selectList.sync="agentChannelData">
                  </channel-select>
                </el-tab-pane>
              </el-tabs>
            </el-tab-pane>
          </el-tabs>
        </el-main>
        <el-aside :width="`${selectedListWidth}px`" class="selected-list">
          <el-row>
            <el-col
              :span="(24 * 200) / selectedListWidth"
              class="oppein-list"
              v-if="showOppeinTab"
            >
              <div class="title">已选（欧派集团）</div>
              <div class="content">
                <el-tag
                  type="warning"
                  class="selectTag"
                  closable
                  size="small"
                  v-for="(item, index) in oppeinDepartmentData"
                  :key="index + 'dep'"
                  @close="handleClose('oppein_department', item)"
                  >{{ item.name || item.label }}</el-tag
                >
                <el-tag
                  type="success"
                  class="selectTag"
                  closable
                  size="small"
                  v-for="(item, index) in oppeinPersonData"
                  :key="index + 'dep'"
                  @close="handleClose('oppein_person', item)"
                  >{{ item.name || item.label }}</el-tag
                >
              </div>
            </el-col>
            <el-col
              :span="(24 * 200) / selectedListWidth"
              class="agent-list"
              v-if="showAgentTab"
            >
              <div class="title">已选（经销商）</div>
              <div class="content">
                <el-tag
                  class="selectTag blueColor"
                  closable
                  size="small"
                  v-for="(item, index) in agentPositionData"
                  :key="index + 'pos'"
                  @close="handleClose('agent_position', item)"
                  >{{ item.name || item.label
                  }}{{
                    item.marketClassify === "all"
                      ? ""
                      : `(${item.marketClassifyName})`
                  }}</el-tag
                >
                <el-tag
                  class="selectTag blackColor"
                  closable
                  type="danger"
                  size="small"
                  v-for="(item, index) in agentSkillsData"
                  :key="index + 'pos1'"
                  @close="handleClose('agent_skill', item)"
                  >{{ item.brandName }}{{ item.categoryName }}</el-tag
                >
                <el-tag
                  type="success"
                  class="selectTag"
                  closable
                  size="small"
                  v-for="(item, index) in agentPersonData"
                  :key="index + 'agent_users'"
                  @close="handleClose('agent_person', item)"
                  >{{ item.name }}</el-tag
                >
                <el-tag
                  type="info"
                  class="selectTag"
                  closable
                  size="small"
                  v-for="item in agentMarketData"
                  :key="item.orgId"
                  @close="handleClose('agent_market', item)"
                  >{{ item.orgName }}</el-tag
                >
                <el-tag
                  type="warning"
                  class="selectTag"
                  closable
                  size="small"
                  v-for="item in agentClassifyData"
                  :key="item.classifyId"
                  @close="handleClose('agent_classify', item)"
                  >{{ item.classifyName }}</el-tag
                >
                <el-tag
                  class="selectTag channelColor"
                  closable
                  size="small"
                  v-for="(item, index) in agentChannelData"
                  :key="index + 'pos'"
                  @close="handleClose('agent_channel', item)"
                  >{{ item.channelName
                  }}{{
                    item.marketClassify === "all"
                      ? ""
                      : `(${item.marketClassifyName})`
                  }}</el-tag
                >
              </div>
            </el-col>
          </el-row>
        </el-aside>
      </el-container>
      <div slot="footer">
        <el-button @click="onCancel">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button
          type="primary"
          v-if="config.appName === 'consumerSalesService'"
          @click="exportToExcel()"
          >导 出</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>
<script>
import utils from "@/utils.js";
// TODO: 1、增加外部数据源，来限制可选择的数据
import BrandCategorySelect from "./BrandCategorySelect";
import DepartmentTreeSelect from "./DepartmentTreeSelect";
import MarketSelect from "./MarketSelect";
import PersonSelect from "./PersonSelect";
import PositionSelect from "./PositionSelect";
import ClassifySelect from "./ClassifySelect";
import ChannelSelect from "./ChannelSelect";
import exportExcel from "@/excel/webExport.js";

export default {
  components: {
    BrandCategorySelect,
    DepartmentTreeSelect,
    MarketSelect,
    PersonSelect,
    PositionSelect,
    ClassifySelect,
    ChannelSelect
  },
  props: {
    name: String,
    validate: [String, Object],
    permission: {
      type: String,
      default: "w",
      validator: function(value) {
        return ["b", "w", "r", "n"].indexOf(value) !== -1;
      }
    },
    showAllSelectType: {
      type: Boolean,
      default: true
    },
    isShowTagList: {
      type: Boolean,
      default: true
    },
    dialogVisible: {
      type: Boolean,
      default: false
    },
    currentSelected: {
      type: Object,
      default: () => ({
        code: "",
        department: [],
        positions: [],
        markets: [],
        skills: [],
        users: [],
        classify: []
      })
    },
    tabsConfig: {
      type: Array,
      default: () => [
        "oppein_department",
        "oppein_person",
        "agent_classify",
        "agent_position",
        "agent_skill",
        "agent_person",
        "agent_market"
      ]
    },
    classify: {
      // 用于判断当前可选事业部
      type: [String, Array],
      default: () => []
    },
    // 用于内部组件的个性化配置
    config: {
      type: Object,
      default: () => {
        return {
          department: {},
          positions: {},
          markets: {},
          skills: {},
          users: {},
          classify: {},
          appName: ""
        };
      }
    }
  },
  data() {
    return {
      inputName: null,
      isDialogVisible: false,
      selectType: "allUser",
      accountType: "oppein",
      oppeinSubType: "",
      agentSubType: "",
      oppeinDepartmentData: [],
      oppeinPersonData: [],
      agentPositionData: [],
      agentSkillsData: [],
      agentPersonData: [],
      agentMarketData: [],
      agentClassifyData: [],
      agentChannelData: [],
      codeList: [
        {
          label: "全部用户",
          value: "all"
        },
        {
          label: "全部集团用户",
          value: "oppein"
        },
        {
          label: "全部经销商用户",
          value: "agent"
        }
      ],
      tagList: [] // 提供外层展示的list，通过确定按钮赋值
    };
  },
  computed: {
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      return utils.addRequiredOrNot(this.permission, this.validate, this);
    },
    showOppeinTab() {
      return this.tabsConfig.some(item => item.indexOf("oppein") > -1);
    },
    showAgentTab() {
      return this.tabsConfig.some(item => item.indexOf("agent") > -1);
    },
    selectedListWidth() {
      if (this.showOppeinTab && this.showAgentTab) {
        return 400;
      } else if (this.showOppeinTab || this.showAgentTab) {
        return 200;
      } else {
        return 0;
      }
    }
  },
  created() {
    this.$validator = this.$root.$validator;
    if (!this.showAllSelectType) {
      this.selectType = "collection";
      this.toSelectorTabs();
    }
  },
  watch: {
    dialogVisible(val) {
      this.isDialogVisible = val;
    },
    currentSelected: {
      handler: function(val) {
        if (val.department) {
          this.oppeinDepartmentData = val.department.map(item => {
            return {
              id: item.deptId,
              orgNo: item.orgNo,
              name: item.deptName
            };
          });
        }
        if (val.position) {
          this.agentPositionData = val.position.reduce((prev, cur) => {
            const positionInfo = {
              id: cur.id,
              type: cur.type,
              label: cur.label,
              marketClassify: cur.marketClassify,
              marketClassifyName: cur.marketClassifyName,
              positionId: cur.id,
              positionType: cur.type,
              positionValue: cur.value || cur.positionValue,
              positionName: cur.label
            };
            prev.push(positionInfo);
            return prev;
          }, []);
        }
        if (val.markets) {
          this.agentMarketData = val.markets.reduce((prev, cur) => {
            const marketInfo = {
              orgId: cur.orgId,
              orgName: cur.orgName,
              orgNo: cur.orgNo,
              orgRegion: cur.orgRegion
            };
            prev.push(marketInfo);
            return prev;
          }, []);
        }
        if (val.skills) this.agentSkillsData = val.skills;
        if (val.classify) this.agentClassifyData = val.classify;
        if (val.users) {
          const _oppein = [];
          const _agent = [];
          val.users.forEach(item => {
            item.userId = item.id;
            item.userName = item.name;
            const userInfo = {
              id: item.id,
              name: item.name,
              userId: item.id,
              userName: item.name,
              account: item.account,
              orgNo: item.orgNo,
              orgId: item.orgId,
              departmentNo: item.departmentNo,
              positionType: item.positionType
            };
            if (item.orgNo === "OPPEIN.COM") {
              _oppein.push(userInfo);
            } else {
              _agent.push(userInfo);
            }
          });
          if (val.channel) {
            this.agentChannelData = val.channel.reduce((prev, cur) => {
              const channelInfo = {
                channelId: cur.channelId,
                channelCode: cur.channelCode,
                channelName: cur.channelName,
                marketClassify: cur.marketClassify,
                marketClassifyName: cur.marketClassifyName
              };
              prev.push(channelInfo);
              return prev;
            }, []);
          }
          this.oppeinPersonData = _oppein;
          this.agentPersonData = _agent;
        }
        if (val.code) {
          this.selectType = val.code;
        }
        this.setTagsList();
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    onCancel() {
      this.$emit("update:dialogVisible", false);
      this.isDialogVisible = false;
    },
    // 切换顶部radio时触发的事件，用户初始化选中tab
    toSelectorTabs() {
      if (this.showOppeinTab) {
        this.accountType = "oppein";
        this.oppeinSubType = this.tabsConfig.find(
          val => val.indexOf("oppein") > -1
        );
      } else if (this.showAgentTab) {
        this.accountType = "agent";
        this.agentSubType = this.tabsConfig.find(
          val => val.indexOf("agent") > -1
        );
      } else {
        this.accountType = "";
      }
    },
    // 切换oppein和agent时，初始化subtabs
    changeAccountType(val, event) {
      // el-tabs好像是对隐藏的tab默认赋字符串‘0’,有待确认
      if (
        val.name === "oppein" &&
        (!this.oppeinSubType || this.oppeinSubType === "0")
      ) {
        this.oppeinSubType = this.tabsConfig.find(
          val => val.indexOf("agent") > -1
        );
      } else if (
        val.name === "agent" &&
        (!this.agentSubType || this.agentSubType === "0")
      ) {
        this.agentSubType = this.tabsConfig.find(
          val => val.indexOf("agent") > -1
        );
      }
    },
    // 这里不用computed是因为，让tag-area的展现由确定按钮触发，实现用户成功选择范围的反馈
    setTagsList() {
      const departmentTags = this.oppeinDepartmentData.map(item => {
        item = Object.assign({}, item);
        item.label = item.name;
        return item;
      });
      const marketTags = this.agentMarketData.map(item => {
        item = Object.assign({}, item);
        item.label = item.orgName;
        return item;
      });
      const classifyTags = this.agentClassifyData.map(item => {
        item = Object.assign({}, item);
        item.label = item.classifyName;
        return item;
      });
      const oppeinPersonTags = this.oppeinPersonData.map(item => {
        item = Object.assign({}, item);
        item.label = item.name;
        return item;
      });
      const agentPersonTags = this.agentPersonData.map(item => {
        item = Object.assign({}, item);
        item.label = item.name;
        return item;
      });
      const agentSkillTags = this.agentSkillsData.map(item => {
        item = Object.assign({}, item);
        item.label = `${item.brandName}${item.categoryName}`;
        return item;
      });
      const agentPositionTags = this.agentPositionData.map(item => {
        item = Object.assign({}, item);
        item.label = `${item.name || item.label}${
          item.marketClassify === "all" ? "" : `(${item.marketClassifyName})`
        }`;
        return item;
      });
      const agentChannelTags = this.agentChannelData.map(item => {
        item = Object.assign({}, item);
        item.label = `${item.channelName}${
          item.marketClassify === "all" ? "" : `(${item.marketClassifyName})`
        }`;
        return item;
      });
      const code = this.codeList.filter(item => {
        return item.value === this.selectType;
      });
      this.tagList = [
        ...code,
        ...departmentTags,
        ...marketTags,
        ...classifyTags,
        ...oppeinPersonTags,
        ...agentPersonTags,
        ...agentSkillTags,
        ...agentPositionTags,
        ...agentChannelTags
      ];
      this.$emit("update:tagList", this.tagList);
    },
    handleClose(type, item) {
      switch (type) {
        case "oppein_department":
          this.$refs.departmentTreeSelect.deleteItem(item);
          break;
        case "oppein_person":
          removeItem(this.oppeinPersonData, ["id"]);
          break;
        case "agent_position":
          removeItem(this.agentPositionData, ["marketClassify", "code"]);
          break;
        case "agent_skill":
          removeItem(this.agentSkillsData, ["brandId", "categoryId"]);
          break;
        case "agent_person":
          removeItem(this.agentPersonData, ["id"]);
          break;
        case "agent_market":
          removeItem(this.agentMarketData, ["orgId"]);
          break;
        case "agent_classify":
          removeItem(this.agentClassifyData, ["classifyId"]);
          break;
        case "agent_channel":
          removeItem(this.agentChannelData, ["marketClassify", "channelCode"]);
          break;
      }
      function removeItem(list, keylist) {
        const index = list.findIndex(x => keylist.every(y => x[y] === item[y]));
        list.splice(index, 1);
      }
    },
    handleSubmit() {
      let payload = {
        department: this.oppeinDepartmentData,
        position: this.agentPositionData,
        users: [...this.oppeinPersonData, ...this.agentPersonData],
        markets: this.agentMarketData,
        skills: this.agentSkillsData,
        classify: this.agentClassifyData,
        channel: this.agentChannelData
      };
      // 数据整理 start
      payload.department = payload.department.reduce((prev, cur) => {
        const departmentsInfo = {
          deptId: cur.id,
          orgNo: cur.orgNo,
          deptName: cur.name
        };
        prev.push(departmentsInfo);
        return prev;
      }, []);
      payload.position = payload.position.reduce((prev, cur) => {
        const positionInfo = {
          id: cur.id,
          type: cur.type,
          label: cur.label,
          marketClassify: cur.marketClassify,
          marketClassifyName: cur.marketClassifyName,
          positionId: cur.id,
          positionType: cur.type,
          positionValue: cur.value || cur.positionValue,
          positionName: cur.label
        };
        prev.push(positionInfo);
        return prev;
      }, []);
      payload.markets = payload.markets.reduce((prev, cur) => {
        const marketInfo = {
          orgId: cur.orgId,
          orgName: cur.orgName,
          orgNo: cur.orgNo,
          orgRegion: cur.orgRegion
        };
        prev.push(marketInfo);
        return prev;
      }, []);
      payload.users = payload.users.reduce((prev, cur) => {
        const userInfo = {
          id: cur.id,
          name: cur.name,
          userId: cur.id,
          userName: cur.name,
          account: cur.account,
          orgNo: cur.orgNo,
          orgId: cur.orgId,
          departmentNo: cur.departmentNo,
          positionType: cur.positionType
        };
        prev.push(userInfo);
        return prev;
      }, []);
      payload.channel = payload.channel.reduce((prev, cur) => {
        const channelInfo = {
          channelId: cur.channelId,
          marketClassify: cur.marketClassify,
          marketClassifyName: cur.marketClassifyName,
          channelName: cur.channelName,
          channelCode: cur.channelCode
        };
        prev.push(channelInfo);
        return prev;
      }, []);
      // 数据整理 end
      this.$emit("update:currentSelected", payload);
      this.$emit("update:mainType", this.selectType);
      this.$emit("update:dialogVisible", false);
      this.$parent.sendMessageToGrandpa();
      this.isDialogVisible = false;
    },
    exportToExcel() {
      let headLists = [
        {
          name: "商场名称",
          key: "orgName"
        },
        {
          name: "商场编码",
          key: "orgNo"
        }
      ];
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      let name = "客户支持中心【我的商场】导出" + time;
      exportExcel(this.agentMarketData, headLists, name);
    }
  }
};
</script>
<style lang="scss" scoped>
.uc-selector {
  .tags-area {
    width: 100%;
    height: 40px;
    line-height: 40px;
    cursor: pointer;
    border: 1px solid #dcdfe6;
    display: flex;
    justify-content: space-between;
    padding-left: 1em;
    box-sizing: border-box;

    &__content {
      overflow: hidden;

      &-tag {
        margin-right: 6px;
      }
    }

    &-text {
      flex-shrink: 0;
      width: 124px;
      text-align: center;
      border-left: 1px solid #dcdfe6;
    }
  }

  .selector {
    ::v-deep .el-dialog__body {
      padding-top: 0;
    }

    &__container {
      border: 1px solid #dcdfe6;
      margin-top: 1em;
    }
    .oppein-list,
    .agent-list {
      border-left: 1px solid #dcdfe6;
      .title {
        text-align: center;
      }
      .content {
        line-height: 28px;
        overflow-y: auto;
        height: 64vh;
        padding: 0 4px;

        .selectTag {
          width: 100%;
          position: relative;

          ::v-deep .el-tag__close {
            position: absolute;
            right: 4px;
            top: 4px;
          }
        }
      }
    }
  }

  .channelColor {
    color: #f56c6c;
    background-color: #fec2c2;
  }
}
</style>
