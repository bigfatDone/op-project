import { createSSRApp } from "vue";
import {createPinia} from "pinia";
import App from "./App.vue";
import PiniaPersist from "./plugins/piniaPersist";
import setGlobalProperties from "./plugins/setGlobalProperties";
import MPEventTracking from "./plugins/event-tracking";
export function createApp() {
	const app = createSSRApp(App);
	app.use(MPEventTracking);
	const Pinia = createPinia();
	Pinia.use(PiniaPersist);
	app.use(Pinia)
	app.use(setGlobalProperties)
	return {
		app,
		Pinia
	};
}
