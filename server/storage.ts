import {
  users,
  artists,
  albums,
  songs,
  ratings,
  reviews,
  comments,
  likes,
  follows,
  capsules,
  capsuleAlbums,
  type User,
  type UpsertUser,
  type Artist,
  type InsertArtist,
  type Album,
  type InsertAlbum,
  type Song,
  type InsertSong,
  type Rating,
  type InsertRating,
  type Review,
  type InsertReview,
  type Comment,
  type InsertComment,
  type Like,
  type InsertLike,
  type Follow,
  type InsertFollow,
  type Capsule,
  type InsertCapsule,
  type CapsuleAlbum,
  type InsertCapsuleAlbum,
  type AlbumWithArtist,
  type ReviewWithDetails,
  type UserStats,
  type CapsuleWithAlbums,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<Pick<User, 'username' | 'profileImageUrl' | 'profileSetupComplete' | 'firstName' | 'lastName'>>): Promise<User>;
  
  // Artist operations
  createArtist(artist: InsertArtist): Promise<Artist>;
  getArtist(id: string): Promise<Artist | undefined>;
  getAllArtists(): Promise<Artist[]>;
  
  // Album operations
  createAlbum(album: InsertAlbum): Promise<Album>;
  getAlbum(id: string): Promise<Album | undefined>;
  getAlbumWithArtist(id: string): Promise<AlbumWithArtist | undefined>;
  getAllAlbumsWithArtists(): Promise<AlbumWithArtist[]>;
  getAlbumsByArtist(artistId: string): Promise<AlbumWithArtist[]>;
  
  // Song operations
  createSong(song: InsertSong): Promise<Song>;
  getSong(id: string): Promise<Song | undefined>;
  getSongsByAlbum(albumId: string): Promise<Song[]>;
  
  // Rating operations
  createRating(rating: InsertRating): Promise<Rating>;
  getRating(userId: string, albumId?: string, songId?: string): Promise<Rating | undefined>;
  updateRating(id: string, rating: number): Promise<Rating>;
  getAlbumAverageRating(albumId: string): Promise<{ average: number; count: number }>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReview(id: string): Promise<Review | undefined>;
  getReviewWithDetails(id: string): Promise<ReviewWithDetails | undefined>;
  getReviewsByUser(userId: string): Promise<ReviewWithDetails[]>;
  getReviewsByAlbum(albumId: string): Promise<ReviewWithDetails[]>;
  getAllReviewsWithDetails(): Promise<ReviewWithDetails[]>;
  getFollowingReviews(userId: string): Promise<ReviewWithDetails[]>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByReview(reviewId: string): Promise<Comment[]>;
  
  // Like operations
  createLike(like: InsertLike): Promise<Like>;
  deleteLike(userId: string, reviewId?: string, commentId?: string): Promise<void>;
  isLiked(userId: string, reviewId?: string, commentId?: string): Promise<boolean>;
  getLikesCount(reviewId?: string, commentId?: string): Promise<number>;
  
  // Follow operations
  createFollow(follow: InsertFollow): Promise<Follow>;
  deleteFollow(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getUserStats(userId: string): Promise<UserStats>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  
  // Capsule operations
  createCapsule(capsule: InsertCapsule): Promise<Capsule>;
  getCapsule(id: string): Promise<Capsule | undefined>;
  getCapsuleWithAlbums(id: string): Promise<CapsuleWithAlbums | undefined>;
  getUserCapsules(userId: string): Promise<CapsuleWithAlbums[]>;
  getCurrentMonthlyCapsule(userId: string): Promise<CapsuleWithAlbums | undefined>;
  addAlbumToCapsule(capsuleAlbum: InsertCapsuleAlbum): Promise<CapsuleAlbum>;
  removeAlbumFromCapsule(capsuleId: string, albumId: string): Promise<void>;
  
  // Recommendation operations
  getRecommendedAlbums(userId: string): Promise<AlbumWithArtist[]>;
  getPopularAlbums(): Promise<AlbumWithArtist[]>;
  
  // Search operations
  searchAlbums(query: string): Promise<AlbumWithArtist[]>;
  searchArtists(query: string): Promise<Artist[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private artists: Map<string, Artist> = new Map();
  private albums: Map<string, Album> = new Map();
  private songs: Map<string, Song> = new Map();
  private ratings: Map<string, Rating> = new Map();
  private reviews: Map<string, Review> = new Map();
  private comments: Map<string, Comment> = new Map();
  private likes: Map<string, Like> = new Map();
  private follows: Map<string, Follow> = new Map();
  private capsules: Map<string, Capsule> = new Map();
  private capsuleAlbums: Map<string, CapsuleAlbum> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed some artists
    const taylorSwift: Artist = {
      id: "artist-1",
      name: "Taylor Swift",
      bio: "American singer-songwriter",
      imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&h=150&fit=crop",
      createdAt: new Date(),
    };
    
    const milesDateis: Artist = {
      id: "artist-2",
      name: "Miles Davis",
      bio: "Legendary jazz trumpeter",
      imageUrl: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=150&h=150&fit=crop",
      createdAt: new Date(),
    };

    const daftPunk: Artist = {
      id: "artist-3",
      name: "Daft Punk",
      bio: "French electronic music duo",
      imageUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=150&h=150&fit=crop",
      createdAt: new Date(),
    };

    const theBeatles: Artist = {
      id: "artist-4",
      name: "The Beatles",
      bio: "Legendary British rock band",
      imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=150&h=150&fit=crop",
      createdAt: new Date(),
    };

    const kendrick: Artist = {
      id: "artist-5",
      name: "Kendrick Lamar",
      bio: "American rapper and songwriter",
      imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&h=150&fit=crop",
      createdAt: new Date(),
    };

    this.artists.set(taylorSwift.id, taylorSwift);
    this.artists.set(milesDateis.id, milesDateis);
    this.artists.set(daftPunk.id, daftPunk);
    this.artists.set(theBeatles.id, theBeatles);
    this.artists.set(kendrick.id, kendrick);

    // Seed some albums
    const albums: Album[] = [
      {
        id: "album-1",
        title: "Midnights",
        artistId: "artist-1",
        releaseDate: new Date("2022-10-21"),
        imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop",
        genre: "Pop",
        createdAt: new Date(),
      },
      {
        id: "album-2",
        title: "Kind of Blue",
        artistId: "artist-2",
        releaseDate: new Date("1959-08-17"),
        imageUrl: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=200&h=200&fit=crop",
        genre: "Jazz",
        createdAt: new Date(),
      },
      {
        id: "album-3",
        title: "Discovery",
        artistId: "artist-3",
        releaseDate: new Date("2001-02-26"),
        imageUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=200&h=200&fit=crop",
        genre: "Electronic",
        createdAt: new Date(),
      },
      {
        id: "album-4",
        title: "Abbey Road",
        artistId: "artist-4",
        releaseDate: new Date("1969-09-26"),
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop",
        genre: "Rock",
        createdAt: new Date(),
      },
      {
        id: "album-5",
        title: "To Pimp a Butterfly",
        artistId: "artist-5",
        releaseDate: new Date("2015-03-15"),
        imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop",
        genre: "Hip Hop",
        createdAt: new Date(),
      },
    ];

    albums.forEach(album => this.albums.set(album.id, album));
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    const user: User = {
      ...userData,
      id: userData.id || randomUUID(),
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    } as User;
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<Pick<User, 'username' | 'profileImageUrl' | 'profileSetupComplete' | 'firstName' | 'lastName'>>): Promise<User> {
    const existingUser = this.users.get(id);
    if (!existingUser) {
      throw new Error(`User with id ${id} not found`);
    }
    
    const updatedUser: User = {
      ...existingUser,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Artist operations
  async createArtist(artistData: InsertArtist): Promise<Artist> {
    const artist: Artist = {
      ...artistData,
      id: randomUUID(),
      bio: artistData.bio || null,
      imageUrl: artistData.imageUrl || null,
      createdAt: new Date(),
    };
    this.artists.set(artist.id, artist);
    return artist;
  }

  async getArtist(id: string): Promise<Artist | undefined> {
    return this.artists.get(id);
  }

  async getAllArtists(): Promise<Artist[]> {
    return Array.from(this.artists.values());
  }

  // Album operations
  async createAlbum(albumData: InsertAlbum): Promise<Album> {
    const album: Album = {
      ...albumData,
      id: randomUUID(),
      imageUrl: albumData.imageUrl || null,
      releaseDate: albumData.releaseDate || null,
      genre: albumData.genre || null,
      createdAt: new Date(),
    };
    this.albums.set(album.id, album);
    return album;
  }

  async getAlbum(id: string): Promise<Album | undefined> {
    return this.albums.get(id);
  }

  async getAlbumWithArtist(id: string): Promise<AlbumWithArtist | undefined> {
    const album = this.albums.get(id);
    if (!album) return undefined;
    
    const artist = this.artists.get(album.artistId);
    if (!artist) return undefined;

    const { average, count } = await this.getAlbumAverageRating(id);
    
    return {
      ...album,
      artist,
      averageRating: average,
      totalRatings: count,
    };
  }

  async getAllAlbumsWithArtists(): Promise<AlbumWithArtist[]> {
    const albumsWithArtists: AlbumWithArtist[] = [];
    
    for (const album of Array.from(this.albums.values())) {
      const artist = this.artists.get(album.artistId);
      if (artist) {
        const { average, count } = await this.getAlbumAverageRating(album.id);
        albumsWithArtists.push({
          ...album,
          artist,
          averageRating: average,
          totalRatings: count,
        });
      }
    }
    
    return albumsWithArtists;
  }

  async getAlbumsByArtist(artistId: string): Promise<AlbumWithArtist[]> {
    const albums = Array.from(this.albums.values()).filter(a => a.artistId === artistId);
    const artist = this.artists.get(artistId);
    if (!artist) return [];

    const albumsWithArtist: AlbumWithArtist[] = [];
    for (const album of albums) {
      const { average, count } = await this.getAlbumAverageRating(album.id);
      albumsWithArtist.push({
        ...album,
        artist,
        averageRating: average,
        totalRatings: count,
      });
    }

    return albumsWithArtist;
  }

  // Song operations
  async createSong(songData: InsertSong): Promise<Song> {
    const song: Song = {
      ...songData,
      id: randomUUID(),
      duration: songData.duration || null,
      trackNumber: songData.trackNumber || null,
      createdAt: new Date(),
    };
    this.songs.set(song.id, song);
    return song;
  }

  async getSong(id: string): Promise<Song | undefined> {
    return this.songs.get(id);
  }

  async getSongsByAlbum(albumId: string): Promise<Song[]> {
    return Array.from(this.songs.values()).filter(s => s.albumId === albumId);
  }

  // Rating operations
  async createRating(ratingData: InsertRating): Promise<Rating> {
    const rating: Rating = {
      ...ratingData,
      id: randomUUID(),
      albumId: ratingData.albumId || null,
      songId: ratingData.songId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.ratings.set(rating.id, rating);
    return rating;
  }

  async getRating(userId: string, albumId?: string, songId?: string): Promise<Rating | undefined> {
    return Array.from(this.ratings.values()).find(r => 
      r.userId === userId && 
      r.albumId === albumId && 
      r.songId === songId
    );
  }

  async updateRating(id: string, ratingValue: number): Promise<Rating> {
    const rating = this.ratings.get(id);
    if (!rating) throw new Error("Rating not found");
    
    const updatedRating = {
      ...rating,
      rating: ratingValue,
      updatedAt: new Date(),
    };
    this.ratings.set(id, updatedRating);
    return updatedRating;
  }

  async getAlbumAverageRating(albumId: string): Promise<{ average: number; count: number }> {
    const albumRatings = Array.from(this.ratings.values()).filter(r => r.albumId === albumId);
    if (albumRatings.length === 0) return { average: 0, count: 0 };
    
    const sum = albumRatings.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Math.round((sum / albumRatings.length) * 10) / 10,
      count: albumRatings.length,
    };
  }

  // Review operations
  async createReview(reviewData: InsertReview): Promise<Review> {
    const review: Review = {
      ...reviewData,
      id: randomUUID(),
      albumId: reviewData.albumId || null,
      songId: reviewData.songId || null,
      ratingId: reviewData.ratingId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.reviews.set(review.id, review);
    return review;
  }

  async getReview(id: string): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewWithDetails(id: string): Promise<ReviewWithDetails | undefined> {
    const review = this.reviews.get(id);
    if (!review) return undefined;
    
    const user = this.users.get(review.userId);
    if (!user) return undefined;

    let album: AlbumWithArtist | undefined;
    let song: Song & { artist: Artist } | undefined;
    let rating: Rating | undefined;

    if (review.albumId) {
      album = await this.getAlbumWithArtist(review.albumId);
    }

    if (review.songId) {
      const songData = this.songs.get(review.songId);
      if (songData) {
        const artist = this.artists.get(songData.artistId);
        if (artist) {
          song = { ...songData, artist };
        }
      }
    }

    if (review.ratingId) {
      rating = this.ratings.get(review.ratingId);
    }

    const likesCount = await this.getLikesCount(review.id);
    const commentsCount = Array.from(this.comments.values()).filter(c => c.reviewId === review.id).length;

    return {
      ...review,
      user,
      album,
      song,
      rating,
      likesCount,
      commentsCount,
    };
  }

  async getReviewsByUser(userId: string): Promise<ReviewWithDetails[]> {
    const userReviews = Array.from(this.reviews.values()).filter(r => r.userId === userId);
    const reviewsWithDetails: ReviewWithDetails[] = [];
    
    for (const review of userReviews) {
      const details = await this.getReviewWithDetails(review.id);
      if (details) reviewsWithDetails.push(details);
    }
    
    return reviewsWithDetails.sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getReviewsByAlbum(albumId: string): Promise<ReviewWithDetails[]> {
    const albumReviews = Array.from(this.reviews.values()).filter(r => r.albumId === albumId);
    const reviewsWithDetails: ReviewWithDetails[] = [];
    
    for (const review of albumReviews) {
      const details = await this.getReviewWithDetails(review.id);
      if (details) reviewsWithDetails.push(details);
    }
    
    return reviewsWithDetails.sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getAllReviewsWithDetails(): Promise<ReviewWithDetails[]> {
    const reviewsWithDetails: ReviewWithDetails[] = [];
    
    for (const review of Array.from(this.reviews.values())) {
      const details = await this.getReviewWithDetails(review.id);
      if (details) reviewsWithDetails.push(details);
    }
    
    return reviewsWithDetails.sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getFollowingReviews(userId: string): Promise<ReviewWithDetails[]> {
    const following = Array.from(this.follows.values())
      .filter(f => f.followerId === userId)
      .map(f => f.followingId);
    
    const followingReviews = Array.from(this.reviews.values())
      .filter(r => following.includes(r.userId));
    
    const reviewsWithDetails: ReviewWithDetails[] = [];
    
    for (const review of followingReviews) {
      const details = await this.getReviewWithDetails(review.id);
      if (details) reviewsWithDetails.push(details);
    }
    
    return reviewsWithDetails.sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  // Comment operations
  async createComment(commentData: InsertComment): Promise<Comment> {
    const comment: Comment = {
      ...commentData,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.comments.set(comment.id, comment);
    return comment;
  }

  async getCommentsByReview(reviewId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(c => c.reviewId === reviewId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  // Like operations
  async createLike(likeData: InsertLike): Promise<Like> {
    const like: Like = {
      ...likeData,
      id: randomUUID(),
      reviewId: likeData.reviewId || null,
      commentId: likeData.commentId || null,
      createdAt: new Date(),
    };
    this.likes.set(like.id, like);
    return like;
  }

  async deleteLike(userId: string, reviewId?: string, commentId?: string): Promise<void> {
    const like = Array.from(this.likes.values()).find(l => 
      l.userId === userId && 
      l.reviewId === reviewId && 
      l.commentId === commentId
    );
    if (like) {
      this.likes.delete(like.id);
    }
  }

  async isLiked(userId: string, reviewId?: string, commentId?: string): Promise<boolean> {
    return Array.from(this.likes.values()).some(l => 
      l.userId === userId && 
      l.reviewId === reviewId && 
      l.commentId === commentId
    );
  }

  async getLikesCount(reviewId?: string, commentId?: string): Promise<number> {
    return Array.from(this.likes.values()).filter(l => 
      l.reviewId === reviewId && 
      l.commentId === commentId
    ).length;
  }

  // Follow operations
  async createFollow(followData: InsertFollow): Promise<Follow> {
    const follow: Follow = {
      ...followData,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.follows.set(follow.id, follow);
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<void> {
    const follow = Array.from(this.follows.values()).find(f => 
      f.followerId === followerId && f.followingId === followingId
    );
    if (follow) {
      this.follows.delete(follow.id);
    }
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return Array.from(this.follows.values()).some(f => 
      f.followerId === followerId && f.followingId === followingId
    );
  }

  async getUserStats(userId: string): Promise<UserStats> {
    const albumsRated = Array.from(this.ratings.values()).filter(r => r.userId === userId && r.albumId).length;
    const reviewsWritten = Array.from(this.reviews.values()).filter(r => r.userId === userId).length;
    const following = Array.from(this.follows.values()).filter(f => f.followerId === userId).length;
    const followers = Array.from(this.follows.values()).filter(f => f.followingId === userId).length;

    return {
      albumsRated,
      reviewsWritten,
      following,
      followers,
    };
  }

  async getFollowers(userId: string): Promise<User[]> {
    const followerIds = Array.from(this.follows.values())
      .filter(f => f.followingId === userId)
      .map(f => f.followerId);
    
    return followerIds.map(id => this.users.get(id)).filter(Boolean) as User[];
  }

  async getFollowing(userId: string): Promise<User[]> {
    const followingIds = Array.from(this.follows.values())
      .filter(f => f.followerId === userId)
      .map(f => f.followingId);
    
    return followingIds.map(id => this.users.get(id)).filter(Boolean) as User[];
  }

  // Capsule operations
  async createCapsule(capsuleData: InsertCapsule): Promise<Capsule> {
    const capsule: Capsule = {
      ...capsuleData,
      id: randomUUID(),
      description: capsuleData.description || null,
      isPublic: capsuleData.isPublic ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.capsules.set(capsule.id, capsule);
    return capsule;
  }

  async getCapsule(id: string): Promise<Capsule | undefined> {
    return this.capsules.get(id);
  }

  async getCapsuleWithAlbums(id: string): Promise<CapsuleWithAlbums | undefined> {
    const capsule = this.capsules.get(id);
    if (!capsule) return undefined;

    const user = this.users.get(capsule.userId);
    if (!user) return undefined;

    const capsuleAlbumEntries = Array.from(this.capsuleAlbums.values())
      .filter(ca => ca.capsuleId === id);
    
    const albums: AlbumWithArtist[] = [];
    for (const entry of capsuleAlbumEntries) {
      const albumWithArtist = await this.getAlbumWithArtist(entry.albumId);
      if (albumWithArtist) albums.push(albumWithArtist);
    }

    return {
      ...capsule,
      user,
      albums,
    };
  }

  async getUserCapsules(userId: string): Promise<CapsuleWithAlbums[]> {
    const userCapsules = Array.from(this.capsules.values()).filter(c => c.userId === userId);
    const capsulesWithAlbums: CapsuleWithAlbums[] = [];

    for (const capsule of userCapsules) {
      const capsuleWithAlbums = await this.getCapsuleWithAlbums(capsule.id);
      if (capsuleWithAlbums) capsulesWithAlbums.push(capsuleWithAlbums);
    }

    return capsulesWithAlbums.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCurrentMonthlyCapsule(userId: string): Promise<CapsuleWithAlbums | undefined> {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const capsule = Array.from(this.capsules.values()).find(c => 
      c.userId === userId && 
      c.month === currentMonth && 
      c.year === currentYear
    );

    if (!capsule) return undefined;
    return this.getCapsuleWithAlbums(capsule.id);
  }

  async addAlbumToCapsule(capsuleAlbumData: InsertCapsuleAlbum): Promise<CapsuleAlbum> {
    const capsuleAlbum: CapsuleAlbum = {
      ...capsuleAlbumData,
      id: randomUUID(),
      addedAt: new Date(),
    };
    this.capsuleAlbums.set(capsuleAlbum.id, capsuleAlbum);
    return capsuleAlbum;
  }

  async removeAlbumFromCapsule(capsuleId: string, albumId: string): Promise<void> {
    const entry = Array.from(this.capsuleAlbums.values()).find(ca => 
      ca.capsuleId === capsuleId && ca.albumId === albumId
    );
    if (entry) {
      this.capsuleAlbums.delete(entry.id);
    }
  }

  // Recommendation operations
  async getRecommendedAlbums(userId: string): Promise<AlbumWithArtist[]> {
    // Simple recommendation: get highly rated albums that user hasn't rated
    const userRatedAlbumIds = Array.from(this.ratings.values())
      .filter(r => r.userId === userId && r.albumId)
      .map(r => r.albumId!);

    const allAlbums = await this.getAllAlbumsWithArtists();
    
    return allAlbums
      .filter(album => !userRatedAlbumIds.includes(album.id))
      .filter(album => (album.averageRating || 0) >= 4.0)
      .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
      .slice(0, 10);
  }

  async getPopularAlbums(): Promise<AlbumWithArtist[]> {
    const allAlbums = await this.getAllAlbumsWithArtists();
    
    return allAlbums
      .sort((a, b) => (b.totalRatings || 0) - (a.totalRatings || 0))
      .slice(0, 10);
  }

  // Search operations
  async searchAlbums(query: string): Promise<AlbumWithArtist[]> {
    const allAlbums = await this.getAllAlbumsWithArtists();
    const lowercaseQuery = query.toLowerCase();
    
    return allAlbums.filter(album => 
      album.title.toLowerCase().includes(lowercaseQuery) ||
      album.artist.name.toLowerCase().includes(lowercaseQuery) ||
      (album.genre && album.genre.toLowerCase().includes(lowercaseQuery))
    );
  }

  async searchArtists(query: string): Promise<Artist[]> {
    const lowercaseQuery = query.toLowerCase();
    
    return Array.from(this.artists.values()).filter(artist =>
      artist.name.toLowerCase().includes(lowercaseQuery) ||
      (artist.bio && artist.bio.toLowerCase().includes(lowercaseQuery))
    );
  }
}

export const storage = new MemStorage();
