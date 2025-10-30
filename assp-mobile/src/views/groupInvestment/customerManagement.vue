<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">我的客户管理</span>
      </HeaderBar>
    </van-sticky>
    <div class="page_header">
      <form action="">
        <van-search
          v-model="params.searchKeyWord"
          placeholder="请输入客户姓名/客户手机号码搜索"
          @search="onSearch"
          show-action
          class="search"
          clearable
        >
          <template #action>
            <div @click="showPopup = true" class="filter">
              <van-icon name="filter-o" />
            </div>
          </template>
        </van-search>
        <el-row :gutter="10" class="page_header_area">
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="params.intendedProvinceCode"
              placeholder="省"
              @change="val => regoinChange(val, 'province')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.province"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="params.intendedCityCode"
              placeholder="市"
              @change="val => regoinChange(val, 'town')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.town"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="params.intendedCountyCode"
              placeholder="县"
              @change="val => regoinChange(val, 'district')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.district"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
        </el-row>
        <div class="page_header_select">
          <div class="page_header_select_lable">跟进状态：</div>
          <div class="page_header_select_value">
            <div
              :class="[
                'page_header_select_value_item',
                params.followStatus === item.value &&
                  'page_header_select_value_select'
              ]"
              v-for="item in followStatusList"
              :key="item.value"
              @click="handleSelect(item.value, 'followStatus')"
            >
              {{ item.label }}
            </div>
          </div>
        </div>
        <div class="page_header_select">
          <div class="page_header_select_lable">当前进度：</div>
          <div class="page_header_select_value">
            <div
              :class="[
                'page_header_select_value_item',
                params.currentProgress === item.value &&
                  'page_header_select_value_select'
              ]"
              v-for="item in currrentProgressList"
              :key="item.value"
              @click="handleSelect(item.value, 'currentProgress')"
            >
              {{ item.label }}
            </div>
          </div>
        </div>
      </form>
      <van-popup
        v-model="showPopup"
        position="right"
        :style="{ height: '100%', width: '70%' }"
      >
        <customerListPopup
          @popSearch="getSearch"
          @popCancel="showPopup = false"
        ></customerListPopup>
      </van-popup>
      <div class="list">
        <van-pull-refresh
          v-model="refreshing"
          @refresh="onRefresh"
          style="padding: 0 10px"
        >
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            :immediate-check="false"
            @load="onLoad"
          >
            <activityList :list="list" :hasPower="hasPower"></activityList>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, computed, onMounted, watch } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import { useExternalUser } from "@/composables/useExternalUser.js";
