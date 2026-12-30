import { Stores } from '@valenced/discord/flux'
import {
	canReact,
	canReply,
	messageActions,
	messageParser,
	openEmojiPicker,
	reactionActionCreators,
	reactionUtils,
	reactionUtilsShared,
	resolvePickerModules,
	slowmodeStore,
} from './modules'
import type { ChannelLike, MessageLike, ParsedMessage } from './types'

export type { ChannelLike, MessageLike } from './types'

// ReactionLocations.IN_APP_NOTIFICATION in Discord's ReactionActionCreators.
const LOCATION = 'In App Notification'

export function canReactToMessage(
	message: MessageLike,
	channel: ChannelLike,
): boolean {
	try {
		return canReact?.canReactToMessage(message, channel) ?? true
	} catch {
		return true
	}
}

export function canReplyToMessage(
	channel: ChannelLike,
	message: MessageLike,
): boolean {
	try {
		return canReply?.canReplyToMessage(channel, message) ?? true
	} catch {
		return true
	}
}

export function openReactionPicker(
	channel: ChannelLike,
	message: MessageLike,
): void {
	resolvePickerModules()

	const creators = reactionActionCreators
	const shared = reactionUtilsShared
	if (openEmojiPicker && creators && shared) {
		openEmojiPicker.openEmojiPickerActionSheet({
			onPressEmoji(emoji, burst) {
				if (!emoji) return
				void creators.addReaction(
					channel.id,
					message.id,
					shared.toReactionEmoji(emoji),
					LOCATION,
					{ burst },
				)
			},
			channel,
			pickerIntention: 0, // EmojiIntention.REACTION
			reactionType: 0, // ReactionTypes.NORMAL
			analyticsObject: LOCATION,
			messageId: message.id,
		})
		return
	}

	if (reactionUtils) {
		reactionUtils.handleAddNewReactions(channel, message.id, LOCATION)
		return
	}

	throw new Error('Reaction picker is unavailable')
}

export function getCurrentUserId(): string | undefined {
	const userStore = Stores.UserStore as unknown as {
		getCurrentUser(): { id?: string } | undefined
	}
	return userStore.getCurrentUser()?.id
}

export async function sendReply(
	channel: ChannelLike,
	message: MessageLike,
	content: string,
): Promise<void> {
	if (slowmodeStore?.isChannelOnCooldown(channel))
		throw new Error('Slowmode is active in this channel')

	if (!messageActions) throw new Error('Message sending is unavailable')

	const parsed = messageParser?.parse(channel, content, undefined) ?? {
		content,
	}
	const data: ParsedMessage = {
		...parsed,
		tts: false,
		validNonShortcutEmojis: parsed.validNonShortcutEmojis ?? [],
		invalidEmojis: parsed.invalidEmojis ?? [],
	}

	const shouldMention =
		channel.isDM?.() !== true && message.author?.id !== getCurrentUserId()

	const options = messageActions.getSendMessageOptionsForReply?.({
		message,
		channel,
		shouldMention,
		showMentionToggle: true,
	}) ?? {
		messageReference: {
			guild_id: channel.getGuildId?.() ?? channel.guild_id,
			channel_id: channel.id,
			message_id: message.id,
		},
		allowedMentions: shouldMention
			? undefined
			: { parse: ['users', 'roles', 'everyone'], replied_user: false },
	}

	await messageActions.sendMessage(channel.id, data, false, {
		...options,
		location: LOCATION,
	})
}
