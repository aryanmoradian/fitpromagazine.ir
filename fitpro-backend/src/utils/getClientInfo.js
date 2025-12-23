export const getClientInfo = (req) => {
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.socket.remoteAddress ||
    null;

  const userAgent = req.headers['user-agent'] || null;

  return { ip, userAgent };
};
