import store from '@/store/index'
import CreateVueFunc from "@/components/dialog/CreateFunc";
import CopyModelDialog from "./CopyModelDialog";
export default CreateVueFunc(CopyModelDialog, { store })
