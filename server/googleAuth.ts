import { OAuth2Client } from 'google-auth-library';
import type { Express, RequestHandler } from "express";
import jsonwebtoken from 'jsonwebtoken';
import { storage } from './storage';

const client = new OAuth2Client();

export async function setupGoogleAuth(app: Express) {
  // Google OAuth login route
  app.post('/api/auth/google', async (req, res) => {
    const { credential, clientId } = req.body;

    if (!credential || !clientId) {
      return res.status(400).json({ error: 'Missing credential or clientId' });
    }

    try {
      // Verify the ID token with Google
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });

      const payload = ticket.getPayload();
      if (!payload) {
        return res.status(400).json({ error: 'Invalid token payload' });
      }

      const { sub: googleId, email, name, picture } = payload;

      if (!googleId || !email) {
        return res.status(400).json({ error: 'Missing required user data' });
      }

      // Upsert user in database
      const user = await storage.upsertUser({
        id: googleId,
        email,
        firstName: name?.split(' ')[0] || '',
        lastName: name?.split(' ').slice(1).join(' ') || '',
        profileImageUrl: picture || null,
      });

      // Generate JWT token
      const token = jsonwebtoken.sign(
        { 
          userId: user.id, 
          email: user.email,
          sub: user.id,
          claims: {
            sub: user.id,
            email: user.email,
            first_name: user.firstName,
            last_name: user.lastName,
            profile_image_url: user.profileImageUrl,
          }
        },
        process.env.SESSION_SECRET!,
        { expiresIn: '7d' }
      );

      // Set HTTP-only cookie for authentication
      res.cookie('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.status(200).json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
        }
      });

    } catch (error) {
      console.error('Google auth verification error:', error);
      res.status(401).json({ error: 'Authentication failed' });
    }
  });

  // Updated user route to work with JWT
  app.get('/api/auth/user', googleAuthMiddleware, async (req: any, res) => {
    try {
      const userId = req.user.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Logout route
  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('auth_token');
    res.json({ success: true });
  });
}

// Middleware to verify JWT tokens
export const googleAuthMiddleware: RequestHandler = async (req: any, res, next) => {
  try {
    const token = req.cookies?.auth_token;

    if (!token) {
      console.log('No auth token found in cookies:', req.cookies); // Debug log
      return res.status(401).json({ message: "Unauthorized" });
    }

    const decoded = jsonwebtoken.verify(token, process.env.SESSION_SECRET!) as any;
    req.user = decoded;
    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    res.status(401).json({ message: "Unauthorized" });
  }
};

// Helper function to check if user is authenticated (for other routes)
export const isGoogleAuthenticated: RequestHandler = googleAuthMiddleware;