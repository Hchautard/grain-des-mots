import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import PostList from "@/components/PostList";
import Filters from "@/components/Filters";
import { ArrowLeft } from "@/components/Icons";
import { getAllTags, getPostsByTag, GROUP_LABELS, type TagGroup } from "@/lib/posts";
import s from "../../../../pages.module.css";

type Params = { group: string; value: string };

export function generateStaticParams(): Params[] {
  return getAllTags().map((t) => ({ group: t.group, value: t.value }));
}

function findTag(group: string, value: string) {
  return getAllTags().find((t) => t.group === group && t.value === value);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { group, value } = await params;
  const tag = findTag(group, value);
  return { title: tag ? `${tag.label} · le blog` : "Le blog" };
}

export default async function TagPage({ params }: { params: Promise<Params> }) {
  const { group, value } = await params;
  const tag = findTag(group, value);
  if (!tag) notFound();
  const posts = getPostsByTag(tag.group, tag.value);
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <Link href="/blog/" className={`link-quiet ${s.back}`}>
          <ArrowLeft />
          Le blog des Amis
        </Link>
        <header className={s.head}>
          <h1>{tag.label}</h1>
          <p className={s.count}>
            {GROUP_LABELS[tag.group as TagGroup]} · {posts.length} {posts.length > 1 ? "billets" : "billet"}
          </p>
        </header>
        <div className={s.layout}>
          <PostList posts={posts} />
          <Filters current={{ group: tag.group, value: tag.value }} />
        </div>
      </main>
    </>
  );
}
