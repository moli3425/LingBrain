import { useState } from 'react'
import { Heart, Loader2, MessageSquareText, Pencil, Send, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { messageBoardApi, type BoardMessage } from '@/lib/api'
import { useAsync } from '@/hooks/useAsync'
import { formatBeijingDateTime } from '@/lib/time'

export default function MessageBoardPage() {
    const { data, loading, refetch } = useAsync(() => messageBoardApi.list(), [])
    const [messages, setMessages] = useState<BoardMessage[] | null>(null)
    const list = messages ?? data ?? []
    const [composerOpen, setComposerOpen] = useState(false)
    const [content, setContent] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editingContent, setEditingContent] = useState('')
    const [busyId, setBusyId] = useState<number | null>(null)

    const sync = (next: BoardMessage[]) => setMessages(next)

    const handleCreate = async () => {
        const text = content.trim()
        if (!text) return
        setSubmitting(true)
        try {
            const created = await messageBoardApi.create(text)
            sync([created, ...list])
            setContent('')
            setComposerOpen(false)
            toast.success('留言已发布')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '发布失败')
        } finally {
            setSubmitting(false)
        }
    }

    const handleUpdate = async (id: number) => {
        const text = editingContent.trim()
        if (!text) return
        setBusyId(id)
        try {
            const updated = await messageBoardApi.update(id, text)
            sync(list.map(item => item.id === id ? updated : item))
            setEditingId(null)
            setEditingContent('')
            toast.success('留言已更新')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '更新失败')
        } finally {
            setBusyId(null)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm('确定删除这条留言吗？')) return
        setBusyId(id)
        try {
            await messageBoardApi.delete(id)
            sync(list.filter(item => item.id !== id))
            toast.success('留言已删除')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '删除失败')
        } finally {
            setBusyId(null)
        }
    }

    const handleLike = async (id: number) => {
        setBusyId(id)
        try {
            const updated = await messageBoardApi.toggleLike(id)
            sync(list.map(item => item.id === id ? updated : item))
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '操作失败')
        } finally {
            setBusyId(null)
        }
    }

    const handleRefresh = async () => {
        try {
            const next = await messageBoardApi.list()
            setMessages(next)
        } catch {
            refetch()
        }
    }

    return (
        <div className="container mx-auto max-w-5xl space-y-6 p-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-foreground">留言板</h1>
                    <p className="mt-1 text-sm text-muted-foreground">所有人都能看到留言，也可以给喜欢的内容点赞</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleRefresh}
                        className="rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                    >
                        刷新
                    </button>
                    <button
                        onClick={() => setComposerOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <Send className="size-4" />
                        发布留言
                    </button>
                </div>
            </div>

            {loading && list.length === 0 ? (
                <div className="flex h-40 items-center justify-center">
                    <Loader2 className="size-6 animate-spin text-primary" />
                </div>
            ) : list.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border py-20 text-center">
                    <p className="text-sm font-medium text-foreground">还没有留言</p>
                    <p className="mt-1 text-sm text-muted-foreground">第一条想法，等你来写。</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {list.map(message => {
                        const editing = editingId === message.id
                        const busy = busyId === message.id
                        return (
                            <div key={message.id} className="rounded-xl border border-border bg-card p-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium text-muted-foreground">
                                        {message.avatar_url ? <img src={message.avatar_url} alt="" className="size-full object-cover" /> : message.full_name.charAt(0)}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-medium text-foreground">{message.full_name}</span>
                                            <span className="text-xs text-muted-foreground">@{message.username}</span>
                                            <span className="text-xs text-muted-foreground">{formatBeijingDateTime(message.created_at)}</span>
                                        </div>
                                        {editing ? (
                                            <div className="mt-3 space-y-3">
                                                <textarea
                                                    value={editingContent}
                                                    onChange={e => setEditingContent(e.target.value)}
                                                    rows={4}
                                                    maxLength={1000}
                                                    className="w-full resize-none rounded-xl border border-border bg-input-background px-4 py-3 text-sm leading-6 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => { setEditingId(null); setEditingContent('') }}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-foreground hover:bg-accent"
                                                    >
                                                        <X className="size-3.5" />
                                                        取消
                                                    </button>
                                                    <button
                                                        onClick={() => handleUpdate(message.id)}
                                                        disabled={!editingContent.trim() || busy}
                                                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                                    >
                                                        {busy ? '保存中...' : '保存'}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-foreground">{message.content}</p>
                                        )}
                                        <div className="mt-4 flex items-center gap-2">
                                            <button
                                                onClick={() => handleLike(message.id)}
                                                disabled={busy}
                                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${message.liked_by_me ? 'bg-rose-500/10 text-rose-600' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                                            >
                                                <Heart className={`size-3.5 ${message.liked_by_me ? 'fill-current' : ''}`} />
                                                {message.like_count}
                                            </button>
                                            {message.can_edit && !editing && (
                                                <>
                                                    <button
                                                        onClick={() => { setEditingId(message.id); setEditingContent(message.content) }}
                                                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        修改
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(message.id)}
                                                        disabled={busy}
                                                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        删除
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {composerOpen && (
                <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 p-4 shadow-2xl backdrop-blur animate-slide-up">
                    <div className="mx-auto max-w-5xl rounded-xl border border-border bg-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <MessageSquareText className="size-5" />
                            </div>
                            <div className="flex-1 space-y-3">
                                <textarea
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    maxLength={1000}
                                    rows={4}
                                    placeholder="写下想分享的学习想法、建议或问题..."
                                    className="w-full resize-none rounded-xl border border-border bg-input-background px-4 py-3 text-sm leading-6 text-foreground outline-none transition focus:ring-2 focus:ring-primary/30"
                                    autoFocus
                                />
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">{content.length}/1000</span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => { setComposerOpen(false); setContent('') }}
                                            className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                                        >
                                            取消
                                        </button>
                                        <button
                                            onClick={handleCreate}
                                            disabled={!content.trim() || submitting}
                                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                                        >
                                            {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                                            发布
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
