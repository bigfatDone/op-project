<template>
  <div class="main">
    <u-navbar
      title="个人信息"
      title-color="#fff"
      back-icon-color="#ffffff"
      :border-bottom="false"
      :background="{
        background: '#3C3C3C'
      }"
    ></u-navbar>
    <div class="cell">
      <div class="label">姓名</div>
      <div class="value">{{user.name || '-'}}</div>
    </div>
    <div class="cell">
      <div class="label u-flex">
        微信昵称
        <CustomButton width="140rpx" margin="0 16rpx 0 20rpx" height="60rpx" radius="30rpx" background="#F49712" font-size="27rpx" @onClick="updateNickName">重新授权</CustomButton>
      </div>
      <div class="value">{{user.nickName || '-'}}</div>
    </div>
    <div class="cell">
      <div class="label">电话</div>
      <div class="value">{{user.mobile || '-'}}</div>
    </div>
    <div class="cell">
      <div class="label">专业能力</div>
      <div class="value">{{getBrandCategoryList(userBrandList)}}</div>
    </div>
    <div class="cell">
      <div class="label">所在经销商</div>
      <div class="value">{{user.businessOrgName || '-'}}</div>
    </div>
    <div class="cell">
      <div class="label">商场所在城市</div>
      <div class="value">{{orgCity}}</div>
    </div>
    <div class="cell">
      <div class="label">所在门店</div>
      <div class="value">{{user.userInfoExt.businessShopName || '-'}}</div>
    </div>
<!--    <div class="change-account">切换账号</div>-->
    <GetUserInfo ref="getUserInfo"></GetUserInfo>
    <Debug></Debug>
  </div>
</template>

<script>
import CustomButton from '@/components/common/CustomButton'
import GetUserInfo from '@/components/common/GetUserInfo'
export default {
  name: "PersonalInfo",
  components: {
    CustomButton,
    GetUserInfo,
  },
  computed: {
    user() {
      return this.$basic.user;
    },
    userBrandList() {
      return this.user && this.user.userInfoExt ? this.user.userInfoExt.userBrandList : [];
    },
    getBrandCategoryList(list) {
      return (list) => {
        let newList = list.map(item => `${item.brandName}-${item.categoryName}`);
        return newList.join(',') || '-';
      }
    },
  },
  data() {
    return {
      orgCity: '-'
    }
  },
  created() {
    this.getOrgCity();
  },
  methods: {
    async getOrgCity() {
      let orgCity = '';
      if(this.$basic.user.businessType === 'PROXY') {
        const cityList = this.$basic.user.userInfoExt.cityList;
        for (let i = 0;i< cityList.length;i++) {
          const res = await this.$basic.getRegionByIdToAnonymous({regionId: cityList[i].cityCode});
          let cityName = res.data.pidsName.split('.');
          cityName = `${cityName[1]}${cityName[2]}`;
          orgCity += i == 0 ? cityName : `,${cityName}` ;
        }
      }else{
        orgCity = this.$basic.get(this, '$basic.user.userInfoExt.mtdsOrgCity');
      }
      this.orgCity = orgCity || '暂无';
    },
    updateNickName() {
      this.$refs.getUserInfo.open();
    },
  }
}
</script>

<style scoped lang="scss">
.main{
  background: #F2F3F5;
  min-height: 100vh;
  position: relative;
}
.change-account{
  width: 396rpx;
  height: 105rpx;
  background: linear-gradient(180deg, #FF6F4E, #EA3E43);
  border-radius: 30rpx;
  color: #ffffff;
  text-align: center;
  line-height: 105rpx;
  font-size: 39rpx;
  position: absolute;
  bottom: 116rpx;
  left: calc(50% - 198rpx);
}
.cell{
  display: flex;
  justify-content: space-between;
  padding: 33rpx 31rpx;
  border-bottom: 1px solid #F2F3F5;
  background: #ffffff;
  .label{
    font-size: 31rpx;
    font-weight: bold;
    min-width: 200rpx;
    flex-shrink: 0;
  }
  .value{
    font-size: 33rpx;
    color: #676767;
  }
}
</style>
