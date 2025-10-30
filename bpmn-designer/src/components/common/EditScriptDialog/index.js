import store from '@/store/index'
import CreateVueFunc from "@/components/dialog/CreateFunc";
import EditScriptDialog from "@/components/common/EditScriptDialog/EditScriptDialog";
export default CreateVueFunc(EditScriptDialog, { store })