import useUserInfo from "@/hooks/useUserInfo";
import { Sticky } from "vant";
import activityList from "@/views/groupInvestment/components/activityList.vue";
import customerListPopup from "@/views/groupInvestment/components/customerListPopup.vue";
import investment from "@/api/investment.js";
import uc from "@/api/uc";
import { currrentProgress, followStatus } from "./constract/dic";
Vue.use(Sticky);
export default defineComponent({
  name: "customerManagement",
  components: { activityList, customerListPopup },
  setup(props, { emit }) {
    const router = useRouter();
    const { account } = useUserInfo();
    const refreshing = ref(false);
    const loading = ref(false);
    const finished = ref(false);
    const hasPower = ref(false);
    const showPopup = ref(false);
    const params = ref({
      searchKeyWord: "",
      followStatus: "",
      currentProgress: "",
      intendedProvinceCode: "",
      intendedCityCode: "",
      intendedCountyCode: "",
      channel: "",
      hasCustomerIntend: "",
      intendedBrandCategoryCodes: "",
      pageBean: {
        pageNo: 1,
        pageSize: 10
      }
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: []
    });
    const list = ref([]);
    const currrentProgressList = computed(() => {
      return [{ label: "全部", value: "" }, ...currrentProgress];
    });
    const followStatusList = computed(() => {
      return [{ label: "全部", value: "" }, ...followStatus];
    });
    watch(
      () => params.value.intendedProvinceCode,
      val => {
        params.value.intendedCityCode = "";
        params.value.intendedCountyCode = "";
        optionsList.value.town = [];
        optionsList.value.district = [];
      }
    );
    watch(
      () => params.value.intendedCityCode,
      val => {
        params.value.intendedCountyCode = "";
        optionsList.value.district = [];
      }
    );
    function onSearch() {
      params.value.pageBean.pageNo = 1;
      onLoad();
    }
    function getSearch(form) {
      showPopup.value = false;
      params.value = { ...params.value, ...form };
      params.value.pageBean.pageNo = 1;
      onLoad();
    }
    function onRefresh() {
      params.value.pageBean.pageNo = 1;
      finished.value = false;
      loading.value = true;
      refreshing.value = false;
      onLoad();
    }
    function onLoad() {
      if (params.value.pageBean.pageNo === 1) list.value = [];
      investment
        .intendedCustomerList({
          searchKeyWord: params.value.searchKeyWord,
          hasCustomerIntend: params.value.hasCustomerIntend,
          currentProgress: params.value.currentProgress,
          currentFollowStatusList: params.value.followStatus
            ? [params.value.followStatus]
            : [],
          intendedProvinceCode: params.value.intendedProvinceCode,
          intendedCityCode: params.value.intendedCityCode,
          intendedCountyCode: params.value.intendedCountyCode,
          channel: params.value.channel,
          intendedBrandCategoryCodes: params.value.intendedBrandCategoryCodes,
          customerUpdateTime: "desc",
          ...params.value.pageBean
        })
        .then(res => {
          loading.value = false;
          if (res && res.data && res.data.records) {
            const _list = res.data.records;
            list.value = list.value.concat(_list);
            if (
              params.value.pageBean.pageNo == res.data.pages ||
              res.data.records.length == 0
            ) {
              //数据全部加载完成
              finished.value = true;
            } else {
              finished.value = false;
              params.value.pageBean.pageNo += 1;
            }
          }
        });
    }
    function handleSelect(value, type) {
      if (type === "currentProgress") {
        params.value.currentProgress = value;
      } else if (type === "followStatus") {
        params.value.followStatus = value;
      }
      onSearch();
    }
    async function hasInvestmentSpecialist() {
      const res = await investment.hasInvestmentSpecialist({
        staffNo: account.value
      });
      if (res.status) {
        hasPower.value = res.data;
      }
    }
    async function regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        optionsList.value[
          type == "province" ? "town" : "district"
        ] = await getRegoin(val);
      }
      onSearch();
    }
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    onMounted(async () => {
      await hasInvestmentSpecialist();
      optionsList.value.province = await getRegoin(1);
      onLoad();
    });
    return {
      params,
      list,
      refreshing,
      finished,
      loading,
      currrentProgressList,
      followStatusList,
      hasPower,
      optionsList,
      showPopup,

      onRefresh,
      onLoad,
      onSearch,
      handleSelect,
      regoinChange,
      getRegoin,
      getSearch
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  &_header {
    padding-bottom: 35px;
    &_area {
      margin: 2px 7px !important;
    }
    &_select {
      display: flex;
      padding: 5px 0px 0 12px;
      flex-wrap: wrap;
      &_lable {
        font-weight: bold;
        padding-bottom: 5px;
      }
      &_value {
        display: flex;
        align-items: center;
        padding-bottom: 5px;
        &_item {
          margin-right: 10px;
        }
        &_select {
          color: #ff9900;
        }
      }
    }
  }
}
.page .van-search__content {
  border: 1px solid #d7d7d7;
  border-radius: 5px;
  background: white;
}
.filter {
  border: 1px solid #d7d7d7;
  height: 34px;
  line-height: 34px;
  width: 35px;
  border-radius: 5px;
  text-align: center;
  font-size: 24px;
}
.filter .van-icon {
  line-height: 34px;
  color: #f59a23;
}
</style>
