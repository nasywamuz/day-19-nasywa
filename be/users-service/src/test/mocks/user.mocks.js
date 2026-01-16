import { mock } from "bun:test";

export const repo = {
    findUserById: mock(),
    findUserByEmail: mock(),
    create: mock(),
    remove: mock(),
    update: mock(),
    findAll: mock()
};

export const security = {
    hashPassword: mock(async (pw) => `hashed_${pw}`),
    verifyPassword: mock(async (pw, hash) => `hashed_${pw}` === hash),
    generateAccessToken: mock(() => "token_abc"),
    generateRefreshToken: mock(() => "refresh_abc"),
    verifyToken: mock()
};

export const clearMocks = () => {
    [repo, security].forEach(obj => 
        Object.values(obj).forEach(m => m.mockClear && m.mockClear())
    );
};