import Link from "next/link";
import { SongTile } from "@/components/cards";
import { ConcertShelf } from "@/components/concert-shelf";
import { SongSearch } from "@/components/search-form";
import {
  artistIndex,
  artistNames,
  publicArtists,
  publicConcerts,
  publicSongs,
  upcomingConcerts,
} from "@/lib/queries";
import { HeroThumbnail } from "@/components/hero-thumbnail";
import { getSiteOrigin, pageMetadata, siteName } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "J-POP 가사·발음·번역과 내한 일정",
  description: "제이플리에서 일본 노래의 라이브 영상, 일본어 가사, 한글 발음과 한국어 번역을 찾아보세요. 일본 가수 내한 일정도 확인할 수 있어요.",
  path: "/",
});

export default async function HomePage() {
  const [artists, songs, concerts] = await Promise.all([
    publicArtists(),
    publicSongs(),
    publicConcerts(),
  ]);
  const names = artistIndex(artists);
  const [featured, ...recent] = songs;
  const featuredVideoId = featured?.versions[0]?.youtubeId;
  const featuredArtists = [
    ...new Set(songs.map((song) => song.artistId)),
  ].slice(0, 5);
  const upcoming = upcomingConcerts(concerts);
  const origin = getSiteOrigin();
  const website = origin ? {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    alternateName: "JPOPPLY",
    url: new URL("/", origin).href,
    inLanguage: "ko",
  } : null;

  return (
    <>
      {website && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }}
        />
      )}
      <div className="home-intro">
        <h1>J-POP 라이브와 가사</h1>
        <p className="muted">일본 노래의 가사, 한글 발음, 한국어 번역과 내한 공연 일정을 찾아보세요.</p>
      </div>
      <SongSearch />
      {featured && (
        <section className="hero" aria-label="최근 업로드">
          <HeroThumbnail
            key={featuredVideoId}
            tone={featured.tone}
            videoId={featuredVideoId}
          />
          <div className="hero-copy">
            <p className="green small">최근 업로드</p>
            <h2 className="song-title">{featured.title}</h2>
            <p>{artistNames(names[featured.artistId])}</p>
            <Link className="button" href={`/songs/${featured.id}`}>
              영상과 가사 보기 →
            </Link>
          </div>
        </section>
      )}
      <section className="home-songs" aria-label="최근 추가한 곡">
        <div className="section-heading">
          <h2>최근 추가한 곡</h2>
          <Link className="text-link" href="/songs">
            노래 전체 →
          </Link>
        </div>
        <div className="song-grid">
          {recent.slice(0, 8).map((song) => (
            <SongTile key={song.id} song={song} artist={names[song.artistId]} />
          ))}
        </div>
        {!featured && <p className="empty-note">등록된 곡이 없어.</p>}
        {!!featuredArtists.length && (
          <div className="chips artist-shortcuts">
            <span className="muted small">가수별 보기</span>
            {featuredArtists.map((id) => (
              <Link key={id} className="chip" href={`/songs?artist=${id}`}>
                {artistNames(names[id]) || id}
              </Link>
            ))}
          </div>
        )}
      </section>
      <ConcertShelf concerts={upcoming} artists={names} />
    </>
  );
}
