<script>
import Vue from "vue";
import { Button, Checkbox, CheckboxGroup, Popup } from "vant";
import req from "@/request";

Vue.use(Popup);
Vue.use(Checkbox);
Vue.use(CheckboxGroup);
Vue.use(Button);
export default {
  name: "GoodsCategoryPopup",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      currentCategory: null,
      categories: [],
      show: false,
      checkboxValue: [],
      currentCategoryIndex: 0,
      backFillList: null
    };
  },
  async mounted() {
    await this.getUCDictCOTreeListByRegexpLeftCode();
  },
  computed: {
    newValue: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("update", val);
      }
    }
  },
  methods: {
    initCheckBox() {
      if (!this.backFillList || !Array.isArray(this.backFillList)) {
        return;
      }
      try {
        const currentTab = this.categories[this.currentCategoryIndex];
        const currentTabChecked = this.backFillList
          .find(_ => _.value === currentTab.value)
          .children.map(_ => _.value);
        if (currentTab.children && currentTabChecked) {
          currentTab.children.map((_, index) => {
            if (currentTabChecked.includes(_.value)) {
              this.$nextTick(() => {
                this.$refs.checkboxes[index].toggle(true);
              });
            }
          });
        }
        // eslint-disable-next-line no-empty
      } catch (_) {
        console.log("---------", _);
      }
    },
    showPopup() {
      this.show = true;
      // 初始化回填信息
      try {
        this.backFillList = JSON.parse(this.newValue);
        setTimeout(() => this.initCheckBox(), 200);
      } catch (e) {
        console.log(e);
      }
    },
    async getUCDictCOTreeListByRegexpLeftCode() {
      const resp = await req
        .get(
          window.apiageway +
            `/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_goods_category`,
          {
            type: "MARKET"
          }
        )
        .then(res => res.data);

      if (resp.status && resp.data && resp.data && resp.data[0]) {
        this.categories = resp.data[0].children
          .map(_c => {
            return {
              id: _c.id,
              label: _c.label,
              value: _c.value,
              effective: _c.effective,
              children: _c.children
                .map(_subC => {
                  return {
                    id: _subC.id,
                    label: _subC.label,
                    value: _subC.value,
                    effective: _subC.effective,
                    checked: false
                  };
                })
                .filter(_subC => !!_subC.effective)
            };
          })
          .filter(_c => !!_c.effective);
        this.currentCategory = this.categories[0];
      }
    },
    onCategory(item, index) {
      this.currentCategoryIndex = index;
      this.currentCategory = item;
      try {
        setTimeout(() => this.initCheckBox(), 0);
      } catch (_) {
        console.log(_);
      }
    },
    checkboxChange(_checkboxValue) {
      if (_checkboxValue) {
        this.categories[this.currentCategoryIndex].children.map(item => {
          item.checked = !!_checkboxValue.find(
            _item => _item.value === item.value
          );
          return item;
        });
      }
    },
    onconfirm() {
      const _categories = JSON.parse(JSON.stringify(this.categories));
      const _checkboxValueList = _categories
        .map(category => {
          category.children = category.children.filter(_ => _.checked);
          return category;
        })
        .filter(_c => _c.children.length);
      this.show = false;
      this.$emit("update", JSON.stringify(_checkboxValueList));
    },
    toggle(index) {
      this.$refs.checkboxes[index].toggle();
    }
  }
};
</script>

<template>
  <van-popup v-model="show" position="bottom" safe-area-inset-bottom round>
    <div class="popup-content">
      <div class="category-box">
        <div class="categories">
          <div
            v-for="(item, index) in categories"
            :key="index"
            :class="[
              'categories-item',
              currentCategory.label === item.label
                ? 'categories-item__active'
                : ''
            ]"
            @click="onCategory(item, index)"
          >
            {{ item.label }}
          </div>
        </div>

        <div
          v-if="
            currentCategoryIndex != null &&
              categories[currentCategoryIndex] &&
              categories[currentCategoryIndex].children
          "
          class="sub-categories"
        >
          <!--        {{ categories[currentCategoryIndex] }}-->
          <van-checkbox-group
            v-model="checkboxValue"
            placement="column"
            icon-placement="left"
            :border-bottom="true"
            size="14px"
            @change="checkboxChange"
          >
            <van-cell
              v-for="(item, index) in categories[currentCategoryIndex].children"
              clickable
              :key="item.label"
              :title="`${item.label}`"
              @click="toggle(index)"
            >
              <template #right-icon>
                <van-checkbox
                  :name="item"
                  :value="item"
                  ref="checkboxes"
                  checked-color="var(--primary-color)"
                />
              </template>
            </van-cell>
          </van-checkbox-group>
        </div>
      </div>

      <div style="padding: 10px 15px;">
        <van-button @click="onconfirm" color="var(--primary-color)" block
          >确定</van-button
        >
      </div>
    </div>
  </van-popup>
</template>

<style lang="scss" scoped>
.popup-content {
  background-color: #ffffff;
  height: 90vh;
  display: flex;
  flex-direction: column;
  .category-box {
    display: flex;
    height: 100%;
    width: 100%;
    .categories {
      width: 128px;
      &-item {
        padding: 8px 10px;
        border-bottom: solid 1px #f5f5f5;
        font-size: 12px;
        font-weight: 600;
        &__active {
          color: #ffffff;
          background-color: var(--primary-color);
        }
      }
    }
    .sub-categories {
      flex: 1;
      background-color: #f5f5f5;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;
      padding: 0 2px;
      box-sizing: border-box;
    }
  }
}
::v-deep {
  .van-cell {
    background-color: #f5f5f5;
  }
  .van-cell:after {
    border-bottom: solid 1px #ccc;
  }
}
</style>
