import { Boot } from "@wangeditor/editor";
import {
  renderElemConf,
  elemToHtmlConf,
  parseHtmlConf,
  EVENT_TYPE
} from "./model";
import { withActiveItem } from "./plugins";
import { ACTIVE_ITEM, activeItemMenuConf } from "./memu";

Boot.registerRenderElem(renderElemConf);
Boot.registerElemToHtml(elemToHtmlConf);
Boot.registerParseElemHtml(parseHtmlConf);

Boot.registerMenu(activeItemMenuConf);
Boot.registerPlugin(withActiveItem);

export { ACTIVE_ITEM, EVENT_TYPE };
