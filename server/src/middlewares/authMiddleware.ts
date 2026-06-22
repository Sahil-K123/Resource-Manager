import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { roleRepository } from '../repositories/RoleRepository';

/**
 * Verifies the JWT token and attaches the decoded user to req.user
 */
export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (authHeader) {
        const token = authHeader.split(' ')[1];

        jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: 'Invalid or expired token.' });
            }
            (req as any).user = decoded;
            next();
        });
    } else {
        res.status(401).json({ message: 'Authorization token required.' });
    }
};

/**
 * RBAC: Legacy role-based guard (kept for backward compatibility).
 * Checks the role name string from JWT.
 * Usage: authorizeRole(['Admin', 'Manager'])
 */
export const authorizeRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;
        if (!user || !roles.includes(user.role)) {
            return res.status(403).json({ message: 'Forbidden: Insufficient privileges.' });
        }
        next();
    };
};

/**
 * RBAC: Permission-based guard (new approach).
 * Checks the permission cache loaded at server startup.
 * Usage: authorizePermission('ALLOCATE_RESOURCE')
 */
export const authorizePermission = (permission: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;
        if (!user || !roleRepository.hasPermission(user.role_id, permission)) {
            return res.status(403).json({ message: `Forbidden: Missing permission '${permission}'.` });
        }
        next();
    };
};
