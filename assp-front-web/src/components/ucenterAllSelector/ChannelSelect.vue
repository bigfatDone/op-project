<template>
  <div class="position-select">
    <span>事业部：</span>
    <el-select
      v-model="classifySelected"
      placeholder="请选择事业部"
      clearable
      size="small"
      @change="handleClassfiySelect"
    >
      <el-option key="all" label="全部" value="all"></el-option>
      <el-option
        v-for="item in classifyList"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      >
      </el-option>
    </el-select>
    <el-input
      style="width: 200px;margin: 0 10px"
      v-model="searchChannelName"
      placeholder="请输入渠道名称进行搜索"
      clearable
    ></el-input>
    <el-button type="primary" @click="searchCurrentChannel">查询</el-button>
    <el-button type="info" @click="resetSearchChannelName">重置</el-button>
    <div class="job-head">
      <el-checkbox
        size="small"
        v-model="isAllPositionByClassify[classifySelected]"
        @change="handleCheckAllPositionChange"
        >全选</el-checkbox
      >
    </div>
    <div class="jobs-box">
      <el-col
        :span="6"
        v-for="(item, index) in currentClassPositionTypeList[classifySelected]"
        :key="index"
        :class="{
          activeChannel: currentSelectList.find(
            x =>
              x.channelCode === item.channelCode &&
              x.marketClassify === item.marketClassify
          )
        }"
      >
        <div @click="addChannel(item)">
          <span>{{ item.channelName }}</span>
        </div>
      </el-col>
    </div>
  </div>
</template>
<script>
import { mapActions, mapState } from "vuex";
export default {
  data() {
    return {
      classifySelected: "all",
      classifySelectedName: "全部",
      classifyList: [],
      currentSelectList: [],
      isAllPositionByClassify: {
        all: false
      },
      positionList: [],
      searchChannelName: "",
      confirmSearchChannelName: ""
    };
  },
  props: {
    // 从父组件传入的已选列表
    selectList: {
      type: Array,
      default: () => []
    }
  },
  watch: {
    selectList: {
      handler(newval, oldval) {
        if (!oldval) {
          this.setCurrentList();
        }
      },
      immediate: true
    },
    classPositionTypeList() {
      this.setCurrentList();
    }
  },
  computed: {
    ...mapState({
      ucDic: state => state.ucenterDic.dictObj
    }),
    // 每个事业部都有数据层面上互相独立的岗位列表
    classPositionTypeList() {
      const list = {};
      this.classifyList.forEach(classItem => {
        list[classItem.value] = this.positionList.map(item => {
          const newItem = JSON.parse(JSON.stringify(item));
          newItem.marketClassify = classItem.value;
          newItem.marketClassifyName = classItem.label;
          return newItem;
        });
      });
      list["all"] = this.positionList.map(item => {
        const newItem = JSON.parse(JSON.stringify(item));
        newItem.marketClassify = "all";
        newItem.marketClassifyName = "全部";
        return newItem;
      });
      return list;
    },
    currentClassPositionTypeList() {
      let currentClassPositionTypeList = JSON.parse(
        JSON.stringify(this.classPositionTypeList)
      );
      if (this.confirmSearchChannelName) {
        for (let key in currentClassPositionTypeList) {
          currentClassPositionTypeList[key] = currentClassPositionTypeList[
            key
          ].filter(x => x.channelName.includes(this.confirmSearchChannelName));
        }
      }
      return currentClassPositionTypeList;
    },
    currentClassifyList() {
      return (this.selectList || []).reduce((prev, next) => {
        if (!prev.includes(next.marketClassify)) {
          prev.push(next.marketClassify);
        }
        return prev;
      }, []);
    }
  },
  methods: {
    ...mapActions({
      loadUcDic: "ucenterDic/actionLoadDic"
    }),
    searchCurrentChannel() {
      this.confirmSearchChannelName = this.searchChannelName;
      this.isAllPositionByClassify[this.classifySelected] = false;
    },
    addChannel(item) {
      const hadSelect = this.currentSelectList.find(
        x =>
          x.channelCode === item.channelCode &&
          x.marketClassify === item.marketClassify
      );
      if (hadSelect) {
        const currentSelectList = [];
        this.currentSelectList.forEach(item => {
          if (
            hadSelect.channelCode !== item.channelCode ||
            hadSelect.marketClassify !== item.marketClassify
          ) {
            currentSelectList.push(item);
          }
        });
        this.currentSelectList = currentSelectList;
      } else {
        this.currentSelectList.push(item);
      }
      this.$emit("update:selectList", this.currentSelectList);
    },
    resetSearchChannelName() {
      this.searchChannelName = "";
      this.confirmSearchChannelName = "";
      this.currentSelectList = [];
      for (let key in this.isAllPositionByClassify) {
        this.isAllPositionByClassify[key] = false;
      }
      this.$emit("update:selectList", this.currentSelectList);
    },
    setCurrentList() {
      let _currentList = [];
      this.currentClassifyList.forEach(classify => {
        if (this.classPositionTypeList[classify]) {
          _currentList = _currentList.concat(
            this.classPositionTypeList[classify].filter(x =>
              this.selectList.some(
                item =>
                  item.marketClassify === x.marketClassify &&
                  item.channelCode === x.channelCode
              )
            )
          );
        }
      });
      this.currentSelectList = _currentList;
    },
    // 选择线别时把label也存起来
    handleClassfiySelect(val) {
      let obj = this.classifyList.find(item => {
        return item.value === val;
      });
      if (obj) {
        this.classifySelectedName = obj.label;
      } else {
        this.classifySelectedName = "全部";
      }
    },
    // 全选按钮逻辑
    handleCheckAllPositionChange(val) {
      if (val) {
        this.currentClassPositionTypeList[this.classifySelected].forEach(
          addItem => {
            this.currentSelectList.forEach(selectitem => {
              if (
                addItem.channelCode === selectitem.channelCode &&
                addItem.marketClassify === selectitem.marketClassify
              ) {
                addItem.noToAdd = true;
              }
            });
          }
        );
        this.currentSelectList = this.currentSelectList.concat(
          this.currentClassPositionTypeList[this.classifySelected].filter(
            x => x.noToAdd === undefined
          )
        );
      } else {
        this.currentClassPositionTypeList[this.classifySelected].forEach(
          item => {
            this.currentSelectList.forEach(currentItem => {
              if (
                item.channelCode === currentItem.channelCode &&
                item.marketClassify === currentItem.marketClassify
              ) {
                currentItem.isDelete = true;
              }
            });
          }
        );
        this.currentSelectList = this.currentSelectList.filter(
          x => x.isDelete === undefined
        );
      }
      this.currentSelectList.forEach(item => {
        delete item.isDelete;
        delete item.noToAdd;
      });
      this.currentClassPositionTypeList[this.classifySelected].forEach(item => {
        delete item.isDelete;
        delete item.noToAdd;
      });
      this.$emit("update:selectList", this.currentSelectList);
    },
    getPositionType() {
      this.$store.dispatch("ucenterDic/loadAllChannelList").then(res => {
        this.positionList = res;
      });
    }
  },
  mounted() {
    this.loadUcDic().then(() => {
      this.getPositionType();
      this.classifyList = this.ucDic.ROOT_market_classify.map(item => {
        this.$set(this.isAllPositionByClassify, item.value, false);
        return {
          label: item.label,
          value: item.value
        };
      });
    });
  }
};
</script>
<style lang="scss" scoped>
.position-select {
  ::v-deep .el-checkbox-group div {
    line-height: 10px;
  }
}
.activeChannel {
  color: var(--primary-color);
}
</style>
