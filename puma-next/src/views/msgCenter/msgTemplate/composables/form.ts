import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import { createMsgcenterMessageTemplate, updateMsgcenterMessageTemplate } from '/@/views/msgCenter/msgTemplate/api.ts'
import { Message } from '@element-plus/icons-vue'

export type PushType = {
  channelType?: string
  pushType?: string
  channel?: string
  params: string
  description: string
  channelType_channel_pushType: string[]
}

export interface FormData {
  id?: string
  sysPlatform: string
  sysModule: string
  sysNode: string
  sysNodeCategory: string
  title: string
  content: string
  description: string
  threshold: string
  cron?: string
  pushTypeList: PushType[]
  businessLabel?: string
  channels?: string
  msgDelayType?: string
  planPushDt?: string
  priority?: string
  creator?: string
  creatorId?: string
  createDt?: string
  lastUpdator?: string
  lastUpdatorId?: string
  lastUpdateDt?: string
  offlineMsgPushEffectiveDay?: string
  newMsgSaveEffectiveDay?: string
  timing?: string
  timingPeriod?: string
  pushType?: string
  officialAccountTemplate?: string
}

export function useMsgcenterMessageTemplateForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>(<FormData>{
    id: '',
    sysPlatform: '',
    sysModule: '',
    sysNode: '',
    sysNodeCategory: 'DEFAULT',
    title: '',
    content: '',
    description: '',
    threshold: '',
    // businessLabel: '',
    // channels: '',
    // msgDelayType: '',
    // planPushDt: '',
    // priority: '',
    // cron: '',
    // offlineMsgPushEffectiveDay: '',
    // newMsgSaveEffectiveDay: '',
    // timing: '',
    // timingPeriod: '',
    // pushType: '',
    // officialAccountTemplate: '',
    pushTypeList: [
      {
        channelType: '',
        pushType: '',
        channel: '',
        params: '',
        description: '',
        channelType_channel_pushType: [],
      },
    ],
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    const valid = await validate()
    if (valid) {
      formData.pushTypeList = formData.pushTypeList.map((item: any) => {
        return {
          channelType: item.channelType_channel_pushType[0],
          channel: item.channelType_channel_pushType[1],
          pushType: item.pushType,
          params: item.params,
          description: item.description,
          channelType_channel_pushType: item.channelType_channel_pushType,
        }
      })
      const { status, message } = await updateMsgcenterMessageTemplate(formData)
      if (status) {
        ElMessage.success('保存成功')
        return true
      } else {
        ElMessage.error(message || '保存失败')
        return false
      }
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    const valid = await validate()
    if (valid) {
      formData.pushTypeList = formData.pushTypeList.map((item: any) => {
        return {
          channelType: item.channelType_channel_pushType[0],
          channel: item.channelType_channel_pushType[1],
          pushType: item.pushType,
          params: item.params,
          description: item.description,
          channelType_channel_pushType: item.channelType_channel_pushType,
        }
      })
      const { status, message } = await createMsgcenterMessageTemplate(formData)
      if (!status) {
        return Message.error(message || '新增失败')
      }
      ElMessage.success('新增成功')
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '系統',
      property: 'sysPlatform',
      type: 'input',
    },
    {
      label: '模块',
      property: 'sysModule',
      type: 'input',
    },
    {
      label: '节点',
      property: 'sysNode',
      type: 'input',
    },
    {
      label: '标题',
      property: 'title',
      type: 'input',
    },
    {
      label: '内容',
      property: 'content',
      type: 'input',
    },
    {
      label: '业务标签',
      property: 'businessLabel',
      type: 'input',
    },
    {
      label: '渠道',
      property: 'channels',
      type: 'input',
    },
    {
      label: '推送延迟类型',
      property: 'msgDelayType',
      type: 'input',
    },
    {
      label: '计划推送时间',
      property: 'planPushDt',
      type: 'input',
    },
    {
      label: '优先级',
      property: 'priority',
      type: 'input',
    },
    {
      label: '描述',
      property: 'description',
      type: 'input',
    },
    {
      label: '创建人',
      property: 'creator',
      type: 'input',
    },
    {
      label: '创建人ID',
      property: 'creatorId',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'input',
    },
    {
      label: '最后修改人',
      property: 'lastUpdator',
      type: 'input',
    },
    {
      label: '最后修改人ID',
      property: 'lastUpdatorId',
      type: 'input',
    },
    {
      label: '最后修改时间',
      property: 'lastUpdateDt',
      type: 'input',
    },
    {
      label: '定时表达式',
      property: 'cron',
      type: 'input',
    },
    {
      label: '离线消息推送有效天数',
      property: 'offlineMsgPushEffectiveDay',
      type: 'input',
    },
    {
      label: '新消息保存有效天数',
      property: 'newMsgSaveEffectiveDay',
      type: 'input',
    },
    {
      label: '定时时间点',
      property: 'timing',
      type: 'input',
    },
    {
      label: '定时时间段',
      property: 'timingPeriod',
      type: 'input',
    },
    {
      label: '渠道的推送方法',
      property: 'pushType',
      type: 'input',
    },
    {
      label: '公众号模板',
      property: 'officialAccountTemplate',
      type: 'input',
    },
    {
      label: '阈值',
      property: 'threshold',
      type: 'input',
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    getDetailData,
    setDetailData,
  }
}
