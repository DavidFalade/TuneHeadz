import { SpotifyApi } from "@spotify/web-api-ts-sdk";

// No global caching to avoid authentication issues

async function getAccessToken() {
  // Always fetch fresh tokens from Replit Connectors to avoid cache issues
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  const connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=spotify',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const refreshToken = connectionSettings?.settings?.oauth?.credentials?.refresh_token;
  const accessToken = connectionSettings?.settings?.oauth?.credentials?.access_token;
  const clientId = connectionSettings?.settings?.oauth?.credentials?.client_id;
  const expiresIn = connectionSettings?.settings?.oauth?.credentials?.expires_in;

  if (!connectionSettings || !accessToken || !clientId || !refreshToken) {
    throw new Error('Spotify not connected');
  }

  // Always return consistent object shape
  return { accessToken, clientId, refreshToken, expiresIn };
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

// Get Spotify client for catalog data using Client Credentials (no user restrictions)
export async function getAppSpotifyClient() {
  try {
    // Get client credentials from Replit Connectors
    const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
    const xReplitToken = process.env.REPL_IDENTITY 
      ? 'repl ' + process.env.REPL_IDENTITY 
      : process.env.WEB_REPL_RENEWAL 
      ? 'depl ' + process.env.WEB_REPL_RENEWAL 
      : null;

    if (!xReplitToken) {
      throw new Error('X_REPLIT_TOKEN not found for repl/depl');
    }

    const connectionSettings = await fetch(
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=spotify',
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    ).then(res => res.json()).then(data => data.items?.[0]);

    const clientId = connectionSettings?.settings?.oauth?.credentials?.client_id;
    const clientSecret = connectionSettings?.settings?.client_secret || 
                        connectionSettings?.settings?.oauth?.credentials?.client_secret;

    if (!clientId || !clientSecret) {
      console.log('Missing Spotify client credentials for catalog access');
      // If client secret not available, fall back to user token method
      const { accessToken, refreshToken, expiresIn } = await getAccessToken();
      
      const spotify = SpotifyApi.withAccessToken(clientId, {
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: expiresIn || 3600,
        refresh_token: refreshToken,
      });
      
      return spotify;
    }

    // Use Client Credentials flow for catalog data (removes user restrictions)
    console.log('Using Client Credentials flow for Spotify catalog access');
    const spotify = SpotifyApi.withClientCredentials(clientId, clientSecret);
    return spotify;
    
  } catch (error) {
    console.log('Error creating Spotify client:', error.message);
    throw error;
  }
}

// Spotify catalog service functions
export async function getPopularAlbums(limit = 20) {
  try {
    const spotify = await getAppSpotifyClient();
    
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
    const spotify = await getAppSpotifyClient();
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
    const spotify = await getAppSpotifyClient();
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
    const spotify = await getAppSpotifyClient();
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