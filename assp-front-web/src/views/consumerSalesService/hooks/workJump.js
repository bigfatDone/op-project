import consumerSalesService from "@/api/consumerSalesService";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
import { useRoute } from "@/hooks/useVueApi";

export default function workJump() {
  const { routeToWithIframe } = useLinkToIframe(process.env.VUE_APP_WORK_ORDER);
  const route = useRoute();
  const handleWorkJump = (no, type) => {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    let serverType = ["oppein", "oppein.com"].includes(
      user.attributes.departmentType
    )
      ? "group"
      : "agent";
    if (type === "AFTER_SALE_ORDER") {
      if (route.name !== "consumerSalesServiceDetails") {
        consumerSalesService
          .getOrderPage({
            singleNumber: no
          })
          .then(res => {
            if (res.data.status) {
              routeToWithIframe({
                name: "consumerSalesServiceDetails",
                params: {
                  id: res.data.data.records[0].id
                },
                query: {
                  no: no,
                  pageType: 3,
                  serverType: serverType
                }
              });
            }
          });
      }
    } else if (type === "WORK_ORDER_400") {
      consumerSalesService
        .getAllByWorkOrderPage({
          workOrderNo: no,
          pageNumber: 1,
          pageSize: 10
        })
        .then(res => {
          if (res.data.status) {
            routeToWithIframe({
              name: "workOrderHandle",
              query: {
                id: res.data.result.list[0].id,
                workOrderNo: no
              }
            });
          }
        });
    } else if (type === "INSTALLATION_ORDER") {
      consumerSalesService
        .serviceTicketInstallPage({
          serviceTicketNo: no,
          pageSize: 20,
          pageNo: 1
        })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            routeToWithIframe({
              name: "installDetail",
              params: {
                serviceId: res.data.data.records[0].id
              }
            });
          }
        });
    }
  };
  return {
    handleWorkJump
  };
}
