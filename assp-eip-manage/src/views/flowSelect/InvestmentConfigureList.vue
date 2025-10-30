<template>
  <div class="fullheight">
    <ht-table
      ref="dataTable"
      @load="searchData"
      :data="tableData"
      :pageResult="pageResult"
      :selection="true"
      :show-export="false"
    >
      <template v-slot:toolbar>
        <el-form
          class="search-panel"
          label-position="right"
          size="small"
          label-width="120px"
        >
          <el-row>
            <el-col :span="5">
              <el-form-item label="所属事业部">
                <ht-select
                  v-model="belongMarketClassify"
                  style="width:100%;"
                  :options="marketClassify"
                  :props="{ key: 'key', value: 'value' }"
                  placeholder="全部"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="招商渠道">
                <ht-select
                  v-model="channel"
                  style="width:100%;"
                  :options="investmentChannels"
                  :props="{ key: 'value', value: 'label' }"
                  placeholder="全部"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="所属城市">
                <ht-select
                  v-model="provinceCode"
                  style="width:30%;"
                  :options="optionsList.province"
                  :props="{ key: 'code', value: 'name' }"
                  @change="val => regoinChange(val, 'province')"
                  placeholder="全部"
                  clearable
                />
                <ht-select
                  v-model="cityCode"
                  style="width:30%;margin-left: 10px;"
                  :options="optionsList.town"
                  :props="{ key: 'code', value: 'name' }"
                  @change="val => regoinChange(val, 'town')"
                  placeholder="全部"
                  clearable
                />
                <ht-select
                  v-model="countyCode"
                  style="width:30%;margin-left: 10px;"
                  :options="optionsList.district"
                  :props="{ key: 'code', value: 'name' }"
                  @change="val => regoinChange(val, 'district')"
                  placeholder="全部"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-button-group style="margin-top: 0px;">
                <el-button
                  type="primary"
                  style="border-radius: 3px;margin-left: 10px;"
                  icon="el-icon-search"
                  @click="searchData()"
                  >搜索</el-button
                >
                <el-button
                  icon="el-icon-plus"
                  style="border-radius: 3px;margin-left: 10px;"
                  @click="handleCommand({ command: 'add' })"
                  >添加</el-button
                >
                <el-button
                  type="danger"
                  icon="el-icon-delete"
                  style="border-radius: 3px;margin-left: 10px;"
                  @click="handleCommand({ command: 'delete' })"
                  >删除</el-button
                >
              </el-button-group>
            </el-col>
          </el-row>
        </el-form>
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column label="主管理组织" :show-overflow-tooltip="true">
          <template v-slot="{ row }">
            <el-link
              @click="handleCommand({ row: row, command: 'edit' })"
              type="primary"
              >{{ row.name }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column
          prop="belongMarketClassifyName"
          label="所属事业部"
          width="200"
        />
        <ht-table-column label="招商渠道" width="200"
          ><template v-slot="{ row }">{{
            filerInvestmentChannels(row.channel)
          }}</template></ht-table-column
        >
        <ht-table-column prop="province" label="省级" width="180" />
        <ht-table-column prop="city" label="地级市" width="180" />
        <ht-table-column prop="county" label="县级" width="180" />
      </template>
    </ht-table>
    <InvestmentConfigDialog
      :allDjTypeList="djTypeList"
      :investmentChannels="investmentChannels"
      ref="investmentConfigDialog"
      @load="searchData"
      :loadParam="loadParam"
    ></InvestmentConfigDialog>
  </div>
</template>
<script>
import req from "@/request.js";
import uc from "@/api/uc.js";
const InvestmentConfigDialog = () => import("./InvestmentConfigDialog.vue");
export default {
  name: "InvestmentConfigureList",
  components: { InvestmentConfigDialog },
  data() {
    return {
      loadParam: {},
      tableData: [],
      djTypeList: [],
      djTypeDic: {},
      pageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      djTypes: {},
      djType: null,
      marketClassify: [],
      belongMarketClassify: "",
      channel: "",
      provinceCode: "",
      cityCode: "",
      countyCode: "",
      investmentChannels: [
        {
          label: "零售",
          value: "RETAIL"
        },
        {
          label: "整装",
          value: "OVERALL"
        }
      ],
      optionsList: {
        province: [],
        town: [],
        district: []
      }
    };
  },
  watch: {
    provinceCode() {
      this.cityCode = "";
      this.countyCode = "";
      this.optionsList.town = [];
      this.optionsList.district = [];
    },
    cityCode() {
      this.countyCode = "";
      this.optionsList.district = [];
    }
  },
  created() {
    uc.getBelongClassify({}).then(res => {
      this.marketClassify = res.data.map(item => {
        return {
          value: item.name,
          key: item.belongMarketClassify
        };
      });
    });
  },
  methods: {
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.$refs.investmentConfigDialog.openDialog(params.row);
          break;
        case "add":
          this.$refs.investmentConfigDialog.openDialog();
          break;
        case "delete":
          this.hendleDeleteItem();
          break;
        default:
          break;
      }
    },
    hendleDeleteItem() {
      var selection = this.$refs.dataTable.selection;
      if (!selection || selection.length == 0) {
        this.$message.warning("未选中选项");
        return;
      }
      req
        .post(window.apiageway + "/investment/authConf/delete", {
          idList: selection.map(i => i.id)
        })
        .then(response => {
          if (response.data && response.data.code == "100000") {
            this.$refs.dataTable.selection = [];
            this.searchData();
            this.$message.success("删除权限配置成功");
          } else {
            this.$message.warning(
              response.data && response.data.message
                ? response.data.message
                : "删除权限配置失败"
            );
          }
        });
    },
    async searchData(pageBean, cb) {
      if (pageBean && pageBean.pageBean) {
        this.pageResult.page = pageBean.pageBean.page;
        this.pageResult.pageSize = pageBean.pageBean.pageSize;
      } else {
        this.pageResult.page = 1;
        this.pageResult.pageSize = 20;
      }
      var param = {
        pageNo: this.pageResult.page,
        pageSize: this.pageResult.pageSize,
        belongMarketClassify: this.belongMarketClassify,
        channel: this.channel,
        provinceCode: this.provinceCode,
        cityCode: this.cityCode,
        countyCode: this.countyCode
      };
      await this.loadData(param);
      if (cb) {
        cb();
      }
    },
    async loadData(param) {
      this.loadParam = param;
      // const loading = this.$loading({ fullscreen: true });
      const response = await req.post(
        window.apiageway + "/investment/authConf/pageFindByCriteria",
        param
      );
      this.tableData = response.data.data.records;
      // loading.close();
      this.pageResult = {
        page: response.data.data.current,
        pageSize: response.data.data.size,
        total: response.data.data.total
      };
    },
    async regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        this.optionsList[
          type == "province" ? "town" : "district"
        ] = await this.getRegoin(val);
      }
    },
    async getRegoin(val) {
      const res = await req.get(
        window.apiageway +
          "/ucenterapi/internal/region/getRegionListByPid?regionPid=" +
          val
      );
      if (res.status) {
        return res.data.data;
      }
      return [];
    },
    showName(row) {
      // debugger
    },
    filerInvestmentChannels(val) {
      const peek = this.investmentChannels.find(i => i.value == val);
      return peek ? peek.label : "";
    }
  },
  async mounted() {
    this.optionsList.province = await this.getRegoin(1);
    req
      .get("${portal}/sys/dataDict/v1/getByTypeKeyForComBo?typeKey=djlx")
      .then(response => {
        this.djTypeList = response.data;
        if (this.djTypeList && this.djTypeList.length) {
          let djTypeDic = {};
          this.djTypeList.forEach(item => {
            djTypeDic[item.key] = item.name;
          });
          this.djTypeDic = djTypeDic;
        }
      });
  }
};
</script>
<style scoped>
ul {
  padding: 0px;
  margin: 0px;
}

li {
  list-style-type: none;
}

.identity-item-bottom {
  margin-bottom: 5px;
}

.identity-input-width .inputs {
  width: 100%;
}
.el-form-item--small.el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}
</style>
