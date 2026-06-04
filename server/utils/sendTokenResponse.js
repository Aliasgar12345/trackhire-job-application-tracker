import generateToken from './generateToken.js';

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  const days = Number(process.env.JWT_COOKIE_EXPIRES_DAYS || 7);

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      preferences: user.preferences,
      resume: user.resume
    }
  });
};

export default sendTokenResponse;
