import createHttpError from 'http-errors';
import { Sessions } from '../db/models/sessions.js';
import { Users } from '../db/models/users.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.get('Authorization');

  if (!authHeader) {
    next(createHttpError(401, 'Authorization header missing'));
    return;
  }

  const token = authHeader.split(' ')[1];
  const baerer = authHeader.split(' ')[0];

  if (baerer !== 'Bearer') {
    next(createHttpError(401, 'Invalid authorization header format'));
    return;
  }

  if (!token) {
    next(createHttpError(401, 'Token missing'));
    return;
  }

  const session = await Sessions.findOne({ accessToken: token });

  if (!session) {
    next(createHttpError(401, 'Session not found'));
    return;
  }
  if (session.accessTokenValidUntil < new Date()) {
    next(createHttpError(401, 'Access token expired'));
    return;
  }

  const user = await Users.findById(session.userId);
  if (!user) {
    next(createHttpError(401, 'User not found'));
    return;
  }
  req.user = user;
  next();
};
