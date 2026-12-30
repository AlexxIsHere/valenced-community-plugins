export interface ChannelLike {
	id: string
	name?: string
	guild_id?: string | null
	isDM?: () => boolean
	getGuildId?: () => string | null | undefined
}

export interface MessageLike {
	id: string
	content?: string
	author: {
		id: string
		username: string
	}
	attachments?: unknown[]
	embeds?: unknown[]
	stickerItems?: unknown[]
	messageSnapshots?: Array<{ message?: MessageLike }>
}

export interface ReactionUtilsModule {
	handleAddNewReactions(
		channel: ChannelLike,
		messageId: string,
		location?: string,
	): void
}

export interface CanReactModule {
	canReactToMessage(message: MessageLike, channel: ChannelLike): boolean
	useCanReactToMessage?: unknown
}

export interface CanReplyModule {
	canReplyToMessage(channel: ChannelLike, message: MessageLike): boolean
	useCanReplyToMessage?: unknown
}

export interface SendMessageOptions {
	messageReference?: {
		guild_id?: string | null
		channel_id: string
		message_id: string
	}
	allowedMentions?: {
		parse: string[]
		replied_user: boolean
	}
	[key: string]: unknown
}

export interface MessageActionsModule {
	sendMessage(
		channelId: string,
		data: unknown,
		flag?: unknown,
		options?: SendMessageOptions,
	): Promise<unknown>
	getSendMessageOptionsForReply?(pendingReply: {
		message: MessageLike
		channel: ChannelLike
		shouldMention: boolean
		showMentionToggle?: boolean
	}): SendMessageOptions
}

export interface ParsedMessage {
	content: string
	tts?: boolean
	validNonShortcutEmojis?: unknown[]
	invalidEmojis?: unknown[]
}

export interface MessageParserModule {
	parse(channel: ChannelLike, content: string, options?: unknown): ParsedMessage
	unparse(content: string, channelId: string, isNotification?: boolean): string
}

export interface SlowmodeModule {
	isChannelOnCooldown(channel: ChannelLike): boolean
}

export interface PickerEmoji {
	id?: string | null
	name: string
	animated?: boolean
	optionallyDiverseSequence?: string
}

export interface ReactionEmoji {
	id: string | null
	name: string
	animated: boolean
}

export interface OpenEmojiPickerActionSheetModule {
	openEmojiPickerActionSheet(props: {
		onPressEmoji(emoji: PickerEmoji | null, burst: boolean): void
		channel: ChannelLike
		pickerIntention: number
		reactionType: number
		analyticsObject: string
		messageId: string
	}): void
}

export interface ReactionActionCreatorsModule {
	getReactors?: unknown
	addReaction(
		channelId: string,
		messageId: string,
		emoji: ReactionEmoji,
		location?: string,
		options?: { burst?: boolean },
	): Promise<unknown>
}

export interface ReactionUtilsSharedModule {
	toReactionEmoji(emoji: PickerEmoji): ReactionEmoji
	emojiEquals?: unknown
}
