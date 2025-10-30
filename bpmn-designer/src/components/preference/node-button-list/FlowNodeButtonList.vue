<template>
  <div class="form-inline">
    <el-row type="flex" justify="space-between" style="padding:0 30px;height: 36px;">
      <el-col :span="6"><i class="el-icon-warning"></i>按钮列表:</el-col>
      <el-button v-if="!isAssp" style="height: 28px;" type="danger" size="mini" plain @click="editBtns" :disabled="!isEditor"
        >编辑</el-button
      >
    </el-row>
    <el-row style="padding: 0 40px 10px;text-align: left;">
      <span v-for="btn in nodeBtns" :key="btn.id">
        <el-button style="margin: 3px;" type="primary" size="mini" plain>{{ btn.name }}</el-button>
      </span>
    </el-row>
    <el-dialog
      width="1000px"
      :title="titleSetting"
      :visible="dialogVisibleSetting"
      :before-close="close"
      :close-on-click-modal="false"
      @opened="opened"
      append-to-body
      top="8vh"
    >
      <div style="width:100%;height: 500px;">
        <div style="float: left;width:100%;height:620px;">
          <div class="form-item">
            <el-tooltip content="流程节点审核操作按钮配置项！"
                        effect="dark"
                        placement="top">
              <span class="form-item__label"><i class="el-icon-warning"></i>按钮列表:</span>
            </el-tooltip>
            <el-select
              ref="buttonListRef"
              style="width: calc(100% - 120px);"
              size="medium"
              v-model="buttonIdList"
              multiple
              filterable
              allow-create
              default-first-option
              :popper-append-to-body="false"
              placeholder="请选择操作按钮"
              @change="onSelect"
            >
              <el-option
                v-for="item in buttonList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              >
              </el-option>
            </el-select>
          </div>
          <div class="form-item">
            <activities-selector ref="activitiesSelector" @on-selector="activitiesSelector" :defConfigData="defConfigData" />
          </div>
          <op-table :data="nodeBtns" border ref="htTableSetting" :max-height="460">
            <op-column type="index" width="40"></op-column>
            <op-column prop="name" label="按钮名称" width="120px"/>
            <op-column prop="alias" label="按钮别名" width="120px">
              <template v-slot="{row}">
                <el-input  v-model="row.alias"></el-input>
              </template>
            </op-column>
            <op-column prop="beforeScript" label="前端前置脚本">
              <template v-slot="{ row }">
                <el-input  v-model="row.beforeScript" :rows="5" type="textarea" :autosize="false"></el-input>
              </template>
            </op-column>
            <op-column label="操作" width="120px">
              <template v-slot="{ $index, row }">
                <div class="action-btns">
                  <el-button
                    size="mini"
                    type="danger"
                    plain
                    @click="deleteSetting(buttonIdList, $index, row)"
                  >删除</el-button
                  >
                  <el-button
                    size="mini"
                    type="primary"
                    plain
                    @click="onEditScriptDialog(row)"
                  >编辑脚本</el-button
                  >
                </div>
              </template>
            </op-column>
          </op-table>
        </div>
<!--        <div-->
<!--          style="width:calc(58% - 10px);float: left;margin-left: 10px;height:100%;overflow: auto;"-->
<!--        >-->
<!--          <div class="div_list">按钮编辑</div>-->
<!--          <el-form :model="btn" data-vv-scope="settingSave" v-if="JSON.stringify(btn) != '{}'">-->
<!--            <el-form-item label-width="180" label="按钮名称:">-->
<!--              <el-input-->
<!--                v-model="btn.name"-->
<!--                placeholder="请输入按钮名称"-->
<!--                autocomplete="off"-->
<!--                validate="required"-->
<!--              ></el-input>-->
<!--            </el-form-item>-->
<!--          </el-form>-->
<!--        </div>-->
      </div>
      <template #footer>
        <el-button type="primary" @click="saveButton" :disabled="!isEditor">保 存</el-button>
        <el-button type="info" @click="close" >关 闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { DefineConfig } from '@/api';
import { OpTable, OpColumn } from '@/components/TableWrap';
import bpmnInject from '@/components/mixins/bpmnInject';
import { getBpmnNodeInstance } from '@/components/util';
import EditScriptDialog from "@/components/common/EditScriptDialog";
import ActivitiesSelector from "@/components/common/ActivitiesSelector";
import insideFunction from '@/components/preference/node-button-list/insideFunction'

