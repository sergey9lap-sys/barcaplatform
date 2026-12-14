/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath:process.env.APP_BASE_PATH||'',
  env:{NEXT_PUBLIC_APP_BASE_PATH:process.env.APP_BASE_PATH||''},
  distDir: process.env.NEXT_DIST_DIR || '.next',
  typescript:{tsconfigPath:process.env.TELEGRAM_TSCONFIG||'tsconfig.json'},
  poweredByHeader:false,
  ...(process.env.TELEGRAM_LOCAL_DEMO==="1"?{devIndicators:false}:{}),
  async headers(){return [
    {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'same-origin'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}]},
    {source:'/club-media/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/media-v1/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/telegram/cards-v2/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/telegram/motion-v1/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/season-2026/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400'}]},
    {source:'/api/telegram/:path*',headers:[{key:'Cache-Control',value:'no-store, private'}]},
  ];},
};
export default nextConfig;
