import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
export function useIframeDialog() {
  const { context } = proxyGetCurrentInstance();
  const createIframeDialog = context.$createOpIframeDialog;
  return {
    createIframeDialog
  };
}
