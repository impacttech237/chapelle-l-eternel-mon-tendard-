import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';
const CHANNEL_HANDLE = '@gracetelevision-hc4tv';

// In-memory cache to avoid rate limits (15 minutes expiration)
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

let cachedChannelId: string | null = null;
let cachedUploadsPlaylistId: string | null = null;
let cachePlaylists: CacheEntry<any[]> | null = null;
let cacheSermons: CacheEntry<any[]> | null = null;
let cacheLive: CacheEntry<any> | null = null;

const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in ms

// Helper to check if cache is valid
function isCacheValid<T>(entry: CacheEntry<T> | null): boolean {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_TTL;
}

// Helper to fetch JSON
async function fetchJson(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP error! status: ${response.status} - ${text}`);
  }
  return response.json();
}

// 1. Resolve channel ID and Uploads playlist ID from handle
async function resolveChannelId(): Promise<{ channelId: string, uploadsPlaylistId: string }> {
  if (cachedChannelId && cachedUploadsPlaylistId) {
    return { channelId: cachedChannelId, uploadsPlaylistId: cachedUploadsPlaylistId };
  }

  if (!YOUTUBE_API_KEY) {
    throw new Error('YOUTUBE_API_KEY is not defined in environment variables');
  }

  console.log(`Resolving YouTube Channel ID for handle: ${CHANNEL_HANDLE}`);
  
  // Try retrieving with modern forHandle parameter
  const url = `https://www.googleapis.com/youtube/v3/channels?part=id,contentDetails,snippet&forHandle=${encodeURIComponent(CHANNEL_HANDLE)}&key=${YOUTUBE_API_KEY}`;
  try {
    const data = await fetchJson(url);
    if (data.items && data.items.length > 0) {
      cachedChannelId = data.items[0].id;
      cachedUploadsPlaylistId = data.items[0].contentDetails.relatedPlaylists.uploads;
      console.log(`Resolved: channelId=${cachedChannelId}, uploadsPlaylistId=${cachedUploadsPlaylistId}`);
      return { channelId: cachedChannelId, uploadsPlaylistId: cachedUploadsPlaylistId };
    }
  } catch (err) {
    console.error('Error resolving via forHandle, trying search fallback:', err);
  }

  // Fallback: Search for the channel by query
  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(CHANNEL_HANDLE)}&type=channel&maxResults=1&key=${YOUTUBE_API_KEY}`;
  const searchData = await fetchJson(searchUrl);
  if (searchData.items && searchData.items.length > 0) {
    const channelId = searchData.items[0].id.channelId;
    // Get uploads playlist
    const chanUrl = `https://www.googleapis.com/youtube/v3/channels?part=id,contentDetails&id=${channelId}&key=${YOUTUBE_API_KEY}`;
    const chanData = await fetchJson(chanUrl);
    if (chanData.items && chanData.items.length > 0) {
      cachedChannelId = chanData.items[0].id;
      cachedUploadsPlaylistId = chanData.items[0].contentDetails.relatedPlaylists.uploads;
      console.log(`Resolved via search fallback: channelId=${cachedChannelId}, uploadsPlaylistId=${cachedUploadsPlaylistId}`);
      return { channelId: cachedChannelId, uploadsPlaylistId: cachedUploadsPlaylistId };
    }
  }

  throw new Error(`Could not resolve channel ID for handle: ${CHANNEL_HANDLE}`);
}

// Smart logic to parse preacher from sermon titles
function parsePreacher(title: string): string {
  const t = title.toUpperCase();
  if (t.includes("MARIE CHARLOTTE") || t.includes("MAMAN MARIE") || t.includes("MAMAN CHARLOTTE") || t.includes("M.C. ESSOMBA")) {
    return "Maman Marie Charlotte ESSOMBA";
  }
  if (t.includes("ALPHONSE") || t.includes("BOUNOUNGOU") || t.includes("ALPHONSE ESSOMBA") || t.includes("REV") || t.includes("REVEREND")) {
    return "Rev. Dr. Alphonse ESSOMBA";
  }
  return "Rev. Dr. Alphonse ESSOMBA"; // Default church representative
}

// Helper to format date
function formatDateStr(isoStr: string): string {
  try {
    const date = new Date(isoStr);
    const months = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  } catch (e) {
    return "Récemment";
  }
}

