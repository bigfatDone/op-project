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
    <div class="job-head">
      <el-checkbox
        size="small"
        v-model="isAllPositionByClassify[classifySelected]"
        @change="handleCheckAllPositionChange"
        >全选</el-checkbox
      >
    </div>
    <div class="jobs-box">
      <el-checkbox-group
        v-model="currentSelectList"
        style="margin: 10px 0;"
        @change="handleCheckedPositionChange"
      >
        <el-col
          :span="6"
          v-for="(type, index) in classPositionTypeList[classifySelected]"
          :key="index"
          style="margin:5px 0;"
        >
          <el-checkbox :label="type">{{ type.label }}</el-checkbox>
        </el-col>
      </el-checkbox-group>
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
      positionList: []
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
    setCurrentList() {
      let _currentList = [];
      this.currentClassifyList.forEach(classify => {
        if (this.classPositionTypeList[classify]) {
          _currentList = _currentList.concat(
            this.classPositionTypeList[classify].filter(x =>
              this.selectList.some(
                item =>
                  item.marketClassify === x.marketClassify && item.id === x.id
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
        const positionSelectList = this.currentSelectList || [];
        this.currentSelectList = this.classPositionTypeList[
          this.classifySelected
        ].reduce((prev, next) => {
          if (
            prev.some(
              x =>
                x.code === next.code && x.marketClassify === next.marketClassify
            )
          ) {
            return prev;
          } else {
            prev.push(next);
            return prev;
          }
        }, positionSelectList);
      } else {
        this.currentSelectList = this.currentSelectList.filter(item => {
          return item.marketClassify !== this.classifySelected;
        });
      }
      this.$emit("update:selectList", this.currentSelectList);
    },
    // 每次选择checkbox是判断当前事业部的岗位是否已经全选
    handleCheckedPositionChange(val) {
      this.isAllPositionByClassify[this.classifySelected] =
        val.length &&
        val.length ===
          (this.classPositionTypeList[this.classifySelected] || []).length;
      this.$emit("update:selectList", this.currentSelectList);
    },
    getPositionType() {
      this.positionList = this.ucDic.ROOT_MARKET_POST_TYPE;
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
</style>
