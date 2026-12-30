import Page from '@valenced/components/Page'
import TableRowAssetIcon from '@valenced/components/TableRowAssetIcon'
import { Design } from '@valenced/discord/design'
import { DefaultSettings } from '../settings'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import type { Settings } from '../settings'

const { Stack, TableRowGroup, TableSwitchRow, Text } = Design

type SettingComponentProps = ComponentProps<
	PluginSettingsComponent<{ jsonStorage: Settings }>
>

export default function SettingsComponent({
	api: { jsonStorage: storage },
}: SettingComponentProps) {
	const { react, reply } = { ...DefaultSettings, ...storage.use() }

	return (
		<Page>
			<Stack spacing={24}>
				<TableRowGroup>
					<TableSwitchRow
						icon={<TableRowAssetIcon name="ReactionIcon" />}
						label="React button"
						subLabel="React to a message straight from its notification."
						value={react}
						onValueChange={react => storage.set({ react })}
					/>
					<TableSwitchRow
						icon={<TableRowAssetIcon name="ArrowAngleLeftUpIcon" />}
						label="Reply button"
						subLabel="Reply to a message straight from its notification"
						value={reply}
						onValueChange={reply => storage.set({ reply })}
					/>
				</TableRowGroup>
				{!react && !reply ? (
					<Text
						variant="body-md/normal"
						color="text-muted"
						style={{ paddingHorizontal: 16 }}
					>
						why use the plugin if you aren't enabling any of it 😭
					</Text>
				) : null}
			</Stack>
		</Page>
	)
}
