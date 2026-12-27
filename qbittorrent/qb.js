import axios from "axios";
import { wrapper } from "axios-cookiejar-support";
import { CookieJar } from "tough-cookie";
import dotenv from "dotenv";
dotenv.config();

const jar = new CookieJar();

export const qb = wrapper(axios.create({
  baseURL: process.env.QBITIP,
  timeout: 15000,
  jar,
  withCredentials: true
}));

export async function loginQB() {
  const response = await qb.post(
    "/api/v2/auth/login",
    new URLSearchParams({
      username: process.env.QBITUSER,
      password: process.env.QBITPASS
    })
  );

  if (String(response.data).trim() !== "Ok.") {
    throw new Error(`qBittorrent login failed: ${response.data}`);
  }

  console.log("Connected to qBittorrent.");
}


export async function getTorrentsByCurrentDateTag() {
  const today = new Date().toISOString().split("T")[0];

  return getTorrentsByTag(today);
}

export async function getTorrentsByTag(tag) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await qb.get("/api/v2/torrents/info", {
        params: { tag }
      });

      if (!Array.isArray(res.data)) {
        throw new Error("qBittorrent returned an invalid torrent list.");
      }

      return res.data;
    } catch (error) {
      console.error(
        `qBittorrent tag fetch failed for "${tag}" (attempt ${attempt}/${maxAttempts}):`,
        error.response?.data || error.message
      );

      if (attempt === maxAttempts) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
      await loginQB();
    }
  }

  return [];
}

export async function getpiratebayTorrentsByCurrentDateTag() {
  const today = new Date().toISOString().split("T")[0];
  
  console.log("Searching tag:", `piratebay.${today}`);

  const res = await qb.get("/api/v2/torrents/info", {
    params: { tag: `piratebay.${today}` }
  });

  return res.data;
}
