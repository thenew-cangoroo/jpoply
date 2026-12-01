import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConcertCard } from "@/components/cards";
import { queryValue, REGIONS } from "@/lib/format";
import { isRegion } from "@/lib/model";
import { artistIndex, publicArtists, publicConcerts, upcomingConcerts } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ region: string }>;
  searchParams: Promise<{ city?: string | string[]; month?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region } = await params;
  if (!isRegion(region)) return { title: "공연", robots: { index: false } };
  return pageMetadata({
    title: region === "korea" ? "일본 가수 내한 일정" : "일본 공연 일정",
    description: region === "korea"
      ? "일본 가수의 내한 공연 일정과 공연장, 선예매·일반예매 정보를 모아보세요."
      : "일본 가수의 현지 라이브와 콘서트를 도시와 월별로 찾아보세요. 공연 일정과 예매 정보를 확인할 수 있어요.",
    path: "/concerts/" + region,
  });
}

export default async function ConcertsPage({ params, searchParams }: Props) {
  const [{ region }, filters] = await Promise.all([params, searchParams]);
  if (!isRegion(region)) notFound();
  const [all, artists] = await Promise.all([publicConcerts(), publicArtists()]);
  const names = artistIndex(artists);
  const regionConcerts = upcomingConcerts(all).filter(concert => concert.region === region);
  const months = [...new Set(regionConcerts.map(concert => concert.date.slice(0, 7)))];
  const cities = [...new Set(regionConcerts.map(concert => concert.city))].sort((a, b) => a.localeCompare(b, "ko"));
  const city = queryValue(filters.city);
  const month = queryValue(filters.month);
  const filtered = regionConcerts.filter(concert => (!city || city === concert.city) && (!month || concert.date.startsWith(month)));

  return (
    <>
      <h1 className="page-title">{REGIONS[region]}</h1>
      <form className="filters" action={`/concerts/${region}`}>
        <select name="month" aria-label="공연 월" defaultValue={month}>
          <option value="">전체 월</option>
          {months.map(value => <option value={value} key={value}>{value.replace("-", ".")}</option>)}
        </select>
        <select name="city" aria-label="공연 도시" defaultValue={city}>
          <option value="">전체 도시</option>
          {cities.map(value => <option value={value} key={value}>{value}</option>)}
        </select>
        <button className="button secondary" type="submit">보기</button>
      </form>
      <div className="concert-grid">
        {filtered.map(concert => <ConcertCard key={concert.id} concert={concert} artist={names[concert.artistId]} />)}
      </div>
      {!filtered.length && <p className="empty-note">해당하는 공연 일정이 없어.</p>}
    </>
  );
}
