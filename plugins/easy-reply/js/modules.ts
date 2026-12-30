import { ActionSheetActionCreatorsModuleId } from '@valenced/discord/actions'
import { withStoreName } from '@valenced/discord/flux'
import { getModules, lookupModule } from '@valenced/modules/finders'
import { withDependencies, withProps } from '@valenced/modules/finders/filters'
import type {
	CanReactModule,
	CanReplyModule,
	MessageActionsModule,
	MessageParserModule,
	OpenEmojiPickerActionSheetModule,
	ReactionActionCreatorsModule,
	ReactionUtilsModule,
	ReactionUtilsSharedModule,
	SlowmodeModule,
} from './types'

export let reactionUtils: ReactionUtilsModule | undefined
export let canReact: CanReactModule | undefined
export let canReply: CanReplyModule | undefined
export let messageActions: MessageActionsModule | undefined
export let messageParser: MessageParserModule | undefined
export let slowmodeStore: SlowmodeModule | undefined
export let openEmojiPicker: OpenEmojiPickerActionSheetModule | undefined
export let reactionActionCreators: ReactionActionCreatorsModule | undefined
export let reactionUtilsShared: ReactionUtilsSharedModule | undefined

export function findModules(
	cleanup: (...callbacks: Array<() => void>) => void,
) {
	cleanup(
		getModules(
			withProps<ReactionUtilsModule>('handleAddNewReactions'),
			exports => {
				reactionUtils = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<CanReactModule>('canReactToMessage', 'useCanReactToMessage'),
			exports => {
				canReact = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<CanReplyModule>('canReplyToMessage', 'useCanReplyToMessage'),
			exports => {
				canReply = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<MessageActionsModule>(
				'sendMessage',
				'getSendMessageOptionsForReply',
			),
			exports => {
				messageActions = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<MessageParserModule>('parse', 'unparse'),
			exports => {
				messageParser = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<SlowmodeModule>('isChannelOnCooldown'),
			exports => {
				slowmodeStore = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<OpenEmojiPickerActionSheetModule>('openEmojiPickerActionSheet'),
			exports => {
				openEmojiPicker = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<ReactionActionCreatorsModule>('addReaction', 'getReactors'),
			exports => {
				reactionActionCreators = exports
			},
			{ max: 1 },
		),
		getModules(
			withProps<ReactionUtilsSharedModule>('toReactionEmoji', 'emojiEquals'),
			exports => {
				reactionUtilsShared = exports
			},
			{ max: 1 },
		),
	)
}

function resolveReactionUtils(): ReactionUtilsModule | undefined {
	const [existing] = lookupModule(
		withProps<ReactionUtilsModule>('handleAddNewReactions'),
	)
	if (existing) return existing

	const [, channelStoreId] = lookupModule(withStoreName('ChannelStore'))
	const [, messageStoreId] = lookupModule(withStoreName('MessageStore'))
	const [, userStoreId] = lookupModule(withStoreName('UserStore'))
	const [, reactionCreatorsId] = lookupModule(
		withProps('addReaction', 'getReactors'),
	)
	if (
		channelStoreId === undefined ||
		messageStoreId === undefined ||
		userStoreId === undefined
	)
		return undefined

	const depIds = [
		ActionSheetActionCreatorsModuleId,
		channelStoreId,
		messageStoreId,
		userStoreId,
		reactionCreatorsId,
	].filter((id): id is number => typeof id === 'number')
	const [resolved] = lookupModule(
		withProps<ReactionUtilsModule>('handleAddNewReactions').and(
			withDependencies(withDependencies.unordered(depIds)),
		),
	)
	return resolved
}

function resolveOpenEmojiPicker():
	| OpenEmojiPickerActionSheetModule
	| undefined {
	const [existing] = lookupModule(
		withProps<OpenEmojiPickerActionSheetModule>('openEmojiPickerActionSheet'),
	)
	if (existing) return existing

	const [resolved] = lookupModule(
		withProps<OpenEmojiPickerActionSheetModule>(
			'openEmojiPickerActionSheet',
		).and(
			withDependencies(
				withDependencies.unordered([ActionSheetActionCreatorsModuleId]),
			),
		),
	)
	return resolved
}

function resolveReactionActionCreators():
	| ReactionActionCreatorsModule
	| undefined {
	const [existing] = lookupModule(
		withProps<ReactionActionCreatorsModule>('addReaction', 'getReactors'),
	)
	if (existing) return existing

	const [, channelStoreId] = lookupModule(withStoreName('ChannelStore'))
	const [, messageStoreId] = lookupModule(withStoreName('MessageStore'))
	const [, authenticationStoreId] = lookupModule(
		withStoreName('AuthenticationStore'),
	)
	if (
		channelStoreId === undefined ||
		messageStoreId === undefined ||
		authenticationStoreId === undefined
	)
		return undefined

	const [resolved] = lookupModule(
		withProps<ReactionActionCreatorsModule>('addReaction', 'getReactors').and(
			withDependencies(
				withDependencies.unordered([
					channelStoreId,
					messageStoreId,
					authenticationStoreId,
				]),
			),
		),
	)
	return resolved
}

function resolveReactionUtilsShared(): ReactionUtilsSharedModule | undefined {
	const [existing] = lookupModule(
		withProps<ReactionUtilsSharedModule>('toReactionEmoji', 'emojiEquals'),
	)
	if (existing) return existing

	const [, authenticationStoreId] = lookupModule(
		withStoreName('AuthenticationStore'),
	)
	const [, emojiConstantsId] = lookupModule(
		withProps('EmojiIntention', 'EmojiInteractionPoint'),
	)
	if (authenticationStoreId === undefined || emojiConstantsId === undefined)
		return undefined

	const [resolved] = lookupModule(
		withProps<ReactionUtilsSharedModule>('toReactionEmoji', 'emojiEquals').and(
			withDependencies(
				withDependencies.unordered([authenticationStoreId, emojiConstantsId]),
			),
		),
	)
	return resolved
}

export function resolvePickerModules() {
	reactionUtils ??= resolveReactionUtils()
	openEmojiPicker ??= resolveOpenEmojiPicker()
	reactionActionCreators ??= resolveReactionActionCreators()
	reactionUtilsShared ??= resolveReactionUtilsShared()
}
