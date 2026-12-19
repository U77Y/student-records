import { NextFunction, Request, Response } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
  }
  next();
}

export function requirePermission(permissionCode: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.session.user;
    if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
    if (!user.permissions.includes(permissionCode)) {
      return res.status(403).json({ error: 'INSUFFICIENT_PERMISSION' });
    }
    next();
  };
}
