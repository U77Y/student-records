import 'express-session';

declare module 'express-session' {
  interface SessionData {
    clientInfo?: { userAgent: string };
    authenticatedAt?: number;
    lastActivityAt?: number;
    user?: {
      id: string;
      institutionId: string;
      username: string;
      fullName: string;
      studentId?: string | null;
      roleCodes: string[];
      departmentIds: string[];
      permissions: string[];
      mustChangePassword: boolean;
    };
  }
}
