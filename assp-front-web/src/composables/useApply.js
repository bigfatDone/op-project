// 这里聚合活动 - 填报类型的逻辑

import { ref } from "vue-demi";

/**
 * 活动管理列表相关逻辑，包含列表数据获取，批量上下线，删除等
 */
export function useApplyManager() {}

/**
 * 活动详情的curd
 * 这里只负责定义以下基础字段，拓展字段交给具体业务去实现
 * 1、活动名称
 * 2、活动有效时间
 * 3、接收范围
 * 4、活动描述
 * 5、附件
 */
export function useActvity() {
  const activityBase = ref({});
}
