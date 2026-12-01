import type { MetadataRoute } from "next";
import { publicArtists, publicConcerts, publicSongs } from "@/lib/queries";
import { getSiteOrigin, isPreviewDeployment } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  if (!origin || isPreviewDeployment()) return [];

  const [artists, songs, concerts] = await Promise.all([publicArtists(), publicSongs(), publicConcerts()]);
  const listedArtistIds = new Set(songs.map(song => song.artistId));

  return [
    ...["/", "/songs", "/concerts/korea", "/concerts/japan"].map(path => ({ url: new URL(path, origin).href })),
    ...artists.filter(artist => listedArtistIds.has(artist.id)).map(artist => ({
      url: new URL("/songs?artist=" + encodeURIComponent(artist.id), origin).href,
    })),
    ...songs.map(song => ({
      url: new URL("/songs/" + song.id, origin).href,
      lastModified: song.updatedAt,
    })),
    ...concerts.map(concert => ({
      url: new URL("/concerts/" + concert.region + "/" + concert.id, origin).href,
      lastModified: concert.updatedAt,
    })),
  ];
}
