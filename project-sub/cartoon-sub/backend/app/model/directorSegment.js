'use strict';

module.exports = app => {
  const { STRING, INTEGER, TEXT } = app.Sequelize;
  return app.model.define('cartoon_director_segment', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    take_id: { type: INTEGER, allowNull: false },
    sort_order: { type: INTEGER, allowNull: false, defaultValue: 0 },
    shot_id: { type: INTEGER, allowNull: true },
    shot_code: { type: STRING(32), allowNull: false, defaultValue: '' },
    prompt: { type: TEXT, allowNull: false, defaultValue: '' },
    duration_ms: { type: INTEGER, allowNull: false, defaultValue: 5000 },
    start_path: { type: STRING(500), allowNull: false, defaultValue: '' },
    end_path: { type: STRING(500), allowNull: false, defaultValue: '' },
  }, { tableName: 'cartoon_director_segments' });
};
