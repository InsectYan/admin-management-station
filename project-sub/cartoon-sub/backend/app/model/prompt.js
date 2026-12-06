'use strict';

module.exports = app => {
  const { TEXT, INTEGER, STRING } = app.Sequelize;
  return app.model.define('cartoon_prompt', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    shot_id: { type: INTEGER, allowNull: false, unique: true },
    positive_zh: { type: TEXT, allowNull: true },
    frame_start_zh: { type: TEXT, allowNull: true },
    frame_end_zh: { type: TEXT, allowNull: true },
    negative_zh: { type: TEXT, allowNull: true },
    positive_model: { type: STRING(80), allowNull: false, defaultValue: '' },
    frame_start_model: { type: STRING(80), allowNull: false, defaultValue: '' },
    frame_end_model: { type: STRING(80), allowNull: false, defaultValue: '' },
  }, { tableName: 'cartoon_prompts' });
};
