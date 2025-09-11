import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  getSpotifyAuthUrl, 
  exchangeSpotifyCode, 
  getSpotifyUserProfile,
  getSpotifyPlaylists,
  spotifyAuthMiddleware 
} from "./spotifyAuth";
import { insertRatingSchema, insertReviewSchema, insertCommentSchema, insertLikeSchema, insertFollowSchema, insertCapsuleSchema, insertCapsuleAlbumSchema, profileSetupSchema } from "@shared/schema";
import { 
  getUncachableSpotifyClient, 
  getAppSpotifyClient,
  getPopularAlbums, 
  getNewReleases, 
  searchSpotifyAlbums, 
  getSpotifyAlbumDetails 
} from "./spotify";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile setup route
  app.post('/api/auth/setup-profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = profileSetupSchema.parse(req.body);
      
      const updatedUser = await storage.updateUser(userId, {
        username: profileData.username,
        profileImageUrl: profileData.profileImageUrl,
        profileSetupComplete: true,
      });
      
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error setting up profile:", error);
      if (error.code === '23505' && error.constraint?.includes('username')) {
        res.status(400).json({ message: "Username is already taken" });
      } else {
        res.status(500).json({ message: "Failed to setup profile" });
      }
    }
  });

  // Album routes
  app.get('/api/albums', async (req, res) => {
    try {
      // Fetch popular albums from Spotify for all users (authenticated and unauthenticated)
      const albums = await getPopularAlbums(20);
      res.json(albums);
    } catch (error) {
      console.error("Error fetching albums:", error);
      res.status(500).json({ message: "Failed to fetch albums" });
    }
  });

  app.get('/api/albums/:id', async (req, res) => {
    try {
      // First try to get album details from Spotify
      const spotifyAlbum = await getSpotifyAlbumDetails(req.params.id);
      if (spotifyAlbum) {
        return res.json(spotifyAlbum);
      }
      
      // Fallback to local database if it's not a Spotify ID
      const album = await storage.getAlbumWithArtist(req.params.id);
      if (!album) {
        return res.status(404).json({ message: "Album not found" });
      }
      res.json(album);
    } catch (error) {
      console.error("Error fetching album:", error);
      res.status(500).json({ message: "Failed to fetch album" });
    }
  });

  app.get('/api/albums/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsByAlbum(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching album reviews:", error);
      res.status(500).json({ message: "Failed to fetch album reviews" });
    }
  });

  // Artist routes
  app.get('/api/artists', async (req, res) => {
    try {
      const artists = await storage.getAllArtists();
      res.json(artists);
    } catch (error) {
      console.error("Error fetching artists:", error);
      res.status(500).json({ message: "Failed to fetch artists" });
    }
  });

  app.get('/api/artists/:id', async (req, res) => {
    try {
      const artist = await storage.getArtist(req.params.id);
      if (!artist) {
        return res.status(404).json({ message: "Artist not found" });
      }
      res.json(artist);
    } catch (error) {
      console.error("Error fetching artist:", error);
      res.status(500).json({ message: "Failed to fetch artist" });
    }
  });

  app.get('/api/artists/:id/albums', async (req, res) => {
    try {
      const albums = await storage.getAlbumsByArtist(req.params.id);
      res.json(albums);
    } catch (error) {
      console.error("Error fetching artist albums:", error);
      res.status(500).json({ message: "Failed to fetch artist albums" });
    }
  });

  // Rating routes
  app.post('/api/ratings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ratingData = insertRatingSchema.parse({ ...req.body, userId });
      
      // Check if user already rated this item
      const existingRating = await storage.getRating(userId, ratingData.albumId || undefined, ratingData.songId || undefined);
      
      let rating;
      if (existingRating) {
        rating = await storage.updateRating(existingRating.id, ratingData.rating);
      } else {
        rating = await storage.createRating(ratingData);
      }
      
      res.json(rating);
    } catch (error) {
      console.error("Error creating/updating rating:", error);
      res.status(500).json({ message: "Failed to save rating" });
    }
  });

  app.get('/api/ratings/album/:albumId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rating = await storage.getRating(userId, req.params.albumId);
      res.json(rating);
    } catch (error) {
      console.error("Error fetching rating:", error);
      res.status(500).json({ message: "Failed to fetch rating" });
    }
  });

  // Review routes
  app.get('/api/reviews', async (req, res) => {
    try {
      const reviews = await storage.getAllReviewsWithDetails();
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.get('/api/reviews/following', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviews = await storage.getFollowingReviews(userId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching following reviews:", error);
      res.status(500).json({ message: "Failed to fetch following reviews" });
    }
  });

  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviewData = insertReviewSchema.parse({ ...req.body, userId });
      const review = await storage.createReview(reviewData);
      const reviewWithDetails = await storage.getReviewWithDetails(review.id);
      res.json(reviewWithDetails);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/reviews/:id', async (req, res) => {
    try {
      const review = await storage.getReviewWithDetails(req.params.id);
      if (!review) {
        return res.status(404).json({ message: "Review not found" });
      }
      res.json(review);
    } catch (error) {
      console.error("Error fetching review:", error);
      res.status(500).json({ message: "Failed to fetch review" });
    }
  });

  app.get('/api/reviews/:id/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByReview(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Comment routes
  app.post('/api/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertCommentSchema.parse({ ...req.body, userId });
      const comment = await storage.createComment(commentData);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Like routes
  app.post('/api/likes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const likeData = insertLikeSchema.parse({ ...req.body, userId });
      
      const isAlreadyLiked = await storage.isLiked(userId, likeData.reviewId || undefined, likeData.commentId || undefined);
      
      if (isAlreadyLiked) {
        await storage.deleteLike(userId, likeData.reviewId || undefined, likeData.commentId || undefined);
        res.json({ liked: false });
      } else {
        await storage.createLike(likeData);
        res.json({ liked: true });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  app.get('/api/likes/review/:reviewId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isLiked = await storage.isLiked(userId, req.params.reviewId);
      const count = await storage.getLikesCount(req.params.reviewId);
      res.json({ isLiked, count });
    } catch (error) {
      console.error("Error fetching like status:", error);
      res.status(500).json({ message: "Failed to fetch like status" });
    }
  });

  // Follow routes
  app.post('/api/follows', isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const { followingId } = req.body;
      
      const isAlreadyFollowing = await storage.isFollowing(followerId, followingId);
      
      if (isAlreadyFollowing) {
        await storage.deleteFollow(followerId, followingId);
        res.json({ following: false });
      } else {
        await storage.createFollow({ followerId, followingId });
        res.json({ following: true });
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
      res.status(500).json({ message: "Failed to toggle follow" });
    }
  });

  app.get('/api/users/:id/stats', async (req, res) => {
    try {
      const stats = await storage.getUserStats(req.params.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/users/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsByUser(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching user reviews:", error);
      res.status(500).json({ message: "Failed to fetch user reviews" });
    }
  });

  // Capsule routes
  app.get('/api/capsules/current', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const capsule = await storage.getCurrentMonthlyCapsule(userId);
      res.json(capsule);
    } catch (error) {
      console.error("Error fetching current capsule:", error);
      res.status(500).json({ message: "Failed to fetch current capsule" });
    }
  });

  app.post('/api/capsules', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const capsuleData = insertCapsuleSchema.parse({ ...req.body, userId });
      const capsule = await storage.createCapsule(capsuleData);
      res.json(capsule);
    } catch (error) {
      console.error("Error creating capsule:", error);
      res.status(500).json({ message: "Failed to create capsule" });
    }
  });

  app.post('/api/capsules/:id/albums', isAuthenticated, async (req: any, res) => {
    try {
      const { albumId } = req.body;
      const capsuleAlbumData = insertCapsuleAlbumSchema.parse({
        capsuleId: req.params.id,
        albumId,
      });
      const capsuleAlbum = await storage.addAlbumToCapsule(capsuleAlbumData);
      res.json(capsuleAlbum);
    } catch (error) {
      console.error("Error adding album to capsule:", error);
      res.status(500).json({ message: "Failed to add album to capsule" });
    }
  });

  app.delete('/api/capsules/:capsuleId/albums/:albumId', isAuthenticated, async (req, res) => {
    try {
      await storage.removeAlbumFromCapsule(req.params.capsuleId, req.params.albumId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing album from capsule:", error);
      res.status(500).json({ message: "Failed to remove album from capsule" });
    }
  });

  app.get('/api/users/:id/capsules', async (req, res) => {
    try {
      const capsules = await storage.getUserCapsules(req.params.id);
      res.json(capsules);
    } catch (error) {
      console.error("Error fetching user capsules:", error);
      res.status(500).json({ message: "Failed to fetch user capsules" });
    }
  });

  // Recommendation routes
  app.get('/api/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const recommendations = await storage.getRecommendedAlbums(userId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  app.get('/api/popular', async (req, res) => {
    try {
      // Fetch popular albums from Spotify
      const popular = await getPopularAlbums(20);
      res.json(popular);
    } catch (error) {
      console.error("Error fetching popular albums:", error);
      res.status(500).json({ message: "Failed to fetch popular albums" });
    }
  });

  // New Spotify-specific endpoints
  app.get('/api/spotify/new-releases', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const newReleases = await getNewReleases(limit);
      res.json(newReleases);
    } catch (error) {
      console.error("Error fetching new releases:", error);
      res.status(500).json({ message: "Failed to fetch new releases" });
    }
  });

  app.get('/api/spotify/search', async (req, res) => {
    try {
      const { q, limit } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      const searchLimit = parseInt(limit as string) || 20;
      const results = await searchSpotifyAlbums(q, searchLimit);
      res.json(results);
    } catch (error) {
      console.error("Error searching Spotify:", error);
      res.status(500).json({ message: "Failed to search Spotify" });
    }
  });

  // Search routes
  app.get('/api/search/albums', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      
      // Search both Spotify and local database
      const [spotifyResults, localResults] = await Promise.all([
        searchSpotifyAlbums(q, 20),
        storage.searchAlbums(q)
      ]);
      
      // Combine results, prioritizing Spotify
      const combined = [...spotifyResults, ...localResults];
      res.json(combined);
    } catch (error) {
      console.error("Error searching albums:", error);
      res.status(500).json({ message: "Failed to search albums" });
    }
  });

  app.get('/api/search/artists', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      const artists = await storage.searchArtists(q);
      res.json(artists);
    } catch (error) {
      console.error("Error searching artists:", error);
      res.status(500).json({ message: "Failed to search artists" });
    }
  });

  // Spotify Integration Routes
  app.get('/api/spotify/auth', spotifyAuthMiddleware, (req, res) => {
    try {
      // Use environment variable or construct redirect URI more reliably
      const baseUrl = process.env.REPLIT_DEV_DOMAIN 
        ? `https://${process.env.REPLIT_DEV_DOMAIN}` 
        : `${req.protocol}://${req.get('host')}`;
      const redirectUri = `${baseUrl}/api/spotify/callback`;
      
      console.log('Spotify redirect URI:', redirectUri); // Debug log
      const authUrl = getSpotifyAuthUrl(redirectUri);
      res.json({ authUrl });
    } catch (error) {
      console.error('Spotify auth error:', error);
      res.status(500).json({ message: 'Failed to generate Spotify auth URL' });
    }
  });

  app.get('/api/spotify/callback', spotifyAuthMiddleware, async (req, res) => {
    try {
      const { code, state } = req.query;
      if (!code) {
        return res.status(400).json({ message: 'Missing authorization code' });
      }

      // Use same logic as auth endpoint for consistency
      const baseUrl = process.env.REPLIT_DEV_DOMAIN 
        ? `https://${process.env.REPLIT_DEV_DOMAIN}` 
        : `${req.protocol}://${req.get('host')}`;
      const redirectUri = `${baseUrl}/api/spotify/callback`;
      const tokenData = await exchangeSpotifyCode(code as string, redirectUri);
      
      // Get user profile
      const profile = await getSpotifyUserProfile(tokenData.access_token);
      
      // Store tokens in session (in production, you'd want more secure storage)
      (req.session as any).spotifyTokens = {
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        expires_at: Date.now() + (tokenData.expires_in * 1000),
        profile: profile
      };

      res.redirect('/');
    } catch (error) {
      console.error('Spotify callback error:', error);
      res.status(500).json({ message: 'Failed to complete Spotify authentication' });
    }
  });

  app.get('/api/spotify/playlists', isAuthenticated, spotifyAuthMiddleware, async (req: any, res) => {
    try {
      const spotifyTokens = (req.session as any).spotifyTokens;
      if (!spotifyTokens) {
        return res.status(401).json({ message: 'Spotify not connected' });
      }

      const playlists = await getSpotifyPlaylists(spotifyTokens.access_token);
      res.json(playlists);
    } catch (error) {
      console.error('Spotify playlists error:', error);
      res.status(500).json({ message: 'Failed to fetch Spotify playlists' });
    }
  });

  app.get('/api/spotify/status', isAuthenticated, (req: any, res) => {
    const isConnected = !!(req.session as any).spotifyTokens;
    res.json({ 
      connected: isConnected,
      profile: isConnected ? (req.session as any).spotifyTokens.profile : null
    });
  });

  // Spotify albums route using the new integration
  app.get('/api/spotify/albums', isAuthenticated, async (req: any, res) => {
    try {
      const spotify = await getUncachableSpotifyClient();
      const newReleases = await spotify.browse.getNewReleases("US", 20);
      res.json(newReleases.albums.items);
    } catch (error) {
      console.error('Spotify albums error:', error);
      res.status(500).json({ message: 'Failed to fetch Spotify albums' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