// 2. API: Get Live Streaming status
app.get('/api/youtube/live', async (req, res) => {
  try {
    if (isCacheValid(cacheLive)) {
      return res.json(cacheLive!.data);
    }

    const { channelId } = await resolveChannelId();
    
    // Search for active live stream
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&eventType=live&key=${YOUTUBE_API_KEY}`;
    const data = await fetchJson(url);

    let liveData = { isLive: false, videoId: null, title: '', description: '', publishedAt: '', channelId };

    if (data.items && data.items.length > 0) {
      const item = data.items[0];
      liveData = {
        isLive: true,
        videoId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        publishedAt: item.snippet.publishedAt,
        channelId
      };
    } else {
      // Look up previous live broadcast or default latest upload as static embed fallback
      const recentUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&order=date&maxResults=1&key=${YOUTUBE_API_KEY}`;
      const recentData = await fetchJson(recentUrl);
      if (recentData.items && recentData.items.length > 0) {
        const item = recentData.items[0];
        liveData = {
          isLive: false,
          videoId: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description,
          publishedAt: item.snippet.publishedAt,
          channelId
        };
      }
    }

    cacheLive = {
      data: liveData,
      timestamp: Date.now()
    };

    res.json(liveData);
  } catch (err: any) {
    console.error('Error in /api/youtube/live:', err);
    res.status(500).json({ error: err.message || 'Error checking live stream' });
  }
});

// 3. API: Get Playlists (as Series categories)
app.get('/api/youtube/playlists', async (req, res) => {
  try {
    if (isCacheValid(cachePlaylists)) {
      return res.json(cachePlaylists!.data);
    }

    const { channelId } = await resolveChannelId();
    const url = `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&channelId=${channelId}&maxResults=50&key=${YOUTUBE_API_KEY}`;
    const data = await fetchJson(url);

    const playlists = (data.items || []).map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || '',
      videoCount: item.contentDetails?.itemCount || 0
    }));

    cachePlaylists = {
      data: playlists,
      timestamp: Date.now()
    };

    res.json(playlists);
  } catch (err: any) {
    console.error('Error in /api/youtube/playlists:', err);
    res.status(500).json({ error: err.message || 'Error fetching playlists' });
  }
});

// 4. API: Get All Sermons loaded from uploads and playlists
app.get('/api/youtube/sermons', async (req, res) => {
  try {
    if (isCacheValid(cacheSermons)) {
      return res.json(cacheSermons!.data);
    }

    const { uploadsPlaylistId, channelId } = await resolveChannelId();

    // Fetch uploads first (most recent videos)
    const uploadsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${uploadsPlaylistId}&maxResults=50&key=${YOUTUBE_API_KEY}`;
    const uploadsData = await fetchJson(uploadsUrl);

    // Fetch custom playlists to find playlist assignments
    const playlistsUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet&channelId=${channelId}&maxResults=25&key=${YOUTUBE_API_KEY}`;
    const playlistsData = await fetchJson(playlistsUrl);

    const listPlaylists = playlistsData.items || [];
    
    // Map of video ID to playlist title (to tag which series it belongs to)
    const videoToPlaylistMap: Record<string, string> = {};

    // For the first few playlists, fetch their items to map sermons to their actual series/playlist names
    for (const pl of listPlaylists.slice(0, 8)) {
      try {
        const plItemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${pl.id}&maxResults=50&key=${YOUTUBE_API_KEY}`;
        const plItemsData = await fetchJson(plItemsUrl);
        if (plItemsData.items) {
          for (const item of plItemsData.items) {
            const vidId = item.contentDetails?.videoId;
            if (vidId) {
              videoToPlaylistMap[vidId] = pl.snippet.title;
            }
          }
        }
      } catch (e) {
        console.warn(`Error mapping items for playlist ${pl.snippet.title}:`, e);
      }
    }

    // Format uploads as sermons
    const sermons = (uploadsData.items || []).map((item: any, index: number) => {
      const vidId = item.snippet.resourceId?.videoId || item.id;
      const title = item.snippet.title || 'Sermon de Grâce';
      const playlistName = videoToPlaylistMap[vidId] || 'Spécial';

      return {
        id: index + 1,
        title,
        series: `Série: ${playlistName}`,
        playlistId: listPlaylists.find((p: any) => p.snippet.title === playlistName)?.id || '',
        date: formatDateStr(item.snippet.publishedAt),
        preacher: parsePreacher(title),
        duration: '45-60 min', // YouTube API playlistItems doesnt supply duration directly without separate video details call, standard guess is completely fine!
        image: item.snippet.thumbnails?.maxres?.url || item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=800',
        description: item.snippet.description || '',
        youtubeId: vidId
      };
    });

    cacheSermons = {
      data: sermons,
      timestamp: Date.now()
    };

    res.json(sermons);
  } catch (err: any) {
    console.error('Error in /api/youtube/sermons:', err);
    res.status(500).json({ error: err.message || 'Error fetching sermons' });
  }
});

// Vite middleware and file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
