import { useEffect, useState, useCallback } from 'react'
import { adminApi, type AdminUser } from '@/lib/api'
import { toast } from 'sonner'
import { Search, Shield, Crown, CheckCircle2, XCircle, Users, ChevronLeft, ChevronRight, Trash2, RotateCcw } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'
import { formatBeijingDate, formatBeijingDateTime } from '@/lib/time'

const PAGE_SIZE = 20

export function AdminUsersTab() {
    const { user: currentUser } = useAuthStore()
    const [users, setUsers] = useState<AdminUser[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [submittedSearch, setSubmittedSearch] = useState('')
    const [view, setView] = useState<'active' | 'deleted'>('active')

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

    const loadUsers = useCallback(async (q: string, p: number) => {
        try {
            setLoading(true)
            const offset = (p - 1) * PAGE_SIZE
            const data = await adminApi.listUsers(q || undefined, PAGE_SIZE, offset, {
                deletedOnly: view === 'deleted',
            })
            setUsers(data.items)
            setTotal(data.total)
        } catch {
            toast.error('加载用户失败')
        } finally {
            setLoading(false)
        }
    }, [view])

    useEffect(() => { loadUsers(submittedSearch, page) }, [submittedSearch, page, view, loadUsers])

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        setPage(1)
        setSubmittedSearch(search)
    }

    const toggleActive = async (user: AdminUser) => {
        if (user.deleted_at) return
        if (!window.confirm(`确定要${user.is_active ? '封禁' : '解封'}用户 ${user.username} 吗？`)) return
        try {
            await adminApi.updateUser(user.id, { is_active: !user.is_active })
            toast.success('状态已更新')
            loadUsers(submittedSearch, page)
        } catch {
            toast.error('更新失败')
        }
    }

    const toggleAdmin = async (user: AdminUser) => {
        if (user.deleted_at) return
        if (!currentUser?.is_superadmin) {
            toast.error('只有超级管理员可以修改管理员权限')
            return
        }
        if (user.is_superadmin) {
            toast.error('无法直接修改超级管理员的权限')
            return
        }
        if (!window.confirm(`确定要${user.is_admin ? '撤销' : '授予'} ${user.username} 的管理员权限吗？`)) return
        try {
            await adminApi.updateUser(user.id, { is_admin: !user.is_admin })
            toast.success('权限已更新')
            loadUsers(submittedSearch, page)
        } catch {
            toast.error('更新权限失败')
        }
    }

    const toggleSuperAdmin = async (user: AdminUser) => {
        if (user.deleted_at) return
        if (!currentUser?.is_superadmin) {
            toast.error('只有超级管理员可以执行此操作')
            return
        }
        if (!window.confirm(`超级管理员拥有最高权限，确定要${user.is_superadmin ? '撤销' : '授予'} ${user.username} 超级管理员权限吗？`)) return
        try {
            await adminApi.updateUser(user.id, { is_superadmin: !user.is_superadmin })
            toast.success('超级管理员权限已更新')
            loadUsers(submittedSearch, page)
        } catch {
            toast.error('更新超级管理员失败')
        }
    }

    const handleDeleteUser = async (user: AdminUser) => {
        if (!currentUser?.is_superadmin) {
            toast.error('只有超级管理员可以删除用户')
            return
        }
        if (!window.confirm(`确定删除用户 ${user.username} 吗？账号将被禁用并保留 30 天，期间可恢复。`)) return
        try {
            await adminApi.deleteUser(user.id)
            toast.success('用户已移入待清理列表')
            loadUsers(submittedSearch, page)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : '删除用户失败')
        }
    }

    const handleRestoreUser = async (user: AdminUser) => {
        if (!window.confirm(`确定恢复用户 ${user.username} 吗？`)) return
        try {
            await adminApi.restoreUser(user.id)
            toast.success('用户已恢复')
            loadUsers(submittedSearch, page)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : '恢复失败')
        }
    }

    const handlePurgeUser = async (user: AdminUser) => {
        if (!window.confirm(`确定彻底删除用户 ${user.username} 吗？相关知识库、试卷、问答、圈子、通知和画像数据都会从数据库删除，无法恢复。`)) return
        try {
            await adminApi.purgeUser(user.id)
            toast.success('用户及相关数据已彻底删除')
            loadUsers(submittedSearch, page)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : '彻底删除失败')
        }
    }

    return (
        <div className="animate-fade-in p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
                        <Users className="size-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-base font-medium text-foreground">用户管理</h2>
                        <p className="text-xs text-muted-foreground">
                            共 {total} 位用户 · 管理账号状态、权限与删除保留
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="inline-flex rounded-lg border border-border bg-muted/20 p-1">
                        <button
                            type="button"
                            onClick={() => { setPage(1); setView('active') }}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${view === 'active' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            正常用户
                        </button>
                        <button
                            type="button"
                            onClick={() => { setPage(1); setView('deleted') }}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${view === 'deleted' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            待清理
                        </button>
                    </div>
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="搜索用户名或邮箱..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-64 rounded-lg border border-border bg-transparent py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60"
                        />
                    </form>
                </div>
            </div>

            {/* Table Card */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-muted/30 text-muted-foreground border-b border-border">
                            <tr>
                                <th className="px-6 py-3 font-medium text-xs uppercase tracking-wider">用户</th>
                                <th className="px-6 py-3 font-medium text-xs uppercase tracking-wider">状态</th>
                                <th className="px-6 py-3 font-medium text-xs uppercase tracking-wider">角色</th>
                                <th className="px-6 py-3 font-medium text-xs uppercase tracking-wider">注册时间</th>
                                <th className="px-6 py-3 font-medium text-xs uppercase tracking-wider text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading && users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                            <span className="text-xs">加载中...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">未找到用户</td>
                                </tr>
                            ) : (
                                users.map(u => (
                                    <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-3.5">
                                            <div className="font-medium text-foreground flex items-center gap-1.5">
                                                {u.username}
                                                {u.is_superadmin && <Crown className="size-3 text-amber-500" />}
                                            </div>
                                            <div className="text-muted-foreground text-xs mt-0.5">{u.email}</div>
                                            {u.deleted_at && (
                                                <div className="mt-1 text-[11px] text-rose-600">
                                                    删除于 {formatBeijingDateTime(u.deleted_at)}，保留至 {u.delete_after ? formatBeijingDate(u.delete_after) : '-'}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${u.deleted_at ? 'text-rose-600' : u.is_active ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {u.deleted_at ? <Trash2 className="size-3" /> : u.is_active ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                                                {u.deleted_at ? '待清理' : u.is_active ? '正常' : '封禁'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            {u.is_superadmin ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                                                    <Crown className="size-3" /> 超管
                                                </span>
                                            ) : u.is_admin ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                                    <Shield className="size-3" /> 管理员
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">普通用户</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-3.5 text-muted-foreground text-xs">
                                            {u.created_at ? formatBeijingDate(u.created_at) : '-'}
                                        </td>
                                        <td className="px-6 py-3.5 text-right space-x-2">
                                            {currentUser?.id !== u.id && !u.deleted_at && (
                                                <>
                                                    <button
                                                        onClick={() => toggleActive(u)}
                                                        className={`text-xs font-medium px-2 py-1 rounded transition-colors ${u.is_active ? 'text-rose-600 hover:bg-rose-500/10' : 'text-emerald-600 hover:bg-emerald-500/10'}`}
                                                    >
                                                        {u.is_active ? '封禁' : '解封'}
                                                    </button>
                                                    {currentUser?.is_superadmin && !u.is_superadmin && (
                                                        <button
                                                            onClick={() => toggleAdmin(u)}
                                                            className="text-xs font-medium px-2 py-1 rounded text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-400 transition-colors"
                                                        >
                                                            {u.is_admin ? '撤销管理' : '设为管理'}
                                                        </button>
                                                    )}
                                                    {currentUser?.is_superadmin && (
                                                        <button
                                                            onClick={() => toggleSuperAdmin(u)}
                                                            className="text-xs font-medium px-2 py-1 rounded text-amber-600 hover:bg-amber-500/10 dark:text-amber-400 transition-colors"
                                                            title="超级管理员"
                                                        >
                                                            <Crown className="size-3.5" />
                                                        </button>
                                                    )}
                                                    {currentUser?.is_superadmin && !u.is_superadmin && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u)}
                                                            className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded text-rose-600 hover:bg-rose-500/10 transition-colors"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                            删除
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                            {currentUser?.id !== u.id && u.deleted_at && currentUser?.is_superadmin && (
                                                <>
                                                    <button
                                                        onClick={() => handleRestoreUser(u)}
                                                        className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                                                    >
                                                        <RotateCcw className="size-3.5" />
                                                        恢复
                                                    </button>
                                                    <button
                                                        onClick={() => handlePurgeUser(u)}
                                                        className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded text-rose-600 hover:bg-rose-500/10 transition-colors"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        彻底删除
                                                    </button>
                                                </>
                                            )}
                                            {currentUser?.id === u.id && (
                                                <span className="text-xs text-muted-foreground font-medium">当前账号</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-border px-6 py-3">
                        <p className="text-xs text-muted-foreground">
                            第 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} 条，共 {total} 条
                        </p>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page <= 1}
                                className="inline-flex items-center justify-center size-8 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            >
                                <ChevronLeft className="size-4" />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                                .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                                    if (idx > 0 && p - (arr[idx - 1]) > 1) acc.push('...')
                                    acc.push(p)
                                    return acc
                                }, [])
                                .map((item, idx) =>
                                    item === '...' ? (
                                        <span key={`dot-${idx}`} className="px-1 text-xs text-muted-foreground">...</span>
                                    ) : (
                                        <button
                                            key={item}
                                            onClick={() => setPage(item)}
                                            className={`inline-flex items-center justify-center size-8 rounded-lg text-xs font-medium transition-colors ${
                                                page === item
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    )
                                )}
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages}
                                className="inline-flex items-center justify-center size-8 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
