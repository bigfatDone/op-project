<template>
  <view class="safe-padding-bottom">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <!-- 案例所属楼盘/城市 -->
    <sl-card>
      <view slot="title" class="op-flex">
        <view class="op-required" style="font-weight: 550">案例所属楼盘和城市</view>
        <view class="op-flex-1 op-flex-y-center op-flex-between">
          <view class="op-m-l-lg op-flex-y-center" @click="selectAddress">
            <u-button type="primary" size="mini" shape="circle" style="width: 57px; height: 26px; font-size: 11px">
              <!-- <view style="margin-right: 6rpx"><u-icon color="#FFF" name="map" size="14"></u-icon></view> -->
              找小区
            </u-button>
          </view>
          <view @click="selectAddressEdit">
            <sl-icon label="找不到小区" labelPos="left" labelSize="22rpx" labelColor="#666" name="yiwen" color="#666" size="12"></sl-icon>
          </view>
        </view>
      </view>
      <view slot="content" v-show="showUpload.cityAddress">
        <view>
          <sl-cell title="行政区域" isBlock :content="form.cityAddress || '暂未选择地址'"></sl-cell>
          <sl-cell title="楼盘/小区名" isBlock :border="false" :content="form.floorName || '暂未选择地址'"></sl-cell>
        </view>
      </view>
    </sl-card>

    <!-- 添加案例标签信息 -->
    <sl-card :isLine="isLine">
      <view slot="title" class="op-flex">
        <view style="font-weight: 550">添加案例标签信息</view>
        <view class="op-flex-1 op-flex-y-center op-flex-end" v-if="!form.id && !hideRequireBtn">
          <span class="op-color-main quote" @click="showSelectCaseRequired = true">引用集团案例</span>
          <u-action-sheet
            @select="selectCaseRequiredClick"
            :closeOnClickOverlay="true"
            :closeOnClickAction="true"
            :actions="selectCaseRequiredList"
            :show="showSelectCaseRequired"
            cancelText="取消"
            :safeAreaInsetBottom="true"
            @close="showSelectCaseRequired = false"
          ></u-action-sheet>
        </view>
      </view>
      <view slot="content" class="op-p-lg">
        <!-- 品牌品类 -->
        <view>
          <view slot="title" class="op-flex">
            <view class="op-required" style="font-size: 14px">品牌品类</view>
          </view>
          <view slot="content" class="brand-list op-p-b-lg">
            <sl-cell
              :title="item.name"
              titleSize="28rpx"
              titleWidth="140rpx"
              v-for="(item, index) in addTags.brand"
              :key="index"
              :border="false"
              padding="12px"
            >
              <view class="op-width-100 op-flex-y-center op-flex-end op-flex-wrap">
                <text
                  :class="['item', form.localFlagVoList.some((x) => x.id === `${item.code}-${category.code}`) ? 'active' : '']"
                  @click="toggleBrandCategory(item, category)"
                  v-for="(category, categoryIndex) in item.children"
                  :key="categoryIndex"
                  :style="{
                    fontSize: calculateFontSize(category.name === '集成家居' ? '衣柜' : category.name, '18rpx', '16rpx')
                  }"
                >
                  {{ category.name === '集成家居' ? '衣柜' : category.name }}
                </text>
              </view>
            </sl-cell>
          </view>
        </view>
        <u-line class="line"></u-line>

        <!-- 风格 -->
        <view>
          <view class="op-required op-font-base op-color-333 op-p-t-lg">风格</view>
          <view class="tags-list op-flex-xy-center op-flex-between op-flex-wrap op-p-b-lg">
            <view
              class="item op-font-sm op-color-666 op-m-t-lg"
              v-for="(t, i2) in addTags.fengge"
              :key="i2"
              @click="toggleTags(t, 'fengge')"
              :class="{ active: localFlagVoMapList['fengge'] === t.code }"
              :style="{ fontSize: calculateFontSize(t.name) }"
            >
              {{ t.name }}
            </view>
            <view class="item hide" v-for="otherItem in getFlexPerchLength(addTags.fengge.length, 4)" :key="otherItem"></view>
          </view>
        </view>
        <!-- 色系 -->
        <view>
          <view class="op-font-base op-color-333 op-p-y-lg op-flex op-flex-between">
            <div>色系</div>
            <div class="op-flex-xy-center">
              <span class="op-m-r-lg op-flex-xy-center" v-if="localFlagVoMapList.sexi" @click="toggleTags(null, 'sexi')">
                <span class="op-m-r-sm">{{ showAddTagsPanelName('sexi', localFlagVoMapList.sexi) }}</span>
                <u-icon name="close-circle-fill"></u-icon>
              </span>
              <span class="op-color-main tipsOptions" style="width: 95px" v-else @click="showAddTagsPanel('色系', 'sexi')">
                <span style="margin-right: 4px">请选择色系</span>
                <u-icon name="arrow-right" size="13" color="#bcbcbc"></u-icon>
              </span>
            </div>
          </view>
        </view>

        <!-- 面积 -->
        <view class="u-border-top op-p-y-lg">
          <u-input
            type="digit"
            border="none"
            inputAlign="right"
            v-model="form.area"
            placeholder="请输入面积"
            placeholderStyle="fontSize:14px;color:#c0c4cc;fontWeight:400"
            fontSize="14px"
            @change="handleMianji"
          >
            <text slot="prefix" class="op-font-base op-color-333">面积</text>
            <text slot="suffix" class="op-font-base op-color-333">㎡</text>
          </u-input>
        </view>
        <!-- 工艺编码/材料编码 -->
        <view>
          <view class="op-font-base op-color-333 op-p-y-lg op-flex op-flex-between">
            <div>工艺编码</div>
            <div class="op-flex-xy-center">
              <span class="op-m-r-lg op-flex-xy-center" v-if="localFlagVoMapList.gongyi" @click="toggleTags(null, 'gongyi')">
                <span class="op-m-r-sm">{{ localFlagVoMapList.gongyi }}</span>
                <u-icon name="close-circle-fill"></u-icon>
              </span>
              <span class="op-color-main tipsOptions" style="width: 125px" @click="gotoSelectGongyiCailiaoCode('gongyi')">
                <span style="margin-right: 4px">请选择工艺编码</span>
                <u-icon name="arrow-right" size="13" color="#bcbcbc"></u-icon>
              </span>
            </div>
          </view>
        </view>
        <view>
          <view class="op-font-base op-color-333 op-p-y-lg op-flex op-flex-between">
            <div>材料编码</div>
            <div class="op-flex-xy-center">
              <span class="op-m-r-lg op-flex-xy-center" v-if="localFlagVoMapList.cailiao" @click="toggleTags(null, 'cailiao')">
                <span class="op-m-r-sm">{{ localFlagVoMapList.cailiao }}</span>
                <u-icon name="close-circle-fill"></u-icon>
              </span>
              <span class="op-color-main tipsOptions" style="width: 125px" @click="gotoSelectGongyiCailiaoCode('cailiao')">
                <span style="margin-right: 4px">请选择材料编码</span>
                <u-icon name="arrow-right" size="13" color="#bcbcbc"></u-icon>
              </span>
            </div>
          </view>
        </view>

        <!-- 橱柜-门板分类 -->
        <view v-if="form.localFlagVoList.some((x) => x.id.includes('category_chugui'))" class="u-border-top">
          <view class="op-font-base op-color-333 op-p-y-lg op-flex op-flex-between">
            <div>门板分类</div>
            <div class="op-flex-xy-center">
              <span class="op-m-r-lg op-flex-xy-center" v-if="localFlagVoMapList.menbanfenlei" @click="toggleTags(null, 'menbanfenlei')">
                <span class="op-m-r-sm">{{ showAddTagsPanelName('menbanfenlei', localFlagVoMapList.menbanfenlei) }}</span>
                <u-icon name="close-circle-fill"></u-icon>
              </span>
              <span class="op-color-main tipsOptions" style="width: 125px" @click="showAddTagsPanel('门板分类', 'menbanfenlei')">
                <span style="margin-right: 4px">请选择门板分类</span>
                <u-icon name="arrow-right" size="13" color="#bcbcbc"></u-icon>
              </span>
            </div>
          </view>
        </view>
        <!-- 橱柜-布局 -->
        <view v-if="form.localFlagVoList.some((x) => x.id.includes('category_chugui'))" class="u-border-top">
          <view class="op-font-base op-color-333 op-p-y-lg op-flex op-flex-between">
            <div>布局</div>
            <div class="op-flex-xy-center">
              <span class="op-m-r-lg op-flex-xy-center" v-if="localFlagVoMapList.buju" @click="toggleTags(null, 'buju')">
                <span class="op-m-r-sm">{{ showAddTagsPanelName('buju', localFlagVoMapList.buju) }}</span>
                <u-icon name="close-circle-fill"></u-icon>
              </span>
              <span class="op-color-main tipsOptions" style="width: 95px" @click="showAddTagsPanel('布局', 'buju')">
                <span style="margin-right: 4px">请选择布局</span>
                <u-icon name="arrow-right" size="13" color="#bcbcbc"></u-icon>
              </span>
            </div>
          </view>
        </view>
      </view>
    </sl-card>

    <!-- 添加户型信息 -->
    <sl-card>
      <view slot="title" class="op-flex">
        <view style="font-weight: 550">添加户型信息</view>
      </view>
      <view slot="content" class="op-p-lg">
        <view class="tags-list op-flex-xy-center op-flex-between op-flex-wrap op-p-b-lg">
          <view
            class="item op-font-sm op-color-666 op-m-t-lg"
            v-for="(t, i2) in addTags.huxing"
            :key="i2"
            @click="toggleTags(t, 'huxing')"
            :class="['item', localFlagVoMapList['huxing'] === t.code ? 'active' : '']"
            :style="{ fontSize: calculateFontSize(t.name) }"
          >
            {{ t.name }}
          </view>
          <view class="item hide" v-for="otherItem in getFlexPerchLength(addTags.huxing.length, 4)" :key="otherItem"></view>
        </view>
      </view>
    </sl-card>

    <!-- 案例空间（详情介绍） -->
    <sl-card>
      <view slot="title" class="op-flex">
        <view class="op-required" style="font-weight: 550">详情介绍</view>
      </view>
      <view slot="right">
        <view class="op-flex op-flex-xy-center op-color-999">
          <u-button
            type="primary"
            size="mini"
            shape="circle"
            style="height: 26px; font-size: 12px"
            @click="
              () => {
                addSpace.show = true
                disabledScroll = true
              }
            "
          >
            添加空间
          </u-button>
        </view>
      </view>
      <view v-show="showUpload.addSpace" slot="content" class="op-p-lg">
        <text class="op-font-24 op-color-999" v-if="form.localCaseSpaceCmdList.length === 0">暂未添加空间...</text>
        <template v-if="form.localCaseSpaceCmdList.length">
          <view>
            <sl-card>
              <view slot="title" class="op-flex">
                <view style="color: #007aff">
                  {{ form.localCaseSpaceCmdList[0].caseName }}（{{ form.localCaseSpaceCmdList[0].spaceImgList.length }}）
                </view>
              </view>
              <view slot="content" class="op-p-lg">
                <template>
                  <view>
                    <sl-upload v-model="form.localCaseSpaceCmdList[0].spaceImgList" :deletable="false" :disabled="true"></sl-upload>
                    <view class="op-m-t-lg op-p-r-lg" style="font-size: 13px" v-if="form.localCaseSpaceCmdList[0].remark">
                      {{ form.localCaseSpaceCmdList[0].remark }}
                    </view>
                  </view>
                </template>
              </view>
            </sl-card>
            <view v-if="form.localCaseSpaceCmdList.length > 1" style="display: flex; justify-content: center" @click="getMoreSpaceJump()">
              <text style="margin-right: 4px; font-size: 13px; color: #007aff; line-height: 30px">查看更多空间</text>
              <u-icon name="arrow-right" color="#007aff" size="13"></u-icon>
            </view>
          </view>
        </template>
      </view>
    </sl-card>

    <!-- 案例名称 -->
    <sl-card>
      <view slot="title">
        <text class="op-required" style="font-weight: 550">案例名称</text>
        <text class="op-m-l-base op-font-sm op-color-999">默认为“楼盘名+户型+面积+风格”；</text>
      </view>
      <view slot="content" class="op-p-lg">
        <u-input v-model="form.caseName" placeholder="请输入案例名称（必填）"></u-input>
      </view>
    </sl-card>

    <!-- 案例简介 -->
    <sl-card>
      <view slot="title">
        <text style="font-weight: 550">案例简介</text>
        <text class="op-m-l-base op-font-sm op-color-999">参考大纲：户型特点+客户要求+风格选型+设计优势</text>
      </view>
      <view slot="content" class="op-p-lg">
        <u-textarea v-model="form.remark" autoHeight placeholder="良好的介绍能让案例更丰富"></u-textarea>
      </view>
    </sl-card>

    <!-- 封面图 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <div>
          <text class="op-required" style="font-weight: 550">封面图</text>
          <text class="op-m-l-base op-font-sm op-color-999">推荐上传正方形图片，生成海报不截取</text>
        </div>
        <span v-if="!showUpload.uploadCoverImg" class="op-color-main" @click="setUploadClick('uploadCoverImg')">上传</span>
      </view>
      <view v-show="showUpload.uploadCoverImg" slot="content" class="op-p-lg">
        <sl-upload-one
          ref="uploadCoverImg"
          v-model="form.coverImg"
          @deleted="showUpload.uploadCoverImg = false"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
        ></sl-upload-one>
      </view>
    </sl-card>

    <!-- 案例视频 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <div>
          <text style="font-weight: 550">案例视频</text>
          <text class="op-m-l-base op-font-sm op-color-999">限制上传一个，且大小不超过200M</text>
        </div>
        <span v-if="!showUpload.uploadVideo" class="op-color-main" @click="setUploadClick('uploadVideo')">上传</span>
      </view>
      <view v-show="showUpload.uploadVideo" slot="content" class="op-p-lg">
        <sl-upload-one
          ref="uploadVideo"
          v-model="form.video"
          valueType="Object"
          accept="video"
          listType="custom"
          maxCount="1"
          :maxSize="200 * 1024 * 1024"
          @deleted="showUpload.uploadVideo = false"
        ></sl-upload-one>
      </view>
    </sl-card>

    <!-- 720度全景 -->
    <sl-card>
      <view slot="title" style="font-weight: 550">720度全景</view>
      <view slot="content" class="op-p-lg">
        <u-input v-model="form.panoramaUrl" placeholder="请输入720度全景图跳转链接或扫描二维码">
          <template slot="suffix">
            <u-icon name="scan" color="#909399" size="28" @click="panoramaUrlScanCode"></u-icon>
          </template>
        </u-input>
        <view class="valid_message" v-if="valid720Url">仅支持caxa/酷家乐部分域名的720全景链接地址</view>
      </view>
    </sl-card>

    <!-- 上传户型图 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <text style="font-weight: 550">上传户型图</text>
        <span v-if="!showUpload.houseTypeImageList" class="op-color-main" @click="setUploadClick('houseTypeImageList')">上传</span>
      </view>
      <view v-show="showUpload.houseTypeImageList" slot="content" class="op-p-lg">
        <sl-upload
          ref="houseTypeImageList"
          v-model="form.houseTypeImageList"
          @all-deleted="showUpload.houseTypeImageList = false"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
        ></sl-upload>
      </view>
    </sl-card>

    <!-- 上传户彩平图 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <text :class="form.activityId === '4' ? 'op-required' : ''" style="font-weight: 550">上传彩平图</text>
        <span v-if="!showUpload.colorFlatChartImageList" class="op-color-main" @click="setUploadClick('colorFlatChartImageList')">
          上传
        </span>
      </view>
      <view v-show="showUpload.colorFlatChartImageList" slot="content" class="op-p-lg">
        <sl-upload
          ref="colorFlatChartImageList"
          v-model="form.colorFlatChartImageList"
          :maxCount="10"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
          @all-deleted="showUpload.colorFlatChartImageList = false"
        ></sl-upload>
      </view>
    </sl-card>

    <!-- 实景图 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <view>
          <text class="op-required" style="font-weight: 550">实景图</text>
          <text class="op-m-l-base op-font-sm op-color-999">推荐上传正方形图片，生成海报不截取</text>
        </view>
        <span v-if="!showUpload.realImageList" class="op-color-main" @click="setUploadClick('realImageList')">上传</span>
      </view>
      <view v-show="showUpload.realImageList" slot="content" class="op-p-lg">
        <sl-upload
          ref="realImageList"
          v-model="form.realImageList"
          @all-deleted="showUpload.realImageList = false"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
        ></sl-upload>
      </view>
    </sl-card>

    <!-- 品宣图 -->
    <sl-card>
      <view slot="title" class="op-flex op-flex-between">
        <text style="font-weight: 550">品宣图</text>
        <span v-if="!showUpload.promotionImageList" class="op-color-main" @click="setUploadClick('houseTypeImageList')">上传</span>
      </view>
      <view v-show="showUpload.promotionImageList" slot="content" class="op-p-lg">
        <sl-upload
          ref="promotionImageList"
          v-model="form.promotionImageList"
          @all-deleted="showUpload.promotionImageList = false"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
        ></sl-upload>
      </view>
    </sl-card>

    <!-- 成交卖点 -->
    <sl-card v-if="showOtherInfo">
      <view slot="title" style="font-weight: 550">成交卖点</view>
      <view slot="content" class="op-p-lg">
        <u-textarea v-model="form.sellingPoint" autoHeight placeholder="请输入" maxlength="300" />
      </view>
    </sl-card>

    <!-- 分享话术 -->
    <sl-card>
      <view slot="title" style="font-weight: 550">分享话术</view>
      <view slot="content" class="op-p-lg">
        <u-textarea v-model="form.shareSpeech" autoHeight placeholder="添加话术可以更简便的分享至朋友圈" maxlength="140"></u-textarea>
      </view>
    </sl-card>

    <!-- 共享方案 -->
    <sl-card :showHead="false" v-if="sharedPermission">
      <view slot="content" class="op-p-lg">
        <!-- 共享方案到本商场 -->
        <view class="u-border-bottom op-p-b-lg">
          <view class="op-flex op-flex-between op-flex-items-center">
            <text style="font-weight: 550; font-size: 14px">共享方案到本商场</text>
            <u-switch v-model="form.shareOrg" size="20"></u-switch>
          </view>
        </view>
        <!-- 共享方案到门店 -->
        <!--  :class="[form.shareOrg && 'disabled-opacity']" -->
        <view class="op-p-t-lg">
          <view class="op-m-b-base op-flex op-flex-between">
            <text style="font-size: 14px; font-weight: 550">共享方案到门店</text>
            <view class="op-flex">
              <view v-if="!form.shareOrg && shareShop" class="op-flex op-flex-xy-center op-color-999 op-m-r-lg" @click="selectShareShop">
                <u-icon color="#999999" name="map" size="16"></u-icon>
                <text class="op-font-sm">选择门店</text>
              </view>
              <u-switch v-model="shareShop" size="20"></u-switch>
            </view>
          </view>

          <view v-if="form.shareOrg" class="op-font-sm op-color-999">
            <view class="op-m-b-sm">已选择共享到本商场所有门店</view>
            <view>取消共享到商场后可以选择共享到指定门店。</view>
          </view>
          <text v-else-if="!form.shareShopList || form.shareShopList.length === 0" class="op-font-sm op-color-999">
            未选择共享到的门店...
          </text>
          <view v-else class="op-flex op-flex-wrap">
            <view
              class="op-m-b-base op-m-r-base op-flex op-flex-between"
              style="flex: 45%"
              v-for="(item, index) in shareShopList"
              :key="index"
            >
              <text class="op-font-24 op-color-666 op-m-r-base">{{ item.name }}</text>
              <u-icon color="#999999" name="trash" size="16" @click="shareShopListRemove(index)"></u-icon>
            </view>
            <view style="flex: 45%"></view>
            <view
              v-if="!shareShopListShowMore && form.shareShopList.length > 10"
              class="op-font-24 op-color-666"
              @click="shareShopListShowMore = true"
            >
              共{{ form.shareShopList.length }}个，当前显示10个，点击显示全部
            </view>
          </view>
        </view>
      </view>
    </sl-card>

    <!-- 参与活动 -->
    <sl-card v-if="localCaseActivityList.length > 0">
      <view slot="title" style="font-weight: 550">参与活动</view>
      <view slot="content" class="op-p-lg">
        <u-radio-group v-model="form.activityId" @change="activityChange">
          <view class="activity-radio-group">
            <view key="none" class="activity-radio">
              <u-radio :name="null">无</u-radio>
            </view>
            <view v-for="item in localCaseActivityList" :key="item.id" class="activity-radio">
              <u-radio :name="item.id">
                {{ item.activityName }}
              </u-radio>
            </view>
          </view>
        </u-radio-group>
      </view>
    </sl-card>

    <!-- 作者 -->
    <sl-card v-if="showOtherInfo">
      <view slot="title" style="font-weight: 550">作者</view>
      <view slot="content" class="op-p-lg">
        <u-input v-model="form.author" placeholder="请输入" />
      </view>
    </sl-card>

    <!-- 属地/单位组织 -->
    <sl-card v-if="showOtherInfo">
      <view slot="title" style="font-weight: 550">属地/单位组织</view>
      <view slot="content" class="op-p-lg">
        <u-input v-model="form.unitOrganization" placeholder="请输入" />
      </view>
    </sl-card>

    <!-- 头像 -->
    <sl-card v-if="showOtherInfo">
      <view slot="title" class="op-flex op-flex-between">
        <text style="font-weight: 550">头像</text>
        <span v-if="!showUpload.headSculpture" class="op-color-main" @click="setUploadClick('headSculpture')">上传</span>
      </view>
      <view v-show="showUpload.headSculpture" slot="content" class="op-p-lg">
        <sl-upload-one
          ref="headSculpture"
          v-model="form.headSculpture"
          @deleted="showUpload.headSculpture = false"
          :maxSize="10 * 1024 * 1024"
          tipsText="单张图片大小不能大于10M"
        ></sl-upload-one>
      </view>
    </sl-card>

    <view class="op-bg-fff"></view>
    <!-- fixed 底部操作面板 & 占位元素 -->
    <view style="height: 128rpx"></view>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg op-flex">
        <!-- <div class="op-flex-1 op-m-r-lg" v-if="form.id && form.creatorId && form.creatorId === userInfo.id">
          <u-button type="error" @click="handleDelete">删除</u-button>
        </div> -->
        <div class="op-flex-1 op-m-r-base" v-if="form.id">
          <u-button type="error" size="small" shape="circle" @click="handleDelete">删除</u-button>
        </div>
        <div class="op-flex-1 op-m-r-base">
          <u-button type="primary" size="small" shape="circle" @click="handlePreview">预览</u-button>
        </div>
        <div class="op-flex-1 op-m-r-base" v-if="isAuditConfig && !form.activityId">
          <u-button type="primary" size="small" shape="circle" @click="handleSubmit('draft')">保存草稿</u-button>
        </div>
        <div class="op-flex-1">
          <u-button type="primary" size="small" shape="circle" @click="handleSubmit('submit')">保存并提交</u-button>
        </div>
        <!-- <div class="op-flex-1">
          <u-button type="primary" size="small" shape="circle" @click="handleSubmitAndApproval">保存并提交</u-button>
        </div> -->
      </div>
    </div>

    <!-- 修改空间名称 -->
    <u-modal
      :show="editSpaceName.show"
      title="修改空间名称"
      :showCancelButton="true"
      @confirm="editSpaceNameHandle"
      @cancel="editSpaceName.show = false"
      @close="editSpaceName.show = false"
    >
      <view style="width: 70%">
        <u--input v-model="editSpaceName.txt" placeholder="请输入空间名称" border="bottom" clearable inputAlign="center"></u--input>
      </view>
    </u-modal>

    <!-- 添加标签、标签数量多于8个的，使用弹窗形式 -->
    <u-popup
      :show="addTags.show"
      mode="bottom"
      closeable
      @close="
        () => {
          disabledScroll = false
          addTags.show = false
        }
      "
    >
      <view>
        <view class="op-font-lg op-color-333 op-p-lg op-m-b-base op-text-center">选择{{ addTags.name }}</view>
        <sl-search v-model="addTags.filterText" @onSearch="addTagsPanelSearch" bgColor="#f5f5f5"></sl-search>
        <view class="tags-list op-flex-xy-center op-flex-between op-flex-wrap op-p-lg op-overflow-auto" style="max-height: 65vh">
          <view
            class="item op-font-sm op-color-666 op-m-y-base"
            v-for="(t, i2) in addTagsPanelList"
            :key="i2"
            :class="[form.localFlagVoList.some((x) => x.id === t.code) && 'active']"
            @click="toggleTags(t, addTags.type)"
          >
            {{ t.name }}
          </view>
          <!-- 用来占位的 -->
          <view class="item hide" v-for="otherItem in getFlexPerchLength(addTagsPanelList.length, 4)" :key="otherItem"></view>
        </view>
        <div class="op-p-lg op-flex">
          <div class="op-flex-1">
            <u-button
              type="primary"
              size="small"
              shape="circle"
              @click="
                () => {
                  disabledScroll = false
                  addTags.show = false
                }
              "
            >
              确定
            </u-button>
          </div>
        </div>
      </view>
    </u-popup>

    <!-- 添加空间 -->
    <u-popup
      :show="addSpace.show"
      zIndex="99999"
      mode="bottom"
      closeable
      @close="
        () => {
          addSpace.show = false
          disabledScroll = false
        }
      "
    >
      <view>
        <view class="op-font-lg op-color-333 op-p-lg op-m-b-base op-text-center">选择添加空间</view>
        <view class="op-flex op-p-base">
          <u-checkbox-group v-model="allCheck">
            <u-checkbox
              activeColor="#3D7FFF"
              :customStyle="{ marginLeft: '9px' }"
              size="13"
              name="all"
              label="全选"
              @change="addSpaceCheckAll"
            ></u-checkbox>
          </u-checkbox-group>
        </view>
        <view class="tags-list op-flex-xy-center op-flex-between op-flex-wrap op-p-lg">
          <view
            class="item op-font-sm op-color-666 op-m-y-base"
            v-for="(t, i) in addSpace.list"
            :class="[!!addSpace.checkedList.some((x) => x.name === t.name) && 'active']"
            @click="toggleAddSpaseTags(t)"
            :key="i"
          >
            {{ t.name }}
          </view>
          <!-- 用来占位的 -->
          <view class="item hide" v-for="otherItem in getFlexPerchLength(addSpace.length, 4)" :key="otherItem"></view>
        </view>
        <div class="op-p-lg op-flex">
          <div class="op-flex-1 op-m-r-lg">
            <u-button
              type="primary"
              size="small"
              shape="circle"
              :plain="true"
              :hairline="true"
              @click="
                () => {
                  addSpace.show = false
                  disabledScroll = false
                }
              "
            >
              取消
            </u-button>
          </div>
          <div class="op-flex-1">
            <u-button type="primary" size="small" shape="circle" @click="addSpaceSubmit">确定添加</u-button>
          </div>
        </div>
      </view>
    </u-popup>

    <AddressPopup
      ref="addressPopupRef"
      @show="disabledScroll = true"
      @close="disabledScroll = false"
      @confirm="addressPopupConfirm"
    ></AddressPopup>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { Toast, Confirm, Alert } from '@/utils/dialog'
