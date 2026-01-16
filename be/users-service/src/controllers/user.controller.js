export default function createUserController({ userService, logger }) {
    return {
        async getAll(req, res, next) {
            try {
                const users = await userService.getAllUsers();
                const safeUsers = users.map((u) => {
                    const { password, ...rest } = u;
                    return rest;
                });

                res.status(200).json({
                    success: true,
                    message: "Users retrieved successfully",
                    data: safeUsers
                });
            } catch (error) {
                logger.error(`Error getting users: ${error.message}`);
                next(error);
            }
        },

        async getById(req, res, next) {
            try {
                const id = Number(req.params.id);
                const user = await userService.getUserById(id, req.user);
                const { password, ...safeUser } = user;

                res.status(200).json({
                    success: true,
                    message: "User found",
                    data: safeUser
                });
            } catch (error) {
                logger.error(`Error getting user ${req.params.id}: ${error.message}`);
                const statusCode = error.message.includes("not found") ? 404 : 500;
                res.status(statusCode).json({ success: false, message: error.message });
            }
        },

        async update(req, res, next) {
            try {
                const id = Number(req.params.id);
                const updatedUser = await userService.updateUser(id, req.body, req.user);
                const { password, ...safeUser } = updatedUser;

                logger.info(`User updated: ${id}`);
                res.status(200).json({
                    success: true,
                    message: "User updated successfully",
                    data: safeUser
                });
            } catch (error) {
                logger.error(`Update error for user ${req.params.id}: ${error.message}`);
                const status = error.message.includes("not found") ? 404 :
                    error.message.includes("denied") ? 403 : 400;
                res.status(status).json({ success: false, message: error.message });
            }
        },

        async delete(req, res, next) {
            try {
                const id = Number(req.params.id);
                await userService.deleteUser(id, req.user);
                logger.info(`User deleted: ${id}`);
                res.status(200).json({
                    success: true,
                    message: "User deleted successfully"
                });
            } catch (error) {
                logger.error(`Delete error for user ${req.params.id}: ${error.message}`);
                const status = error.message.includes("not found") ? 404 :
                    error.message.includes("denied") ? 403 : 400;
                res.status(status).json({ success: false, message: error.message });
            }
        },

        async register(req, res, next) {
            try {
                const newUser = await userService.registerUser(req.body);
                logger.info(`User registered: ${newUser.username}`);
                res.status(200).json({
                    success: true,
                    message: "User registered successfully",
                    data: newUser
                });
            } catch (error) {
                logger.error(`Registration error: ${error.message}`);
                res.status(400).json({ success: false, message: error.message });
            }
        },

        async login(req, res) {
            try {
                const { email, password } = req.body;
                const result = await userService.loginUser(email, password);

                res.cookie('refreshToken', result.refreshToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'strict',
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

                res.status(200).json({
                    success: true,
                    message: "Login Successful",
                    data: {
                        accessToken: result.accessToken,
                        user: result.user
                    }
                });
            } catch (error) {
                res.status(400).json({ success: false, message: error.message });
            }
        },

        async logout(req, res) {
            res.clearCookie('refreshToken');
            logger.info("User logged out");
            res.status(200).json({ success: true, message: "Logged out successfully" });
        },

        async refresh(req, res, next) {
            try {
                const refreshToken = req.cookies.refreshToken;
                if (!refreshToken) {
                    return res.status(400).json({ success: false, message: 'No Refresh Token found' });
                }

                const result = await userService.refreshToken(refreshToken);
                res.cookie('refreshToken', result.refreshToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'strict',
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

                res.status(200).json({
                    success: true,
                    data: { accessToken: result.accessToken }
                });
            } catch (error) {
                logger.error(`Refresh error: ${error.message}`);
                res.status(401).json({ success: false, message: "Invalid refresh token" });
            }
        },
    };
}