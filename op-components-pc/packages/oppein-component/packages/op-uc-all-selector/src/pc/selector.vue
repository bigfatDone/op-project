<template>
  <div class="uc-selector">
    <div v-if="isShowTagList" class="tags-area" @click="isDialogVisible = true">
      <div class="tags-area__content">
        <el-tag v-for="(item, index) in tagList" :key="index" type="warning" class="tags-area__content-tag" size="small">
          {{ item.label }}
        </el-tag>
      </div>
      <div class="tags-area-text">请选择范围</div>
    </div>
    <el-dialog title="范围选择" :visible.sync="isDialogVisible" :before-close="onCancel" fullscreen class="selector">
      <el-radio-group v-model="selectType" size="small" class="selector__type">
        <template v-if="showAllSelectType">
          <el-radio label="all" border>全部用户</el-radio>
          <el-radio label="oppein" border>全部集团用户</el-radio>
          <el-radio label="agent" border>全部经销商用户</el-radio>
        </template>
        <el-radio v-if="showOppeinTab || showAgentTab" label="collection" border @click.native="toSelectorTabs">指定范围</el-radio>
      </el-radio-group>
      <el-container v-if="selectType === 'collection'" class="selector__container">
        <el-main>
          <el-tabs v-model="accountType" style="height: 64vh; overflow-x: hidden; overflow-y: auto" tab-position="left" @tab-click="changeAccountType">
            <el-tab-pane v-if="showOppeinTab" label="集团" name="oppein">
              <el-tabs v-model="oppeinSubType" type="card">
                <el-tab-pane v-if="tabsConfig.includes('oppein_department')" label="部门" name="oppein_department">
                  <department-tree-select ref="departmentTreeSelect" :select-list.sync="oppeinDepartmentData"></department-tree-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('oppein_person')" label="人员" name="oppein_person">
                  <person-select type="oppein" :select-list.sync="oppeinPersonData" :exclude-user-no-list="excludeUserNoList"></person-select>
                </el-tab-pane>
              </el-tabs>
            </el-tab-pane>
            <el-tab-pane v-if="showAgentTab" label="经销商" name="agent">
              <el-tabs v-model="agentSubType" type="card">
                <el-tab-pane v-if="tabsConfig.includes('agent_position')" label="岗位" name="agent_position">
                  <position-select :select-list.sync="agentPositionData"></position-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('agent_skill')" label="专业技能" name="agent_skill">
                  <brand-category-select v-model="agentSkillsData"></brand-category-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('agent_person')" label="人员" name="agent_person">
                  <person-select type="agent" :select-list.sync="agentPersonData"></person-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('agent_classify')" label="线别" name="agent_classify">
                  <classify-select :classify="classify" :select-list.sync="agentClassifyData"></classify-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('agent_market')" label="商场" name="agent_market">
                  <market-select :classify="classify" :select-list.sync="agentMarketData"></market-select>
                </el-tab-pane>
                <el-tab-pane v-if="tabsConfig.includes('agent_channel')" label="招商渠道" name="agent_channel">
                  <channel-select :select-list.sync="agentChannelData"></channel-select>
                </el-tab-pane>
              </el-tabs>
            </el-tab-pane>
          </el-tabs>
        </el-main>
        <el-aside :width="`${selectedListWidth}px`" class="selected-list">
          <el-row>
            <el-col v-if="showOppeinTab" :span="(24 * 200) / selectedListWidth" class="oppein-list">
              <div class="title">已选（欧派集团）</div>
              <div class="content">
                <el-tag
                  v-for="(item, index) in oppeinDepartmentData"
                  :key="index + 'dep'"
                  type="warning"
                  class="selectTag"
                  closable
                  size="small"
                  @close="handleClose('oppein_department', item)"
                >
                  {{ item.name || item.label }}
                </el-tag>
                <el-tag
                  v-for="(item, index) in oppeinPersonData"
                  :key="index + 'user'"
                  type="success"
                  class="selectTag"
                  closable
                  size="small"
                  @close="handleClose('oppein_person', item)"
                >
                  {{ item.name || item.label }}
                </el-tag>
              </div>
            </el-col>
            <el-col v-if="showAgentTab" :span="(24 * 200) / selectedListWidth" class="agent-list">
              <div class="title">已选（经销商）</div>
              <div class="content">
                <el-tag
                  v-for="(item, index) in agentPositionData"
                  :key="index + 'pos'"
                  class="selectTag blueColor"
                  closable
                  size="small"
                  @close="handleClose('agent_position', item)"
                >
                  {{ item.name || item.label }}{{ item.marketClassify === 'all' ? '' : `(${item.marketClassifyName})` }}
                </el-tag>
                <el-tag
                  v-for="(item, index) in agentSkillsData"
                  :key="index + 'pos1'"
                  class="selectTag blackColor"
                  closable
                  type="danger"
                  size="small"
                  @close="handleClose('agent_skill', item)"
                >
                  {{ item.brandName }}{{ item.categoryName }}
                </el-tag>
                <el-tag
                  v-for="(item, index) in agentPersonData"
                  :key="index + 'agent_users'"
                  type="success"
                  class="selectTag"
                  closable
                  size="small"
                  @close="handleClose('agent_person', item)"
                >
                  {{ item.name }}
                </el-tag>
                <el-tag
                  v-for="item in agentMarketData"
                  :key="item.orgId"
                  type="info"
                  class="selectTag"
                  closable
                  size="small"
                  @close="handleClose('agent_market', item)"
                >
                  {{ item.orgName }}
                </el-tag>
                <el-tag
                  v-for="item in agentClassifyData"
                  :key="item.classifyId"
                  type="warning"
                  class="selectTag"
                  closable
                  size="small"
                  @close="handleClose('agent_classify', item)"
                >
                  {{ item.classifyName }}
                </el-tag>
                <el-tag
                  v-for="(item, index) in agentChannelData"
                  :key="index + 'pos'"
                  class="selectTag channelColor"
                  closable
                  size="small"
                  @close="handleClose('agent_channel', item)"
                >
                  {{ item.channelName }}{{ item.marketClassify === 'all' ? '' : `(${item.marketClassifyName})` }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
        </el-aside>
      </el-container>
      <div slot="footer">
        <el-button @click="onCancel">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
// TODO: 1、增加外部数据源，来限制可选择的数据
import BrandCategorySelect from './component/BrandCategorySelect.vue'
import DepartmentTreeSelect from './component/DepartmentTreeSelect.vue'
import MarketSelect from './component/MarketSelect.vue'
import PersonSelect from './component/PersonSelect.vue'
import PositionSelect from './component/PositionSelect.vue'
import ClassifySelect from './component/ClassifySelect.vue'
import ChannelSelect from './component/ChannelSelect.vue'

export default {
  name: 'OpUcAllSelector',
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
    showAllSelectType: {
      type: Boolean,
      default: false
    },
    isShowTagList: {
      type: Boolean,
      default: true
    },
    dialogVisible: {
      type: Boolean,
      default: false
    },
    excludeUserNoList: {
      type: Array,
      default: () => ['op.00001', 'op.00016']
    },
    currentSelected: {
      type: Object,
      default: () => ({
        code: '',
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
      default: () => ['oppein_department', 'oppein_person', 'agent_classify', 'agent_position', 'agent_skill', 'agent_market']
    },
    classify: {
      // 用于判断当前可选事业部
      type: Array,
      default: () => ['OP-YG0']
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
          appName: ''
        }
      }
    }
  },
  data() {
    return {
      isDialogVisible: false,
      selectType: 'allUser',
      accountType: 'oppein',
      oppeinSubType: '',
      agentSubType: '',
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
          label: '全部用户',
          value: 'all'
        },
        {
          label: '全部集团用户',
          value: 'oppein'
        },
        {
          label: '全部经销商用户',
          value: 'agent'
        }
      ],
      tagList: [] // 提供外层展示的list，通过确定按钮赋值
    }
  },
  computed: {
    showOppeinTab() {
      return this.tabsConfig.some((item) => item.indexOf('oppein') > -1)
    },
    showAgentTab() {
      return this.tabsConfig.some((item) => item.indexOf('agent') > -1)
    },
    selectedListWidth() {
      if (this.showOppeinTab && this.showAgentTab) {
        return 400
      } else if (this.showOppeinTab || this.showAgentTab) {
        return 200
      } else {
        return 0
      }
    }
  },
  watch: {
    dialogVisible(val) {
      this.isDialogVisible = val
    },
    currentSelected: {
      handler: function (val) {
        if (val.department) {
          this.oppeinDepartmentData = val.department.map((item) => {
            return {
              id: item.deptId,
              orgNo: item.orgNo,
              name: item.deptName
            }
          })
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
            }
            prev.push(positionInfo)
            return prev
          }, [])
        }
        if (val.markets) {
          this.agentMarketData = val.markets.reduce((prev, cur) => {
            const marketInfo = {
              orgId: cur.orgId,
              orgName: cur.orgName,
              orgNo: cur.orgNo,
              orgRegion: cur.orgRegion
            }
            prev.push(marketInfo)
            return prev
          }, [])
        }
        if (val.skills) this.agentSkillsData = val.skills
        if (val.classify) this.agentClassifyData = val.classify
        if (val.users) {
          const _oppein = []
          const _agent = []
          val.users.forEach((item) => {
            item.userId = item.id
            item.userName = item.name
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
            }
            if (item.orgNo === 'OPPEIN.COM') {
              _oppein.push(userInfo)
            } else {
              _agent.push(userInfo)
            }
          })
          if (val.channel) {
            this.agentChannelData = val.channel.reduce((prev, cur) => {
              const channelInfo = {
                channelId: cur.channelId,
                channelCode: cur.channelCode,
                channelName: cur.channelName,
                marketClassify: cur.marketClassify,
                marketClassifyName: cur.marketClassifyName
              }
              prev.push(channelInfo)
              return prev
            }, [])
          }
          this.oppeinPersonData = _oppein
          this.agentPersonData = _agent
        }
        if (val.code) {
          this.selectType = val.code
        }
        this.setTagsList()
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    this.$validator = this.$root.$validator
    if (!this.showAllSelectType) {
      this.selectType = 'collection'
      this.toSelectorTabs()
    }
  },
  methods: {
    onCancel() {
      this.$emit('update:dialogVisible', false)
      this.isDialogVisible = false
    },
    // 切换顶部radio时触发的事件，用户初始化选中tab
    toSelectorTabs() {
      if (this.showOppeinTab) {
        this.accountType = 'oppein'
        this.oppeinSubType = this.tabsConfig.find((val) => val.indexOf('oppein') > -1)
      } else if (this.showAgentTab) {
        this.accountType = 'agent'
        this.agentSubType = this.tabsConfig.find((val) => val.indexOf('agent') > -1)
      } else {
        this.accountType = ''
      }
    },
    // 切换oppein和agent时，初始化subtabs
    changeAccountType(val, event) {
      // el-tabs好像是对隐藏的tab默认赋字符串‘0’,有待确认
      if (val.name === 'oppein' && (!this.oppeinSubType || this.oppeinSubType === '0')) {
        this.oppeinSubType = this.tabsConfig.find((val) => val.indexOf('agent') > -1)
      } else if (val.name === 'agent' && (!this.agentSubType || this.agentSubType === '0')) {
        this.agentSubType = this.tabsConfig.find((val) => val.indexOf('agent') > -1)
      }
    },
    // 这里不用computed是因为，让tag-area的展现由确定按钮触发，实现用户成功选择范围的反馈
    setTagsList() {
      const departmentTags = this.oppeinDepartmentData.map((item) => {
        item = Object.assign({}, item)
        item.label = item.name
        return item
      })
      const marketTags = this.agentMarketData.map((item) => {
        item = Object.assign({}, item)
        item.label = item.orgName
        return item
      })
      const classifyTags = this.agentClassifyData.map((item) => {
        item = Object.assign({}, item)
        item.label = item.classifyName
        return item
      })
      const oppeinPersonTags = this.oppeinPersonData.map((item) => {
        item = Object.assign({}, item)
        item.label = item.name
        return item
      })
      const agentPersonTags = this.agentPersonData.map((item) => {
        item = Object.assign({}, item)
        item.label = item.name
        return item
      })
      const agentSkillTags = this.agentSkillsData.map((item) => {
        item = Object.assign({}, item)
        item.label = `${item.brandName}${item.categoryName}`
        return item
      })
      const agentPositionTags = this.agentPositionData.map((item) => {
        item = Object.assign({}, item)
        item.label = `${item.name || item.label}${item.marketClassify === 'all' ? '' : `(${item.marketClassifyName})`}`
        return item
      })
      const agentChannelTags = this.agentChannelData.map((item) => {
        item = Object.assign({}, item)
        item.label = `${item.channelName}${item.marketClassify === 'all' ? '' : `(${item.marketClassifyName})`}`
        return item
      })
      const code = this.codeList.filter((item) => {
        return item.value === this.selectType
      })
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
      ]
      this.$emit('update:tagList', this.tagList)
    },
    handleClose(type, item) {
      switch (type) {
        case 'oppein_department':
          removeItem(this.oppeinDepartmentData, ['id'])
          break
        case 'oppein_person':
          removeItem(this.oppeinPersonData, ['id'])
          break
        case 'agent_position':
          removeItem(this.agentPositionData, ['marketClassify', 'code'])
          break
        case 'agent_skill':
          removeItem(this.agentSkillsData, ['brandId', 'categoryId'])
          break
        case 'agent_person':
          removeItem(this.agentPersonData, ['id'])
          break
        case 'agent_market':
          removeItem(this.agentMarketData, ['orgId'])
          break
        case 'agent_classify':
          removeItem(this.agentClassifyData, ['classifyId'])
          break
        case 'agent_channel':
          removeItem(this.agentChannelData, ['marketClassify', 'channelCode'])
          break
      }
      function removeItem(list, keylist) {
        const index = list.findIndex((x) => keylist.every((y) => x[y] === item[y]))
        list.splice(index, 1)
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
      }
      // 数据整理 start
      payload.department = payload.department.reduce((prev, cur) => {
        const departmentsInfo = {
          deptId: cur.id,
          orgNo: cur.orgNo,
          deptName: cur.name
        }
        prev.push(departmentsInfo)
        return prev
      }, [])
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
        }
        prev.push(positionInfo)
        return prev
      }, [])
      payload.markets = payload.markets.reduce((prev, cur) => {
        const marketInfo = {
          orgId: cur.orgId,
          orgName: cur.orgName,
          orgNo: cur.orgNo,
          orgRegion: cur.orgRegion
        }
        prev.push(marketInfo)
        return prev
      }, [])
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
        }
        prev.push(userInfo)
        return prev
      }, [])
      payload.channel = payload.channel.reduce((prev, cur) => {
        const channelInfo = {
          channelId: cur.channelId,
          marketClassify: cur.marketClassify,
          marketClassifyName: cur.marketClassifyName,
          channelName: cur.channelName,
          channelCode: cur.channelCode
        }
        prev.push(channelInfo)
        return prev
      }, [])
      // 数据整理 end
      this.$emit('update:currentSelected', payload)
      this.$emit('update:mainType', this.selectType)
      this.$emit('update:dialogVisible', false)
      this.$emit('change', payload)
      this.isDialogVisible = false
    }
  }
}
</script>
<style lang="postcss" scoped>
::v-deep .el-main {
  height: auto !important;
}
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
      min-width: 200px;
      &-tag {
        margin-right: 6px;
      }
    }
    &-text {
      flex-shrink: 0;
      font-size: 14px;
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
