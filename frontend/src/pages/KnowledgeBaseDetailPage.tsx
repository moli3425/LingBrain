/**
 * Knowledge Base detail page — full-page view of a single KB.
 * Document KBs: centered max-w-5xl layout.
 */

import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAsync } from '@/hooks/useAsync'
import {
    ArrowLeft, Database, BookMarked, Upload, Trash2, Share2, Copy,
    Link2Off, FileText, Loader2, Globe,
    Hash, CalendarDays, FileStack, AlertCircle,
    ChevronRight, GlobeLock, Pencil, Check, Eye, Download, X,
} from 'lucide-react'
import { kbApi, type KnowledgeBase, type KBDocument, type KBDocumentContent } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { formatBeijingDate } from '@/lib/time'

type OriginalFilePreview = {
    filename: string
    url: string
    mimeType: string
}

const canPreviewOriginalFile = (mimeType: string, filename: string) => {
    const lowerName = filename.toLowerCase()
    return (
        mimeType.startsWith('image/') ||
        mimeType === 'application/pdf' ||
        mimeType.startsWith('text/') ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md')
    )
}


export default function KnowledgeBaseDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { user } = useAuthStore()

    const kbId = parseInt(id ?? '0')

    const { data: kb, loading, refetch: refetchKb } = useAsync<KnowledgeBase | null>(
        async () => {
            if (!kbId) return null
            try {
                return await kbApi.get(kbId)
            } catch {
                toast.error('知识库不存在或无权限')
                navigate('/knowledge')
                return null
            }
        },
        [kbId, navigate]
    )
    const { data: documents, loading: docsLoading, refetch: refetchDocs } = useAsync<KBDocument[]>(
        () => kb ? kbApi.listDocs(kb.id) : Promise.resolve([]),
        [kb?.id]
    )
    const [liveDocuments, setLiveDocuments] = useState<KBDocument[]>([])
    const docsArray = liveDocuments
    const hasProcessingDocs = docsArray.some((doc) => doc.status === 'processing')

    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [sharingCode, setSharingCode] = useState(false)
    const [revokingCode, setRevokingCode] = useState(false)
    const [publishingPlaza, setPublishingPlaza] = useState(false)
    const [deletingKb, setDeletingKb] = useState(false)
    const [editingName, setEditingName] = useState(false)
    const [editName, setEditName] = useState('')
    const [renamingKb, setRenamingKb] = useState(false)
    const [previewDoc, setPreviewDoc] = useState<KBDocumentContent | null>(null)
    const [originalFilePreview, setOriginalFilePreview] = useState<OriginalFilePreview | null>(null)
    const [previewLoadingId, setPreviewLoadingId] = useState<number | null>(null)
    const [openingDocId, setOpeningDocId] = useState<number | null>(null)

    const isOwner = kb != null && user != null && kb.owner_id === user.id

    useEffect(() => {
        if (kb && !editingName) setEditName(kb.name)
    }, [kb, editingName])

    useEffect(() => {
        setLiveDocuments(documents ?? [])
    }, [documents])

    useEffect(() => {
        if (!kb || !hasProcessingDocs) return
        const timer = window.setInterval(() => {
            kbApi.listDocs(kb.id)
                .then(setLiveDocuments)
                .catch(() => {})
        }, 3000)
        return () => window.clearInterval(timer)
    }, [kb, hasProcessingDocs])

    useEffect(() => {
        return () => {
            if (originalFilePreview) URL.revokeObjectURL(originalFilePreview.url)
        }
    }, [originalFilePreview])

    const handleUpload = async (files: FileList) => {
        if (!kb) return
        setUploading(true)
        let success = 0
        for (const file of Array.from(files)) {
            try {
                await kbApi.uploadDoc(kb.id, file)
                toast.success(`${file.name} 上传成功，正在解析...`)
                success++
            } catch (err: unknown) {
                toast.error(`上传 ${file.name} 失败: ${err instanceof Error ? err.message : '未知错误'}`)
            }
        }
        if (success > 0) { await refetchKb(); refetchDocs() }
        setUploading(false)
    }

    const handleDeleteDoc = async (docId: number) => {
        if (!kb) return
        try {
            await kbApi.deleteDoc(kb.id, docId)
            toast.success('文档已删除')
            refetchDocs(); refetchKb()
        } catch { toast.error('删除失败') }
    }

    const handleGenerateShareCode = async () => {
        if (!kb) return
        setSharingCode(true)
        try {
            const updated = await kbApi.generateShareCode(kb.id)
            refetchKb()
            if (updated.share_code) {
                await navigator.clipboard.writeText(updated.share_code)
                toast.success(`分享码已生成并复制: ${updated.share_code}`)
            }
        } catch { toast.error('生成分享码失败') }
        finally { setSharingCode(false) }
    }

    const handleRevokeShareCode = async () => {
        if (!kb || !confirm('确定吊销分享码？已分享的链接将失效。')) return
        setRevokingCode(true)
        try {
            await kbApi.revokeShareCode(kb.id)
            refetchKb()
            toast.success('分享码已吊销')
        } catch { toast.error('吊销失败') }
        finally { setRevokingCode(false) }
    }

    const handlePublishToPlaza = async () => {
        if (!kb) return
        setPublishingPlaza(true)
        try {
            await kbApi.publishToPlaza(kb.id)
            refetchKb()
            toast.success('已发布到知识广场')
        } catch { toast.error('发布失败') }
        finally { setPublishingPlaza(false) }
    }

    const handleUnpublishFromPlaza = async () => {
        if (!kb || !confirm('确定从广场撤下此知识库？')) return
        setPublishingPlaza(true)
        try {
            await kbApi.unpublishFromPlaza(kb.id)
            refetchKb()
            toast.success('已从广场撤下')
        } catch { toast.error('撤下失败') }
        finally { setPublishingPlaza(false) }
    }

    const handleRenameKb = async () => {
        if (!kb) return
        const nextName = editName.trim()
        if (!nextName) {
            toast.error('请输入知识库名称')
            return
        }
        if (nextName === kb.name) {
            setEditingName(false)
            return
        }
        setRenamingKb(true)
        try {
            await kbApi.update(kb.id, { name: nextName })
            await refetchKb()
            setEditingName(false)
            toast.success('知识库名称已修改')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '修改名称失败')
        } finally {
            setRenamingKb(false)
        }
    }

    const handleViewDoc = async (doc: KBDocument) => {
        if (!kb) return
        setPreviewLoadingId(doc.id)
        try {
            const content = await kbApi.getDocContent(kb.id, doc.id)
            setPreviewDoc(content)
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '查看文档失败')
        } finally {
            setPreviewLoadingId(null)
        }
    }

    const handlePreviewOriginalFile = async (doc: KBDocument) => {
        if (!kb) return
        setOpeningDocId(doc.id)
        try {
            const blob = await kbApi.downloadDoc(kb.id, doc.id)
            const url = URL.createObjectURL(blob)
            setOriginalFilePreview((current) => {
                if (current) URL.revokeObjectURL(current.url)
                return {
                    filename: doc.original_filename,
                    url,
                    mimeType: blob.type || 'application/octet-stream',
                }
            })
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '打开原文件失败')
        } finally {
            setOpeningDocId(null)
        }
    }

    const closeOriginalFilePreview = () => {
        setOriginalFilePreview((current) => {
            if (current) URL.revokeObjectURL(current.url)
            return null
        })
    }

    const handleDownloadOriginalFile = async () => {
        if (!originalFilePreview) return
        try {
            const response = await fetch(originalFilePreview.url)
            const blob = await response.blob()
            const downloadUrl = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = downloadUrl
            link.download = originalFilePreview.filename
            link.rel = 'noopener noreferrer'
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60_000)
            toast.success('已开始下载原文件')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : '下载原文件失败')
        }
    }

    const handleDeleteKb = async () => {
        if (!kb || !confirm('确定删除此知识库？所有文档和数据将一并删除，此操作不可撤销。')) return
        setDeletingKb(true)
        try {
            await kbApi.delete(kb.id)
            toast.success('知识库已删除')
            navigate('/knowledge')
        } catch { toast.error('删除失败'); setDeletingKb(false) }
    }

    const fileTypeColor = (type: string) => ({ PDF: 'text-red-500 bg-red-500/10', WORD: 'text-blue-500 bg-blue-500/10', PPT: 'text-orange-500 bg-orange-500/10', MARKDOWN: 'text-purple-500 bg-purple-500/10', TXT: 'text-gray-500 bg-gray-500/10' })[type] ?? 'text-gray-500 bg-gray-500/10'

    const statusBadge = (status: string) => {
        if (status === 'ready' || status === 'completed') return <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600">就绪</span>
        if (status === 'processing') return <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600"><Loader2 className="size-3 animate-spin" />处理中</span>
        if (status === 'error') return <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-600"><AlertCircle className="size-3" />失败</span>
        return <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{status}</span>
    }

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="size-8 animate-spin text-primary" /></div>
    if (!kb) return null

    return (
        <div className="min-h-full bg-background animate-fade-in">
            {/* Breadcrumb */}
            <div className="border-b border-border bg-card/50 px-6 py-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <button onClick={() => navigate('/knowledge')} className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                        <ArrowLeft className="size-3.5" />知识库
                    </button>
                    <ChevronRight className="size-3.5" />
                    <span className="text-foreground font-medium truncate max-w-xs">{kb.name}</span>
                </div>
            </div>

            <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
                {/* KB Header Card */}
                <div className="rounded-xl border border-border bg-card p-6">
                    <div className="flex items-start gap-5">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15">
                            {isOwner
                                ? <Database className="size-7 text-indigo-600" />
                                : <BookMarked className="size-7 text-cyan-600" />
                            }
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                {editingName ? (
                                    <div className="flex min-w-0 flex-1 items-center gap-2">
                                        <input
                                            value={editName}
                                            onChange={e => setEditName(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') void handleRenameKb()
                                                if (e.key === 'Escape') {
                                                    setEditingName(false)
                                                    setEditName(kb.name)
                                                }
                                            }}
                                            className="min-w-[220px] max-w-md flex-1 rounded-lg border border-border bg-input-background px-3 py-2 text-xl font-medium text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                                            autoFocus
                                        />
                                        <button
                                            onClick={handleRenameKb}
                                            disabled={!editName.trim() || renamingKb}
                                            className="flex size-9 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
                                            title="保存名称"
                                        >
                                            {renamingKb ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                                        </button>
                                        <button
                                            onClick={() => { setEditingName(false); setEditName(kb.name) }}
                                            className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                        >
                                            取消
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h1 className="text-xl font-medium text-foreground">{kb.name}</h1>
                                        {isOwner && (
                                            <button
                                                onClick={() => { setEditName(kb.name); setEditingName(true) }}
                                                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                                title="修改知识库名称"
                                            >
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                    </>
                                )}
                                {!isOwner && <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-600 border border-cyan-500/20">已获取</span>}
                            </div>
                            {kb.description && <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{kb.description}</p>}
                            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1.5"><FileStack className="size-3.5" />{kb.document_count} 个文档</span>
                                <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{formatBeijingDate(kb.created_at)}</span>
                            </div>
                        </div>
                        {isOwner && (
                            <button onClick={handleDeleteKb} disabled={deletingKb} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50 shrink-0">
                                {deletingKb ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}删除
                            </button>
                        )}
                    </div>

                    {/* Share code — owner only */}
                    {isOwner && (
                        <div className="mt-5 border-t border-border pt-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-foreground">分享码</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">生成分享码后，他人可通过此码获取此知识库</p>
                                </div>
                                {kb.share_code ? (
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2">
                                            <Hash className="size-3.5 text-muted-foreground" />
                                            <span className="font-mono text-sm font-medium text-foreground tracking-widest">{kb.share_code}</span>
                                        </div>
                                        <button onClick={async () => { await navigator.clipboard.writeText(kb.share_code!); toast.success('分享码已复制') }} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent">
                                            <Copy className="size-3.5" />复制
                                        </button>
                                        <button onClick={() => kb.shared_to_plaza_at ? toast.error('请先从广场撤下再吊销分享码') : handleRevokeShareCode()} disabled={revokingCode} title={kb.shared_to_plaza_at ? '请先从广场撤下' : undefined} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50">
                                            {revokingCode ? <Loader2 className="size-3.5 animate-spin" /> : <Link2Off className="size-3.5" />}吊销
                                        </button>
                                    </div>
                                ) : (
                                    <button onClick={handleGenerateShareCode} disabled={sharingCode} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50">
                                        {sharingCode ? <Loader2 className="size-4 animate-spin" /> : <Share2 className="size-4" />}生成分享码
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Plaza publish — owner only */}
                    {isOwner && (
                        <div className="mt-5 border-t border-border pt-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-foreground">发布到广场</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {kb.shared_to_plaza_at
                                            ? `已于 ${formatBeijingDate(kb.shared_to_plaza_at)} 发布，任何人均可在广场浏览并获取`
                                            : '发布后将出现在知识广场，供所有用户浏览获取'}
                                    </p>
                                </div>
                                {kb.shared_to_plaza_at ? (
                                    <button
                                        onClick={handleUnpublishFromPlaza}
                                        disabled={publishingPlaza}
                                        className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50"
                                    >
                                        {publishingPlaza ? <Loader2 className="size-3.5 animate-spin" /> : <GlobeLock className="size-3.5" />}从广场撤下
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => !kb.share_code ? toast.error('请先生成分享码再发布到广场') : handlePublishToPlaza()}
                                        disabled={publishingPlaza}
                                        title={!kb.share_code ? '请先生成分享码' : undefined}
                                        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {publishingPlaza ? <Loader2 className="size-4 animate-spin" /> : <Globe className="size-4" />}发布到广场
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Upload zone — owner only */}
                {isOwner && (
                    <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-medium text-foreground">上传文档</h2>
                        </div>
                        <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.doc,.pptx,.ppt,.md,.txt" className="hidden" onChange={e => e.target.files && handleUpload(e.target.files)} />
                        <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="group flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border py-7 text-muted-foreground transition-all hover:border-primary/40 hover:text-primary disabled:opacity-50">
                            {uploading ? (
                                <><Loader2 className="size-5 animate-spin" /><span className="text-sm">上传中...</span></>
                            ) : (
                                <>
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-muted group-hover:bg-primary/10 transition-colors">
                                        <Upload className="size-5" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-medium">点击或拖拽文件到此处上传</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">支持 PDF、Word、PPT、Markdown、TXT</p>
                                    </div>
                                </>
                            )}
                        </button>
                    </div>
                )}

                {/* Content list */}
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    {docsArray.length > 0 && (
                        <div className="grid grid-cols-[auto_1fr_100px_80px_120px_40px] items-center gap-4 border-b border-border bg-muted/20 px-6 py-2 text-xs font-medium text-muted-foreground">
                            <span className="w-8" /><span>文件名</span><span>状态</span><span>分块</span><span>上传时间</span><span />
                        </div>
                    )}

                    {docsLoading ? (
                        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 animate-spin text-primary" /></div>
                    ) : docsArray.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted"><FileText className="size-7 text-muted-foreground" /></div>
                            <p className="text-sm font-medium text-foreground">暂无文档</p>
                            <p className="mt-1 text-xs text-muted-foreground">{isOwner ? '点击上方上传文档开始使用' : '知识库暂无文档'}</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {docsArray.map(doc => (
                                <div key={doc.id} className="grid grid-cols-[auto_1fr_100px_80px_120px_120px] items-center gap-x-4 gap-y-2 px-6 py-3.5 hover:bg-muted/20 transition-colors">
                                    <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${fileTypeColor(doc.file_type)}`}><FileText className="size-4" /></div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-foreground">{doc.original_filename}</p>
                                        <p className="text-[11px] text-muted-foreground mt-0.5">{doc.file_type}</p>
                                    </div>
                                    <div>{statusBadge(doc.status)}</div>
                                    <div className="text-sm text-muted-foreground">{doc.chunk_count > 0 ? `${doc.chunk_count} 块` : '—'}</div>
                                    <div className="text-xs text-muted-foreground">{formatBeijingDate(doc.created_at)}</div>
                                    <div className="flex items-center justify-end gap-1">
                                        <button
                                            onClick={() => handleViewDoc(doc)}
                                            disabled={previewLoadingId === doc.id}
                                            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                                            title="查看文档内容"
                                        >
                                            {previewLoadingId === doc.id ? <Loader2 className="size-3.5 animate-spin" /> : <Eye className="size-3.5" />}
                                        </button>
                                        <button
                                            onClick={() => handlePreviewOriginalFile(doc)}
                                            disabled={openingDocId === doc.id}
                                            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                                            title="打开原文件"
                                        >
                                            {openingDocId === doc.id ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                                        </button>
                                        {isOwner && (
                                            <button onClick={() => handleDeleteDoc(doc.id)} className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive" title="删除文档">
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    {doc.status === 'error' && doc.error_message && (
                                        <div className="col-span-6 ml-12 rounded-lg bg-red-500/5 px-3 py-2 text-xs leading-relaxed text-red-600">
                                            失败原因：{doc.error_message}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {originalFilePreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 animate-fade-in">
                    <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-card shadow-2xl">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div className="min-w-0">
                                <h3 className="truncate text-base font-medium text-foreground">{originalFilePreview.filename}</h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">原文件预览</p>
                            </div>
                            <button
                                onClick={closeOriginalFilePreview}
                                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <div className="min-h-[60vh] overflow-hidden bg-background">
                            {canPreviewOriginalFile(originalFilePreview.mimeType, originalFilePreview.filename) ? (
                                <iframe
                                    src={originalFilePreview.url}
                                    title={originalFilePreview.filename}
                                    className="h-[70vh] w-full border-0 bg-white"
                                />
                            ) : (
                                <div className="flex h-[60vh] flex-col items-center justify-center px-6 text-center">
                                    <FileText className="mb-4 size-12 text-muted-foreground/60" />
                                    <p className="text-sm font-medium text-foreground">此类文件需要用本机应用查看</p>
                                    <p className="mt-2 max-w-md text-xs leading-6 text-muted-foreground">
                                        PPT、Word 等格式通常无法直接在浏览器内完整预览，可以先下载原文件后打开查看。
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handleDownloadOriginalFile}
                                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                                    >
                                        <Download className="size-4" />
                                        下载原文件
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {previewDoc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 animate-fade-in">
                    <div className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-card shadow-2xl">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div className="min-w-0">
                                <h3 className="truncate text-base font-medium text-foreground">{previewDoc.original_filename}</h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {previewDoc.file_type} · {previewDoc.chunk_count} 个知识片段
                                </p>
                            </div>
                            <button
                                onClick={() => setPreviewDoc(null)}
                                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-5">
                            {previewDoc.content ? (
                                <pre className="whitespace-pre-wrap break-words text-sm leading-7 text-foreground font-sans">
                                    {previewDoc.content}
                                </pre>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <FileText className="mb-3 size-10 text-muted-foreground/50" />
                                    <p className="text-sm font-medium text-foreground">暂无可预览文本</p>
                                    <p className="mt-1 text-xs text-muted-foreground">可尝试打开原文件查看完整内容</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
