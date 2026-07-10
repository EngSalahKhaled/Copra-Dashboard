import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    permissions: any;
  };
}

export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'copra_jwt_secret_key_2026_super_secure_random';

    jwt.verify(token, secret, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ success: false, error: 'Forbidden: Invalid or expired access token' });
      }

      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        permissions: decoded.permissions
      };
      next();
    });
  } else {
    res.status(401).json({ success: false, error: 'Unauthorized: Missing token' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    if (allowedRoles.includes(req.user.role)) {
      next();
    } else {
      res.status(430).json({ success: false, error: 'Forbidden: Insufficient privileges' });
    }
  };
};

export const requirePermission = (permissionKey: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    // Super Admin has all permissions
    if (req.user.role === 'Super Admin') {
      return next();
    }

    const perms = req.user.permissions || {};
    if (perms[permissionKey] === true) {
      next();
    } else {
      res.status(430).json({ success: false, error: `Forbidden: Missing permission ${permissionKey}` });
    }
  };
};