import { fixZeroEnd, deepClone, getFlexPerchLength, dataToTree, handlePath, isVideo } from '@/utils/tools'
import { chooseLocation, coordinateToAddress } from '@/utils/uniapi'
import { IMAGE_SUFFIX, BEHAVIOR_REQUIRE_CASE_DETAIL } from '@/utils/_var'
import { huxing, kongjian, fengge, mianji2, menbanfenlei, remenxiaoqu, buju, sexi } from '@/pages-case/static/tagsData'
import formData from '@/pages-case/static/formData'
import AddressPopup from '../components/addressPopup/index.vue'

export default {
  components: { AddressPopup },
  data() {
    return {
      caseId: '',
      callback: 'localCaseRefresh',
      loading: '',
      // 是否禁止滚动
      disabledScroll: false,
      // 是否展示引用来源按钮
      hideRequireBtn: false,
      showSelectCaseRequired: false,
      selectCaseRequiredList: [
        { name: '精品案例', key: 'choose-case', fn: 'selectCase' },
        { name: '总部展厅', key: 'choose-template-case', fn: 'selectTemplateCase' }
      ],
      showUpload: {
        cityAddress: false,
        addSpace: false,
        uploadCoverImg: false,
        uploadVideo: false,
        houseTypeImageList: false,
        colorFlatChartImageList: false,
        realImageList: false,
        headSculpture: false,
        promotionImageList: false
      },
      brandCategoryList: [], // 专业能力
      // 表单数据
      form: deepClone(formData),
      localCaseSpaceCmdListDeletedList: [],
      isChanged: false,
      copyFormData: JSON.stringify(formData),
      shareShop: false,
      shareShopListShowMore: false,
      spaceListCurrent: 0,
      addSpace: {
        show: false,
        list: kongjian,
        checkedList: []
      },
      addTags: {
        huxing,
        brand: [],
        kongjian,
        fengge,
        // mianji,
        menbanfenlei,
        buju,
        remenxiaoqu,
        sexi,

        filterTxt: '',
        show: false,
        list: [],
        name: '',
        type: ''
        // diyTagShow: false, // 添加自定义标签
        // txt: '' // 自定义标签名称
      },
      editSpaceName: {
        txt: '',
        index: 0,
        show: false
      },
      // 是否允许共享
      sharedPermission: false,

      localCaseActivityList: [],
      isLine: false, // 是否显示下划线
      allCheck: [], // 全选
      promotionImages: [
        {
          name: 'promotionImage1.jpg',
          ossKey: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage1.jpg`,
          path: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage1.jpg`,
          url: handlePath(`MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage1.jpg`),
          suffix: '.jpg'
        },
        {
          name: 'promotionImage2.jpg',
          ossKey: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage2.jpg`,
          path: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage2.jpg`,
          url: handlePath(`MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage2.jpg`),
          suffix: '.jpg'
        },
        {
          name: 'promotionImage3.jpg',
          ossKey: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage3.jpg`,
          path: `MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage3.jpg`,
          url: handlePath(`MTDS/sale-tool-frontend/images/case/case-promotion/promotionImage3.jpg`),
          suffix: '.jpg'
        }
      ],
      chooseLocalFlagList: [],
      isAuditConfig: false,
      // 业务域名list
      bizDomainList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    // 当前已选数据map对象
    localFlagVoMapList() {
      return this.form.localFlagVoList.reduce((prev, next) => {
        prev[next.flagType || next.type] = next.id
        return prev
      }, {})
    },
    isEdit() {
      return !!this.caseId
    },
    addTagsPanelList() {
      return this.addTags.list.filter((x) => !this.addTags.filterTxt || x.name.includes(this.addTags.filterTxt))
    },
    localCaseSpaceCmdList() {
      return this.form.localCaseSpaceCmdList
        .filter((x) => x.status !== 1)
        .map((x) => ({
          item: x,
          name: x.caseName + `(${x.spaceImgList.length})`
        }))
    },
    shareShopList() {
      return this.shareShopListShowMore ? this.form.shareShopList : this.form.shareShopList.slice(0, 10)
    },
    valid720Url() {
      if (!this.form.panoramaUrl) {
        return false
      }
      const reg = new RegExp('^(http|https)://', 'i')
      if (this.form.panoramaUrl && !reg.test(this.form.panoramaUrl)) {
        return true
      }
      return !this.bizDomainList.some((x) => this.form.panoramaUrl.includes(x))
    },
    showOtherInfo() {
      return this.form.activityId === '1' || this.form.activityId === '2' || this.form.activityId === '4'
    }
  },
  watch: {
    form: {
      deep: true,
      handler(v) {
        if (!this.isChanged && JSON.stringify(v) !== this.copyFormData) {
          if (this.systemInfo.uniPlatform === 'mp-weixin') {
            wx.enableAlertBeforeUnload({
              message: '本次编辑还未保存，是否仍然退出？',
              success: () => {
                this.isChanged = true
              }
            })
          }
        }
      }
    },
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    disabledScroll: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    },
    ['form.shareOrg'](v) {
      if (v) {
        this.shareShop = false
        this.form.shareShopList = []
      }
    },
    shareShop(v) {
      if (v) {
        this.form.shareOrg = false
        if (this.userInfo?.shopId && this.form.shareShopList.length === 0) {
          this.form.shareShopList = [{ id: this.userInfo?.shopId, name: this.userInfo?.shopName }]
        }
      } else {
        this.form.shareShopList = []
      }
    }
  },
  methods: {
    ...mapActions(['getDictHierarchyCacheList', 'getListMenuByAccount', 'getDomainInfo']),
    handlePath(src, type) {
      let pro = false
      if (['MATERIAL', 'HAO_WU', 'product', 'CMS_BRAND_CULTURE', 'DESIGN_CASE', 'TEMPLATE_CASE'].includes(type)) {
        pro = true
      }
      return handlePath(src, 720, pro)
    },
    setUploadClick(refName) {
      try {
        this.showUpload[refName] = true
        this.$refs[refName].startUpload()
      } catch (e) {
        console.log(e)
      }
    },
    async getOrgBrandListByOrgId() {
      const { status, data, message } = await this.$http('common/getOrgBrandListByOrgId', {
        orgId: this.userInfo.orgId
      })
      if (!status) {
        this.$Toast(message || '获取商场经营权失败')
        return []
      } else {
        return data
          .map((x) => ({ brand: x.orgBrand, category: x.orgCategory })) // 整理
          .reduce((pre, cur) => {
            // 去重
            if (!pre.some((x) => x.brand === cur.brand && x.category === cur.category)) {
              pre.push(cur)
            }
            return pre
          }, [])
      }
    },
    // 获取用户品牌品类(专业能力)
    async getUserBrandCategory() {
      const { status, data, message } = await this.$http('common/getBrandListByUserId', { userId: this.userInfo.id || '' })
      if (!status) {
        this.$Toast(message || '标签品牌品类失败')
        return
      }
      const brandCategoryList = data.reduce((ele, item) => {
        if (!ele[item.brandName]) {
          ele[item.brandName] = {
            brand: item.brand,
            brandName: item.brandName,
            children: [{ ...item, brandCategory: item.brand + '-' + item.category }]
          }
        } else {
          ele[item.brandName].children.push({
            ...item,
            brandCategory: item.brand + '-' + item.category
          })
        }
        return ele
      }, [])
      this.brandCategoryList = Object.keys(brandCategoryList).map((i) => brandCategoryList[i])
      return this.brandCategoryList
    },
    async activityChange(ev) {
      if (ev === '4') {
        this.addTags.brand = this.addTags.brand.filter((item) => item.code === 'brand_oppein')
        this.form.localFlagVoList = []
        // this.addTags.brand.length && this.toggleBrandCategory(this.addTags.brand[0], this.addTags.brand[0].children[0], true)
      } else {
        await this.getBrandCategoryDicts()
      }
    },
    async getBrandCategoryDicts() {
      const filterData = await this.getOrgBrandListByOrgId()
      // 渠道来源字典数据
      const data = await this.getDictHierarchyCacheList({
        type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_BRAND_AND_CATEGORY'
      })
      const handleData = (data = [], type = 'brand') => {
        return data.reduce((prev, next) => {
          const children = next?.children || []
          prev.push({
            ...next,
            code: next.dictValue,
            name: next.dictLabel,
            type,
            children: handleData(children, 'category')
          })
          return prev
        }, [])
      }
      // console.log('data.ROOT_DICT_RELATION_CONFIGURE_TYPE_BRAND_AND_CATEGORY', data.ROOT_DICT_RELATION_CONFIGURE_TYPE_BRAND_AND_CATEGORY)
      const brandList = handleData(dataToTree(data.ROOT_DICT_RELATION_CONFIGURE_TYPE_BRAND_AND_CATEGORY, 'id', 'parentId'))
      // console.log('brandList', brandList)
      const filterResult = brandList
        .filter((x) => filterData.some((f) => f.brand === x.code)) // 过滤品牌
        // eslint-disable-next-line max-len
        .map((x) => ({ ...x, children: x.children.filter((y) => filterData.some((f) => f.brand === x.code && f.category === y.code)) })) // 过滤品类
      this.addTags.brand = filterResult
      // 如果商场只有一个品牌品类，直接选中
      if (filterResult.length === 1 && filterResult[0].children.length === 1) {
        this.toggleBrandCategory(filterResult[0], filterResult[0].children[0], true)
      } else {
        const brandCategoryList = await this.getUserBrandCategory()
        // console.log('brandCategoryList', brandCategoryList)
        Array.prototype.concat
          .apply(
            [],
            brandCategoryList.map((x) =>
              x.children.map((y) => ({
                // ...y,
                brandObj: { name: y.brandName, code: y.brand },
                categoryObj: { name: y.categoryName, code: y.category }
              }))
            )
          )
          .forEach((x) => {
            this.toggleBrandCategory(x.brandObj, x.categoryObj, true)
          })
      }
    },
    getFlexPerchLength,
    // 根据字数计算字体大小
    calculateFontSize(str, size_one = '22rpx', size_two = '20rpx') {
      let fontSize = '24rpx'
      if (str && str.length > 5) {
        fontSize = size_one
      }
      if (str && str.length > 6) {
        fontSize = size_two
      }

      return fontSize
    },
    // 点击激活空间
    spaceListCurrentChange(item) {
      this.spaceListCurrent = item.index
    },
    // 删除当前激活空间
    deleteSpaceObj(index) {
      Confirm({
        title: '提示',
        content: '您确定要删除此空间吗？',
        confirm: () => {
          if (this.form.localCaseSpaceCmdList[index].id) {
            // 已保存的空间使用软删除
            this.form.localCaseSpaceCmdList[index].status = 1
            const [removeItem] = this.form.localCaseSpaceCmdList.splice(index, 1)
            this.localCaseSpaceCmdListDeletedList.push(removeItem)
          } else {
            this.form.localCaseSpaceCmdList.splice(index, 1)
          }
          this.spaceListCurrent = 0
        }
      })
    },
    // 空间二次确认弹窗选择
    toggleAddSpaseTags(e) {
      const checkedList = this.addSpace.checkedList
      if (checkedList.includes(e)) {
        checkedList.splice(checkedList.indexOf(e), 1)
      } else {
        checkedList.push(e)
      }
      this.addSpace.checkedList = checkedList
      if (checkedList.length === this.addSpace.list.length) {
        this.allCheck = ['all']
      } else {
        this.allCheck = []
      }
    },
    // 空间二次确认弹窗全选
    addSpaceCheckAll(val) {
      if (val) {
        this.addSpace.checkedList = kongjian.filter((x) => !this.form.localFlagVoList.some((y) => y.id === x.code))
      } else {
        this.addSpace.checkedList = []
      }
    },

    // 空间二次确认弹窗确认
    addSpaceSubmit() {
      this.addSpace.show = false
      this.disabledScroll = false
      const checkedList = this.addSpace.checkedList
      checkedList.forEach((item) => {
        this.addSpaceObj(item)
      })
      this.$jumpTo({
        name: 'local-case-space-edit',
        params: {
          localCaseSpaceCmdList: encodeURIComponent(JSON.stringify(this.form.localCaseSpaceCmdList))
        }
      })
      this.addSpace.checkedList = []
    },
    // 将空间二次确认弹窗数据添加到 this.form.localCaseSpaceCmdList
    addSpaceObj(spaceItem = null) {
      this.showUpload.addSpace = true
      const localCaseSpaceCmdList = this.$deepClone(this.form?.localCaseSpaceCmdList || [])
      const caseName = spaceItem?.name

      // 判断相同空间数量 目前只有名称判断 如果以后放开修改名称会有问题
      const isMaxLength = localCaseSpaceCmdList.reduce((prev, next) => {
        if (next.caseName.includes(caseName)) {
          prev = prev + 1
        }
        return prev
      }, 0)
      if (isMaxLength >= 3) {
        this.$Toast('相同空间最多只能添加三个')
        return
      }

      // 添加空间
      localCaseSpaceCmdList.push({
        id: '',
        // 空间名称 ps: 空间就是一个案例/与案例是父子关系
        // caseName: caseName + (isMaxLength === 0 ? '' : isMaxLength),
        caseName: caseName,
        // 空间图
        spaceImgList: [],
        // 空间简介
        remark: '',
        // 状态 0使用 1删除
        status: 0,
        // 排序: 小在前
        sort: this.form.localCaseSpaceCmdList.length + 1
      })

      this.form.localCaseSpaceCmdList = localCaseSpaceCmdList
    },
    // 编辑空间名称
    // editSpaceNameStart(index) {
    //   this.editSpaceName.txt = this.form.localCaseSpaceCmdList[index].caseName || `未命名空间${index + 1}`
    //   this.editSpaceName.index = index
    //   this.editSpaceName.show = true
    // },
    // editSpaceNameHandle() {
    //   this.form.localCaseSpaceCmdList[this.editSpaceName.index].caseName = this.editSpaceName.txt
    //   this.editSpaceName.show = false
    // },

    // 【本地案例新增及列表筛选品牌品类处理】https://www.tapd.cn/23181131/prong/stories/view/1123181131001138005 可多选
    toggleBrandCategory(brand, category, dontShow = false) {
      const index = this.form.localFlagVoList.findIndex((x) => (x.parentId = 'brand_category' && x.id === `${brand.code}-${category.code}`))
      if (index > -1) {
        this.form.localFlagVoList.splice(index, 1)
      } else {
        this.form.localFlagVoList.push({
          id: `${brand.code}-${category.code}`,
          flagName: `${brand.name}-${category.name}`,
          flagType: 'brand_category'
        })

        // 品类与带出的空间
        this.addSpace.checkedList = kongjian.filter((x) => x.bindCategory && x.bindCategory.includes(category.code))
        // 弹出空间二次弹窗进行确认
        if (!dontShow && this.addSpace.checkedList.length) {
          this.addSpace.show = true
          this.disabledScroll = true
        }
      }
      // 品类与面积的关联关系
      this.handleMianji()
      // 获取欧铂丽对应的品宣图
      this.getPromotionImageList()
    },

    /* 获取欧铂丽对应的品宣图 */
    getPromotionImageList() {
      const addTagsBrand = this.addTags.brand.filter((x) => x.code === 'brand_oboli')
      const chooseLocalFlagVoList = this.form.localFlagVoList.filter((x) => x.id.includes('brand_oboli'))
      /* 判断选中的品牌中是否包含欧铂丽 */
      const isResult = chooseLocalFlagVoList.some((item) => {
        const result = (addTagsBrand[0]?.children || []).some((x) => item.id.includes(x.code))
        if (result) {
          return true
        }
      })
      if (isResult) {
        if (this.form.promotionImageList.length === 0) {
          this.form.promotionImageList = this.promotionImages
          this.showUpload.promotionImageList = true
        }
      } else {
        this.form.promotionImageList = []
        this.showUpload.promotionImageList = false
      }
    },
    // 案例标签切换选中
    toggleTags(t, type) {
      // { id: '', flagName: '' }
      // 每一种属性都是单选。
      const index = this.form.localFlagVoList.findIndex((x) => x.flagType === type)

      // 处理户型选择，“户型”不是必选
      const huxing = this.form.localFlagVoList.find((x) => t && t.code === x.id)
      if (index > -1 && type !== 'huxing') {
        this.form.localFlagVoList.splice(index, 1)
      } else if (index > -1 && type === 'huxing' && !huxing) {
        this.form.localFlagVoList.splice(index, 1)
      } else if (index > -1 && type === 'huxing' && huxing) {
        this.form.localFlagVoList.splice(index, 1)
        this.handleCaseName()
        return false
      }

      if (!t) {
        // 不传入标签，或传入已选标签、等于清空此类标签
        return false
      }
      this.form.localFlagVoList.push({ id: t.code, flagName: t.name, flagType: t.type })

      switch (type) {
        case 'brand':
          this.addTags.category = t.children
          break
        case 'huxing':
        case 'fengge':
          this.handleCaseName()
          break
        default:
      }
    },
    showAddTagsPanel(name, type) {
      this.addTags.show = true
      this.disabledScroll = true
      this.addTags.list = this.addTags[type]
      this.addTags.name = name
      this.addTags.type = type
    },
    showAddTagsPanelName(type, code) {
      const find = this.addTags[type].find((x) => x.code === code)
      return find ? find.name : ''
    },
    addTagsPanelSearch(e) {
      this.addTags.filterTxt = e
    },
    // 处理面积
    handleMianji() {
      if (!this.form.area) {
        this.toggleTags(null, 'mianji')
        this.handleCaseName()
        return
      }
      // const categorys = this.form.localFlagVoList.filter((x) => x.type === 'brand_category')
      // if (categorys.length === 0) {
      //   // 未选择品类 ps: 不可以不选择品牌品类
      //   this.toggleTags(null, 'mianji')
      // } else {
      //   // 多品类
      //   const list = categorys.reduce((prev, cur, index) => {
      //     const type = cur.id.split('-')[1]
      //     const rs = prev.filter((x) => x.bindCategory.includes(type))
      //     return rs
      //   }, mianji)
      //   if (list.length) {
      //     // 有符合列表
      //     const tag = list.find((x) => x.min <= this.form.area && this.form.area < x.max)
      //     this.toggleTags(tag, 'mianji')
      //   } else {
      //     const tag = mianji2.find((x) => x.min <= this.form.area && this.form.area < x.max)
      //     this.toggleTags(tag, 'mianji')
      //   }
      // }
      const tag = mianji2.find((x) => x.min <= this.form.area && this.form.area < x.max)
      this.toggleTags(tag, 'mianji')
      this.handleCaseName()
    },

    // 案例名称自动默认为“楼盘名+户型+面积+风格”
    handleCaseName() {
      const name = this.form.floorName
      const huxing = this.form.localFlagVoList.find((x) => this.addTags.huxing.some((y) => y.code === x.id))
      const mianji = this.form.area
      const fengge = this.form.localFlagVoList.find((x) => this.addTags.fengge.some((y) => y.code === x.id))

      const caseName = name + (huxing ? huxing.flagName : '') + (mianji ? mianji + '㎡' : '') + (fengge ? fengge.flagName : '')

      this.form.caseName = caseName
    },

    // 空间上传的第一张图片作为封面
    handleCoverImg(list) {
      if (!this.form.coverImg) {
        const item = list && list.length && list[0]
        if (!item || !item.suffix) {
          return false
        }
        // 2023-5-19 不知道为什么以前上传是不会有.的，最近变成了.开头例如 .jpg
        if (item.suffix.indexOf('.') === 0) {
          const suffix = item.suffix.split('.')[1]
          if (!IMAGE_SUFFIX.includes(suffix.toUpperCase())) {
            return false
          }
        } else if (!IMAGE_SUFFIX.includes(item.suffix.toUpperCase())) {
          return false
        }
        if (item.ossKey) {
          this.form.coverImg = item.ossKey
        } else {
          this.form.coverImg = item.path
        }
        this.showUpload.uploadCoverImg = true
      }
    },

    shareShopListRemove(i) {
      this.form.shareShopList.splice(i, 1)
    },

    // 提交/预览时重新计算面积、空间标签。
    handleParams() {},

    async save() {
      return new Promise(async (r) => {
        this.handleParams()
        const params = Object.assign({}, this.form)
        const shareSpeech = params?.shareSpeech || ''
        params.shareSpeech = shareSpeech.substring(0, 140)
        const brand_category = params.localFlagVoList.some(
          (x) => x.type === 'brand_category' || x.flagType === 'brand_category' || x.parentId === 'brand_category'
        )

        // 重新处理品牌品类数据
        // 拆分的品牌品类清空
        params.localFlagVoList = params.localFlagVoList.reduce((prev, next) => {
          const _type = next.type || next.flagType || next.id
          if (_type !== 'brand' && _type !== 'category') {
            prev.push(next)
          }
          return prev
        }, [])

        // 将现有的品牌品类 'brand_category' 拆分重新推入
        params.localFlagVoList = params.localFlagVoList.reduce((prev, next) => {
          const _type = next.type || next.flagType
          if (_type === 'brand_category') {
            const [brandType, categoryType] = _type.split('_')
            const [brandName, categoryName] = next.flagName.split('-')
            const [brandId, categorId] = next.id.split('-')
            prev.push({ id: brandId, flagName: brandName, flagType: brandType })
            prev.push({ id: categorId, flagName: categoryName, flagType: categoryType })
          }
          prev.push(next)
          return prev
        }, [])

        const fengge = params.localFlagVoList.find((x) => this.addTags.fengge.some((y) => y.code === x.id))
        if (!params.floorName) {
          return Toast('请选择楼盘/城市')
        } else if (!brand_category) {
          return Toast('请选择品牌品类')
        } else if (!fengge) {
          return Toast('请选择一个风格')
        } else if (params.localCaseSpaceCmdList.filter((x) => x.spaceImgList.length > 0).length === 0) {
          return Toast('详情介绍（空间）需至少上传一张图片')
        } else if (!params.caseName) {
          return Toast('请填写案例名称')
        } else if (params.caseName.length < 5 || params.caseName.length > 50) {
          return Toast('请将案例名称控制在5字以上50字以下')
        } else if (!params.coverImg) {
          return Toast('请上传封面图')
        } else if (params.activityId === '4' && !params.localFlagVoList.length) {
          return Toast('参赛作品品牌需为欧派，请重新确认再提交')
        } else if (params.activityId === '4' && params.localCaseSpaceCmdList.filter((x) => x.spaceImgList.length >= 3).length === 0) {
          return Toast('每个空间至少上传 3 个角度的效果图再提交')
        } else if (params.activityId === '4' && !params.colorFlatChartImageList.length) {
          return Toast('请上传彩平图后再提交')
        } else if (this.loading === 'loading') {
          return false
        }

        // 删除原有保存的空间，放在了另一个数组中，提交时需要将原有空间删除标记同时提交
        params.localCaseSpaceCmdList = params.localCaseSpaceCmdList.concat(this.localCaseSpaceCmdListDeletedList)

        params.activityId = params.activityId || ''

        this.loading = 'loading'
        // const { status, data } = await this.$http('case/localCaseSave', params, { loading: '正在保存...' })
        const { status, data } = await this.$http('case/localCaseSaveAndPass', params, { loading: '正在保存...' })
        if (!status) {
          this.loading = ''
          return false
        }
        this.loading = 'success'
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          wx.disableAlertBeforeUnload({})
        }
        uni.$emit(this.callback)
        Toast('保存成功')
        r(data)
      })
    },
    /* 保存草稿 */
    async saveDraft() {
      return new Promise(async (r) => {
        this.handleParams()
        const params = Object.assign({}, this.form)
        const shareSpeech = params?.shareSpeech || ''
        params.shareSpeech = shareSpeech.substring(0, 140)
        const brand_category = params.localFlagVoList.some(
          (x) => x.type === 'brand_category' || x.flagType === 'brand_category' || x.parentId === 'brand_category'
        )

        // 重新处理品牌品类数据
        // 拆分的品牌品类清空
        params.localFlagVoList = params.localFlagVoList.reduce((prev, next) => {
          const _type = next.type || next.flagType || next.id
          if (_type !== 'brand' && _type !== 'category') {
            prev.push(next)
          }
          return prev
        }, [])

        // 将现有的品牌品类 'brand_category' 拆分重新推入
        params.localFlagVoList = params.localFlagVoList.reduce((prev, next) => {
          const _type = next.type || next.flagType
          if (_type === 'brand_category') {
            const [brandType, categoryType] = _type.split('_')
            const [brandName, categoryName] = next.flagName.split('-')
            const [brandId, categorId] = next.id.split('-')
            prev.push({ id: brandId, flagName: brandName, flagType: brandType })
            prev.push({ id: categorId, flagName: categoryName, flagType: categoryType })
          }
          prev.push(next)
          return prev
        }, [])

        const fengge = params.localFlagVoList.find((x) => this.addTags.fengge.some((y) => y.code === x.id))
        if (!params.floorName) {
          return Toast('请选择楼盘/城市')
        } else if (!brand_category) {
          return Toast('请选择品牌品类')
        } else if (!fengge) {
          return Toast('请选择一个风格')
        } else if (params.localCaseSpaceCmdList.filter((x) => x.spaceImgList.length > 0).length === 0) {
          return Toast('详情介绍（空间）需至少上传一张图片')
        } else if (!params.caseName) {
          return Toast('请填写案例名称')
        } else if (params.caseName.length < 5 || params.caseName.length > 50) {
          return Toast('请将案例名称控制在5字以上50字以下')
        } else if (!params.coverImg) {
          return Toast('请上传封面图')
        } else if (this.loading === 'loading') {
          return false
        }

        // 删除原有保存的空间，放在了另一个数组中，提交时需要将原有空间删除标记同时提交
        params.localCaseSpaceCmdList = params.localCaseSpaceCmdList.concat(this.localCaseSpaceCmdListDeletedList)

        params.activityId = params.activityId || ''

        this.loading = 'loading'
        const { status, data } = await this.$http('case/localCaseSave', params, { loading: '正在保存...' })
        if (!status) {
          this.loading = ''
          return false
        }
        this.loading = 'success'
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          wx.disableAlertBeforeUnload({})
        }
        uni.$emit(this.callback)
        Toast('保存成功')
        r(data)
      })
    },

    /* 获取导购工具业务域名 */
    async getDomainList() {
      if (this.bizDomainList.length) {
        return
      }
      const domainInfo = await this.getDomainInfo()
      this.bizDomainList = domainInfo?.bizDomain || []
    },

    // 提交保存
    async handleSubmit(type) {
      if (this.valid720Url) {
        Alert('【720度全景】仅支持caxa/酷家乐部分域名的720全景链接地址，请修改后再保存')
        return
      }
      if (type && type === 'draft') {
        await this.saveDraft()
      } else {
        await this.save()
      }
      this.$nextTick(function () {
        this.$back()
      })
    },

    async handleSubmitAndApproval() {
      const id = await this.save()
      const { status, message } = await this.$http(
        'case/localCaseBatchAuditStatus',
        {
          ids: id,
          auditStatus: 'AUDITING'
        },
        { loading: '正在提交审核...' }
      )
      if (!status) {
        return Toast(message || '提审失败')
      } else {
        Toast('已将案例提交审核，请耐心等待审核结果')
      }
      this.$nextTick(function () {
        this.$back()
      })
    },
    // 预览案例
    handlePreview() {
      if (this.valid720Url) {
        return
      }
      this.handleParams()
      this.$storage.setItem('localPreviceData', this.form)
      this.$jumpTo({ name: 'local-case-info', params: { operationType: 'preview', title: this.form.caseName || '案例详情' } })
    },
    // 删除案例
    handleDelete() {
      if (!this.caseId) {
        return Toast(`参数错误`)
      }
      Confirm({
        title: '警告',
        content: '确定删除你的案例？',
        confirm: async () => {
          const { status } = await this.$http('case/localCaseDelete', { id: this.caseId })
          if (status) {
            if (this.systemInfo.uniPlatform === 'mp-weixin') {
              wx.disableAlertBeforeUnload({})
            }
            Toast(`删除成功`, () => {
              uni.$emit('localCaseRefresh')
              this.$back()
            })
          } else {
            Toast(`删除失败`)
          }
        }
      })
    },
    async getInfo(id) {
      const { status, data } = await this.$http('case/localCaseDetail', { id })
      if (!status) {
        return false
      }
      const rs = {}
      for (const key in this.form) {
        if (data[key] !== undefined || data[key] !== null) {
          rs[key] = data[key]
        }
        if (key === 'shareShopList') {
          this.shareShop = !!data[key].length
        }
      }
      this.form.sellingPoint = data.sellingPoint
      this.form.activityId = data.activityId || null
      this.form.author = data.author
      this.form.unitOrganization = data.unitOrganization
      this.form.headSculpture = data.headSculpture
      Object.assign(this.form, rs)
      this.copyFormData = JSON.stringify(this.form)
      // 初始化 编辑的 显示
      this.showUpload = {
        cityAddress: !!this.form.cityAddress,
        addSpace: !!this.form.localCaseSpaceCmdList.length,
        uploadCoverImg: !!this.form.coverImg,
        uploadVideo: !!this.form.video,
        houseTypeImageList: !!this.form.houseTypeImageList.length,
        colorFlatChartImageList: !!this.form.colorFlatChartImageList.length,
        realImageList: !!this.form.realImageList.length,
        headSculpture: !!this.form.headSculpture,
        promotionImageList: !!this.form.promotionImageList.length
      }
    },
    panoramaUrlScanCode() {
      uni.scanCode({
        scanType: ['qrCode'],
        success: (res) => {
          if (res && res.scanType === 'QR_CODE') {
            this.form.panoramaUrl = res.result
          } else {
            Toast('扫码类型不正确')
          }
        },
        fail: (err) => {
          console.error('扫码失败', err)
          if (!err) {
            Toast('扫码失败')
          } else if (err.errMsg === 'scanCode:fail') {
            Toast('扫码识别失败')
          } else if (err.errMsg === 'scanCode:fail cancel') {
            Toast('扫码取消')
          }
        }
      })
    },
    // 选择地址
    async selectAddress() {
      // 选择地图地址 获取地址信息
      const { address, name, latitude, longitude } = await chooseLocation()
      // 根据坐标获取更准确的地址信息
      const locationData = await coordinateToAddress({ latitude, longitude })
      const addressComponent = locationData?.regeocode?.addressComponent
      const cityCode = locationData?.regeocode?.addressComponent?.adcode
      if (!cityCode || !address || !name) {
        this.$Toast('位置信息获取异常')
        return
      }
      // 城市code 往后补零12位
      this.form.cityCode = fixZeroEnd(cityCode, 12)
      // 城市详情地址
      this.form.cityAddress = addressComponent?.province + addressComponent?.district || address
      // 楼盘名称
      this.form.floorName = name
      this.form.lng = longitude
      this.form.lat = latitude

      // 匹配热门开发商标签
      const index = remenxiaoqu.findIndex((x) => name.includes(x.name))
      if (index > -1) {
        this.toggleTags(remenxiaoqu[index], 'remenxiaoqu')
      } else {
        this.toggleTags(null, 'remenxiaoqu')
      }

      this.handleCaseName()
      this.showUpload.cityAddress = true
    },
    // 地图上选不到时 手动维护地址数据
    selectAddressEdit() {
      this.$refs.addressPopupRef &&
        this.$refs.addressPopupRef.show({
          cityAddress: this.form.cityAddress,
          cityCode: this.form.cityCode,
          floorName: this.form.floorName
        })
    },
    // 手动维护地址回调
    addressPopupConfirm(data) {
      const { cityCode, cityAddress, floorName } = data
      this.form.cityCode = cityCode
      this.form.cityAddress = cityAddress
      this.form.floorName = floorName
      this.handleCaseName()
      this.showUpload.cityAddress = true
    },
    // 选择门店
    selectShareShop() {
      if (this.form.shareOrg) {
        return false
      }
      this.$jumpTo({ name: 'choose-shop', params: { callback: 'selectShareShopCallback' } })
    },
    // 选择共享门店回调
    selectShareShopCallback(e) {
      const list = e.map((x) => ({ id: x.shopId, name: x.shopName }))
      list.forEach((item) => {
        if (!this.form.shareShopList.some((x) => x.id === item.id)) {
          this.form.shareShopList.push(item)
        }
      })
    },
    selectCaseRequiredClick(e) {
      this[e.fn] && typeof this[e.fn] === 'function' && this[e.fn]()
    },
    // 选择集团案例引入
    selectCase() {
      this.$jumpTo({ name: 'choose-case', params: { operationType: 'choose', isMiniprogram: 'yes', isMultiple: 'no' } })
    },
    // 选择总部展厅引入
    selectTemplateCase() {
      this.$jumpTo({ name: 'choose-template-case', params: { operationType: 'choose', isMiniprogram: 'yes', isMultiple: 'no' } })
    },
    // 选择案例回调
    async selectCaseCallback(data) {
      const groupCase = data.length ? data[0] : null
      if (groupCase) {
        const { status, data, message } = await this.$http('case/getCaseDetailV2', { caseId: groupCase.id })
        if (!status || !data) {
          Toast(message || '集团案例详情获取失败')
          return
        }
        this.getCaseDetail(data)
      }
    },
    // 获取案例详情数据
    async getCaseDetail(data) {
      console.log('data', data)
      try {
        const caseType = data?.type
        const raw = data?.raw || {}
        const caseDetailContent = raw?.content ? JSON.parse(raw.content) : {}
        const { moduleList = [] } = caseDetailContent
        // 户型图数据
        const { houseImageList = [] } = moduleList.find((item) => item.caseModuleTypeCode === 'ProductAppreciation') || {}
        // 空间数据
        const { spaceList = [] } = moduleList.find((item) => item.caseModuleTypeCode === 'DesignEffect') || {}
        // 安装实拍
        const { spaceList: installationList = [] } = moduleList.find((item) => item.caseModuleTypeCode === 'InstallationPhotos') || {}
        // 案例视频数据
        const { loopImageList = [] } = caseDetailContent
        const caseVideo = loopImageList.find((item) => isVideo(item.ossKey))
        // 标签列表
        const labelList = raw?.labelList || []
        // 案例封面图
        this.form.coverImg = this.handlePath(raw.coverImage || '', caseType)
        // 案例名称
        this.form.caseName = data.title || ''
        // 案例简介
        this.form.remark = data.description || data.remark || ''
        // 720全景图地址
        this.form.panoramaUrl = caseDetailContent.fullViewUrl || ''
        // 空间
        this.form.localCaseSpaceCmdList = spaceList.map((item, index) => {
          const space = {
            id: '',
            caseName: item.spaceName,
            spaceImgList: item.spaceImageList.map((spaceImage) => {
              return spaceImage.coverImage
            }),
            remark: item.spaceImageDescList && item.spaceImageDescList.length && item.spaceImageDescList[0]['desc'], // 空间简介
            status: 0, // 状态 0使用 1删除
            sort: index + 1 // 排序: 小在前
          }
          return space
        })
        // 户型图
        this.form.houseTypeImageList = houseImageList
        // 实景图
        this.form.realImageList = installationList.reduce((prev, next) => {
          next.spaceImageDescList.forEach((item) => {
            prev = prev.concat(item.imageList)
          })
          return prev
        }, [])
        // 案例视频
        this.form.video = caseVideo
        // 其他标签
        this.form.localFlagVoList = []
        for (let i = 0; i < labelList.length; i++) {
          const item = labelList[i]
          if (['fengge', 'sexi', 'gongyi', 'cailiao', 'menbanfenlei', 'buju', 'huxing'].includes(item.typeCode)) {
            this.form.localFlagVoList.push({ id: item.labelCode, flagName: item.labelName, type: item.typeCode })
          } else if (item.typeCode === 'brand_category') {
            const [brand, category] = item.labelCode.split('-')
            const brandObj = this.addTags.brand.find((x) => x.code === brand)
            if (!brandObj) {
              return
            }
            const categoryObj = brandObj.children.find((x) => x.code === category)
            if (!categoryObj) {
              return
            }
            this.form.localFlagVoList.push({ id: item.labelCode, flagName: item.labelName, type: item.typeCode })
          }
        }
        this.showUpload = {
          cityAddress: !!this.form.cityAddress,
          addSpace: !!this.form.localCaseSpaceCmdList.length,
          uploadCoverImg: !!this.form.coverImg,
          uploadVideo: !!this.form.video,
          houseTypeImageList: !!houseImageList.length,
          colorFlatChartImageList: !!this.form.colorFlatChartImageList.length,
          realImageList: !!this.form.realImageList.length,
          headSculpture: !!this.form.headSculpture,
          promotionImageList: !!this.form.promotionImageList.length
        }
        console.log('this.addTags.brand', this.addTags.brand)
        // 获取欧铂丽对应的品宣图
        this.getPromotionImageList()
      } catch (error) {
        console.error('getCaseDetail', error)
      }
    },
    // 获取共享案例的权限
    // 控制是否允许分享到门店、商场
    async getSharedPermission() {
      const sharedPermission = await this.getListMenuByAccount({
        menuPermission: '/local-cases/page/shared',
        treeFlag: false,
        filterRangeFlag: false
      })
      this.sharedPermission = !!(sharedPermission && sharedPermission.length)
    },
    gotoSelectGongyiCailiaoCode(type) {
      this.$jumpTo({
        name: 'choose-gongyi-cailiao-code',
        params: {
          callback: 'selectGongyiCailiaoCodeCallback',
          dictionaryCode: type,
          single: true
        }
      })
    },
    selectGongyiCailiaoCodeCallback({ type, data }) {
      // console.log('data', data)
      const code = data[0].value
      const index = this.form.localFlagVoList.findIndex((x) => x.flagType === type)
      if (index > -1) {
        this.form.localFlagVoList.splice(index, 1)
      }
      this.form.localFlagVoList.push({ id: code, flagName: code, flagType: type })
    },
    async getLocalCaseActivityList() {
      const { status, data } = await this.$http('case/localCaseActivityList', {
        activityMobile: this.userInfo.mobile,
        orgId: this.userInfo.orgId
      })

      if (status) {
        this.localCaseActivityList = data
      }
    },
    async selectSpaceCallback(data) {
      this.form.coverImg = ''
      this.form.localCaseSpaceCmdList = this.$deepClone(data)
      this.handleCoverImg(this.form.localCaseSpaceCmdList[0].spaceImgList)
    },
    getMoreSpaceJump() {
      this.$jumpTo({
        name: 'local-case-space-edit',
        params: {
          localCaseSpaceCmdList: encodeURIComponent(JSON.stringify(this.form?.localCaseSpaceCmdList))
        }
      })
    },
    /* 审核配置是否开启 */

    async getAuditConfigInfo() {
      const { status, data } = await this.$http('case/queryAuditConfig', {
        orgId: this.userInfo.orgId
      })
      if (status) {
        this.isAuditConfig = data
      }
    }
  },
  async onLoad({ id, callback, fromApplication }) {
    this.form.shareOrg = true
    this.getLocalCaseActivityList()
    await this.getDomainList()
    await this.getBrandCategoryDicts()
    this.getSharedPermission()
    await this.getAuditConfigInfo()
    // 每次进入编辑页面，先关闭询问是否退出，后续修改后再启动
    if (this.systemInfo.uniPlatform === 'mp-weixin') {
      wx.disableAlertBeforeUnload({})
    }
    uni.$on('chooseSpaceCallback', this.selectSpaceCallback)

    this.caseId = id
    if (id) {
      this.getInfo(id)
    } else {
      // this.addSpaceObj()
    }
    if (callback) {
      this.callback = callback
    }

    const detail = this.$storage.getItem(BEHAVIOR_REQUIRE_CASE_DETAIL)
    if (detail) {
      this.getCaseDetail(detail)
      this.$storage.removeItem(BEHAVIOR_REQUIRE_CASE_DETAIL)
      if (fromApplication === 'requireBtn') {
        this.hideRequireBtn = true
      }
    }

    // this.getCaseTags() // 获取标签
    uni.$on('selectShareShopCallback', this.selectShareShopCallback)
    uni.$on('chooseCaseCallback', this.selectCaseCallback)
    uni.$on('chooseTemplateCaseCallback', this.selectCaseCallback)
    uni.$on('selectGongyiCailiaoCodeCallback', this.selectGongyiCailiaoCodeCallback)
  },
  onUnload() {
    uni.$off('selectShareShopCallback', this.selectShareShopCallback)
    uni.$off('chooseCaseCallback', this.selectCaseCallback)
    uni.$off('chooseTemplateCaseCallback', this.selectCaseCallback)
    uni.$off('selectGongyiCailiaoCodeCallback', this.selectGongyiCailiaoCodeCallback)
  }
}
</script>
<style lang="scss" scoped>
.quote {
  height: 26px;
  line-height: 26px;
  font-size: 11px;
  min-width: 50px;
  padding: 0px 8px;
  border-top-right-radius: 100px;
  border-top-left-radius: 100px;
  border-bottom-left-radius: 100px;
  border-bottom-right-radius: 100px;
  color: #fff;
  background-color: #4378ff;
  border-color: #4378ff;
  border-width: 1px;
  border-style: solid;
}
.disabled-opacity {
  opacity: 0.5;
}
.fix-panel {
  z-index: 9999;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
.tags-list {
  .item {
    // 48 = 3 * 16 间距16rpx
    width: calc((100% - 48rpx) / 4);
    height: 50rpx;
    line-height: 50rpx;
    border-radius: 999rpx;
    // border: 1rpx solid #ddd;
    text-align: center;
    font-size: 12px;
    color: #8d8d8d;
    background-color: #f1f3f5;
    opacity: 0.7;
    &.active {
      color: #4367ff;
      background-color: #d2dfff;
      opacity: 0.7;
    }
    &.disabled {
      color: #999;
      background-color: #ddd;
      border: 1rpx solid #ddd;
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
  }
}
.brand-list {
  .item {
    width: 130rpx;
    margin: 5px;
    height: 50rpx;
    line-height: 50rpx;
    border-radius: 999rpx;
    text-align: center;
    font-size: 24rpx;
    color: #8d8d8d;
    background-color: #f1f3f5;
    opacity: 0.7;
    &.active {
      color: #4367ff;
      background-color: #d2dfff;
      opacity: 0.7;
    }
  }
}
.valid_message {
  color: red;
  font-size: 24rpx;
}

.activity-radio-group {
  flex: 1;

  .activity-radio {
    margin-bottom: 12rpx;
  }
}
.more_label {
  display: flex;
  justify-content: center;
  padding: 8px;
  border-top: solid 1px #d6d7d9;
  transform: scaleY(0.8);
  height: 35px;
  line-height: 35px;
}
.tipsOptions {
  display: flex;
  color: #c0c4cc;
  font-size: 14px;
  text-align: right;
}
</style>
