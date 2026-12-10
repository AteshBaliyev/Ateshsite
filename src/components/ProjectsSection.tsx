'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Project } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { PAGE_DETAIL_LABELS, localizeRoute } from '@/lib/i18n/page-labels';
import { Trophy, ExternalLink, ArrowRight, ArrowLeft, Layers } from 'lucide-react';
import { GitHubIcon } from '@/components/Icons';

interface ProjectsSectionProps {
  projects: Project[];
  isStandalonePage?: boolean;
}

export default function ProjectsSection({ projects, isStandalonePage = false }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<string>('all');
  const { t, locale } = useLanguage();
  const labels = PAGE_DETAIL_LABELS[locale] || PAGE_DETAIL_LABELS.en;
  const projectsPageHref = localizeRoute(locale, '/layiheler');
  const homeHref = localizeRoute(locale, '/');

  const categories = [
    { id: 'all', label: t.projects.all },
    { id: 'robotics', label: t.projects.robotics },
    { id: 'social', label: t.projects.social },
    { id: 'ecommerce', label: t.projects.ecommerce },
    { id: 'agtech', label: t.projects.agtech },
  ];

  const filteredProjects = projects.filter((project) => {
    if (filter === 'all') return true;
    if (filter === 'robotics') return project.category.includes('Robotexnika') || project.title.includes('VEX') || project.tagline.includes('Robotexnika');
    if (filter === 'social') return project.category.includes('Sosial') || project.title.includes('Bondify');
    if (filter === 'ecommerce') return project.category.includes('E-ticarət') || project.title.includes('Mağaza');
    if (filter === 'agtech') return project.category.includes('Aqrotex') || project.title.includes('TransportTech') || project.title.includes('Fermerim');
    return true;
  });

  const displayedProjects = isStandalonePage
    ? filteredProjects
    : filteredProjects.slice(0, 2);

  return (
    <section id="layiheler" aria-label="Projects Section" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isStandalonePage && (
          <nav aria-label="Breadcrumb" className="mb-8">
            <Link
              href={homeHref}
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{labels.backToHome}</span>
            </Link>
          </nav>
        )}

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Layers className="w-3.5 h-3.5" />
              {t.projects.badge}
            </div>
            {isStandalonePage ? (
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
                {t.projects.title}
              </h1>
            ) : (
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                {t.projects.title}
              </h2>
            )}
            <p className="mt-2 text-slate-400 max-w-2xl text-sm sm:text-base">
              {t.projects.subtitle}
            </p>
          </div>

          {isStandalonePage ? (
            <div className="mt-2 md:mt-0 flex flex-wrap items-center gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setFilter(c.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    filter === c.id
                      ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                      : 'bg-[#0f121e] border border-amber-500/15 text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          ) : (
            <Link
              href={projectsPageHref}
              prefetch={true}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition shrink-0 self-start md:self-auto"
            >
              <span>{labels.allProjectsBtn} ({projects.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {displayedProjects.map((project) => {
            const detailHref = localizeRoute(locale, `/layiheler/${project.slug}`);
            return (
              <div
                key={project.id}
                className="card-luxury overflow-hidden flex flex-col justify-between group hover:border-amber-400/50 transition-all duration-300"
              >
                <div>
                  {/* Project Image banner */}
                  <Link href={detailHref} prefetch={true} className="relative h-52 sm:h-60 w-full bg-[#0a0d17] overflow-hidden block">
                    <Image
                      src={project.imageUrl || '/images/hero-bg.jpg'}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090b14] via-[#090b14]/40 to-transparent" />

                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#090b14]/90 border border-amber-500/30 text-amber-300 backdrop-blur-md">
                        {project.category}
                      </span>
                    </div>

                    {project.achievements && (
                      <div className="absolute top-4 right-4">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/90 text-black shadow-lg">
                          <Trophy className="w-3.5 h-3.5 text-black" />
                          <span>{project.achievements}</span>
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Content */}
                  <div className="p-5 sm:p-7 space-y-3.5">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-amber-300 transition">
                        <Link href={detailHref} prefetch={true}>
                          {project.title}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-sm text-amber-400/90 font-medium mt-1">
                        {project.tagline}
                      </p>
                    </div>

                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-3">
                      {project.description}
                    </p>

                    {isStandalonePage && project.metrics && project.metrics.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-800">
                        {project.metrics.map((m, idx) => (
                          <div key={idx} className="bg-[#0b0e1b] p-2.5 rounded-lg border border-amber-500/10">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                              {m.label}
                            </span>
                            <span className="text-sm font-bold text-amber-400">
                              {m.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(isStandalonePage ? project.techStack : project.techStack.slice(0, 3)).map((tech) => (
                        <span
                          key={tech}
                          className="text-xs px-2.5 py-1 rounded-md bg-[#0e111d] border border-slate-800 text-slate-300 font-mono"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action link */}
                <div className="p-5 sm:p-7 pt-0 flex items-center justify-between">
                  <Link
                    href={detailHref}
                    prefetch={true}
                    className="inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300 transition group/link"
                  >
                    <span>{t.projects.viewDetails}</span>
                    <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition" />
                  </Link>

                  <div className="flex items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-[#0e111d] text-slate-400 hover:text-white border border-slate-800 transition"
                        aria-label="GitHub Repository"
                      >
                        <GitHubIcon className="w-4 h-4" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-[#0e111d] text-slate-400 hover:text-amber-400 border border-slate-800 transition"
                        aria-label="Live Demo"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
