'use strict';

module.exports = app => {
  const { STRING, INTEGER } = app.Sequelize;
  return app.model.define('cartoon_director_slot', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    take_id: { type: INTEGER, allowNull: false },
    segment_id: { type: INTEGER, allowNull: true },
    kind: { type: STRING(16), allowNull: false, defaultValue: 'picture' },
    slot_index: { type: INTEGER, allowNull: false, defaultValue: 0 },
    asset_id: { type: INTEGER, allowNull: true },
    file_path: { type: STRING(500), allowNull: false, defaultValue: '' },
    label: { type: STRING(200), allowNull: false, defaultValue: '' },
  }, { tableName: 'cartoon_director_slots' });
};
