import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export default function createSecurity() {
  const SECRET_KEY = process.env.JWT_SECRET;

  return {
    async hashPassword(password) {
      const salt = await bcrypt.genSalt(10);
      return bcrypt.hash(password, salt);
    },

    async verifyPassword(password, hash) {
      return await bcrypt.compare(password, hash);
    },

    generateAccessToken(payload, expiresIn = "5m") {
      return jwt.sign(payload, SECRET_KEY, { expiresIn });
    },

    generateRefreshToken(payload, expiresIn = "7d") {
      return jwt.sign(payload, SECRET_KEY, {expiresIn});
    },

    verifyToken(token) {
      try {
        return jwt.verify(token, SECRET_KEY);
      } catch (error) {

        return null;
      }
    }
  };
}
