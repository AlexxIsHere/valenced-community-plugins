import { findModules } from './modules'
import { patchMessageNotification } from './patch'
import { DefaultSettings } from './settings'
import SettingsComponent from './ui/Settings'
import type { Settings } from './settings'

export default plugin<{ jsonStorage: Settings }>({
	jsonStorage: {
		load: true,
		default: DefaultSettings,
	},
	start({ cleanup, plugin, jsonStorage }) {
		if (plugin.startedLate) {
			plugin.requireReload()
			return
		}

		findModules(cleanup)
		patchMessageNotification(cleanup, jsonStorage)
	},
	stop({ plugin }) {
		plugin.requireReload()
	},
	SettingsComponent,
})
