import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: string;
      institutionId: string;
      username: string;
      fullName: string;
      roleCodes: string[];
      departmentIds: string[];
      permissions: string[];
      mustChangePassword: boolean;
    };
  }
}
