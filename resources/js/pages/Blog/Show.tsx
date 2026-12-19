import { Head, Link } from '@inertiajs/react';
import { Calendar, Eye, ArrowLeft, ArrowRight, Clock, Share2, Check, List } from "lucide-react";
import React, { useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Footer from "@/components/Footer";
import Image from "@/components/Image";
import Navbar from "@/components/Navbar";
import type { TArticle } from "@/types";

interface BlogShowProps {
    blog: TArticle;
    relatedBlogs?: TArticle[];
    prevBlog?: Pick<TArticle, 'id' | 'title' | 'slug'> | null;
    nextBlog?: Pick<TArticle, 'id' | 'title' | 'slug'> | null;
}

function slugifyHeading(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
}

export default function Show({ blog, relatedBlogs = [], prevBlog = null, nextBlog = null }: BlogShowProps) {
    const { t, i18n } = useTranslation();
    const [copied, setCopied] = useState(false);

    const getLocalized = (field: any) => {
        if (typeof field === 'object' && field !== null && !Array.isArray(field)) {
            const currentLang = i18n.language?.startsWith('id') ? 'id' : 'en';

            return field[currentLang] || field['id'] || '';
        }

        return field || '';
    };

    const contentLocalized = getLocalized(blog.content);
    const titleLocalized = getLocalized(blog.title);

    // Estimate reading time
    const wordsPerMinute = 200;
    const wordCount = contentLocalized ? contentLocalized.split(/\s+/).length : 0;
    const readingTime = Math.ceil(wordCount / wordsPerMinute);

    const canonicalUrl = typeof window !== 'undefined'
        ? window.location.href
        : `https://ilhamhattamanggala.my.id/blog/${blog.slug}`;

    const headings = useMemo(() => {
        if (!contentLocalized) {
return [];
}

        const lines = contentLocalized.split('\n');
        const items: { level: number; text: string; id: string }[] = [];

        for (const line of lines) {
            const match = line.match(/^(#{2,3})\s+(.+)$/);

            if (match) {
                const text = match[2].replace(/[*_`]/g, '').trim();
                items.push({
                    level: match[1].length,
                    text,
                    id: slugifyHeading(text),
                });
            }
        }

        return items;
    }, [contentLocalized]);

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(canonicalUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard errors
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-white">
            <Head title={`${titleLocalized} | Blog Ilham Hatta Manggala`} />
            <Navbar />

            <main className="flex-grow pt-32 pb-24">
                <article className="max-w-4xl mx-auto px-6">
                    {/* Back Button */}
                    <Link 
                        href="/#blog" 
                        className="inline-flex items-center gap-2 text-primary font-medium mb-8 hover:gap-3 transition-all"
                    >
                        <ArrowLeft size={20} />
                        {t('blog.back_home')}
                    </Link>

                    {/* Header */}
                    <header className="mb-12">
                        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-slate-900 dark:text-white">
                            {titleLocalized}
                        </h1>
                        
                        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-gray-400">
                            <div className="flex items-center gap-2">
                                <Calendar size={18} className="text-primary" />
                                <span suppressHydrationWarning>{blog.published_at ? new Date(blog.published_at).toLocaleDateString(i18n.language?.startsWith('id') ? 'id-ID' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Draft'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={18} className="text-primary" />
                                <span>{t('blog.reading_time', { count: readingTime })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Eye size={18} className="text-primary" />
                                <span>{t('blog.views_count', { count: blog.views })}</span>
                            </div>
                        </div>
                    </header>

                    {/* Featured Image */}
                    {blog.featured_image && (
                        <div className="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden mb-12 shadow-2xl border border-black/10 dark:border-white/10">
                            <Image
                                src={blog.featured_image}
                                alt={titleLocalized}
                                fill
                                className="object-cover"
                            />
                        </div>
                    )}

                    {/* Table of Contents */}
                    {headings.length >= 2 && (
                        <nav aria-label="Table of contents" className="mb-10 p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10">
                            <div className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wider text-slate-700 dark:text-gray-300 mb-3">
                                <List size={16} className="text-primary" />
                                <span>Daftar Isi</span>
                            </div>
                            <ul className="space-y-1.5 text-sm">
                                {headings.map((h, idx) => (
                                    <li key={`${h.id}-${idx}`} className={h.level === 3 ? 'pl-4' : ''}>
                                        <a href={`#${h.id}`} className="text-slate-600 dark:text-gray-400 hover:text-primary transition-colors">
                                            {h.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}

                    {/* Content */}
                    <div className="max-w-none text-slate-700 dark:text-gray-300">
                        <ReactMarkdown 
                            remarkPlugins={[remarkGfm]}
                            components={{
                                h1: ({ ...props }) => <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mt-10 mb-6 border-b border-black/10 dark:border-white/10 pb-3 leading-tight tracking-tight" {...props} />,
                                h2: ({ children, ...props }) => {
                                    const id = slugifyHeading(String(children ?? ''));

                                    return <h2 id={id} className="scroll-mt-28 text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mt-8 mb-4 leading-tight tracking-tight flex items-center gap-3 border-l-4 border-primary pl-4" {...props}>{children}</h2>;
                                },
                                h3: ({ children, ...props }) => {
                                    const id = slugifyHeading(String(children ?? ''));

                                    return <h3 id={id} className="scroll-mt-28 text-xl md:text-2xl font-bold text-slate-900 dark:text-white mt-6 mb-3 leading-tight" {...props}>{children}</h3>;
                                },
                                p: ({ ...props }) => <p className="text-slate-700 dark:text-gray-300 leading-relaxed text-base md:text-lg mb-6 text-justify" {...props} />,
                                ul: ({ ...props }) => <ul className="list-disc list-inside text-slate-700 dark:text-gray-300 mb-6 pl-4 space-y-2.5" {...props} />,
                                ol: ({ ...props }) => <ol className="list-decimal list-inside text-slate-700 dark:text-gray-300 mb-6 pl-4 space-y-2.5" {...props} />,
                                li: ({ ...props }) => <li className="text-slate-700 dark:text-gray-300 text-base md:text-lg leading-relaxed pl-1" {...props} />,
                                strong: ({ ...props }) => <strong className="text-primary font-bold" {...props} />,
                                code: ({ ...props }) => <code className="bg-slate-200 dark:bg-white/10 px-2 py-0.5 rounded text-sm text-secondary font-mono border border-black/5 dark:border-white/5" {...props} />,
                                pre: ({ ...props }) => <pre className="bg-slate-900 dark:bg-[#0d1117] border border-slate-800 dark:border-white/10 rounded-2xl p-5 my-6 overflow-x-auto text-slate-100 dark:text-gray-200 font-mono leading-relaxed shadow-xl" {...props} />,
                                blockquote: ({ ...props }) => <blockquote className="border-l-4 border-primary bg-slate-100 dark:bg-white/5 px-5 py-4 rounded-r-2xl italic my-6 text-slate-700 dark:text-gray-300 text-lg" {...props} />,
                                a: ({ ...props }) => <a className="text-primary hover:underline hover:text-secondary font-semibold transition-colors duration-200" {...props} />,
                                hr: ({ ...props }) => <hr className="border-black/10 dark:border-white/10 my-10" {...props} />,
                                table: ({ ...props }) => (
                                    <div className="my-8 overflow-x-auto rounded-2xl border border-black/10 dark:border-white/10">
                                        <table className="w-full text-left border-collapse text-sm md:text-base" {...props} />
                                    </div>
                                ),
                                thead: ({ ...props }) => <thead className="bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white" {...props} />,
                                tr: ({ ...props }) => <tr className="border-b border-black/10 dark:border-white/10 last:border-b-0" {...props} />,
                                th: ({ ...props }) => <th className="px-4 py-3 font-semibold" {...props} />,
                                td: ({ ...props }) => <td className="px-4 py-3 text-slate-700 dark:text-gray-300" {...props} />,
                            }}
                        >
                            {contentLocalized || ''}
                        </ReactMarkdown>
                    </div>

                    {/* Share Article */}
                    <div className="mt-12 pt-8 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-gray-300">
                            <Share2 size={18} className="text-primary" />
                            <span>Bagikan artikel ini:</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={`https://wa.me/?text=${encodeURIComponent(`${titleLocalized} - ${canonicalUrl}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200/70 dark:bg-white/10 hover:bg-primary hover:text-white transition-colors"
                            >
                                WhatsApp
                            </a>
                            <a
                                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200/70 dark:bg-white/10 hover:bg-primary hover:text-white transition-colors"
                            >
                                LinkedIn
                            </a>
                            <a
                                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(titleLocalized)}&url=${encodeURIComponent(canonicalUrl)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200/70 dark:bg-white/10 hover:bg-primary hover:text-white transition-colors"
                            >
                                X / Twitter
                            </a>
                            <button
                                type="button"
                                onClick={handleCopyLink}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200/70 dark:bg-white/10 hover:bg-primary hover:text-white transition-colors cursor-pointer"
                            >
                                {copied ? <Check size={14} /> : null}
                                {copied ? 'Tersalin' : 'Salin Link'}
                            </button>
                        </div>
                    </div>

                    {/* Previous / Next Navigation */}
                    {(prevBlog || nextBlog) && (
                        <nav aria-label="Article navigation" className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {prevBlog ? (
                                <Link
                                    href={`/blog/${prevBlog.slug}`}
                                    className="p-4 rounded-2xl border border-black/10 dark:border-white/10 hover:border-primary/50 transition-colors"
                                >
                                    <span className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1 mb-1">
                                        <ArrowLeft size={14} /> Artikel Sebelumnya
                                    </span>
                                    <span className="font-semibold text-sm line-clamp-1">{getLocalized(prevBlog.title)}</span>
                                </Link>
                            ) : <div />}
                            {nextBlog ? (
                                <Link
                                    href={`/blog/${nextBlog.slug}`}
                                    className="p-4 rounded-2xl border border-black/10 dark:border-white/10 hover:border-primary/50 transition-colors text-right"
                                >
                                    <span className="text-xs text-slate-500 dark:text-gray-400 inline-flex items-center gap-1 mb-1">
                                        Artikel Berikutnya <ArrowRight size={14} />
                                    </span>
                                    <span className="block font-semibold text-sm line-clamp-1">{getLocalized(nextBlog.title)}</span>
                                </Link>
                            ) : <div />}
                        </nav>
                    )}

                    {/* Related Posts */}
                    {relatedBlogs.length > 0 && (
                        <section className="mt-14 pt-10 border-t border-black/10 dark:border-white/10">
                            <h2 className="text-xl font-bold mb-6">Artikel Terkait</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {relatedBlogs.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/blog/${item.slug}`}
                                        className="group p-4 rounded-2xl border border-black/10 dark:border-white/10 hover:border-primary/50 transition-colors bg-white dark:bg-white/[0.02]"
                                    >
                                        <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
                                            {getLocalized(item.title)}
                                        </h3>
                                        <p className="text-xs text-slate-600 dark:text-gray-400 line-clamp-2">
                                            {getLocalized(item.excerpt)}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </article>
            </main>

            <Footer />
        </div>
    );
}
