export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      token?: string;
    }
  }
}

export {};
