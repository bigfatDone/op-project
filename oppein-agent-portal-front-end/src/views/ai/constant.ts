export enum ReplySource {
  FAQ = 'FAQ', // 知识库
  DOC_QA = 'DOC_QA', // 知识库-文档
  TEXT_REPLY = 'TEXT_REPLY', // 文本回复
  INTENT_CLARIFY = 'INTENT_CLARIFY', // 意图澄清
  LARGE_MODEL_REPLY = 'LARGE_MODEL_REPLY', // 大模型回复
  COLLECT_SLOT_ENTITY = 'COLLECT_SLOT_ENTITY', // 槽位收集
  CHITCHAT = 'CHITCHAT', // 闲聊
  UNMATCHED = 'UNMATCHED', // 未匹配固定话术
  SENSITIVE = 'SENSITIVE', // 敏感拒达话术
  SYSTEM = 'SYSTEM', // 系统异常
  INSTRUCTION = 'INSTRUCTION', // 指令
}
