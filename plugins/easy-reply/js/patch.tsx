import { getAssetIdByName } from '@valenced/assets'
import { ToastActionCreators } from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import { getModules } from '@valenced/modules/finders'
import { createFilterGenerator } from '@valenced/modules/finders/filters'
import { after } from '@valenced/patcher'
import { cloneElement, isValidElement } from 'react'
import { View } from 'react-native'
import {
	canReactToMessage,
	canReplyToMessage,
	openReactionPicker,
} from './discord'
import { DefaultSettings } from './settings'
import { openReplySheet } from './ui/ReplySheet'
import type { JsonStorage } from '@valenced/json-storage'
import type {
	Filter,
	FilterGenerator,
	FilterScopes,
} from '@valenced/modules/finders/filters'
import type { FC, MemoExoticComponent, ReactElement, ReactNode } from 'react'
import type { Settings } from './settings'
import type { ChannelLike, MessageLike } from './types'

const { IconButton } = Design

type WithMemoizedNamedExoticComponent = FilterGenerator<
	<P = object>(
		name: string,
	) => Filter<{
		Result: MemoExoticComponent<FC<P>>
		Scopes: [typeof FilterScopes.Initialized]
	}>
>

const withMemoizedNamedExoticComponent = createFilterGenerator(
	([name], _, exports) =>
		exports?.type?.length === 1 &&
		(exports.type.displayName === name || exports.type.name === name),
	([name]) => `memoizedNamedExoticComponent(${name})`,
) as WithMemoizedNamedExoticComponent

interface MessageNotification {
	message?: MessageLike
	channel?: ChannelLike
	guild?: { name?: string }
	onDismiss?: () => void
}

function showError(text: string): void {
	ToastActionCreators.open('EASY_REPLY_ERROR', { text, variant: 'critical' })
}

function hasPreviewableMedia(message: MessageLike): boolean {
	return (
		(message.attachments?.length ?? 0) > 0 ||
		(message.stickerItems?.length ?? 0) > 0 ||
		(message.embeds?.some(
			embed =>
				!!embed &&
				typeof embed === 'object' &&
				('image' in embed || 'video' in embed || 'thumbnail' in embed),
		) ??
			false) ||
		(message.messageSnapshots?.some(snapshot =>
			snapshot.message ? hasPreviewableMedia(snapshot.message) : false,
		) ??
			false)
	)
}

function NotificationActions({
	notification,
	storage,
	orientation = 'column',
}: {
	notification: MessageNotification
	storage: JsonStorage<Settings>
	orientation?: 'column' | 'row'
}) {
	const { channel, message } = notification
	if (!channel || !message) return null

	const showReact =
		(storage.cache?.react ?? DefaultSettings.react) &&
		canReactToMessage(message, channel)
	const showReply =
		(storage.cache?.reply ?? DefaultSettings.reply) &&
		canReplyToMessage(channel, message)
	if (!showReact && !showReply) return null

	const dismiss = () => {
		notification.onDismiss?.() // if this doesnt exist og well, it will just time itself out
	}

	const authorName = message.author.username
	const locationLabel = channel.name
		? notification.guild?.name
			? `${notification.guild.name} · #${channel.name}`
			: `#${channel.name}`
		: 'Direct message'

	const onReact = () => {
		if (!canReactToMessage(message, channel)) {
			showError("You can't react to this message")
			return
		}
		dismiss()
		try {
			openReactionPicker(channel, message)
		} catch {
			showError("Couldn't open the reaction picker")
		}
	}

	const onReply = () => {
		if (!canReplyToMessage(channel, message)) {
			showError("You can't reply to this message")
			return
		}
		dismiss()
		openReplySheet({ channel, message, authorName, locationLabel })
	}

	return (
		<View
			style={
				orientation === 'column'
					? {
							flexDirection: 'column',
							gap: 8,
							marginLeft: 8,
							justifyContent: 'center',
						}
					: {
							flexDirection: 'row',
							gap: 8,
							marginTop: 8,
							justifyContent: 'flex-end',
						}
			}
		>
			{showReact ? (
				<IconButton
					icon={getAssetIdByName('ReactionIcon')!}
					variant="secondary"
					size="md"
					accessibilityLabel="React to message"
					onPress={onReact}
				/>
			) : null}
			{showReply ? (
				<IconButton
					icon={getAssetIdByName('ArrowAngleLeftUpIcon')!}
					variant="secondary"
					size="md"
					accessibilityLabel="Reply to message"
					onPress={onReply}
				/>
			) : null}
		</View>
	)
}

interface NotificationPressableProps {
	notification?: MessageNotification
	rightAccessory?: ReactNode
	children?: ReactNode
}

export function patchMessageNotification(
	cleanup: (...callbacks: Array<() => void>) => void,
	storage: JsonStorage<Settings>,
) {
	cleanup(
		getModules(
			withMemoizedNamedExoticComponent<{ notification: MessageNotification }>(
				'MessageNotification',
			),
			MessageNotification => {
				cleanup(
					after(MessageNotification, 'type', tree => {
						const element = tree as ReactElement<NotificationPressableProps>
						if (!isValidElement<NotificationPressableProps>(element))
							return tree

						const { notification, rightAccessory } = element.props
						if (!notification?.channel || !notification?.message) return tree

						if (hasPreviewableMedia(notification.message)) {
							return cloneElement(element, {
								rightAccessory: (
									<View style={{ flexDirection: 'column' }}>
										{rightAccessory}
										<NotificationActions
											notification={notification}
											storage={storage}
											orientation="row"
										/>
									</View>
								),
							})
						}

						return cloneElement(element, {
							rightAccessory: (
								<NotificationActions
									notification={notification}
									storage={storage}
								/>
							),
						})
					}),
				)
			},
		),
	)
}
