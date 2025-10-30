import { ReplySource } from './constant'
export type Chat = {
  type: 'user' | 'robot'
  text: string | string[]
  waiting?: boolean
  richText?: string
  recommendList?: string[]
  queryId?: string
  variables?: Record<string, any>
  instruction?: Record<string, any>
}

export interface AiParams {
  queryText: string
  sessionId?: string
  variables?: Record<string, any>
  topicId?: string
  startId?: string
  queryId?: string
}

export interface Reply {
  type: 1 | 3 | 8
  text: string
  textList?: string[]
  clarifyGuide?: string
  replySource?: ReplySource
}
export interface Answer {
  chunkId: number
  status: string
  topicId?: string
  blockId?: string
  nodeId?: string
  reply?: Reply
  instruction?: Record<string, any>
}
export interface AiState {
  sessionId: string
  queryId: string
  replyStatus: number
  answer: Answer[]
  recommendList: string[]
  variables: Record<string, any>
}
