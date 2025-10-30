<template>
  <view
    class="uv-upload"
    :style="[$uv.addStyle(customStyle)]"
  >
    <view class="uv-upload__wrap">
      <template v-if="previewImage">
        <view
          v-for="(item, index) in lists"
          :key="index"
          class="uv-upload__wrap__preview"
        >
          <image
            v-if="item.isImage || (item.type && item.type === 'image')"
            :src="item.thumb || item.url"
            :mode="imageMode"
            class="uv-upload__wrap__preview__image"
            :style="[{
              width: $uv.addUnit(width),
              height: $uv.addUnit(height)
            }]"
            @tap="onPreviewImage(item)"
          />
          <view
            v-else
            class="uv-upload__wrap__preview__other"
            @click="onPreviewVideo(item)"
          >
            <image
              :src="item.url+'?x-oss-process=video/snapshot,t_10000,m_fast' || item.url"
              :mode="imageMode"
              class="uv-upload__wrap__preview__image"
              :style="[{
                width: $uv.addUnit(width),
                height: $uv.addUnit(height)
              }]"
              @tap="onPreviewImage(item)"
            />
            <view style="position: absolute;bottom: 0;left: 0;width: 100%;display: flex;justify-content: center;flex-direction: row;align-items: center;">
              <wd-icon
                color="#999999"
                size="16px"
                :name="item.isVideo || (item.type && item.type === 'video') ? 'movie' : 'folder'"
              />
              <view
                class="uv-upload__wrap__preview__other__text"
                style="padding-left: 5px;"
              >
                {{ item.isVideo || (item.type && item.type === 'video') ? '视频' : '文件' }}
              </view>
            </view>
          </view>
          <view
            v-if="item.status === 'uploading' || item.status === 'failed'"
            class="uv-upload__status"
          >
            <view class="uv-upload__status__icon">
              <wd-icon
                v-if="item.status === 'failed'"
                name="close-circle"
                color="#ffffff"
                size="25"
              />
              <wd-loading
                v-else
                size="22"
                mode="circle"
                color="#ffffff"
              />
            </view>
            <text
              v-if="item.message"
              class="uv-upload__status__message"
            >
              {{ item.message }}
            </text>
          </view>
          <view
            v-if="item.status !== 'uploading' && (deletable || item.deletable)"
            class="uv-upload__deletable"
            @tap.stop="deleteItem(index)"
          >
            <view class="uv-upload__deletable__icon">
              <wd-icon
                name="close"
                color="#ffffff"
                size="10"
              />
            </view>
          </view>
          <view
            v-if="item.status === 'success'"
            class="uv-upload__success"
          >
            <!-- #ifdef APP-NVUE -->
            <image
              :src="successIcon"
              class="uv-upload__success__icon"
            />
            <!-- #endif -->
            <!-- #ifndef APP-NVUE -->
            <view class="uv-upload__success__icon">
              <wd-icon name="check-circle" size="12px"></wd-icon>
            </view>
            <!-- #endif -->
          </view>
        </view>
      </template>

      <template v-if="isInCount">
        <view
          v-if="$slots.default || $slots.$default"
          @tap="chooseFile"
        >
          <slot />
        </view>
        <view
          v-else
          class="uv-upload__button"
          :hover-class="!disabled ? 'uv-upload__button--hover' : ''"
          hover-stay-time="150"
          :class="[disabled && 'uv-upload__button--disabled']"
          :style="[{
            width: $uv.addUnit(width),
            height: $uv.addUnit(height)
          }]"
          @tap="chooseFile"
        >
          <wd-icon
            :name="uploadIcon"
            size="26px"
            :color="uploadIconColor"
          />
          <text
            v-if="uploadText"
            class="uv-upload__button__text"
          >
            {{ uploadText }}
          </text>
        </view>
      </template>
    </view>
    <PreviewVideo
      v-model="showVideo"
      :current-video="currentVideo"
      @onclose="showVideo = false"
    />
  </view>
</template>

