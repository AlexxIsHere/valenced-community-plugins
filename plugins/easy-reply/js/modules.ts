import { ActionSheetActionCreatorsModuleId } from '@valenced/discord/actions'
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

function moduleIdByProps<T extends Record<string, any>>(
	...props: Array<keyof T>
): number | undefined {
	try {
		const [, id] = lookupModule(
			withProps<T>(...(props as [keyof T, ...Array<keyof T>])),
		)
		return id
	} catch {
		return undefined
	}
}

function lookupWithAnyDeps<T extends Record<string, any>>(
	depIds: number[],
	...props: Array<keyof T>
): T | undefined {
	if (!depIds.length) return undefined

	try {
		const [exports] = lookupModule(
			withDependencies(withDependencies.unordered(depIds)).and(
				withProps<T>(...(props as [keyof T, ...Array<keyof T>])),
			),
		)
		return exports as T | undefined
	} catch {
		return undefined
	}
}

export function resolvePickerModules() {
	if (
		reactionUtils &&
		openEmojiPicker &&
		reactionActionCreators &&
		reactionUtilsShared
	)
		return

	const depIds = [
		ActionSheetActionCreatorsModuleId,
		moduleIdByProps<ReactionActionCreatorsModule>('addReaction', 'getReactors'),
		moduleIdByProps<ReactionUtilsSharedModule>(
			'toReactionEmoji',
			'emojiEquals',
		),
		moduleIdByProps<{ getChannel: unknown }>('getChannel'),
		moduleIdByProps<{ getCurrentUser: unknown }>('getCurrentUser'),
		moduleIdByProps<{ getMessage: unknown }>('getMessage'),
	].filter((id): id is number => typeof id === 'number')

	reactionUtils ??= lookupWithAnyDeps(depIds, 'handleAddNewReactions')
	openEmojiPicker ??= lookupWithAnyDeps(
		[ActionSheetActionCreatorsModuleId],
		'openEmojiPickerActionSheet',
	)
	reactionActionCreators ??= lookupWithAnyDeps(
		depIds,
		'addReaction',
		'getReactors',
	)
	reactionUtilsShared ??= lookupWithAnyDeps(
		depIds,
		'toReactionEmoji',
		'emojiEquals',
	)
}
