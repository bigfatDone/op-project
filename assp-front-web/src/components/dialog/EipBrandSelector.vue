<template>
  <div>
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
    >
      <div
        ref="tagSpans"
        style="width: calc(100% - 25px);"
        class="el-select__tags_readonly"
      >
        <span>
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text"
              >{{ item.brandName }} - {{ item.categoryName }}</span
            >
            <i
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i>
          </span>
        </span>
      </div>
      <div class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="
            selectors.length ? '' : '点击选择品牌-品类，若为空则表示无限制'
          "
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <i
              class="el-input__icon icon-department"
              :style="{
                fontSize: '17px',
                lineHeight: inputSuffixHeight + 'px'
              }"
            ></i>
          </span>
        </span>
      </div>
    </div>
    <el-dialog
      title="选择品牌-品类(code)"
      :visible.sync="dialogVisible"
      append-to-body
      top="20vh"
      width="700px"
    >
      <brand-category-select
        v-model="curSelector"
        checkAllText="全部品牌品类"
        isCheckAll
        ref="brandSeletor"
        :allSkillsList="skillsList"
      ></brand-category-select>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="onSubmit">确定</el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import BrandCategorySelect from "@/components/ucenterAllSelector/BrandCategorySelect.vue";
import utils from "@/utils.js";
import uc from "@/api/uc";
export default {
  name: "eip-brand-selector",
  components: { BrandCategorySelect },
  props: {
    value: String
  },
  data() {
    return {
      skillsList: [],
      selectors: [],
      curSelector: [],
      dialogVisible: false,
      inputSuffixHeight: 30
    };
  },
  watch: {
    selectors: function(nval) {
      var value = [];
      nval.forEach(item => {
        value.push(item.brandCode + "-" + item.categoryCode);
      });
      if (value.length) this.$emit("input", value.join(","));
      else this.$emit("input", "all");
      setTimeout(() => {
        this.calacInputSuffixHeight();
      });
    }
  },
  mounted() {},
  methods: {
    getSkillList() {
      uc.getDictHierarchyTreeListByBrandAndCategory().then(res => {
        this.skillsList = [];
        if (res) {
          res.forEach(brand => {
            if (brand.children) {
              brand.children.forEach(category => {
                const item = {
                  brandId: brand.dictId,
                  brandCode: brand.dictValue,
                  brandName: brand.dictLabel,
                  categoryId: category.dictId,
                  categoryCode: category.dictValue,
                  categoryName: category.dictLabel
                };
                this.skillsList.push(item);
                setTimeout(() => {
                  this.selectors = this.setVal(this.value);
                });
              });
            }
          });
        }
      });
    },
    setVal(value) {
      if (!value || value == "all") return [];
      var list = value.split(",");
      var skillsList = this.skillsList,
        selected = [];
      list.forEach(item => {
        let items = item.split("-");
        for (let i = 0; i < skillsList.length; i++) {
          if (
            skillsList[i].brandCode == items[0] &&
            skillsList[i].categoryCode == items[1]
          ) {
            selected.push(skillsList[i]);
          }
        }
      });
      return selected;
    },
    initSeletor() {
      if (!this.skillsList.length) return;
      this.selectors = [];
      if (!this.value) this.$emit("input", "all");
      else if (this.value != "all") {
        this.selectors = this.setVal(this.value);
      }
    },
    showDialog() {
      let that = this;
      this.dialogVisible = true;
      this.curSelector = this.selectors.length
        ? utils.deepClone(this.selectors)
        : [];
      setTimeout(() => {
        that.$refs.brandSeletor.setVal();
      });
    },
    handleRemove(item) {
      this.selectors.remove(item);
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return;
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5;
      } else {
        this.inputSuffixHeight = 30;
      }
    },
    onSubmit() {
      this.selectors = this.curSelector.length
        ? utils.deepClone(this.curSelector)
        : [];
      this.$emit("onSubmit", this.selectors);
      this.dialogVisible = false;
    }
  },
  created() {
    this.getSkillList();
  }
};
</script>
<style lang="stylus" scoped>
.el-select__tags_readonly {
  position: absolute;
  z-index: 9;
}
.el-tag.el-tag--info {
  display: inline-block;
}
</style>
