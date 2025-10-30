import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

export interface FormData {
  id?: string
  traceId?: string
  messageId?: string
  sysPlatform?: string
  sysModule?: string
  sysNode?: string
  title?: string
  content?: string
  msgType?: string
  sender?: string
  senderId?: string
  receiver?: string
  receiverId?: string
  clientId?: string
  businessLabel?: string
  businessId?: string
  channel?: string
  pushResult?: string
  pushDt?: string
  pushTerminal?: string
  pushTerminalOS?: string
  createDt?: string
  lastUpdateDt?: string
  expireDt?: string
  offlineMsgPushEffectiveDay?: string
  pushTypeCode?: string
}

export function useMsgcenterNoticeForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    traceId: '',
    messageId: '',
    sysPlatform: '',
    sysModule: '',
    sysNode: '',
    title: '',
    content: '',
    msgType: '',
    clientId: '',
    businessLabel: '',
    businessId: '',
    channel: '',
    pushResult: '',
    pushDt: '',
    pushTerminal: '',
    pushTerminalOS: '',
    expireDt: '',
    pushTypeCode: '',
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
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('保存成功')
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('新增成功')
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: 'traceId',
      property: 'traceId',
      type: 'input',
    },
    {
      label: '消息ID',
      property: 'messageId',
      type: 'input',
    },
    {
      label: '系统',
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
      label: '消息类型',
      property: 'msgType',
      type: 'input',
    },
    {
      label: '发送者',
      property: 'sender',
      type: 'input',
    },
    {
      label: '发送者ID',
      property: 'senderId',
      type: 'input',
    },
    {
      label: '接收者',
      property: 'receiver',
      type: 'input',
    },
    {
      label: '接收者ID',
      property: 'receiverId',
      type: 'input',
    },
    {
      label: '客户端ID',
      property: 'clientId',
      type: 'input',
    },
    {
      label: '业务标签',
      property: 'businessLabel',
      type: 'input',
    },
    {
      label: '业务ID',
      property: 'businessId',
      type: 'input',
    },
    {
      label: '通道',
      property: 'channel',
      type: 'input',
    },
    {
      label: '推送结果',
      property: 'pushResult',
      type: 'input',
    },
    {
      label: '推送时间',
      property: 'pushDt',
      type: 'input',
    },
    {
      label: '推送终端',
      property: 'pushTerminal',
      type: 'input',
    },
    {
      label: '推送终端系统',
      property: 'pushTerminalOS',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'input',
    },
    {
      label: '最后更新时间',
      property: 'lastUpdateDt',
      type: 'input',
    },
    {
      label: '过期时间',
      property: 'expireDt',
      type: 'input',
    },
    {
      label: '离线消息推送生效天数',
      property: 'offlineMsgPushEffectiveDay',
      type: 'input',
    },
    {
      label: 'mc_push_type表的code字段',
      property: 'pushTypeCode',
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
