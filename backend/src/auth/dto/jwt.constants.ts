export const jwtConstants = {
  secret: process.env.JWT_SECRET || 'admin',
  expiresIn: '6h',
};
