export interface PluginSettings {
	accountSwitcher: boolean
	accountSwitcherNotifs: boolean
	animatedKeyboard: boolean
	reactCompiler: boolean
}

export const DefaultSettings: PluginSettings = {
	accountSwitcher: true,
	accountSwitcherNotifs: true,
	animatedKeyboard: true,
	reactCompiler: true,
}
