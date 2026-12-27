import pool from "../db/pool.js";
import { searchTMDB } from "../tmdb.js";
import {
  updateTaggedTorrentMetadata,
  markMetadataNotFound,
  markMetadataCheckFailed,
} from "../metadataUpdater.js";
import { delay } from "../delay.js";

export async function getPendingMovieOrShowNames() {
  const { rows } = await pool.query(`
SELECT
    id,
    movie_or_show_name,
    year,
    media_type
FROM tagged_torrent_items
WHERE metadata_status IN ('pending', 'not_found')
  AND (last_metadata_check IS NULL OR last_metadata_check <= NOW() - INTERVAL '10 minutes')
ORDER BY id
LIMIT 100;
`);

for (const row of rows) {
   console.log(`searching ${row.movie_or_show_name}`)
    let tmdb;
    try {
      tmdb = await searchTMDB({
        title: row.movie_or_show_name,
        year: row.year,
        mediaType: row.media_type
      });
    } catch (error) {
      await markMetadataCheckFailed(row.id);
      console.error(
        `TMDb unavailable for "${row.movie_or_show_name}"; leaving metadata status unchanged for a future retry:`,
        error.message
      );
      continue;
    }

if (!tmdb) {
    await markMetadataNotFound(row.id);
    await delay(1000,true);
    continue;
}


await updateTaggedTorrentMetadata(row.id, {
    tmdbId: tmdb.tmdbId,
    tvdbId: null,
    title:tmdb.title,
    originalTitle: tmdb.originalTitle,
    releaseDate:tmdb.releaseDate,
    originalLanguage:tmdb.originalLanguage,
    metadataStatus: "completed"
});
}

}
