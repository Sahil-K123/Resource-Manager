export interface UserPayload {
    id: number;
    username: string;
    role: string;
    force_password_change: boolean;
}

class AppState {
    private token: string | null = null;
    private user: UserPayload | null = null;

    setAuth(token: string, user: UserPayload) {
        this.token = token;
        this.user = user;
    }

    clearAuth() {
        this.token = null;
        this.user = null;
    }

    getToken(): string | null {
        return this.token;
    }

    getUser(): UserPayload | null {
        return this.user;
    }

    setForcePasswordChange(value: boolean) {
        if (this.user) {
            this.user.force_password_change = value;
        }
    }

    isAuthenticated(): boolean {
        return this.token !== null;
    }
}

export const state = new AppState();
