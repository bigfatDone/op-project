import store from '@/store/index'
import EditBpmDialog from "@/components/flow/EditBpmDialog/EditBpmDialog";
import CreateVueFunc from "@/components/dialog/CreateFunc";
export default CreateVueFunc(EditBpmDialog, { store })
