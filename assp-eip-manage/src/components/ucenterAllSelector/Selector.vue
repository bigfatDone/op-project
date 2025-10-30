<template>
  <div class="uc-selector">
    <div class="tags-area" @click="dialogVisible = true">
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
      :visible.sync="dialogVisible"
      fullscreen
      class="selector"
    >
      <el-radio-group v-model="selectType" size="small" class="selector__type">
        <template v-if="showAllSelectType">
          <el-radio label="allUser" border>全部用户</el-radio>
          <el-radio label="allOppein" border>全部集团用户</el-radio>
          <el-radio label="allAgent" border>全部经销商用户</el-radio>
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
            style="height:64vh"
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
                    v-model="oppeinDepartmentData"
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
                    :selectList.sync="agentMarketData"
                  ></market-select>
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
              </div>
            </el-col>
          </el-row>
        </el-aside>
      </el-container>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
// TODO: 1、增加外部数据源，来限制可选择的数据
import BrandCategorySelect from "./BrandCategorySelect";
import DepartmentTreeSelect from "./DepartmentTreeSelect";
import MarketSelect from "./MarketSelect";
import PersonSelect from "./PersonSelect";
import PositionSelect from "./PositionSelect";
import ClassifySelect from "./ClassifySelect";
export default {
  components: {
    BrandCategorySelect,
    DepartmentTreeSelect,
    MarketSelect,
    PersonSelect,
    PositionSelect,
    ClassifySelect
  },
  props: {
    showAllSelectType: {
      type: Boolean,
      default: true
    },
    currentSelected: {
      type: Object,
      default: () => ({
        departments: [],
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
    }
  },
  data() {
    return {
      dialogVisible: false,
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
      tagList: [] // 提供外层展示的list，通过确定按钮赋值
    };
  },
  computed: {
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
    if (!this.showAllSelectType) {
      this.selectType = "collection";
      this.toSelectorTabs();
    }
  },
  mounted() {},
  watch: {
    currentSelected: {
      handler: function(val) {
        if (val.departments) this.oppeinDepartmentData = val.departments;
        if (val.position) this.agentPositionData = val.position;
        if (val.markets) this.agentMarketData = val.markets;
        if (val.skills) this.agentSkillsData = val.skills;
        if (val.classify) this.agentClassifyData = val.classify;
        if (val.users) {
          const _oppein = [];
          const _agent = [];
          val.users.forEach(item => {
            if (item.departmentNo === "OPPEIN.COM") {
              _oppein.push(item);
            } else {
              _agent.push(item);
            }
          });
          this.oppeinPersonData = _oppein;
          this.agentPersonData = _agent;
        }
        this.setTagsList();
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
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
      this.tagList = [
        ...marketTags,
        ...classifyTags,
        ...oppeinPersonTags,
        ...agentPersonTags,
        ...agentSkillTags,
        ...agentPositionTags
      ];
    },
    handleClose(type, item) {
      switch (type) {
        case "oppein_department":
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
      }
      function removeItem(list, keylist) {
        const index = list.findIndex(x => keylist.every(y => x[y] === item[y]));
        list.splice(index, 1);
      }
    },
    handleSubmit() {
      const payload = {
        oppein: this.oppeinDepartmentData,
        position: this.agentPositionData,
        users: [...this.oppeinPersonData, ...this.agentPersonData],
        markets: this.agentMarketData,
        skills: this.agentSkillsData,
        classify: this.agentClassifyData
      };
      this.$emit("update:currentSelected", payload);
      this.$emit("update:mainType", this.selectType);
      this.dialogVisible = false;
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
}
</style>
