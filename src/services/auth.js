import createHttpError from 'http-errors';
import { Users } from '../db/models/users.js';
import { Sessions } from '../db/models/sessions.js';
import { sendEmail } from '../utils/sendEmail.js';
import { randomBytes } from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

export const requestResetToken = async (email) => {
  const user = await Users.findOne({ email });

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  const resetToken = jwt.sign({ email }, process.env.JWT_SECRET, {
    expiresIn: '5m',
  });
  const resetUrl = `${process.env.APP_DOMAIN}/reset-password?token=${resetToken}`;
  const emailHtml = `
    <p>Şifrenizi sıfırlamak için aşağıdaki bağlantıya tıklayın:</p>
    <a href="${resetUrl}" target="_blank">${resetUrl}</a>
    <p>Bu bağlantı 5 dakika boyunca geçerlidir. Eğer bu isteği siz yapmadıysanız, lütfen bu e-postayı dikkate almayın.</p>
  `;

  try {
    await sendEmail({
      to: email,
      subject: 'Password Reset',
      html: emailHtml,
    });
  } catch (error) {
    console.error('Failed to send email:', error);
    throw createHttpError(
      500,
      'Failed to send email, please try again later.',
      { cause: error },
    );
  }
};

export const resetPassword = async (token, newPassword) => {
  let entries;
  try {
    entries = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw createHttpError(401, 'Invalid or expired token', { cause: error });
  }

  const user = await Users.findOne({ email: entries.email });

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await Users.updateOne({ _id: user._id }, { password: hashedPassword });

  await Sessions.deleteOne({ userId: user._id });
};

export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  const existEmail = await Users.findOne({ email });

  if (existEmail) {
    throw createHttpError(409, 'Email already exists');
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  return Users.create({ name, email, password: hashedPassword });
};

export const loginUser = async (userData) => {
  const { email, password } = userData;

  const user = await Users.findOne({ email });

  if (!user) {
    throw createHttpError(401, 'User not found');
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid password');
  }
  await Sessions.deleteOne({ userId: user._id });

  const accessToken = randomBytes(30).toString('base64');
  const refreshToken = randomBytes(30).toString('base64');

  const accessTokenValidUntil = new Date(Date.now() + 15 * 60 * 1000);
  const refreshTokenValidUntil = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000,
  );

  return await Sessions.create({
    userId: user._id,
    accessToken,
    refreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  });
};

export const refreshUserSession = async (token) => {
  const session = await Sessions.findOne({ refreshToken: token });

  if (!session) {
    throw createHttpError(401, 'Session not found');
  }
  if (session.refreshTokenValidUntil < new Date()) {
    throw createHttpError(401, 'Refresh token expired');
  }
  await Sessions.deleteOne({ _id: session._id });

  const accessToken = randomBytes(30).toString('base64');
  const refreshToken = randomBytes(30).toString('base64');

  const accessTokenValidUntil = new Date(Date.now() + 15 * 60 * 1000);
  const refreshTokenValidUntil = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000,
  );

  return await Sessions.create({
    userId: session.userId,
    accessToken,
    refreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  });
};

export const logoutUser = async (token) => {
  await Sessions.deleteOne({ refreshToken: token });
};
