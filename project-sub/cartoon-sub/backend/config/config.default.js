require('dotenv').config();
const { presentError } = require('../app/lib/httpError');

module.exports = appInfo => {
  const config = {};
  config.keys = appInfo.name + '_cartoon_sub';
  config.middleware = [ 'apiError', 'llmSession', 'sessionAuth', 'roleGate' ];
  config.onerror = {
    all(err, ctx) {
      const body = presentError(err);
      ctx.status = body.code;
      ctx.type = 'json';
      // koa-onerror 会直接 end(ctx.body)，对象会让响应挂住
      ctx.body = JSON.stringify(body);
    },
  };
  config.jwt = {
    secret: process.env.JWT_SECRET || 'CHANGE_ME_LOCAL_JWT',
    enable: false,
  };
  config.security = { csrf: { enable: false } };
  config.cors = {
    origin: '*',
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH,OPTIONS',
    allowHeaders: 'Content-Type,Authorization,X-Requested-With,x-llm-profile,x-llm-max-tokens',
  };
  config.sequelize = {
    dialect: 'postgres',
    host: process.env.POSTGRES_HOST || '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT || 5305),
    username: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'admin123',
    database: process.env.POSTGRES_DB || 'cartoon_db',
    define: {
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    timezone: '+08:00',
    logging: false,
  };
  config.cluster = {
    listen: {
      port: Number(process.env.PORT || 5205),
      hostname: '0.0.0.0',
    },
  };
  config.bodyParser = { jsonLimit: '2048mb', formLimit: '2048mb', textLimit: '2048mb' };
  config.multipart = {
    mode: 'file',
    fileSize: '2048mb',
    whitelist: [ '.mp4', '.webm', '.mov', '.mkv' ],
  };
  config.main = {
    baseUrl: process.env.MAIN_API_ORIGIN || 'http://127.0.0.1:5200',
  };
  config.novel = {
    baseUrl: process.env.NOVEL_API_ORIGIN || 'http://127.0.0.1:5201',
  };
  config.precheck = {
    baseUrl: process.env.PRECHECK_API_ORIGIN || 'http://127.0.0.1:5204',
    t2iWorkflowId: Number(process.env.CARTOON_T2I_WORKFLOW_ID || 0),
    videoWorkflowId: Number(process.env.CARTOON_VIDEO_WORKFLOW_ID || 0),
    i2vWorkflowId: Number(process.env.CARTOON_I2V_WORKFLOW_ID || 0),
    editWorkflowId: Number(process.env.CARTOON_EDIT_WORKFLOW_ID || 0),
  };
  config.comfy = {
    baseUrl: process.env.COMFYUI_BASE_URL || 'http://127.0.0.1:8188',
  };
  config.agentPlatform = {
    baseUrl: process.env.AGENT_PLATFORM_URL || 'http://127.0.0.1:4001',
    // 本地模型单次最长 6 小时，外层多留 10 分钟把结果或超时原因送回来
    timeoutMs: Number(process.env.AGENT_PLATFORM_TIMEOUT_MS || 22200000),
  };
  config.ops = {
    baseUrl: process.env.OPS_API_ORIGIN || 'http://127.0.0.1:5203',
    internalToken: process.env.OPS_INTERNAL_TOKEN || 'ops-internal-dev',
  };
  config.mediaTools = {
    ffmpeg: process.env.CARTOON_FFMPEG_BIN || 'ffmpeg',
    ffprobe: process.env.CARTOON_FFPROBE_BIN || 'ffprobe',
  };
  config.voiceLibrary = {
    dir: process.env.VOICE_LIBRARY_DIR || 'F:\\热门漫剧音色',
  };
  return config;
};
