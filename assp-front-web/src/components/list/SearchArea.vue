<template>
  <div class="search-area">
    <div class="search-area__header">
      <div class="search-area__formArea">
        <template v-for="item in baseConfig">
          <div
            v-show="!item.hidden"
            :key="item.key"
            :style="item.style"
            class="search-area__formArea-formItem"
          >
            <label v-if="showLabel" class="formItemLabel">{{
              item.name
            }}</label>
            <!-- 单个关键字搜索，paramsConfig的对象中 key:'关键字字段' -->
            <el-input
              style="width:100%;"
              size="small"
              clearable
              :placeholder="item.placeholder"
              v-model="searchParams[item.key]"
              v-if="item.formType === 'input' && item.key"
            >
              <el-button
                v-if="item.canSearch && !showAdvance"
                slot="append"
                icon="el-icon-search"
                @click="search"
              ></el-button>
            </el-input>
            <!-- 多个关键字搜索，paramsConfig的对象中 query:'关键字1，关键字2' -->
            <el-input
              style="width:100%;"
              size="small"
              clearable
              :placeholder="item.placeholder"
              v-model="keyWord"
              v-else-if="item.formType === 'input' && item.query"
            >
              <el-button
                v-if="item.canSearch && !showAdvance"
                slot="append"
                icon="el-icon-search"
                @click="searchKeyWord(item.query)"
              ></el-button>
            </el-input>
            <el-select
              style="width:100%;"
              size="small"
              :clearable="
                item.isClearable === undefined ? true : item.isClearable
              "
              @change="handleSelect($event, item.key)"
              v-model="searchParams[item.key]"
              :placeholder="item.placeholder"
              :disabled="item.disabled"
              :multiple="item.multiple"
              :collapse-tags="item.collapseTags"
              v-if="item.formType === 'select'"
            >
              <el-option
                v-for="(opt, optIndex) in item.options"
                :key="optIndex"
                :label="opt.label"
                :value="opt.value"
              >
              </el-option>
            </el-select>
            <el-select
              ref="elOrgSelect"
              style="width:100%;"
              size="small"
              v-model="searchParams[item.key]"
              multiple
              placeholder="全部"
              @focus="showUCSelectorOrgTree(item.key)"
              clearable
              collapse-tags
              v-if="item.formType === 'selectorOrgTree'"
              class="select-service"
            >
              <el-option
                v-for="item in deptList[item.key]"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              >
              </el-option>
            </el-select>
            <el-date-picker
              v-if="item.formType === 'daterange'"
              v-model="searchParams[item.key]"
              type="daterange"
              range-separator="至"
              :start-placeholder="item.startPlaceholder || '开始日期'"
              :end-placeholder="item.endPlaceholder || '结束日期'"
            >
            </el-date-picker>
            <el-date-picker
              v-if="item.formType === 'datetimerange'"
              v-model="searchParams[item.key]"
              type="datetimerange"
              range-separator="至"
              :start-placeholder="item.startPlaceholder || '开始日期'"
              :end-placeholder="item.endPlaceholder || '结束日期'"
              value-format="yyyy-MM-dd HH:mm:ss "
            >
            </el-date-picker>
            <EipUserSelector
              v-model="searchParams[item.key]"
              v-if="item.formType === 'userSelect'"
              @onConfirm="onConfirmUserSelector"
              :single="true"
              :name="item.key"
              :placeholder="item.placeholder || '选择处理人'"
              result-array
              append-to-body
              permission="w"
            />
            <el-cascader
              style="width:200px"
              v-if="item.formType === 'tree'"
              v-model="searchParams[item.key]"
              :options="item.options"
              collapse-tags
              :props="{
                checkStrictly: true,
                label: 'name',
                value: 'id',
                emitPath: !!item.emitPath,
                multiple: item.multiple
              }"
              :placeholder="item.placeholder"
              :show-all-levels="!!item.showAllLevels"
              @change="handleSelect($event, item.key)"
              clearable
            ></el-cascader>
            <op-channel-select
              v-if="item.formType === 'channel'"
              v-model="searchParams[item.key]"
              :multiple="item.multiple"
              :clearable="item.clearable"
              :disabled="item.disabled"
              :placeholder="item.placeholder"
              @change="handleSelect($event, item.key)"
            />
          </div>
        </template>

        <el-button
          type="primary"
          v-if="showSearchBtn"
          @click="search"
          size="small"
          >{{
            showSearchBtn && typeof showSearchBtn === "string"
              ? showSearchBtn
              : "搜索"
          }}</el-button
        >
        <slot name="moreSearchBtn"></slot>
        <el-button
          v-if="showAdvanceBtn"
          type="primary"
          @click="showAdvance = !showAdvance"
          size="small"
        >
          {{ showAdvance ? "收起面板" : "高级搜索" }}
        </el-button>
        <div class="search-area__buttonArea"><slot name="button"></slot></div>
      </div>
    </div>
    <collapse-transition>
      <div class="search-area__advance" v-show="showAdvance">
        <el-form ref="form" :model="searchParams" inline label-width="80px">
          <!-- <el-row> -->
          <template v-for="item in advanceConfig">
            <el-form-item
              :label="item.name"
              label-width="120px"
              :key="item.key"
            >
              <el-input
                size="small"
                clearable
                style="width:230px"
                v-model="searchParams[item.key]"
                :placeholder="item.placeholder"
                v-if="item.formType === 'input'"
              ></el-input>
              <el-select
                size="small"
                clearable
                style="width:230px"
                :disabled="item.disabled"
                v-model="searchParams[item.key]"
                :placeholder="item.placeholder"
                :multiple="item.multiple"
                :collapse-tags="item.collapseTags"
                v-if="item.formType === 'select'"
              >
                <el-option
                  v-for="opt in item.options"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
          <!-- </el-row> -->
        </el-form>
        <div class="search-area__advance-button">
          <el-button type="primary" @click="search" size="small"
            >搜索</el-button
          >
          <el-button @click="reset" size="small">重置</el-button>
        </div>
      </div>
    </collapse-transition>
    <UCSelectorOrgTree
      v-if="orgDialog"
      :currentKey="currentKey"
      @onConfirm="orgConfirm"
      ref="UCSelectorOrgTree"
    ></UCSelectorOrgTree>
  </div>
