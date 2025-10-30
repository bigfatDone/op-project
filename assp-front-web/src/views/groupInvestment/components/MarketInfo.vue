<template>
  <div v-loading="loading">
    <el-form
      label-position="right"
      label-width="190px"
      disabled
      ref="marketInfoForm"
      :model="params"
    >
      <el-collapse :value="['market', 'basic', 'contacts', 'legal', 'other']">
        <el-collapse-item name="market" id="market">
          <template slot="title">
            <div class="title">商场创建信息</div>
          </template>
          <el-row>
            <el-col :span="8">
              <el-form-item label="创建发起时间:">
                {{
                  params.createStartDt &&
                    moment(params.createStartDt).format("YYYY-MM-DD HH:mm:ss")
                }}
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="处理人:">
                <div>{{ params.handler }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场创建状态:">
                <div>
                  {{ transformName(params.createStatus, "createStatus") }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="创建结束时间:">
                {{
                  params.createEndDt &&
                    moment(params.createEndDt).format("YYYY-MM-DD HH:mm:ss")
                }}
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="basic" id="basic">
          <template slot="title">
            <div class="title">基本信息</div>
          </template>
          <el-row>
            <el-col :span="8">
              <el-form-item label="商场名称:">
                <div>{{ params.orgName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场简称:">
                <div>{{ params.orgSimpleName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场组织编码:">
                <div>{{ params.orgNo }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="经销商性质:">
                <div>{{ params.orgAgentNatureName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="经销商类型:">
                <div>{{ params.orgAgentTypeName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="行政区划:">
                <div>
                  {{ params.orgRegionPidsName }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="地址详情信息:">
                <div>
                  {{ params.orgAddress }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="contacts" id="contacts">
          <template slot="title">
            <div class="title">
              联系人信息
            </div>
          </template>
          <el-row>
            <el-col :span="8">
              <el-form-item label="商场系统管理员:">
                <div>{{ params.marketAdminContactName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="商场系统管理员联系电话:">
                <div>{{ params.marketAdminContactMobile }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场售后负责人:">
                <div>{{ params.marketAfterContactName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="商场售后电话:">
                <div>{{ params.marketAfterContactMobile }}</div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="legal" id="legal">
          <template slot="title">
            <div class="title">
              法人信息
            </div>
          </template>
          <el-row>
            <el-col :span="8">
              <el-form-item label="法人姓名:">
                <div>{{ params.orgLegalPersonName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="法人所在区域:">
                <div>{{ params.orgLegalPersonRegionName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="法人身份证号:">
                <div>{{ params.orgLegalPersonIdcard }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="手机号码:">
                <div>{{ params.orgLegalPersonTel }}</div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item name="other" id="other">
          <template slot="title">
            <div class="title">其他经营信息</div>
          </template>
          <el-row>
            <el-col :span="8">
              <el-form-item label="加盟类型:">
                <div>
                  {{ params.orgJoinTypeName }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="加盟时间:">
                {{
                  params.orgJoinDate &&
                    moment(params.orgJoinDate).format("YYYY-MM-DD")
                }}
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="市场级别:">
                <div>{{ params.orgMarketRank }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场管理员:">
                <div>{{ params.orgStoreAdminName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="客户类别:">
                <div>{{ params.k3CustomerChannelName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商场负责人:">
                <div>{{ params.marketManageContactName }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="商场负责人手机:">
                <div>
                  {{ params.marketManageContactMobile }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
    </el-form>
  </div>
</template>
<script>
import { operateItemList, jionType, createStatus } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "MarketInfo",
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);

    // 搜索逻辑
    const params = ref({});
    const optionsList = ref({
      operateItemList: operateItemList,
      jionType: jionType,
      createStatus: createStatus
    });

    function search() {
      loading.value = true;
      investment
        .getDealerMarketDetail({ dealerId: route.query.id })
        .then(res => {
          params.value = res.data;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function transformName(val, alias) {
      if (!val) {
        return val;
      }
      const peek = optionsList.value[alias].find(item => {
        return item.value === val;
      });
      return peek ? peek.label : val;
    }
    onMounted(async () => {
      search();
    });
    return {
      loading,
      params,

      moment,
      transformName,
      search
    };
  }
});
</script>
<style lang="scss" scoped>
.title {
  font-size: 15px;
  font-weight: bold;
}
</style>
