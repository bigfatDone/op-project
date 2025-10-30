<!-- eslint-disable vue/valid-v-for -->
<template>
  <el-dialog
    width="60%"
    title="更多搜索"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-row class="high-entity">
      <el-col :span="4">满足以下所有条件</el-col>
      <el-col :span="20">
        <el-row
          v-for="(form, index) in AndList"
          :key="index"
          style="margin-bottom: 10px;"
        >
          <el-col :span="6">
            <el-select
              v-model="form.code"
              placeholder="请选择"
              @change="filedChange(form)"
            >
              <template v-for="item in fields">
                <el-option
                  :label="item.label"
                  :value="item.key"
                  :key="item.key"
                ></el-option>
              </template>
            </el-select>
          </el-col>
          <el-col :span="3" style="margin-right: 15px;">
            <el-select
              v-model="form.operate"
              placeholder="请选择"
              @change="operateChange(form)"
            >
              <template v-for="item in operetions">
                <el-option
                  :label="item.label"
                  :value="item.key"
                  :key="item.key"
                  v-if="item.type.includes(form.type)"
                ></el-option>
              </template>
            </el-select>
          </el-col>
          <el-col :span="11">
            <div v-if="form.type == 'number'" style="display: flex;">
              <template v-if="form.operate == 'BETWEEN'">
                <el-input
                  v-model="form.value[0]"
                  type="number"
                  style="margin-right: 5px;"
                ></el-input>
                <el-input v-model="form.value[1]" type="number"></el-input>
              </template>
              <el-input v-else v-model="form.value" type="number"></el-input>
            </div>
            <div v-else-if="form.type == 'select'">
              <el-select
                v-model="form.value"
                style="width: 100%;"
                placeholder="请选择"
              >
                <template v-for="item in filterFields(form)">
                  <el-option
                    :label="item.label"
                    :value="item.value"
                    :key="item.value"
                  ></el-option>
                </template>
              </el-select>
            </div>
            <div v-else-if="form.type == 'timerange'">
              <el-date-picker
                style="width: 100%;"
                v-model="form.value"
                type="daterange"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd HH:mm:ss"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </div>
            <div v-else>
              <el-input v-model="form.value"></el-input>
            </div>
          </el-col>
          <el-col :span="2">
            <span
              class="el-icon-remove dcolor btn-remove"
              @click="handleRemove(index, 'and')"
            ></span>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="4">
            <div @click="handleAdd('and')">
              <span class="el-icon-circle-plus dcolor btn-add"></span>
              <span class="dcolor pointer">添加筛选条件</span>
            </div>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-row class="high-entity">
      <el-col :span="4">满足以下任一条件</el-col>
      <el-col :span="20">
        <el-row
          v-for="(form, index) in OrList"
          :key="index"
          style="margin-bottom: 10px;"
        >
          <el-col :span="6">
            <el-select
              v-model="form.code"
              placeholder="请选择"
              @change="filedChange(form)"
            >
              <template v-for="item in fields">
                <el-option
                  :label="item.label"
                  :value="item.key"
                  :key="item.key"
                ></el-option>
              </template>
            </el-select>
          </el-col>
          <el-col :span="3" style="margin-right: 15px;">
            <el-select
              v-model="form.operate"
              placeholder="请选择"
              @change="operateChange(form)"
            >
              <template v-for="item in operetions">
                <el-option
                  :label="item.label"
                  :value="item.key"
                  :key="item.key"
                  v-if="item.type.includes(form.type)"
                ></el-option>
              </template>
            </el-select>
          </el-col>
          <el-col :span="11">
            <div v-if="form.type == 'number'" style="display: flex;">
              <template v-if="form.operate == 'BETWEEN'">
                <el-input
                  v-model="form.value[0]"
                  type="number"
                  style="margin-right: 5px;"
                ></el-input>
                <el-input v-model="form.value[1]" type="number"></el-input>
              </template>
              <el-input v-else v-model="form.value" type="number"></el-input>
            </div>
            <div v-else-if="form.type == 'select'">
              <el-select
                v-model="form.value"
                style="width: 100%;"
                placeholder="请选择"
              >
                <template v-for="item in filterFields(form)">
                  <el-option
                    :label="item.label"
                    :value="item.value"
                    :key="item.value"
                  ></el-option>
                </template>
              </el-select>
            </div>
            <div v-else-if="form.type == 'timerange'">
              <el-date-picker
                style="width: 100%;"
                v-model="form.value"
                type="daterange"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd HH:mm:ss"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </div>
            <div v-else>
              <el-input v-model="form.value"></el-input>
            </div>
          </el-col>
          <el-col :span="2">
            <span
              class="el-icon-remove dcolor btn-remove"
              @click="handleRemove(index, 'or')"
            ></span>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="4">
            <div @click="handleAdd('or')">
              <span class="el-icon-circle-plus dcolor btn-add"></span>
              <span class="dcolor pointer">添加筛选条件</span>
            </div>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import { operetions } from "./config";
export default {
  props: {
    fields: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      AndList: [],
      OrList: [],
      operetions: operetions
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
    },
    handleSubmit() {
      let ands = this.handleParams(this.AndList, "AND");
      let ors = this.handleParams(this.OrList, "OR");
      this.$emit("advancedSearch", [...ands, ...ors]);
      this.handleClose();
    },
    handleParams(list, relation) {
      let querys = [];
      list.forEach(item => {
        if (item.code && item.operate && (item.value || item.value === 0)) {
          let opt = {
            group: "main",
            operation: item.operate,
            property: item.code,
            relation: relation,
            value: item.value
          };
          if (item.operate == "LESS,GREAT") {
            let operate = item.operate.split(",");
            querys.push({
              group: "main",
              operation: operate[0],
              property: item.code,
              relation: "OR",
              value: item.value[0]
            });
            querys.push({
              group: "main",
              operation: operate[1],
              property: item.code,
              relation: "OR",
              value: item.value[1]
            });
          } else {
            querys.push(opt);
          }
        }
      });
      return querys;
    },
    show() {
      this.dialogVisible = true;
    },
    filedChange(form) {
      let peek = this.fields.find(item => item.key === form.code);
      form.type = peek.type;
      form.operate = "";
      form.value = null;
    },
    operateChange(form) {
      if (["BETWEEN", "LESS,GREAT"].includes(form.operate)) {
        form.value = ["", ""];
      } else {
        form.value = null;
      }
    },
    filterFields(form) {
      let peek = this.fields.find(item => item.key === form.code);
      return peek ? peek.options : [];
    },
    handleRemove(index, type) {
      if (type === "and") {
        this.AndList.splice(index, 1);
      } else {
        this.OrList.splice(index, 1);
      }
    },
    handleAdd(type) {
      if (type === "and") {
        this.AndList.push({
          code: "",
          operate: "",
          type: "",
          value: null
        });
      } else {
        this.OrList.push({
          code: "",
          operate: "",
          type: "",
          value: null
        });
      }
    }
  }
};
</script>
<style lang="postcss">
.high-entity {
  margin-bottom: 10px;
  .btn-remove {
    font-size: 21px;
    padding: 4px 0 0 8px;
    cursor: pointer;
  }
  .btn-add {
    padding-right: 5px;
    font-size: 16px;
    cursor: pointer;
  }
  .dcolor {
    color: var(--primary-color);
  }
  .pointer {
    cursor: pointer;
  }
}
</style>
