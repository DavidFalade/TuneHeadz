import { SpotifyApi } from "@spotify/web-api-ts-sdk";

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=spotify',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);
   const refreshToken =
    connectionSettings?.settings?.oauth?.credentials?.refresh_token;
  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;
const clientId = connectionSettings?.settings?.oauth?.credentials?.client_id;
  const expiresIn = connectionSettings.settings?.oauth?.credentials?.expires_in;
  if (!connectionSettings || (!accessToken || !clientId || !refreshToken)) {
    throw new Error('Spotify not connected');
  }
  return {accessToken, clientId, refreshToken, expiresIn};
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableSpotifyClient() {
  const {accessToken, clientId, refreshToken, expiresIn} = await getAccessToken();

  const spotify = SpotifyApi.withAccessToken(clientId, {
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: expiresIn || 3600,
    refresh_token: refreshToken,
  });

  return spotify;
}

// Spotify catalog service functions
export async function getPopularAlbums(limit = 20) {
  try {
    const spotify = await getUncachableSpotifyClient();
    
    // Get featured playlists to find popular albums
    const featuredPlaylists = await spotify.browse.getFeaturedPlaylists("US", limit);
    const albums = new Map();
    
    // Extract albums from featured playlists
    for (const playlist of featuredPlaylists.playlists.items.slice(0, 5)) {
      try {
        const tracks = await spotify.playlists.getPlaylistItems(playlist.id, "US", undefined, 50);
        
        for (const item of tracks.items) {
          if (item.track && 'album' in item.track) {
            const album = item.track.album;
            if (album && !albums.has(album.id)) {
              albums.set(album.id, {
                id: album.id,
                title: album.name,
                imageUrl: album.images?.[0]?.url || null,
                releaseDate: album.release_date,
                artist: {
                  id: album.artists[0]?.id || '',
                  name: album.artists[0]?.name || 'Unknown Artist'
                },
                spotifyUrl: album.external_urls?.spotify
              });
              
              if (albums.size >= limit) break;
            }
          }
        }
        if (albums.size >= limit) break;
      } catch (playlistError) {
        console.warn('Error fetching playlist tracks:', playlistError);
        continue;
      }
    }
    
    return Array.from(albums.values()).slice(0, limit);
  } catch (error) {
    console.error('Error fetching popular albums:', error);
    return [];
  }
}

export async function getNewReleases(limit = 20) {
  try {
    const spotify = await getUncachableSpotifyClient();
    const newReleases = await spotify.browse.getNewReleases("US", limit);
    
    return newReleases.albums.items.map(album => ({
      id: album.id,
      title: album.name,
      imageUrl: album.images?.[0]?.url || null,
      releaseDate: album.release_date,
      artist: {
        id: album.artists[0]?.id || '',
        name: album.artists[0]?.name || 'Unknown Artist'
      },
      spotifyUrl: album.external_urls?.spotify
    }));
  } catch (error) {
    console.error('Error fetching new releases:', error);
    return [];
  }
}

export async function searchSpotifyAlbums(query: string, limit = 20) {
  try {
    const spotify = await getUncachableSpotifyClient();
    const searchResults = await spotify.search(query, ['album'], 'US', limit);
    
    return searchResults.albums.items.map(album => ({
      id: album.id,
      title: album.name,
      imageUrl: album.images?.[0]?.url || null,
      releaseDate: album.release_date,
      artist: {
        id: album.artists[0]?.id || '',
        name: album.artists[0]?.name || 'Unknown Artist'
      },
      spotifyUrl: album.external_urls?.spotify
    }));
  } catch (error) {
    console.error('Error searching Spotify albums:', error);
    return [];
  }
}

export async function getSpotifyAlbumDetails(albumId: string) {
  try {
    const spotify = await getUncachableSpotifyClient();
    const album = await spotify.albums.get(albumId);
    
    return {
      id: album.id,
      title: album.name,
      imageUrl: album.images?.[0]?.url || null,
      releaseDate: album.release_date,
      artist: {
        id: album.artists[0]?.id || '',
        name: album.artists[0]?.name || 'Unknown Artist'
      },
      spotifyUrl: album.external_urls?.spotify,
      tracks: album.tracks.items.map(track => ({
        id: track.id,
        name: track.name,
        trackNumber: track.track_number,
        duration: track.duration_ms
      }))
    };
  } catch (error) {
    console.error('Error fetching Spotify album details:', error);
    return null;
  }
}