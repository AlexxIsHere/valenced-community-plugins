import {
	ActionSheetActionCreators,
	ToastActionCreators,
} from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import { useState } from 'react'
import { sendReply } from '../discord'
import type { ChannelLike, MessageLike } from '../types'

const { BottomSheet, BottomSheetTitleHeader, Button, Stack, Text, TextInput } = Design

const SheetKey = 'easy-reply.ReplyComposer'

export interface ReplyTarget {
	channel: ChannelLike
	message: MessageLike
	authorName: string
	locationLabel: string
}

function ReplySheet({
	channel,
	message,
	authorName,
	locationLabel,
}: ReplyTarget) {
	const [text, setText] = useState('')
	const [sending, setSending] = useState(false)

	const close = () => ActionSheetActionCreators.hideActionSheet(SheetKey)

	const send = async () => {
		const content = text.trim()
		if (!content || sending) return

		setSending(true)
		try {
			await sendReply(channel, message, content)
			close()
			ToastActionCreators.open('EASY_REPLY_SENT', {
				text: 'Reply sent',
				variant: 'success',
			})
		} catch {
			ToastActionCreators.open('EASY_REPLY_SEND_FAILED', {
				text: 'Could not send reply.',
				variant: 'critical',
			})
		} finally {
			setSending(false)
		}
	}

	const preview = message.content?.trim()

	return (
		<BottomSheet
			header={
				<BottomSheetTitleHeader
					title={`Reply to ${authorName}`}
					subtitle={locationLabel}
				/>
			}
		>
			<Stack spacing={12} style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
				{preview ? (
					<Text variant="body-sm/normal" color="text-muted" numberOfLines={3}>
						{preview}
					</Text>
				) : null}
				<TextInput
					label="Message"
					multiline
					autoFocus
					placeholder={`Message ${authorName}...`}
					value={text}
					onChange={setText}
				/>
				<Button
					text={sending ? 'Sending...' : 'Send reply'}
					variant="primary"
					grow
					disabled={sending || !text.trim()}
					onPress={() => void send()}
				/>
				<Button
					text="Cancel"
					variant="tertiary"
					grow
					disabled={sending}
					onPress={close}
				/>
			</Stack>
		</BottomSheet>
	)
}

export function openReplySheet(target: ReplyTarget): void {
	ActionSheetActionCreators.openLazy(
		Promise.resolve({ default: ReplySheet }),
		SheetKey,
		target,
		'stack',
	)
}
