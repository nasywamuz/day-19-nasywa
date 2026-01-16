export default function createUserService({ userRepo, security }) {
  return {
    // CRUD
    async getAllUsers() {
      return await userRepo.findAll();
    },
    
    async getUserById(id, requestingUser) {
      const user = await userRepo.findUserById(id);
      if (!user) throw new Error("User not found");

      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(requestingUser.role);
      const isSelf = requestingUser.id === Number(id);

      if (!isAdmin && !isSelf) {
        throw new Error("Forbidden: Access denied");
      }
      return user;
    },

    async updateUser(id, updateData, requestingUser) {
      if (!['ADMIN', 'SUPER_ADMIN'].includes(requestingUser.role)) {
        throw new Error("Forbidden: Access denied");
      }

      if (updateData.password && updateData.password !== "") {
        updateData.password = await security.hashPassword(updateData.password);
      } else {
        delete updateData.password;
      }
      return await userRepo.update(id, updateData);
    },

    async deleteUser(id, requestingUser) {
      if (requestingUser.role !== 'SUPER_ADMIN') {
        throw new Error("Forbidden: Access denied");
      }
      return await userRepo.remove(id);
    },

    async refreshToken(oldRefreshToken) {
      const decoded = security.verifyToken(oldRefreshToken);
      if (!decoded) throw new Error('Invalid refresh token');
      const payload = { id: decoded.id, username: decoded.username, role: decoded.role };
      return {
        accessToken: security.generateAccessToken(payload),
        refreshToken: security.generateRefreshToken(payload)
      };
    },

    // AUTH
    async registerUser(user) {
      const existingUser = await userRepo.findUserByEmail(user.email);
      if (existingUser) {
        throw new Error("This email address is already registered");
      }

      const hashedPassword = await security.hashPassword(user.password);
      const newUser = await userRepo.create({
        ...user,
        password: hashedPassword,
        role: 'USER'
      });
      return {id: newUser.id, username: newUser.username, email: newUser.email};
    },

    async loginUser(email, password) {
      const user = await userRepo.findUserByEmail(email);
      if (!user) {
        throw new Error("No account found with this email address");
      }

      const isMatch = await security.verifyPassword(password, user.password);
      if (!isMatch) {
        throw new Error("The password you entered is incorrect");
      }

      const payload = {
        id: user.id,
        username: user.username,
        role: user.role
      };

      const accessToken = security.generateAccessToken(payload);
      const refreshToken = security.generateRefreshToken(payload);

      return {
        accessToken,
        refreshToken,
        user: {id: user.id, username: user.username, role: user.role}};
    },
  };
}
