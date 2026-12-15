import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import PostList from "@/components/PostList";
import Filters from "@/components/Filters";
import { getAllPosts } from "@/lib/posts";
import { BASE_PATH, FEED_PATH } from "@/lib/site";
import { Feed } from "@/components/Icons";
import s from "../pages.module.css";

export const metadata: Metadata = {
  title: "Le blog des Amis",
  description: "Coups de cœur du comité de lectrices et rencontres au Grain des Mots.",
};

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <header className={s.head}>
          <h1>Le blog des Amis</h1>
          <p className={s.lead}>
            Les coups de cœur du comité de lectrices et les annonces de rencontres, réunis avec la librairie.
            Chaque genre, pays et éditeur a désormais sa page.
          </p>
          {/* Fichier statique, pas une page : un lien simple, préfixé à la main sur GitHub Pages. */}
          <a className={`link-quiet ${s.feed}`} href={`${BASE_PATH}${FEED_PATH}`} type="application/rss+xml">
            <Feed />
            Suivre le blog dans un lecteur de flux (RSS)
          </a>
        </header>
        <div className={s.layout}>
          <PostList posts={posts} />
          <Filters />
        </div>
      </main>
    </>
  );
}
