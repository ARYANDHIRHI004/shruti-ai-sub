import { createProxyMiddleware } from 'http-proxy-middleware';

module.exports = function(app) {
  app.use(
    '/ws/video',
    createProxyMiddleware({
      target: 'http://10.129.153.47:8082', // use http if wss is failing
      ws: true, // enable WebSocket proxying
      changeOrigin: true,
      secure: false, // ignore SSL if necessary
    })
  );
};
