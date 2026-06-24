export function notFoundHandler(_req, res, _next) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested route does not exist.',
    },
  });
}
