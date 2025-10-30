<template>
  <el-popover v-model="visible" placement="bottom-start" width="450" :visible-arrow="false" trigger="manual">
    <div slot="reference" class="op-address-input">
      <el-input
        v-model="searchTxt"
        :placeholder="placeholder"
        :clearable="clearable"
        :disabled="disabled"
        @focus="inputFocus"
        @blur="inputBlur"
        @keypress.native.enter="searchAction"
        @clear="addressSelect()"
      >
        <el-button slot="append" icon="el-icon-position" @click="searchAction"></el-button>
      </el-input>
    </div>
    <div class="op-address-input">
      <div class="result-panel">
        <div class="close-panel" @click="visible = false">
          <i class="el-icon-close"></i>
        </div>
        <div class="position-panel">
          <div v-if="!position && loading">正在查询您的网络地址，请稍候...</div>
          <div v-else-if="!position && !loading">无法定位，当前组件搜索功能不可用或搜索不精确，请手动填写...</div>
          <div v-else-if="!hidePosition">
            您当前搜索的是
            <span style="color: red">[{{ searchCity || '全国' }}]</span>
            内的地址，点击切换到：
            <el-button v-for="city in cityList" :key="city.label" class="city-selection" type="text" @click="searchCityChange(city.value)">
              {{ city.label }}
            </el-button>
          </div>
        </div>
        <div class="result-list">
          <div v-if="!searchList.length" class="tips">
            输入地址关键字后按回车搜索...
            <span v-if="(hidePosition || searchCity === '') && JSON.stringify(poiParams) === '{}'">
              <br />
              搜索的范围太大，需要多输入一些关键词才能搜索出来...
            </span>
          </div>
          <div v-for="item in searchList" :key="item.id" class="item" @click="addressSelect(item)">
            <div class="title">{{ item.name }}</div>
            <div class="desc">{{ item.pname }}{{ item.cityname }}{{ item.adname }} {{ item.address }}</div>
          </div>
        </div>
      </div>
    </div>
  </el-popover>
</template>
<script>
/**
 * 地址选择器 功能说明：
 * 获取焦点时获取大致地址(省市)并提示
 * 可以切换为省或市搜索
 * 输入地址键盘回车或者右边定位键才开始搜索
 * 输入地址搜索POI并且返回选择
 * 可清空，清空时change返回空对象
 */
import initMixins from '../core/mixins'

export default {
  name: 'OpAddressInput',
  mixins: [initMixins]
}
</script>

<style lang="postcss">
.op-address-input {
  .result-panel {
    position: relative;
  }
  .close-panel {
    position: absolute;
    right: 0;
    top: 0;
    width: 30px;
    height: 30px;
    line-height: 30px;
    text-align: center;
    cursor: pointer;
  }
  .position-panel {
    font-size: 12px;
    color: #666;
  }
  .result-list {
    .tips {
      line-height: 2em;
      font-size: 12px;
    }
    .item {
      padding: 3px 0;
      cursor: pointer;
      .title {
        color: #333;
        font-size: 14px;
        line-height: 20px;
      }
      .desc {
        color: #999;
        font-size: 12px;
        line-height: 16px;
      }
      &:hover {
        background-color: #eee;
      }
    }
  }
}
</style>
