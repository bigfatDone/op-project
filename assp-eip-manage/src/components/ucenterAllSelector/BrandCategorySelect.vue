<template>
  <div class="skill-select">
    <el-checkbox
      :indeterminate="isIndeterminate"
      v-if="isCheckAll"
      v-model="checkAll"
      @change="handleCheckAllChange"
      >{{ checkAllText }}</el-checkbox
    >
    <el-checkbox-group
      v-model="selectedList"
      style="margin: 10px 0;"
      @change="handleCheckedChange"
    >
      <el-row>
        <el-col
          :span="6"
          v-for="(item, index) in skillsList"
          :key="index"
          style="margin:5px 0;"
        >
          <el-checkbox :label="item"
            >{{ item.brandName }}-{{ item.categoryName }}</el-checkbox
          >
        </el-col>
      </el-row>
    </el-checkbox-group>
  </div>
</template>
<script>
import uc from "@/api/uc";
export default {
  props: {
    value: {
      type: Array,
      default: () => []
    },
    isCheckAll: {
      type: Boolean,
      default: false
    },
    checkAllText: {
      type: String,
      default: "全部"
    },
    allSkillsList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      skillsList: [],
      isIndeterminate: false,
      checkAll: false
    };
  },
  computed: {
    selectedList: {
      get: function() {
        return this.skillsList.filter(x =>
          this.value.some(
            item =>
              item.brandCode === x.brandCode &&
              item.categoryCode === x.categoryCode
          )
        );
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  methods: {
    getSkillList() {
      if (this.allSkillsList) {
        this.skillsList = this.allSkillsList;
        return;
      }
      if (this.skillsList && this.skillsList.length) return;
      uc.getDictHierarchyTreeListByBrandAndCategory().then(res => {
        this.skillsList = [];
        if (res) {
          res.forEach(brand => {
            if (brand.children) {
              brand.children.forEach(category => {
                const item = {
                  brandId: brand.dictId,
                  brandCode: brand.dictValue,
                  categoryCode: category.dictValue,
                  brandName: brand.dictLabel,
                  categoryId: category.dictId,
                  categoryName: category.dictLabel
                };
                this.skillsList.push(item);
              });
            }
          });
        }
      });
    },
    handleCheckAllChange(val) {
      this.selectedList = val ? this.skillsList : [];
      this.isIndeterminate = false;
    },
    handleCheckedChange(value) {
      if (!this.isCheckAll) return;
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.skillsList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.skillsList.length;
    },
    setVal() {
      let checkedCount = this.selectedList.length;
      this.checkAll = checkedCount === this.skillsList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.skillsList.length;
    }
  },
  created() {
    this.getSkillList();
  }
};
</script>
<style lang="scss" scoped></style>
