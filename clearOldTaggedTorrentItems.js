import pool from "./db/pool.js";

export async function clearOldTaggedTorrentItems() {
  try {
    const result = await pool.query(`
      DELETE FROM tagged_torrent_items
      WHERE metadata_status = 'completed'
        AND rrr_status IN ('added', 'already_exists')
        AND created_at < NOW() - INTERVAL '5 days'
    `);

    console.log(
      `Deleted ${result.rowCount} completed tagged torrent items with rrr_status added or already_exists older than 5 days.`
    );
  } catch (err) {
    console.error("Failed to clear old tagged torrent items:", err);
  }
}
