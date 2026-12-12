'use strict';

module.exports = app => {
  const { STRING, INTEGER, TEXT, BOOLEAN, DOUBLE } = app.Sequelize;
  return app.model.define('cartoon_director_take', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    project_id: { type: INTEGER, allowNull: false },
    import_id: { type: INTEGER, allowNull: true },
    precheck_workflow_id: { type: INTEGER, allowNull: true },
    precheck_run_id: { type: STRING(80), allowNull: false, defaultValue: '' },
    task_id: { type: INTEGER, allowNull: true },
    title: { type: STRING(200), allowNull: false, defaultValue: '' },
    status: { type: STRING(32), allowNull: false, defaultValue: 'draft' },
    task_type: { type: STRING(16), allowNull: false, defaultValue: 't2v' },
    width: { type: INTEGER, allowNull: false, defaultValue: 864 },
    height: { type: INTEGER, allowNull: false, defaultValue: 480 },
    fps: { type: DOUBLE, allowNull: false, defaultValue: 24 },
    steps: { type: INTEGER, allowNull: false, defaultValue: 25 },
    cfg: { type: DOUBLE, allowNull: false, defaultValue: 1 },
    sampler: { type: STRING(64), allowNull: false, defaultValue: 'res_multistep' },
    scheduler: { type: STRING(64), allowNull: false, defaultValue: 'simple' },
    shift_video: { type: DOUBLE, allowNull: false, defaultValue: 12 },
    shift_audio: { type: DOUBLE, allowNull: false, defaultValue: 3 },
    seed: { type: STRING(32), allowNull: false, defaultValue: '' },
    ref_max_size: { type: INTEGER, allowNull: false, defaultValue: 864 },
    shared_prompt: { type: TEXT, allowNull: false, defaultValue: '' },
    face_refine: { type: BOOLEAN, allowNull: false, defaultValue: true },
    continuity_enabled: { type: BOOLEAN, allowNull: false, defaultValue: true },
    face_confidence: { type: DOUBLE, allowNull: false, defaultValue: 0.35 },
    face_denoise: { type: DOUBLE, allowNull: false, defaultValue: 0.4 },
    face_steps: { type: INTEGER, allowNull: false, defaultValue: 8 },
    audio_mode: { type: STRING(16), allowNull: false, defaultValue: 'generate' },
    draft_source: { type: STRING(16), allowNull: false, defaultValue: 'manual' },
  }, { tableName: 'cartoon_director_takes' });
};
