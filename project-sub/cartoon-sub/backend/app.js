'use strict';

const { syncSchemaOnStartup } = require('./app/lib/schemaSync');

module.exports = app => {
  app.once('server', server => {
    server.requestTimeout = 6 * 60 * 60 * 1000 + 15 * 60 * 1000;
    server.timeout = 0;
  });

  app.beforeStart(async () => {
    await syncSchemaOnStartup(app);
    try {
      const ctx = app.createAnonymousContext();
      await ctx.service.enumCatalog.ensure();
    } catch (err) {
      app.logger.warn('[cartoon] 枚举目录未装载：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      await ctx.service.editExport.failInterrupted();
    } catch (err) {
      app.logger.warn('[cartoon] 清理导出任务失败：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      await ctx.service.autoJob.failInterrupted();
    } catch (err) {
      app.logger.warn('[cartoon] 清理自动生成队列失败：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      await ctx.service.fullAuto.resume();
    } catch (err) {
      app.logger.warn('[cartoon] 恢复全流程失败：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      ctx.service.caption.kick();
    } catch (err) {
      app.logger.warn('[cartoon] 恢复反推队列失败：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      const ids = await ctx.service.generate.ensureFixtures();
      app.logger.info('[cartoon] workflow ids %j', ids);
    } catch (err) {
      app.logger.warn('[cartoon] 预检工作流未登记：%s', err.message);
    }
    try {
      const ctx = app.createAnonymousContext();
      await ctx.service.localQueue.reclaimRunning();
    } catch (err) {
      app.logger.warn('[cartoon] 恢复本地执行位失败：%s', err.message);
    }
    if (!app.cartoonLocalPump) {
      app.cartoonLocalPump = setInterval(() => {
        app.createAnonymousContext().service.localQueue.pump().catch(err => {
          app.logger.warn('[cartoon] 本地队列 %s', err.message);
        });
      }, 3000);
      if (typeof app.cartoonLocalPump.unref === 'function') app.cartoonLocalPump.unref();
    }
  });
};
