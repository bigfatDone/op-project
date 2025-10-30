import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import type { FormData, RecordInfoFormData, WorkInfoFormData } from './form'

export function useIntentionCustomerManagePermission(formData: FormData, permissionConfig: any, permissionMap: any) {
  const { permission, getField, createRules } = useFormPermission(formData)
  const isFieldVisible = (fieldKey: string | number) => {
    const config = permissionMap.value[fieldKey]
    if (!config) return true // 如果没有配置，默认显示
    return config.permission && config.permission.FORM === 'w'
  }
  const isFieldRequired = (fieldKey: string | number) => {
    const config = permissionMap.value[fieldKey]
    if (!config) return false // 如果没有配置，默认不必填
    return config.required === true
  }
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<any>>({
    idCard: [
      {
        required: isFieldRequired('idCard'),
        message: '请输入身份证号码',
        trigger: ['blur', 'change'],
      },
      {
        validator: (rule, value, callback) => {
          if (value) {
            let reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}([\dXx])$)/
            if (reg.test(value) === false) {
              callback(new Error('身份证不合法'))
            } else {
              callback()
            }
          } else {
            callback()
          }
        },
        message: '请输入身份证号码',
        trigger: ['blur', 'change'],
      },
    ],
    voluntaryCompetitorTerminationDate: [
      {
        validator: (rule, value, callback) => {
          if (formData.hasCompetitiveProductAgents) {
            if (value) {
              callback()
            } else {
              callback(new Error('请选择自愿放弃竞品合作终止日期'))
            }
          } else {
            callback()
          }
        },
        message: '请选择自愿放弃竞品合作终止日期',
        trigger: ['blur', 'change'],
      },
    ],
  })
  permissionConfig.value.forEach((config: { required: any; key: string | number; label: any; fieldType: string }) => {
    if (config.required && isFieldVisible(config.key)) {
      const fieldLabel = config.label
      baseRules[config.key] = [
        {
          required: true,
          message: `请${
            config.fieldType === 'Select' || config.fieldType === 'Radio' || config.fieldType === 'Upload' ? '选择' : '输入'
          }${fieldLabel}`,
          trigger: ['blur', 'change'],
        },
      ]
    }
  })
  const rules = createRules(baseRules)
  Object.keys(permissionMap.value).forEach((key: string) => {
    if (!isFieldVisible(key)) {
      getField(key as keyof FormData).none()
    }
  })
  // formData数据变更影响字段显影和校验相关逻辑
  const stopWatch = watchEffect(() => {
    if (formData.maritalStatus) {
      getField('marriageCertificateUrl').required()
      getField('spouseIdCardUrl').required()
      getField('gender').required()
    } else {
      getField('marriageCertificateUrl').write()
      getField('spouseIdCardUrl').write()
      getField('gender').write()
    }

    if (formData.hasDecorationCompany) {
      getField('currentBrand').required()
      getField('currentCategory').required()
      getField('currentShopArea').required()
      getField('currentTurnover').required()
    } else {
      getField('currentBrand').write()
      getField('currentCategory').write()
      getField('currentShopArea').write()
      getField('currentTurnover').write()
    }

    if (formData.companyApplication) {
      getField('applicationCompanyName').required()
      getField('applicationCompanyEstablishmentDate').required()
      getField('applicationCompanyAddress').required()
    } else {
      getField('applicationCompanyName').write()
      getField('applicationCompanyEstablishmentDate').write()
      getField('applicationCompanyAddress').write()
    }

    if (formData.franchiseType == 'BLANK_INVESTMENT') {
      getField('previousYearTransferredSales').write()
      getField('currentYearSalesAtTransfer').write()
    } else {
      getField('previousYearTransferredSales').required()
      getField('currentYearSalesAtTransfer').required()
    }
    if (formData.franchiseMode === 'INDIVIDUAL') {
      getField('cooperationPeopleCount').write()
      getField('personalShareRatio').write()
    } else {
      getField('cooperationPeopleCount').required()
      getField('personalShareRatio').required()
    }

    if (formData.hasCompetitiveProductAgents) {
      getField('voluntaryCompetitorTerminationDate').required()
      getField('currentBrand').required()
      getField('currentCategory').required()
    } else {
      getField('voluntaryCompetitorTerminationDate').write()
      getField('currentBrand').write()
      getField('currentCategory').write()
    }
  })

  onUnmounted(() => {
    stopWatch()
  })

  return {
    permission,
    rules,
  }
}
export function useWorkInfoPermission(formData: WorkInfoFormData) {
  const { permission, getField, createRules } = useFormPermission(formData)
  const compareDate = (start: string | number | Date, end: string | number | Date) => {
    return new Date(end).getTime() > new Date(start).getTime()
  }
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<WorkInfoFormData>>({
    city: [{ required: true, message: '请输入公司所在城市', trigger: 'blur' }],
    scale: [{ required: true, message: '请输入公司经营规模', trigger: 'blur' }],
    position: [{ required: true, message: '请输入任职岗位', trigger: 'blur' }],
    startDate: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (value) {
            // 如果结束日期没选，cb
            if (formData.endDate) {
              // 结束日期有，进行判断
              if (compareDate(value, formData.endDate)) {
                // 如果起始在结束之前
                callback()
              } else {
                callback(new Error('起始日期不能在结束日期之后，请重新选择'))
              }
            } else {
              callback()
            }
          } else {
            callback(new Error('起始日期不能为空！'))
          }
        },
        trigger: ['blur', 'change'],
      },
    ],
    endDate: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (value) {
            if (formData.startDate) {
              // 起始日期有
              if (compareDate(formData.startDate, value)) {
                callback()
              } else {
                callback(new Error('结束日期不能在起始日期之前，请重新选择'))
              }
            } else {
              callback()
            }
          } else {
            callback(new Error('结束日期不能为空！'))
          }
        },
        trigger: ['blur', 'change'],
      },
    ],
  })
  const rules = createRules(baseRules)
  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
  })

  onUnmounted(() => {
    stopWatch()
  })
  /** END */

  return {
    permission,
    rules,
  }
}
export function useRecordInfoPermission(formData: RecordInfoFormData) {
  const { permission, getField, createRules } = useFormPermission(formData)
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<RecordInfoFormData>>({
    followDt: [{ required: true, message: '请选择跟进日期', trigger: 'blur' }],
    type: [{ required: true, message: '请输入跟进形式', trigger: 'blur' }],
    situationDesc: [{ required: true, message: '请输入跟进情况描述', trigger: 'blur' }],
    nextStep: [{ required: true, message: '请输入下一步计划', trigger: 'blur' }],
  })
  const rules = createRules(baseRules)
  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
  })

  onUnmounted(() => {
    stopWatch()
  })
  /** END */

  return {
    permission,
    rules,
  }
}
