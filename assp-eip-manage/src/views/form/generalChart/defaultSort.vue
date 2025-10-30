<template>
  <div>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="8"><div style="height: 10px" /></el-col>
      <el-col :span="16"
        ><el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px"
          @click="addSortBtns"
          >添加排序</el-button
        >
      </el-col>
    </el-row>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="7">
        <left-select-table
          ref="settingTable"
          :tabHeight="tabHeight"
          :selectDisplayField="selectDisplayField"
          :fillToDisplay="fillToDisplay"
        />
      </el-col>
      <el-col :span="1">
        <el-button
          type="primary"
          circle
          icon="icon-hide"
          title="将所选字段添加为排序字段"
          style="-webkit-transform: rotate(270deg); transform: rotate(270deg)"
          @click="allFillToDisplay()"
        />
      </el-col>
      <el-col :span="16">
        <el-table
          ref="sortTable"
          border
          :max-height="tabHeight"
          :data="settingList"
          tooltip-effect="dark"
          style="width: 100%"
        >
          <el-table-column
            label="序号"
            type="index"
            width="50"
          ></el-table-column>
          <el-table-column prop="fieldName" label="列名" width="135">
            <template scope="scope">
              <el-input
                v-if="scope.row.isOther"
                v-model="scope.row.fieldName"
                placeholder="请输入列名"
                :validate="{ required: true }"
              ></el-input>
              <span v-else>{{ scope.row.fieldName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="fieldDesc" label="注释" width="150">
            <template scope="scope">
              <el-input
                v-model="scope.row.fieldDesc"
                placeholder="请输入注释"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="sort" label="排序" width="200">
            <template scope="scope">
              <ht-radio
                v-model="scope.row.sort"
                :options="[
                  { key: 'ASC', value: '升序' },
                  { key: 'DESC', value: '降序' }
                ]"
                :validate="{ required: true }"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理">
            <template slot-scope="scope">
              <el-button
                @click="sort(scope.$index, 'down')"
                size="small"
                icon="el-icon-arrow-down"
                plain
              ></el-button>
              <el-button
                @click="sort(scope.$index, 'up')"
                size="small"
                icon="el-icon-arrow-up"
                plain
              ></el-button>
              <el-button
                @click="remove(scope.$index)"
                type="danger"
                size="small"
                icon="el-icon-delete"
                plain
              ></el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import LeftSelectTable from "./mixins/leftSelectTable.vue";
import sortMixins from "./mixins/sortMixins";

export default {
  components: { LeftSelectTable },
  mixins: [sortMixins],
  name: "sort-setting",
  props: ["selectDisplayField", "settingList"],
  data() {
    return {
      tabHeight: `${document.documentElement.clientHeight}` - 245,
      noRight: true
    };
  },
  methods: {
    getLeftSelection() {
      return this.$refs.settingTable.getLeftSelection();
    },
    columnFilter(type) {
      return type != "sub" && type != "tabs";
    },
    addSortBtns() {
      this.settingList.push({
        fieldName: "",
        fieldDesc: "",
        sort: "",
        isOther: true
      });
    }
  }
};
</script>
<style scoped></style>
