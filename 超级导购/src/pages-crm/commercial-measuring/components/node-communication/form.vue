<template>
  <view>
    <view v-for="(formItem, formIndex) in formArr" :key="formIndex">
      <sl-collapse
        :title="formIndex > 1 ? `空间${formIndex - 1}:${formItem.title}` : formItem.title"
        iconColor="#fff"
        iconSize="24rpx"
        :toggler="formItem.show"
        :customStyle="{ margin: '16rpx 0 0 0' }"
      >
        <template slot="icon">
          <sl-icon :name="formItem.icon" size="40rpx" color="#333"></sl-icon>
        </template>
        <template slot="rightIcon" v-if="formIndex > 1">
          <view style="margin-right: 24rpx" @click.stop="formDelete(formIndex)">
            <u-icon name="trash" size="20" color="#4378ff"></u-icon>
          </view>
        </template>
        <template #content>
          <view class="collapse-form">
            <view v-for="(fieldItem, fieldIndex) in formItem.field" :key="fieldIndex">
              <sl-cell
                v-if="fieldItem.show"
                titleWidth="260rpx"
                :border="false"
                :key="fieldIndex"
                :required="fieldItem.require"
                :title="fieldItem.label"
                :titleSize="fieldItem.type === 'title' ? fieldItem.fontSize : '26rpx'"
                :titleWeight="fieldItem.type === 'title' ? fieldItem.fontWeight : '400'"
                :padding="fieldItem.type === 'title' ? '12rpx 48rpx' : '12rpx 24rpx'"
                :arrowRight="fieldItem.type === 'picker'"
                @onClick="showPickerFn(formIndex, fieldIndex)"
              >
                <template v-if="fieldItem.type === 'title'">
                  <view class="op-flex-y-center op-flex-end"></view>
                </template>
                <template v-if="fieldItem.type === 'input'">
                  <view class="op-flex-y-center op-flex-end">
                    <u-input
                      :placeholder="fieldItem.placeholder"
                      border="none"
                      :type="fieldItem.inputType"
                      :maxlength="fieldItem.maxlength"
                      inputAlign="right"
                      fontSize="26rpx"
                      :clearable="false"
                      v-model="fieldItem.value"
                    ></u-input>
                    <text class="unit">{{ fieldItem.unit }}</text>
                  </view>
                </template>
                <template v-if="fieldItem.type === 'multipleInput'">
                  <view class="op-flex-y-center op-flex-end">
                    <view class="op-flex-y-center op-flex-end" v-for="(valueItem, valueIndex) in fieldItem.values" :key="valueIndex">
                      <u-input
                        type="number"
                        border="bottom"
                        inputAlign="center"
                        fontSize="26rpx"
                        :customStyle="{ width: '60rpx', padding: '0rpx' }"
                        :maxlength="fieldItem.maxlength"
                        v-model="valueItem.value"
                      ></u-input>
                      <text>{{ valueItem.unit }}</text>
                    </view>
                  </view>
                </template>
                <template v-if="fieldItem.type === 'picker'">
                  <view class="op-flex op-flex-end" @click="showPickerFn(formIndex, fieldIndex)">
                    <text :class="[fieldItem.value ? 'op-color-333' : 'op-color-999']">
                      {{ fieldItem.value ? fieldItem.value + (fieldItem.unit || '') : '请选择' }}
                    </text>
                  </view>
                </template>
              </sl-cell>
              <template v-if="fieldItem.type === 'radio'">
                <u-radio-group placement="row" v-model="fieldItem.value" @change="radioChange($event, formIndex, fieldIndex)">
                  <view class="form-checkbox-group">
                    <view class="form-checkbox" v-for="(citem, cindex) in fieldItem.options" :key="cindex">
                      <u-radio activeColor="#4378ff" shape="circle" :name="citem.value" :label="citem.value"></u-radio>
                    </view>
                  </view>
                </u-radio-group>
                <sl-cell
                  titleWidth="260rpx"
                  :border="false"
                  title="请输入其他"
                  titleSize="26rpx"
                  padding="12rpx 24rpx"
                  v-if="fieldItem.showOther"
                >
                  <u-input
                    placeholder="请输入"
                    border="none"
                    type="input"
                    inputAlign="right"
                    fontSize="26rpx"
                    :clearable="false"
                    v-model="fieldItem.otherValue"
                  ></u-input>
                </sl-cell>
              </template>
              <template v-if="fieldItem.type === 'checkbox'">
                <u-checkbox-group placement="row" v-model="fieldItem.value" @change="checkBoxChange($event, formIndex, fieldIndex)">
                  <view class="form-checkbox-group">
                    <view class="form-checkbox" v-for="(citem, cindex) in fieldItem.options" :key="cindex">
                      <u-checkbox activeColor="#4378ff" shape="circle" :name="citem.value" :label="citem.value"></u-checkbox>
                    </view>
                  </view>
                </u-checkbox-group>
                <sl-cell
                  titleWidth="260rpx"
                  :border="false"
                  title="请输入其他"
                  titleSize="26rpx"
                  padding="12rpx 24rpx"
                  v-if="fieldItem.showOther"
                >
                  <u-input
                    placeholder="请输入"
                    border="none"
                    type="input"
                    inputAlign="right"
                    fontSize="26rpx"
                    :clearable="false"
                    v-model="fieldItem.otherValue"
                  ></u-input>
                </sl-cell>
              </template>
            </view>
          </view>
        </template>
      </sl-collapse>
    </view>
    <view class="space-add-other" @click="showAddSpacePopup = true">
      <u-icon name="plus-circle" color="#4378ff"></u-icon>
      <text style="margin-left: 24rpx">添加其他空间</text>
    </view>
    <u-popup :show="showAddSpacePopup" :safeAreaInsetBottom="false" mode="bottom" :round="12">
      <view class="space-add-popup">
        <view class="space-add-close" @click="showAddSpacePopup = false">
          <u-icon name="close-circle-fill" size="24" color="#ccc"></u-icon>
        </view>
        <view class="space-add-head">选择添加空间</view>
        <view class="space-add-content">
          <view class="space-add-btns" v-for="(spaceItem, spaceIndex) in spaceObj" :key="spaceIndex">
            <view class="space-add-btn" :class="{ active: isSpaceArr.includes(spaceIndex) }" @click="selectSpace(spaceItem, spaceIndex)">
              {{ spaceItem.addTitle }}
            </view>
          </view>
        </view>
        <view class="space-add-foot">
          <view class="cancel" @click="cancelAddSpace">取消</view>
          <view class="confirm" @click="confirmAddSpace">确定添加</view>
        </view>
      </view>
    </u-popup>
    <u-picker
      v-if="pickerOptions.length"
      :show="showPicker"
      :immediateChange="true"
      keyName="value"
      :columns="[pickerOptions]"
      :defaultIndex="[defaultIndex]"
      @confirm="pickerConfirm"
      @close="pickerClose"
      @cancel="pickerClose"
    ></u-picker>
  </view>
