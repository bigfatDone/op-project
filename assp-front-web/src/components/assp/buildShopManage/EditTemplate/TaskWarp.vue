<template>
  <div class="widget-panel">
    <el-button icon="el-icon-plus" type="text" @click="addItem"
      >添加任务</el-button
    >
    <div class="task_title_warp">
      <div style="width: 20%">任务名称</div>
      <div style="width: 15%">任务时长（天）</div>
      <div style="width: 15%">提前催办天数</div>
      <div style="width: 15%" v-if="isEditMain">按模型应完成时间</div>
      <div style="width: 20%">任务责任人</div>
      <div style="width: 15%"></div>
    </div>
    <draggable
      v-model="lists"
      v-bind="{
        group: 'form',
        ghostClass: 'ghost',
        animation: 200,
        handle: '.drag-widget'
      }"
      @end="handleMoveEnd"
      @add="handleWidgetAdd"
      @input="handleChange($event)"
    >
      <transition-group name="fade" tag="div" class="widget-form-list">
        <template v-for="(element, index) in lists">
          <group
            v-if="element.labels && element.labels.length"
            :key="element.key"
            :data="lists"
            :select.sync="selectWidget"
            :index="index"
            :element="element"
            @end="handleMoveEnd"
            :handleData="handleData"
            :isEditMain="isEditMain"
            :hasChoData="hasChoData"
          />
        </template>
      </transition-group>
    </draggable>
  </div>
</template>

<script>
import utils from "@/utils";
import Draggable from "vuedraggable";
import Group from "./TaskGroup.vue";
import Item from "./TaskItem.vue";

export default {
  components: {
    Draggable,
    Group,
    Item
  },
  props: {
    value: Array,
    isEditMain: Boolean,
    changeCompletedDays: Function,
    hasChoData: Object
  },
  data() {
    return {
      selectWidget: {},
      addIndex: 0,
      labelIndex: 0
    };
  },
  computed: {
    lists: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  mounted() {},
  methods: {
    addItem() {
      this.lists.push({
        key: "groupN" + this.addIndex,
        labels: [
          {
            name: "",
            estimatedDurationDays: null, //预计时长
            postponeDays: null, //延期时长
            UrgeAdvanceDays: null, //催办时长
            completedDays: null, //任务完成时长
            taskLableId: "",
            taskLableCode: "",
            taskLableName: "",
            taskLableAppId: "",
            projectTaskProcessBiz: [
              {
                type: "",
                id: "",
                name: ""
              }
            ],
            projectFlowNodeId: "",
            projectFlowId: "",
            projectInstanceId: "",
            sortGroupNo: "",
            description: "",
            key: "labelN" + this.labelIndex,
            orderEnable: "NEGATIVE"
            // breforeDuration: this.getBreforeDuration()
          }
        ]
      });
      this.addIndex++;
      this.labelIndex++;
      var that = this;
      setTimeout(() => {
        that.$emit("editTask", that.lists[that.lists.length - 1].labels[0]);
      }, 10);
    },
    handleMoveEnd({ newIndex, oldIndex }) {
      var newList = [];
      const lists = utils.deepClone(this.lists);
      lists.forEach(item => {
        if (item.labels) {
          if (item.labels.length) {
            newList.push({
              key: item.key,
              labels: this.handleSubGroup(item.labels)
            });
          }
        } else {
          newList.push({ key: "groupN" + this.addIndex, labels: [item] });
          this.addIndex++;
        }
      });
      this.lists = newList;
      this.$nextTick(() => {
        this.changeCompletedDays(1);
      });
    },
    handleSubGroup(labels) {
      var newLabels = [];
      labels.forEach(item => {
        if (item.labels) {
          if (item.labels.length) newLabels = newLabels.concat(item.labels);
        } else {
          newLabels.push(item);
        }
      });
      return newLabels;
    },
    handleSelectWidget(index) {
      console.log(index, "#####");
      this.selectWidget = this.lists[index];
    },
    handleWidgetAdd(evt) {
      const newIndex = evt.newIndex;
      const to = evt.to;
      console.log(to);
      // this.selectWidget = this.lists[newIndex];
    },
    handleChange(arr) {
      this.lists.remove(this.lists.length - 1);
    },
    handleData(type, data, pIndex, index) {
      console.log(type);
      if (type) {
        this.$emit("editTask", data);
      } else {
        if (pIndex == -1) {
          this.lists.splice(index, 1);
        } else {
          this.$emit("deleTask", data);
          if (this.lists[pIndex].labels.length == 1) {
            this.lists.splice(pIndex, 1);
          } else {
            this.lists[pIndex].labels.splice(index, 1);
          }
        }
        this.changeCompletedDays();
      }
    }
  },
  watch: {
    select(val) {
      this.selectWidget = val;
    }
  }
};
</script>
<style lang="scss" scoped>
.widget-panel {
  padding-left: 50px;
}
.task_title_warp {
  padding: 10px 0;
  margin: 0 8px;
  color: #aaa;
  border-bottom: 1px dashed #aaa;
  div {
    display: inline-block;
    text-align: center;
  }
}
.widget-form-list {
  padding: 10px 0;
  background: #fff;
  min-height: 100px;
}

.form-empty {
  position: absolute;
  text-align: center;
  width: 300px;
  font-size: 20px;
  top: 200px;
  left: 50%;
  margin-left: -150px;
  color: #ccc;
}
</style>
