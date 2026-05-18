import { Link } from 'react-router'
import {
    ArrowRight,
    BarChart3,
    BookOpen,
    Brain,
    CheckCircle2,
    CircleDot,
    FileSearch,
    Layers3,
    MessageSquareText,
    PenLine,
    RefreshCcw,
    Sparkles,
    Target,
    Users,
    Zap,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth'
import Logo from '@/components/Logo'

const learningFlow = [
    {
        icon: FileSearch,
        title: '知识收纳',
        desc: '资料、文档与试卷进入知识库后，自动解析结构、拆分重点，沉淀成可检索的个人智慧脑库。',
        tone: 'from-sky-500 to-cyan-400',
    },
    {
        icon: MessageSquareText,
        title: '知识追问',
        desc: '围绕自己的资料直接提问，答案基于知识片段生成，快速定位概念、原文和上下文。',
        tone: 'from-indigo-500 to-blue-500',
    },
    {
        icon: PenLine,
        title: '精准练习',
        desc: '结合学习画像与掌握情况生成题目，让训练围绕薄弱区域展开，减少无效刷题。',
        tone: 'from-violet-500 to-fuchsia-500',
    },
    {
        icon: RefreshCcw,
        title: '循环复盘',
        desc: '错题、薄弱点、画像与复习任务持续联动，把一次学习转化为长期能力。',
        tone: 'from-emerald-500 to-teal-400',
    },
]

const featureCards = [
    {
        icon: BookOpen,
        title: '个人知识库',
        desc: '统一管理学习资料，自动沉淀文档结构、重点内容和检索上下文。',
    },
    {
        icon: MessageSquareText,
        title: '知识库问答',
        desc: '围绕资料进行对话式检索，适合快速回看概念、定位原文和梳理脉络。',
    },
    {
        icon: Target,
        title: '智能出题',
        desc: '根据知识库、学习画像和目标范围生成测验，让练习贴合个人节奏。',
    },
    {
        icon: Layers3,
        title: '试卷模板',
        desc: '支持模板化组卷与试卷识别，把资料、真题和训练任务自然串联。',
    },
    {
        icon: BarChart3,
        title: '学习画像',
        desc: '记录正确率、知识点表现和趋势变化，让下一次学习更有方向。',
    },
    {
        icon: Users,
        title: '社群共学',
        desc: '学习圈、共享资料、挑战和排行榜共同激发持续练习的动力。',
    },
]

const highlights = [
    { label: '知识沉淀', value: '把零散资料整理成长期资产', type: 'library' },
    { label: '精准训练', value: '围绕薄弱点生成练习任务', type: 'target' },
    { label: '循环成长', value: '错题、画像、复盘持续联动', type: 'loop' },
]

function HighlightVisual({ type }: { type: string }) {
    if (type === 'library') {
        return (
            <div className="relative h-28 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#e0f7ff_0%,#eef2ff_48%,#f8f5ff_100%)] p-4 dark:bg-[linear-gradient(135deg,rgba(14,165,233,0.16),rgba(79,70,229,0.14),rgba(139,92,246,0.14))]">
                <div className="absolute right-4 top-4 size-10 rounded-full bg-white/70 shadow-sm dark:bg-white/10" />
                <div className="absolute left-5 top-5 h-16 w-24 rotate-[-7deg] rounded-xl bg-white/82 shadow-[0_12px_30px_rgba(15,23,42,0.08)] dark:bg-white/12" />
                <div className="absolute left-12 top-8 h-16 w-24 rotate-[5deg] rounded-xl bg-white/88 shadow-[0_16px_36px_rgba(79,70,229,0.12)] dark:bg-white/16" />
                <div className="absolute bottom-5 left-[4.5rem] h-2 w-28 rounded-full bg-cyan-400/70" />
                <div className="absolute bottom-10 left-16 h-2 w-20 rounded-full bg-indigo-400/70" />
                <BookOpen className="absolute bottom-5 right-6 size-8 text-indigo-500/80" />
            </div>
        )
    }

    if (type === 'target') {
        return (
            <div className="relative h-28 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#eef2ff_0%,#f3e8ff_52%,#ecfeff_100%)] p-4 dark:bg-[linear-gradient(135deg,rgba(79,70,229,0.16),rgba(168,85,247,0.14),rgba(14,165,233,0.12))]">
                <div className="absolute left-5 top-5 size-20 rounded-full bg-white/70 shadow-[0_12px_36px_rgba(79,70,229,0.12)] dark:bg-white/10" />
                <div className="absolute left-9 top-9 size-12 rounded-full bg-indigo-100 dark:bg-white/10" />
                <div className="absolute left-[3.25rem] top-[3.25rem] size-5 rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 shadow-lg shadow-indigo-500/25" />
                <div className="absolute right-5 top-6 space-y-2">
                    <div className="h-2 w-24 rounded-full bg-white/80 dark:bg-white/16" />
                    <div className="h-2 w-16 rounded-full bg-violet-300/80" />
                    <div className="h-2 w-20 rounded-full bg-cyan-300/80" />
                </div>
                <Target className="absolute bottom-4 right-6 size-8 text-violet-500/80" />
            </div>
        )
    }

    return (
        <div className="relative h-28 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#ecfeff_0%,#eef2ff_48%,#ecfdf5_100%)] p-4 dark:bg-[linear-gradient(135deg,rgba(20,184,166,0.15),rgba(79,70,229,0.12),rgba(34,197,94,0.12))]">
            <div className="absolute left-5 top-6 flex size-12 items-center justify-center rounded-2xl bg-white/76 shadow-[0_12px_32px_rgba(15,23,42,0.08)] dark:bg-white/12">
                <CheckCircle2 className="size-6 text-emerald-500" />
            </div>
            <div className="absolute left-[4.25rem] top-[3.2rem] h-1 w-20 rounded-full bg-gradient-to-r from-emerald-400 to-indigo-400" />
            <div className="absolute right-6 top-6 flex size-12 items-center justify-center rounded-2xl bg-white/76 shadow-[0_12px_32px_rgba(79,70,229,0.10)] dark:bg-white/12">
                <RefreshCcw className="size-6 text-indigo-500" />
            </div>
            <div className="absolute bottom-5 left-8 right-8 h-2 rounded-full bg-white/70 dark:bg-white/10" />
            <div className="absolute bottom-5 left-8 h-2 w-[68%] rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500" />
        </div>
    )
}

export default function IntroPage() {
    const token = useAuthStore(state => state.token)
    const entryPath = token ? '/dashboard' : '/login'

    return (
        <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f9fcff_0%,#f3f7ff_32%,#fbfaff_68%,#ffffff_100%)] text-slate-950 dark:bg-[linear-gradient(180deg,#080a12_0%,#0c1220_44%,#0b1020_100%)] dark:text-white">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(79,70,229,0.052)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.052)_1px,transparent_1px)] bg-[size:58px_58px]" />
            <section className="relative min-h-screen px-5 pb-16 pt-5 sm:px-6 lg:px-10">
                <div className="pointer-events-none absolute left-[-12rem] top-20 h-[28rem] w-[28rem] rounded-full bg-cyan-200/28 blur-3xl dark:bg-cyan-500/10" />
                <div className="pointer-events-none absolute right-[-12rem] top-56 h-[30rem] w-[30rem] rounded-full bg-violet-200/26 blur-3xl dark:bg-violet-500/10" />

                <div className="relative z-10 mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-7xl flex-col">
                    <nav className="flex items-center">
                        <Link to="/" className="flex items-center gap-3 rounded-xl outline-none transition focus-visible:ring-2 focus-visible:ring-indigo-500">
                            <Logo size={42} />
                            <div>
                                <p className="text-2xl font-semibold tracking-normal">灵脑</p>
                                <p className="text-xs text-slate-500 dark:text-white/55">智能知识学习平台</p>
                            </div>
                        </Link>
                    </nav>

                    <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                        <div className="intro-reveal inline-flex items-center gap-2 rounded-full bg-white/76 px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-[0_10px_35px_rgba(79,70,229,0.10)] backdrop-blur dark:bg-white/10 dark:text-cyan-100">
                            <Sparkles className="size-3.5" />
                            灵动思考，智慧存脑
                        </div>

                        <h1 className="intro-reveal mt-6 max-w-6xl text-[clamp(2.45rem,6vw,5.4rem)] font-semibold leading-[1.04] tracking-normal">
                            让知识在循环中生长
                        </h1>

                        <p className="intro-reveal mt-6 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg dark:text-white/68">
                            灵脑围绕知识收纳、知识追问、智能出题、学习画像和社群共学构成完整闭环，把零散资料转化为可练习、可复盘、可成长的个人智慧脑库。
                        </p>

                        <div className="intro-reveal mt-10 flex flex-wrap justify-center gap-3">
                            <Link
                                to={entryPath}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(79,70,229,0.28)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_rgba(79,70,229,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                立即体验
                                <ArrowRight className="size-4" />
                            </Link>
                            <a
                                href="#flow"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white/82 px-5 py-3 text-sm font-medium text-slate-900 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur transition duration-200 hover:text-indigo-600 hover:shadow-[0_16px_42px_rgba(79,70,229,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-white/10 dark:text-white dark:hover:text-cyan-200"
                            >
                                查看学习闭环
                                <CircleDot className="size-4" />
                            </a>
                        </div>

                        <div className="intro-reveal mt-12 grid w-full max-w-5xl gap-4 md:grid-cols-3">
                            {highlights.map(item => (
                                <div key={item.label} className="rounded-[1.75rem] bg-white/74 p-4 text-left shadow-[0_18px_55px_rgba(15,23,42,0.06)] backdrop-blur dark:bg-white/8">
                                    <HighlightVisual type={item.type} />
                                    <p className="mt-4 text-sm font-semibold">{item.label}</p>
                                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-white/55">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section id="flow" className="relative px-5 py-18 sm:px-6 lg:px-10">
                <div className="pointer-events-none absolute inset-x-0 -top-24 h-56 bg-gradient-to-b from-transparent via-cyan-50/35 to-transparent dark:via-cyan-500/5" />
                <div className="relative mx-auto max-w-7xl">
                    <div className="scroll-reveal mx-auto max-w-3xl text-center">
                        <p className="text-sm font-semibold text-indigo-600 dark:text-cyan-200">学习闭环</p>
                        <h2 className="mt-3 text-[clamp(2rem,4vw,3.7rem)] font-semibold leading-tight tracking-normal">
                            从资料到掌握，一次完成
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base dark:text-white/64">
                            灵脑把自然学习过程拆成可执行的四步：先收纳知识，再理解提问，随后练习检验，最后复盘巩固。
                        </p>
                    </div>

                    <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-4">
                        {learningFlow.map((item, index) => (
                            <article
                                key={item.title}
                                className="scroll-reveal group relative flex min-h-[310px] flex-col overflow-hidden rounded-[1.75rem] bg-white/78 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.07)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_85px_rgba(79,70,229,0.13)] dark:bg-white/8"
                                style={{ animationDelay: `${index * 60}ms` }}
                            >
                                <div className={`absolute inset-x-6 top-0 h-1 rounded-full bg-gradient-to-r ${item.tone}`} />
                                <div className="flex items-center justify-between">
                                    <div className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.tone} text-white shadow-lg shadow-indigo-500/15`}>
                                        <item.icon className="size-5" />
                                    </div>
                                    <span className="font-mono text-sm text-slate-400 dark:text-white/35">0{index + 1}</span>
                                </div>
                                <h3 className="mt-6 text-xl font-semibold">{item.title}</h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-white/58">{item.desc}</p>
                                <div className="mt-auto h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                    <div className={`h-full rounded-full bg-gradient-to-r ${item.tone} transition-all duration-500 group-hover:w-full`} style={{ width: `${(index + 1) * 24}%` }} />
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="relative -mt-6 px-5 pb-20 pt-24 sm:px-6 lg:px-10">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_12%,rgba(129,140,248,0.12),transparent_34%)]" />
                <div className="relative mx-auto max-w-7xl">
                    <div className="scroll-reveal mx-auto max-w-4xl text-center">
                        <p className="text-sm font-semibold text-indigo-600 dark:text-cyan-200">核心能力</p>
                        <h2 className="mt-3 text-[clamp(2rem,4vw,3.55rem)] font-semibold leading-tight tracking-normal">
                            让每次学习都留下可复用的上下文
                        </h2>
                        <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base dark:text-white/64">
                            灵脑不是简单的资料夹，也不是单次出题工具。它围绕知识库、练习、画像、圈子不断积累学习上下文，让下一次学习比上一次更准确。
                        </p>
                    </div>

                    <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {featureCards.map((feature, index) => (
                            <article
                                key={feature.title}
                                className="scroll-reveal rounded-[1.75rem] bg-white/80 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.065)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(79,70,229,0.12)] dark:bg-white/8"
                                style={{ animationDelay: `${index * 55}ms` }}
                            >
                                <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-white/10 dark:text-cyan-200">
                                    <feature.icon className="size-5" />
                                </div>
                                <h3 className="text-lg font-semibold">{feature.title}</h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-white/58">{feature.desc}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="relative px-5 py-20 sm:px-6 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#ffffff_0%,#eff8ff_48%,#f7f3ff_100%)] p-6 shadow-[0_28px_85px_rgba(79,70,229,0.12)] md:p-10 dark:bg-[linear-gradient(135deg,#101827_0%,#10152a_48%,#171025_100%)]">
                        <div className="mx-auto max-w-4xl text-center">
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/72 px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-sm dark:bg-white/10 dark:text-cyan-100">
                                <Brain className="size-3.5" />
                                面向持续成长的学习系统
                            </div>
                            <h2 className="mt-5 text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-tight tracking-normal">
                                把一次学习，变成长期能力
                            </h2>
                            <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base dark:text-white/64">
                                上传资料后，灵脑帮助你建立可追问的知识库；练习后，系统沉淀表现与薄弱点；复盘时，再把这些记录转化为新的练习目标。知识、题目、画像和圈子互相连接，形成越用越懂你的学习助手。
                            </p>

                            <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
                                {['资料可沉淀', '练习有方向', '复盘能循环'].map(text => (
                                    <div key={text} className="flex items-center justify-center gap-2 rounded-xl bg-white/72 px-3 py-2 text-sm text-slate-700 shadow-sm dark:bg-white/10 dark:text-white/75">
                                        <CheckCircle2 className="size-4 text-emerald-500" />
                                        {text}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 flex justify-center">
                                <img src="/lingnao_logo.png" alt="灵脑图标" className="w-full max-w-[260px] animate-lingnao-float drop-shadow-xl" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="px-5 pb-16 pt-8 sm:px-6 lg:px-10">
                <div className="mx-auto max-w-4xl px-6 py-10 text-center">
                    <p className="text-sm font-semibold text-indigo-600 dark:text-cyan-200">开始使用</p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-normal">让灵脑接住你的下一份知识</h2>
                    <Link
                        to={entryPath}
                        className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(79,70,229,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_rgba(79,70,229,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                        进入平台
                        <Zap className="size-4" />
                    </Link>
                </div>
            </section>
        </main>
    )
}