</template>

<script>
import { formObj, spaceObj } from '../../../static/communication-space.js'
export default {
  data() {
    return {
      showAddSpacePopup: false,
      showPicker: false,
      showPickerNumber: false,
      isSpaceArr: [],
      formArr: [],
      spaceObj: null,
      pickerFormIndex: 0,
      pickerFormFieldIndex: 0,
      pickerOptions: [],
      defaultIndex: 0
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick')
    },
    async initData(arr = []) {
      const { data, status, message } = await this.$http('customer/getMeasureDictList', {})
      if (!status) {
        this.$Toast(message || '获取字典失败')
        return
      }
      // 把对应字典添加进求对象
      const dicObj = {}
      data.forEach((item) => {
        dicObj[item.type] = item.dictList.map((ditem) => {
          return { code: ditem.code, value: ditem.value }
        })
      })
      const defaultSpaceObj = JSON.parse(JSON.stringify(spaceObj))
      Object.keys(defaultSpaceObj).forEach((key) => {
        defaultSpaceObj[key]['field'].forEach((fitem) => {
          if (fitem.dictKey && dicObj[fitem.dictKey]) {
            fitem.options = dicObj[fitem.dictKey]
          }
        })
      })
      this.spaceObj = JSON.parse(JSON.stringify(defaultSpaceObj))
      if (arr.length) {
        this.formArr = arr
      } else {
        const formArr = Object.values(formObj)
        formArr.forEach((item) => {
          item.field.forEach((fitem) => {
            if (fitem.dictKey && dicObj[fitem.dictKey]) {
              fitem.options = dicObj[fitem.dictKey]
            }
          })
        })
        formArr.push({ ...defaultSpaceObj['chufang_space'], show: false }, { ...defaultSpaceObj['weiyu_space'], show: false })
        console.log('formArr', formArr)
        this.formArr = formArr
      }
    },
    formDelete(i) {
      this.biClick()
      this.formArr.splice(i, 1)
    },
    selectSpace(item, index) {
      this.biClick()
      if (!this.isSpaceArr.includes(item)) {
        this.isSpaceArr.push(index)
      }
    },
    cancelAddSpace() {
      this.biClick()
      this.isSpaceArr = []
      this.showAddSpacePopup = false
    },
    confirmAddSpace() {
      this.biClick()
      if (!this.isSpaceArr.length) {
        return
      }
      this.$nextTick(() => {
        this.isSpaceArr.forEach((item) => {
          this.formArr.push(this.spaceObj[item])
        })
        this.formArr.sort((a, b) => {
          return a.sort - b.sort
        })
        this.isSpaceArr = []
        this.showAddSpacePopup = false
      })
    },
    getPickerNumberOptions(obj) {
      const num = obj.max - obj.min
      const arr = []
      for (let i = 0; i <= num; i++) {
        arr.push({ value: i + 100, code: i + 100 })
      }
      return arr
    },
    showPickerFn(formIndex, index) {
      this.biClick()
      this.pickerFormIndex = formIndex
      this.pickerFormFieldIndex = index
      if (this.formArr[formIndex]['field'][index]['dictKey'] === 'shiyongzheshengao') {
        this.defaultIndex = this.formArr[formIndex]['field'][index]['defaultIndex']
        this.pickerOptions = this.getPickerNumberOptions(this.formArr[formIndex]['field'][index])
      } else {
        this.defaultIndex = 0
        this.pickerOptions = this.formArr[formIndex]['field'][index]['options']
      }
      this.showPicker = true
      console.log(this.formArr[formIndex]['field'][index])
    },
    pickerConfirm({ value }) {
      this.biClick()
      this.formArr[this.pickerFormIndex]['field'][this.pickerFormFieldIndex]['value'] = value[0]['value']
      this.formArr[this.pickerFormIndex]['field'][this.pickerFormFieldIndex]['code'] = value[0]['code']
      // 家里是否有小孩子,固定下一个字段是选择小孩子数量
      if (this.formArr[this.pickerFormIndex]['field'][this.pickerFormFieldIndex]['dictKey'] === 'jialishifouyouxiaohai') {
        if (value[0]['code'] !== 'havechildren') {
          this.formArr[this.pickerFormIndex]['field'] = this.formArr[this.pickerFormIndex]['field'].filter((item, index) => {
            if (item.key === 'childrenNum') {
              this.formArr[this.pickerFormIndex]['field'][index]['value'] = ''
              this.formArr[this.pickerFormIndex]['field'][index]['code'] = ''
            }
            return item.key !== 'age'
          })
        }
        this.formArr[this.pickerFormIndex]['field'][this.pickerFormFieldIndex + 1]['show'] = value[0]['code'] === 'havechildren'
      }
      // 选择小孩子数量,根据小孩数量添加cell
      if (this.formArr[this.pickerFormIndex]['field'][this.pickerFormFieldIndex]['dictKey'] === 'xiaohaishuliang') {
        this.formArr[this.pickerFormIndex]['field'] = this.formArr[this.pickerFormIndex]['field'].filter((item) => {
          return !item.temporary
        })
        const num = value[0]['code'].replace('child', '').replace('>=', '')
        const fieldArr = []
        for (let i = 1; i <= +num; i++) {
          fieldArr.push({
            temporary: true,
            show: true,
            require: false,
            label: '年龄' + i,
            type: 'input',
            inputType: 'number',
            key: 'age',
            maxlength: 2,
            value: '',
            placeholder: '请输入',
            unit: '岁'
          })
        }
        this.formArr[this.pickerFormIndex]['field'].splice(4, 0, ...fieldArr)
      }
      this.pickerOptions = []
      this.pickerClose()
    },
    pickerClose() {
      this.biClick()
      this.showPicker = false
      this.pickerOptions = []
    },
    radioChange(e, formIndex, index) {
      this.biClick()
      let code = ''
      let hasOther = false
      this.formArr[formIndex]['field'][index]['options'].forEach((item) => {
        if (item.value === e) {
          code = item.code
        }
      })
      if (code.indexOf('qita') > -1) {
        hasOther = true
      }
      if (hasOther) {
        this.formArr[formIndex]['field'][index]['showOther'] = true
      } else {
        this.formArr[formIndex]['field'][index]['showOther'] = false
        this.formArr[formIndex]['field'][index]['otherValue'] = ''
      }
    },
    checkBoxChange(e, formIndex, index) {
      this.biClick()
      const codes = []
      this.formArr[formIndex]['field'][index]['options'].forEach((item) => {
        e.forEach((eitem) => {
          if (item.value === eitem) {
            codes.push(item.code)
          }
        })
      })
      let hasOther = false
      codes.forEach((item) => {
        if (item.indexOf('qita') > -1) {
          hasOther = true
        }
      })
      if (hasOther) {
        this.formArr[formIndex]['field'][index]['showOther'] = true
      } else {
        this.formArr[formIndex]['field'][index]['showOther'] = false
        this.formArr[formIndex]['field'][index]['otherValue'] = ''
      }
      this.formArr[formIndex]['field'][index]['code'] = codes
    },
    getFormArr(check = true) {
      if (check) {
        let text = ''
        const getTips = (index, title, label) => {
          if (index < 2) {
            return `${title}-${label}不能为空`
          } else {
            return `空间${index - 1}:${title}-${label}不能为空`
          }
        }
        const res = this.formArr.every((item, index) => {
          const noRequire = item.field.every((fitem) => {
            if (fitem.require) {
              if (fitem.type === 'multipleInput') {
                const multipleInputRequire = fitem.values.every((vitem) => {
                  return !!vitem.value
                })
                if (!multipleInputRequire) {
                  text = getTips(index, item.title, fitem.label)
                  return false
                }
              } else if (fitem.type === 'checkbox' && !fitem.value.length) {
                text = getTips(index, item.title, fitem.label)
                return false
              } else if (!fitem.value) {
                text = getTips(index, item.title, fitem.label)
                return false
              }
            }
            return true
          })
          if (!noRequire) {
            return false
          }
          return true
        })
        if (res) {
          return this.formArr
        } else {
          this.$Toast(text)
          return []
        }
      } else {
        return this.formArr
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.collapse-form {
  padding: 12rpx;
  .unit {
    margin-left: 8rpx;
  }
}
.form-checkbox-group {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 0 24rpx 12rpx;
  .form-checkbox {
    margin: 12rpx 24rpx 0 0;
  }
}
.space-add-other {
  text-align: center;
  color: #4378ff;
  font-size: 28rpx;
  font-weight: 400;
  padding: 24rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.space-add-popup {
  background: #fff;
  padding: 40rpx 36rpx 50rpx 36rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: relative;
  overflow: hidden;
  .space-add-close {
    position: absolute;
    top: 24rpx;
    right: 24rpx;
  }
  .space-add-head {
    font-size: 34rpx;
    font-weight: 600;
    color: #333;
    text-align: center;
    padding-bottom: 6rpx;
  }
  .space-add-content {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: wrap;
    .space-add-btns {
      width: 25%;
      margin-top: 32rpx;
      text-align: center;
      .space-add-btn {
        width: 80%;
        text-align: center;
        padding: 16rpx 0;
        font-size: 26rpx;
        font-weight: 500;
        display: inline-block;
        border-radius: 40rpx;
        color: #333;
        background: #f5f5f5;
      }
      .active {
        background: #dce9ff;
        color: #4378ff;
      }
    }
  }
  .space-add-foot {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 62rpx;
    box-sizing: border-box;
    .cancel {
      width: 43%;
      margin-right: 36rpx;
      color: #999;
      font-size: 32rpx;
      font-weight: 600;
      border: 1rpx solid #ccc;
      border-radius: 45rpx;
      text-align: center;
      padding: 20rpx 0;
    }
    .confirm {
      width: 43%;
      background: #4378ff;
      color: #fff;
      font-size: 34rpx;
      font-weight: 600;
      border-radius: 45rpx;
      text-align: center;
      padding: 20rpx 0;
    }
  }
}
</style>