<script>
import mixinUp from './mixin.js';
import props from './props.js';
import mpMixin from '@climblee/uv-ui/libs/mixin/mpMixin.js';
import mixin from '@climblee/uv-ui/libs/mixin/mixin.js';
import PreviewVideo from "../PreviewVideo.vue";
import {computed, onMounted, ref} from "vue";
import {__GET} from "../../service/request";
import {__DEV__, ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../../utils/constant";
import {fullOssUrl} from "../../utils/format";
import {isMiniprogramH5} from "../../utils/uni";
import {chooseFile} from "./utils";
// import {forEach} from "@climblee/uv-ui/libs/luch-request/utils";
import {useUserStore} from "../../stores/user";
import {useWeiXinJs} from "../../stores/weixinjs";
import test from "../../utils/test";

/**
	 * upload 上传
	 * @description 该组件用于上传图片场景
	 * @tutorial https://uviewui.com/components/upload.html
	 * @property {String}			accept				接受的文件类型, 可选值为all media image file video （默认 'image' ）
	 * @property {String | Array}	capture				图片或视频拾取模式，当accept为image类型时设置capture可选额外camera可以直接调起摄像头（默认 ['album', 'camera'] ）
	 * @property {Boolean}			compressed			当accept为video时生效，是否压缩视频，默认为true（默认 true ）
	 * @property {String}			camera				当accept为video时生效，可选值为back或front（默认 'back' ）
	 * @property {Number}			maxDuration			当accept为video时生效，拍摄视频最长拍摄时间，单位秒（默认 60 ）
	 * @property {String}			uploadIcon			上传区域的图标，只能内置图标（默认 'camera-fill' ）
	 * @property {String}			uploadIconColor		上传区域的图标的字体颜色，只能内置图标（默认 #D3D4D6 ）
	 * @property {Boolean}			useBeforeRead		是否开启文件读取前事件（默认 false ）
	 * @property {Boolean}			previewFullImage	是否显示组件自带的图片预览功能（默认 true ）
	 * @property {String | Number}	maxCount			最大上传数量（默认 52 ）
	 * @property {Boolean}			disabled			是否启用（默认 false ）
	 * @property {String}			imageMode			预览上传的图片时的裁剪模式，和image组件mode属性一致（默认 'aspectFill' ）
	 * @property {String}			name				标识符，可以在回调函数的第二项参数中获取
	 * @property {Array}			sizeType			所选的图片的尺寸, 可选值为original compressed（默认 ['original', 'compressed'] ）
	 * @property {Boolean}			multiple			是否开启图片多选，部分安卓机型不支持 （默认 false ）
	 * @property {Boolean}			deletable			是否展示删除按钮（默认 true ）
	 * @property {String | Number}	maxSize				文件大小限制，单位为byte （默认 Number.MAX_VALUE ）
	 * @property {Array}			fileList			显示已上传的文件列表
	 * @property {String}			uploadText			上传区域的提示文字
	 * @property {String | Number}	width				内部预览图片区域和选择图片按钮的区域宽度（默认 80 ）
	 * @property {String | Number}	height				内部预览图片区域和选择图片按钮的区域高度（默认 80 ）
	 * @property {Object}			customStyle			组件的样式，对象形式
	 * @event {Function} afterRead		读取后的处理函数
	 * @event {Function} beforeRead		读取前的处理函数
	 * @event {Function} oversize		文件超出大小限制
	 * @event {Function} clickPreview	点击预览图片
	 * @event {Function} delete 		删除图片
	 * @example <uv-upload :action="action" :fileList="fileList" ></uv-upload>
	 */
	export default {
		name: "UUpload",
    components: {PreviewVideo},
		mixins: [mpMixin, mixin, mixinUp, props],
		// #ifdef VUE3
		emits: ['error', 'beforeRead', 'oversize', 'afterRead', 'delete', 'clickPreview'],
    setup() {
      const $weixinjs = useWeiXinJs()
      const wxInstance = computed(() => {
        return $weixinjs.instance
      })

      const localIds = ref([{a: 100}]);
      const serverIds = ref([]);
      const { userInfo } = useUserStore()
      return {
        wxInstance,
        localIds,
        serverIds,
        userInfo
      }
    },
		data() {
			return {
				// #ifdef APP-NVUE
				successIcon: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAKKADAAQAAAABAAAAKAAAAAB65masAAACP0lEQVRYCc3YXygsURwH8K/dpcWyG3LF5u/6/+dKVylSypuUl6uUPMifKMWL8oKEB1EUT1KeUPdR3uTNUsSLxb2udG/cbvInNuvf2rVnazZ/ZndmZ87snjM1Z+Z3zpzfp9+Z5mEAhlvjRtZgCKs+gnPAOcAkkMOR4jEHfItjDvgRxxSQD8cM0BuOCaAvXNCBQrigAsXgggYUiwsK0B9cwIH+4gIKlIILGFAqLiBAOTjFgXJxigJp4BQD0sIpAqSJow6kjSNAFTnRaHJwLenD6Mud52VQAcrBfTd2oyq+HtGaGGWAcnAVcXWoM3bCZrdi+ncPfaAcXE5UKVpdW/vitGPqqAtn98d0gXJwX7Qp6MmegUYVhvmTIezdmHlxJCjpHRTCFerLkRRu4k0aqdajN3sWOo0BK//msHa+xDuPC/oNFMKRhTtM4xjIX0SCNpXL4+7VIaHuyiWEp2L7ahWLf8fejfPdqPmC3mJicORZUp1CQzm+GiphvljGk+PBvWRbxii+xVTj5M6CiZ/tsDufvaXyxEUDxeLIyvu3m0iOyEFWVAkydcVYdyFrE9tQk9iMq6f/GNlvwt3LjQfh60LUrw9/cFyyMJUW/XkLSNMV4Mi6C5ML+ui4x5ClAX9sB9w0wV6wglJwJCv5fOxcr6EstgbGiEw4XcfUry4cWrcEUW8n+ARKxXEJHhw2WG43UKSvwI/TSZgvl7kh0b3XLZaLEy0QmMgLZAVH7J+ALOE+AVnDvQOyiPMAWcW5gSzjCPAV+78S5WE0GrQAAAAASUVORK5CYII=',
				// #endif
				lists: [],
				isInCount: true,
        showVideo: false,
        currentVideo: '',
        windowTop: '40px',
			}
		},
		watch: {
			// 监听文件列表的变化，重新整理内部数据
			fileList: {
				immediate: true,
        deep: true,
				handler() {
					this.formatFileList()
				},
			},
		},
    created() {
      // this.windowTop = uni.$uv.sys().windowTop + 'px'
      // 初始化jssdk
    },
    mounted() {
      if (__DEV__) {
        setTimeout(() => {
          console.log(this.wxInstance)
        }, 0)
      }
    },
    // #endif
		methods: {
			formatFileList() {
				const {
					fileList = [], maxCount
				} = this;
				const lists = fileList.map((item) =>
					Object.assign(Object.assign({}, item), {
						// 如果item.url为本地选择的blob文件的话，无法判断其为video还是image，此处优先通过accept做判断处理
						isImage: this.accept === 'image' || test.image(item.url || item.thumb),
						isVideo: this.accept === 'video' || test.video(item.url || item.thumb),
						deletable: typeof(item.deletable) === 'boolean' ? item.deletable : this.deletable,
					})
				);
				this.lists = lists
				this.isInCount = lists.length < maxCount
			},
      getTransferMediaId(mediaId) {
        return __GET('/appcenter/wx/cp/media/transferMediaId', {
          type: 'MP',
          configId: import.meta.env.VITE_WX_MP_APP_ID,
          mediaId
        }).then(res => {
          res.data.isImage = ATTACHMENT_TYPE_LOWER_CASE.IMAGE
          res.data.attachmentType = ATTACHMENT_TYPE.IMAGE
          res.data.attachmentFormat = res.data.suffix
          res.data.attachmentName = res.data.name
          res.data.businessType = 'CUSTOMER'
          return res.data
        })
      },
      wxUploadImage(localId) {
        return new Promise((resolve, reject) => {
          this.wxInstance.uploadImage({
            localId, // 需要上传的图片的本地ID，由chooseImage接口获得
            isShowProgressTips: 0, // 默认为1，显示进度提示
            success: function (res) {
              resolve(res.serverId)
            },
            fail: function (error) {
              reject(error)
            }
          });
        })
      },
      wxChooseImage(count=9) {
        return new Promise((resolve, reject) => {
          this.wxInstance.chooseImage({
            count: count-this.lists.length || 9, // 默认9
            sizeType: import.meta.env.MODE === "uat"? ['compressed'] : ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
            sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
            success: async (res) => {
              resolve(res.localIds)
            },
            fail: function (e) {
              reject(e)
            }
          })
        })
      },
			async chooseFile() {
        if (isMiniprogramH5() && this.accept === ATTACHMENT_TYPE_LOWER_CASE.IMAGE) {
          this.localIds = await this.wxChooseImage()
          for (let localId of this.localIds) {
            uni.showLoading({title: '正在上传中...', mask: true})
            const serverId = await this.wxUploadImage(localId)
            const item = await this.getTransferMediaId(serverId)
            item.url = fullOssUrl(item.ossKey)
            this.$emit('afterRead', { file: [item] });
            uni.hideLoading()
          }
        } else {
          const {
          	maxCount,
          	multiple,
          	lists,
          	disabled
          } = this;
          if (disabled) return;
          // 如果用户传入的是字符串，需要格式化成数组
          let capture;
          try {
          	capture = test.array(this.capture) ? this.capture : this.capture.split(',');
          }catch(e) {
          	capture = [];
          }
          chooseFile(
          		Object.assign({
          			accept: this.accept,
          			multiple: this.multiple,
          			capture: capture,
          			compressed: this.compressed,
          			maxDuration: this.maxDuration,
          			sizeType: this.sizeType,
          			camera: this.camera,
          		}, {
          			maxCount: maxCount - lists.length,
          		})
          	)
          	.then((res) => {
          		this.onBeforeRead(multiple ? res : res[0]);
          	})
          	.catch((error) => {
          		this.$emit('error', error);
          	});
        }
			},
			// 文件读取之前
			onBeforeRead(file) {
				const {
					beforeRead,
					useBeforeRead,
				} = this;
				let res = true
				// beforeRead是否为一个方法
				if (test.func(beforeRead)) {
					// 如果用户定义了此方法，则去执行此方法，并传入读取的文件回调
					res = beforeRead(file, this.getDetail());
				}
				if (useBeforeRead) {
					res = new Promise((resolve, reject) => {
						this.$emit(
							'beforeRead',
							Object.assign(Object.assign({
								file
							}, this.getDetail()), {
								callback: (ok) => {
									ok ? resolve() : reject();
								},
							})
						);
					});
				}
				if (!res) {
					return;
				}
				if (test.promise(res)) {
					res.then((data) => this.onAfterRead(data || file));
				} else {
					this.onAfterRead(file);
				}
			},
			getDetail(index) {
				return {
					name: this.name,
					index: index == null ? this.fileList.length : index,
				};
			},
			onAfterRead(file) {
				const {
					maxSize,
					afterRead
				} = this;
				const oversize = Array.isArray(file) ?
					file.some((item) => item.size > maxSize) :
					file.size > maxSize;
				if (oversize) {
					this.$emit('oversize', Object.assign({
						file
					}, this.getDetail()));
					return;
				}
				if (typeof afterRead === 'function') {
					afterRead(file, this.getDetail());
				}
				this.$emit('afterRead', Object.assign({
					file
				}, this.getDetail()));
			},
			deleteItem(index) {
				this.$emit(
					'delete',
					Object.assign(Object.assign({}, this.getDetail(index)), {
						file: this.fileList[index],
					})
				);
			},
			// 预览图片
			onPreviewImage(item) {
				if (!item.isImage || !this.previewFullImage) return
				uni.previewImage({
					// 先filter找出为图片的item，再返回filter结果中的图片url
					urls: this.lists.filter((item) => this.accept === 'image' || test.image(item.url || item.thumb)).map((item) => item.url || item.thumb),
					current: item.url || item.thumb,
					fail() {
            uni.showToast({title: "预览图片失败", icon: "none"})
					},
				});
			},
			onPreviewVideo(event) {
				if (!this.previewFullImage) return;

        if (wx && wx.previewMedia) {
          wx.previewMedia({
          	sources: this.lists
          		.map((item) =>
          			Object.assign(Object.assign({}, item), {
          				type: 'video'
          			})
          		),
          	current: event.index,
          	fail() {
              uni.showToast({title: "预览视频失败", icon: "none"})
          	},
          });
        } else {
          // H5 预览video
          this.showVideo = true
          this.currentVideo = event.url

        }
			},
			onClickPreview(event) {
				const {
					index
				} = event.currentTarget.dataset;
				const item = this.data.lists[index];
				this.$emit(
					'clickPreview',
					Object.assign(Object.assign({}, item), this.getDetail(index))
				);
			}
		}
	}
</script>

<style lang="scss" scoped>

	.uv-upload {
    display: flex;
		flex: 1;

		&__wrap {
			@include flex;
			flex-wrap: wrap;
			flex: 1;

			&__preview {
				border-radius: 12px;
				//margin: $u-upload-preview-margin;
				position: relative;
				overflow: hidden;
        display: flex;

				&__image {
					//width: $heigh;
					//height: $u-upload-image-height;
				}

				&__other {
					//width: $u-upload-image-width;
					//height: $u-upload-image-height;
					//background-color: $u-upload-other-bgColor;
					//flex: $u-upload-other-flex;
					@include flex(column);
					justify-content: center;
					align-items: center;

					&__text {
						font-size: 14px;
						//color: $u-upload-text-color;
						//margin-top: $u-upload-text-margin-top;
					}
				}
			}
		}

		&__deletable {
			position: absolute;
			//top: $u-upload-deletable-top;
			//right: $u-upload-deletable-right;
			//background-color: $u-upload-deletable-bgColor;
			//height: $u-upload-deletable-height;
			//width: $u-upload-deletable-width;
			@include flex;
			//border-bottom-left-radius: $u-upload-deletable-boder-bottom-left-radius;
			align-items: center;
			justify-content: center;
			//z-index: $u-upload-deletable-zIndex;

			&__icon {
				position: absolute;
				transform: scale(0.7);
				//top: $u-upload-icon-top;
				//right: $u-upload-icon-right;
				/* #ifdef H5 */
				//top: $u-upload-icon-h5-top;
				//right: $u-upload-icon-h5-right;
				/* #endif */
			}
		}

		&__success {
			position: absolute;
			//bottom: $u-upload-success-bottom;
			//right: $u-upload-success-right;
			@include flex;
			// 由于weex(nvue)为阿里巴巴的KPI(部门业绩考核)的laji产物，不支持css绘制三角形
			// 所以在nvue下使用图片，非nvue下使用css实现
			/* #ifndef APP-NVUE */
			//border-style: $u-upload-success-border-style;
			//border-top-color: $u-upload-success-border-top-color;
			//border-left-color: $u-upload-success-border-left-color;
			//border-bottom-color: $u-upload-success-border-bottom-color;
			//border-right-color: $u-upload-success-border-right-color;
			//border-width: $u-upload-success-border-width;
			align-items: center;
			justify-content: center;
			/* #endif */

			&__icon {
				/* #ifndef APP-NVUE */
				position: absolute;
				transform: scale(0.7);
				//bottom: $u-upload-success-icon-bottom;
				//right: $u-upload-success-icon-right;
				/* #endif */
				/* #ifdef APP-NVUE */
				//width: $u-upload-icon-width;
				//height: $u-upload-icon-height;
				/* #endif */
			}
		}

		&__status {
			position: absolute;
			//top: $u-upload-status-top;
			//bottom: $u-upload-status-bottom;
			//left: $u-upload-status-left;
			//right: $u-upload-status-right;
			//background-color: $u-upload-status-bgColor;
			@include flex(column);
			align-items: center;
			justify-content: center;

			&__icon {
				position: relative;
				//z-index: $u-upload-status-icon-Zindex;
			}

			&__message {
				//font-size: $u-upload-message-font-size;
				//color: $u-upload-message-color;
				//margin-top: $u-upload-message-margin-top;
			}
		}

		&__button {
      display: flex;
      flex-direction: column;
			align-items: center;
			justify-content: center;
			//width: $u-upload-button-width;
			//height: $u-upload-button-height;
			//background-color: $u-upload-button-bgColor;
			//border-radius: $u-upload-button-border-radius;
			//margin: $u-upload-botton-margin;
			/* #ifndef APP-NVUE */
			box-sizing: border-box;
			/* #endif */

			&__text {
				//font-size: $u-upload-text-font-size;
				//color: $u-upload-text-color;
				//margin-top: $u-upload-text-margin-top;
			}

			&--hover {
				//background-color: $u-upload-hover-bgColor;
			}

			&--disabled {
				//opacity: $u-upload-disabled-opacity;
			}
		}
	}
  .video-box {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #000000;
    border-top-left-radius: 6px;
    border-top-right-radius: 6px;
  }
  ::v-deep .uv-popup__content{
    //background-color: transparent;
    .uicon-close {
      color: #FFFFFF !important;
    }
  }
  .uni-video{
    height: 100% !important;
  }
  ::v-deep .uv-popup__content__close {
    z-index: 9999999;
  }

</style>
