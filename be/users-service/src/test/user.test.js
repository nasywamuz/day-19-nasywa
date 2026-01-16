import { describe, it, expect, beforeEach } from "bun:test";
import createUserService from "../services/user.service.js";
import { repo, security, clearMocks } from "../test/mocks/user.mocks.js";

const service = createUserService({ userRepo: repo, security });
describe("User Service Logic", () => {
    beforeEach(() => clearMocks());
    describe("Access Control", () => {
        it("should let a user fetch their own profile", async () => {
            repo.findUserById.mockReturnValue({ id: 1, username: 'test1' });
            
            const user = await service.getUserById(1, { id: 1, role: 'USER' });
            expect(user.username).toBe('test1');
        });

        it("should block a user from viewing others", async () => {
            repo.findUserById.mockReturnValue({ id: 99 });
            expect(service.getUserById(99, { id: 1, role: 'USER' }))
                .rejects.toThrow("Forbidden");
        });
    });

    describe("User Registration", () => {
        it("should hash the password before saving to db", async () => {
            repo.findUserByEmail.mockReturnValue(null);
            repo.create.mockReturnValue({ id: 1 });

            await service.registerUser({ 
                email: 'test1@gmail.com', 
                password: 'test1@123' 
            });

            expect(security.hashPassword).toHaveBeenCalledWith('secretPassword');
            expect(repo.create).toHaveBeenCalled();
        });

        it("should reject if the email is already taken", async () => {
            repo.findUserByEmail.mockReturnValue({ id: 1 });

            expect(service.registerUser({ email: 'test1@gmail.com' }))
                .rejects.toThrow("already registered");
        });
    });

    describe("Account Deletion", () => {
        it("should prevent regular users or admins from deleting accounts", async () => {
            expect(service.deleteUser(1, { role: 'ADMIN' }))
                .rejects.toThrow("Access denied");
        });

        it("should allow SUPER_ADMIN to remove a user", async () => {
            repo.remove.mockReturnValue(true);
            
            await service.deleteUser(1, { role: 'SUPER_ADMIN' });
            expect(repo.remove).toHaveBeenCalled();
        });
    });
});