</template>
<script>
import CollapseTransition from "../transition/collapseTransition";
import UCSelectorOrgTree from "@/components/dialog/UCSelectorOrgTree.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import Permission from "@/mixins/permission";
import { OpChannelSelect } from "@oppein/oppein-component";
export default {
  mixins: [Permission],
  components: {
    EipUserSelector,
    UCSelectorOrgTree,
    CollapseTransition,
    OpChannelSelect
  },
  props: {
    params: {
      type: Object,
      default: () => {}
    },
    paramsConfig: {
      type: Array,
      default: () => []
    },
    showLabel: {
      type: Boolean,
      default: false
    },
    showSearchBtn: {
      type: [String, Boolean],
      default: false
    },
    showAdvanceBtn: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    keyWord(val) {
      this.searchParams.keyWord = val;
    },
    searchParams: {
      handler(newValue) {
        if (newValue) {
          this.$emit("update:params", this.searchParams);
        }
      },
      deep: true
    }
  },
  computed: {
    baseConfig() {
      return this.paramsConfig.filter(item => item.type === "base");
    },
    advanceConfig() {
      return this.paramsConfig.filter(item => item.type === "advance");
    }
  },
  data() {
    return {
      searchParams: {},
      showAdvance: false,
      orgDialog: true,
      deptList: {}, // 已选部门数据显示
      currentKey: "",
      keyWord: ""
    };
  },
  created() {
    this.setSearchParams();
    this.$emit("update:params", this.searchParams);
  },
  methods: {
    onConfirmUserSelector(resultArray, key) {
      if (resultArray.length) {
        this.searchParams[key] = resultArray.extractByKey("name").join();
      }
    },
    orgConfirm(data, name, key) {
      this.searchParams[key] = [];
      if (!this.deptList[key]) this.$set(this.deptList, key, []);
      this.deptList[key] = this.deptList[key].concat(data);
      data.forEach(item => {
        this.searchParams[key].push(item);
      });
      this.orgDialog = false;
    },
    showUCSelectorOrgTree(key) {
      this.orgDialog = true;
      this.currentKey = key;
      setTimeout(() => {
        // this.$refs.elOrgSelect.blur();
        this.$refs.UCSelectorOrgTree.showDialog();
      }, 300);
    },
    search() {
      this.$emit("handle-search", this.searchParams, 1);
    },
    searchKeyWord(query) {
      let queryList = query.split(",");
      if (this.keyWord !== "") {
        this.searchParams.keyWordAttr = queryList;
        this.searchParams.keyWord = this.keyWord;
      } else {
        delete this.searchParams.keyWordAttr;
        delete this.searchParams.keyWord;
      }
      this.$emit("handle-search", this.searchParams);
    },
    reset(keyList) {
      if (keyList.length > 0) {
        keyList.forEach(item => {
          this.searchParams[item] = "";
        });
      } else {
        for (let key in this.searchParams) {
          this.searchParams[key] = this.searchParams[key].multiple ? [] : "";
        }
      }
    },
    handleSelect(val, key) {
      const payload = {
        val,
        key
      };
      this.$emit("handle-select", payload);
    },
    setSearchParams() {
      this.paramsConfig.forEach(item => {
        if (item.key) {
          let defVal = item.defVal ? item.defVal : "";
          if (item.multiple && !defVal) defVal = [];
          this.$set(this.searchParams, item.key, defVal);
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.search-area {
  width: 100%;
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  &__formArea {
    display: flex;
    flex-wrap: wrap;
    margin-right: 1em;
    align-items: center;
    &-formItem {
      flex: 1;
      flex-basis: 180px; //兼容ie11
      // max-width: 180px;
      margin-right: 8px;
      margin-bottom: 8px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      .formItemLabel {
        margin-right: 5px;
      }
      .formItemLabel ~ div {
        flex: 1;
      }
    }
  }
  &__buttonArea {
    flex-shrink: 0;
    margin-left: 1em;
    display: flex;
  }
  &__advance {
    margin-top: 1em;
    &-button {
      display: flex;
      justify-content: center;
    }
  }
  ::v-deep {
    .el-date-editor,
    .el-icon-date {
      height: 32px;
    }
    .el-date-editor .el-range-separator {
      line-height: 25px;
    }
  }
}
</style>
