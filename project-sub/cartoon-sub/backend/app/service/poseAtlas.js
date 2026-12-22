'use strict';

const fs = require('fs');
const path = require('path');
const Service = require('egg').Service;

const ANGLES = {
  front: '正面',
  diagonal: '斜侧',
  side: '侧面',
  high: '俯视',
  low: '仰视',
};

function atlasRoot() {
  const configured = String(process.env.POSE_ATLAS_ROOT || '').trim();
  if (configured) return configured;
  return path.resolve(__dirname, '../../../../../..', 'RuiC-PoseAtlas');
}

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

class PoseAtlasService extends Service {
  root() {
    return atlasRoot();
  }

  load() {
    if (this.app.poseAtlas) return this.app.poseAtlas;
    const file = path.join(this.root(), 'data', 'poses.json');
    if (!fs.existsSync(file)) fail(404, '姿势图鉴不在本机');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const files = new Map();
    const poses = (data.poses || []).map(pose => {
      const angles = [];
      (pose.variants || []).forEach(variant => {
        const angle = String(variant.angle || '');
        const full = String(variant.full || '').replace(/\\/g, '/');
        const thumb = String(variant.thumb || '').replace(/\\/g, '/');
        if (!ANGLES[angle] || !full.startsWith('img/') || !thumb.startsWith('thumbs/')) return;
        angles.push(angle);
        files.set(`${pose.id}/${angle}`, { full, thumb });
      });
      return {
        id: pose.id,
        no: pose.no,
        category: pose.category,
        name: pose.names?.zh || pose.no,
        angles,
      };
    }).filter(pose => pose.angles.length);
    this.app.poseAtlas = { angles: ANGLES, poses, files };
    return this.app.poseAtlas;
  }

  catalog() {
    const loaded = this.load();
    return { angles: loaded.angles, poses: loaded.poses };
  }

  imagePath(poseId, angle, kind = 'full') {
    const id = String(poseId || '').trim();
    const view = String(angle || '').trim();
    const pair = this.load().files.get(`${id}/${view}`);
    const relative = kind === 'thumb' ? pair?.thumb : pair?.full;
    if (!relative) fail(404, '没有这张动作参考');
    const folder = kind === 'thumb' ? 'thumbs' : 'img';
    const imgRoot = path.resolve(this.root(), folder);
    const absolute = path.resolve(this.root(), relative);
    if (!absolute.startsWith(imgRoot + path.sep)) fail(400, '动作参考路径无效');
    if (!fs.existsSync(absolute)) fail(404, '动作参考文件不在本机');
    return absolute;
  }
}

module.exports = PoseAtlasService;