export default {
  name: 'FlowNodeButtonList',
  components: {
    OpTable,
    OpColumn,
    ActivitiesSelector
  },
  mixins: [bpmnInject],
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String,
    isAssp: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      currentNodeConfig: null,
      currentSelectedBtn: null,
      elementId: null,
      bpmnElement: null,
      configData: null,
      titleSetting: '设置按钮', // 某个节点按钮的标题
      nodeBtns: [], // 单个节点按钮的配置信息
      dialogVisibleSetting: false, // 是否显示设置节点按钮侧边栏
      buttonList: [], // 节点按钮已有的按钮
      currentActivities: [], // 当前需要配置的节点
      buttonIdList: '',
      buttonNoInitList: '',
      btn: {}, // 单个节点按钮的配置信息
      showCodeEdie: true,
      isEditor: true,
    };
  },
  watch: {
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
        }
      },
    },
    bpmnId: {
      handler(val) {
        this.bpmnElement = window.bpmnInstances.bpmnElement;
        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true,
    },
  },
  computed: {
    isBatchAction() {
      return this.currentActivities && this.currentActivities.length > 1
    },
  },
  methods: {
    resetTaskForm() {
      if (!this.defConfigData) return;
      this.currentNodeConfig = this.getNodeConfigByElementId(this.elementId);
      // this.configData = window.bpmnInstances.configData || null;
      this.isEditor = window.bpmnInstances.isEditor;
      if (this.currentNodeConfig) {
        this.nodeBtns = this.currentNodeConfig.buttonList || [];
        const buttonIdListArr = [];
        this.nodeBtns.map((item) => {
          buttonIdListArr.push(item.id);
        });
        this.buttonIdList = buttonIdListArr;
      } else {
        this.currentNodeConfig = this.defConfigData[this.elementId] = {};
      }
    },
    async onSelect(ids) {
      const currentIdList = this.nodeBtns.map(item => item.id)
      if(currentIdList.length > ids.length) {
        // 删除
        const index = this.nodeBtns.findIndex(item => !ids.includes(item.id))
        const item = this.nodeBtns[index]
        try {
          if(item.beforeScript || item.groovyScript) {
            await this.$confirm('该按钮有脚本，是否要删除','删除按钮', {
              closeOnClickModal: false,
            })
          }
          this.nodeBtns.splice(index, 1)
        } catch (error) {
          this.buttonIdList.splice(index, 0, item.id)
        }
      } else {
        // 新增
        const id = ids.find(_id => !currentIdList.includes(_id))
        const item = this.buttonList.find(item => item.id === id)
        this.nodeBtns.push(item)
      }
    },
    // 判断按钮是否已经存在。
    isAliasExist(nBtn) {
      for (let i = 0, btn; (btn = this.buttonList[i++]);) {
        if (btn.alias == nBtn.alias && this.btn !== btn) {
          return true;
        }
      }
      return false;
    },
    // 选择节点按钮可新增的按钮时
    changeButtonType(obj) {
      if (obj.alias) {
        const rtn = this.isAliasExist(obj);
        if (rtn) {
          obj.alias = '';
          this.__Warning('新增的按钮已存在');
          return;
        }
        obj.status = 1;
        obj.name = this.getName(obj.alias);
      } else {
        obj.status = 2;
      }
    },
    // 根据按钮别名获取按钮名称
    getName(alias) {
      for (let i = 0; i < this.buttonNoInitList.length; i++) {
        const obj = this.buttonNoInitList[i];
        if (alias == obj.alias) {
          return obj.name;
        }
      }
      return '';
    },
    // 点击列表某一条数据时触发  groovyScript beforeScript
    orgRowClick(row, column, event) {
      this.currentSelectedBtn = row;
      if (column.label != '操作') {
        row.groovyScript = row.groovyScript || '';
        row.beforeScript = row.beforeScript || '';
        const this_ = this;
        this.showCodeEdie = false;
        setTimeout(() => {
          this_.$set(this_, 'btn', row);
          this_.showCodeEdie = true;
        }, 50);
      }
    },
    // 保存按钮
    saveButton() {
      // 批量操作模式
      if (this.isBatchAction) {
        this.currentActivities.forEach(_a => {
          if (!this.defConfigData[_a]) {
            this.defConfigData[_a] = {};
          }
          this.defConfigData[_a].buttonList = this.nodeBtns
        })
      } else {
        if (!this.currentNodeConfig) {
          this.currentNodeConfig = this.defConfigData[this.elementId] = {};
        }
        this.currentNodeConfig.buttonList = this.nodeBtns;
      }
      this.dialogVisibleSetting = false;
    },
    // 新增按钮
    addButton() {
      const btn = {
        name: '', alias: '', status: 2, supportScript: true,
      };
      this.buttonList.push(btn);
      this.btn = btn;
    },
    opened() {
      // 默认配置当前节点
      if (!this.currentActivities.includes(this.elementId)) {
        this.currentActivities = this.elementId;
        this.$refs.activitiesSelector.setDefaultActivity([this.elementId]);
      }
    },
    // 编辑任务节点按钮
    editBtns(nodeId) {
      this.dialogVisibleSetting = true; // 显示设置节点按钮侧边栏
      const name = this.bpmnElement?.businessObject?.name || '';
      this.titleSetting = `设置按钮>${name} (${this.elementId})`; // 设置某个节点按钮的标题
      this.getButtons(1); // 获取已有的按钮
      // this.getButtons(2); // 获取节点按钮可新增的按钮
      this.currentActivities = [];
    },
    // 获取节点按钮  type：0-初始化的按钮，1-已有的按钮，2-可新增的按钮
    async getButtons() {
      const targetVNode = getBpmnNodeInstance.call(this);
      if (targetVNode?.$data?.nodeConfigButtonList) {
        this.buttonList = targetVNode?.$data?.nodeConfigButtonList;
        return;
      }
      const { status, data } = await this.$request().get(DefineConfig.buttonList);
      if (status) this.buttonList = data;
    },
    // 按钮状态 0-初始化的按钮，1-已有的按钮，2-可新增的按钮
    setStatus(data, status) {
      for (let i = 0; i < data.length; i++) {
        data[i].status = status;
      }
    },
    // 关闭设置节点按钮列弹框
    close() {
      this.dialogVisibleSetting = false;
    },
    // 删除按钮
    async deleteSetting(list, index, row) {
      try {
        if(row.beforeScript || row.groovyScript) {
          await this.$confirm('该按钮有脚本，是否要删除')
        }
        list.splice(index, 1);
        this.nodeBtns = this.nodeBtns.filter((item) => list.includes(item.id));
        } catch (error) {
        // do nothing
      }
    },
    onEditScriptDialog(row) {
      EditScriptDialog({
        id: row.id,
        title: `【${row.name}】按钮脚本编辑`,
        scriptStr: row.beforeScript,
        width: '70%',
        functionOptions: insideFunction
      }).then((resp) => {
        this.onScriptUpdate(row.id, resp[row.id]);
      })
    },
    onScriptUpdate(id, scriptStr) {
      this.nodeBtns = this.nodeBtns.map(btn => {
        if (btn.id === id) {
          btn.beforeScript = scriptStr
        }
        return btn
      })
      this.$forceUpdate()
    },
    activitiesSelector(currentActivities) {
      if (currentActivities.length) {
        this.currentActivities = currentActivities;
      } else {
        this.currentActivities = [this.elementId];
        this.$refs.activitiesSelector.setDefaultActivity([this.elementId]);
      }
      this.$forceUpdate();
    }
  },
};
</script>
<style lang="scss" scoped>
.form-item{
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  &__label{
    font-weight: 600;
    width: 110px;
    text-align: right;
    box-sizing: border-box;
    margin-right: 10px;
  }
}
::v-deep textarea{
  border: solid 1px #ededed;
  width: 100%;
  border-radius: 6px;
  padding: 5px 10px;
  box-sizing: border-box;
  font-size: 1rem;
  color: #666666;
}
::v-deep textarea:focus{
  outline: none !important;
  border-color: #4b63c1;
  box-shadow: 0 0 10px #719ECE;
}
.form-inline {
  //float: left;
  //width: 100%;
  padding-top: 15px;
}
.action-btns{
  display: flex;
  flex-direction: column;
  align-items: center;
  ::v-deep{
    .el-button{
      margin-left: 0;
      margin-bottom: 10px;
      width: 80px;
    }
  }
}
</style>
<!-- <style>
.el-message-box__wrapper {
  z-index: 3000!important;
}
</style> -->
