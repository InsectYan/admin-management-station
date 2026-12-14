'use strict';

const { CLIP_NVFP4, CLIP_BF16, VAE_VIDEO, VAE_AUDIO, UNET_LIGHT, UNET_FULL, LORA_DETAIL, LORA_M3 } = require('./h3Templates');

function directorGraph(options = {}) {
  const full = options.full === true;
  // 和满血-h3-首尾帧[RefMod] 一样：细节 LoRA 再接 M3。强度默认 1，预检里改 strength_model。
  const nodes = {
    1: {
      class_type: 'UNETLoader',
      inputs: { unet_name: full ? UNET_FULL : UNET_LIGHT, weight_dtype: 'default' },
    },
    2: {
      class_type: 'CLIPLoader',
      inputs: { clip_name: full ? CLIP_BF16 : CLIP_NVFP4, type: 'minimax', device: 'default' },
    },
    3: {
      class_type: 'VAELoader',
      inputs: { vae_name: VAE_VIDEO },
    },
    4: {
      class_type: 'VAELoader',
      inputs: { vae_name: VAE_AUDIO },
    },
    5: {
      class_type: 'MiniMaxH3DirectorFaceRefine',
      inputs: {
        bd_grp_face_detect: '脸部检测设置',
        detector: 'face_yolov8m.pt',
        confidence: 0.35,
        crop_factor: 2.5,
        canvas_width: 768,
        canvas_height: 768,
        canvas_mode: 'manual',
        select: 'largest_face',
        bd_grp_face_sample: '采样设置',
        denoise: 0.4,
        steps: 8,
        sampler: 'euler',
        scheduler: 'simple',
        seed_mode: 'inherit',
        paste_region: 'face_only',
        mask_dilation: 16,
        feather: 24,
        colour_match: 1,
        blend: 1,
      },
    },
    6: {
      class_type: 'MiniMaxH3Director',
      inputs: {
        model: [ '10', 0 ],
        video_vae: [ '3', 0 ],
        audio_vae: [ '4', 0 ],
        clip: [ '2', 0 ],
        task_type: 't2v — 文生视频(Text to Video)',
        global_prompt: '一段连贯的镜头，动作自然，环境声和画面同时出现。',
        bd_grp_sample: '采样设置',
        cfg: 1,
        seed: 1,
        frame_rate: 24,
        width: 864,
        height: 480,
        ref_max_size: 864,
        total_frames: 124,
        timeline_data: '',
        steps: 25,
        sampler: 'res_multistep',
        scheduler: 'simple',
        shift_video: 12,
        shift_audio: 3,
        clear_vram_between_segments: true,
        clear_vram_before_face_refine: true,
        face_refine: [ '5', 0 ],
      },
    },
    7: {
      class_type: 'CreateVideo',
      inputs: { images: [ '6', 0 ], fps: [ '6', 2 ], audio: [ '6', 1 ] },
    },
    8: {
      class_type: 'SaveVideo',
      inputs: { video: [ '7', 0 ], filename_prefix: full ? 'video/h3-director-full' : 'video/h3-director', format: 'mp4' },
    },
    9: {
      class_type: 'LoraLoaderModelOnly',
      inputs: { model: [ '1', 0 ], lora_name: LORA_DETAIL, strength_model: 1 },
    },
    10: {
      class_type: 'LoraLoaderModelOnly',
      inputs: { model: [ '9', 0 ], lora_name: LORA_M3, strength_model: 1 },
    },
  };
  return nodes;
}

const DIRECTOR_TEMPLATES = [
  {
    name: '导演台-h3-轻量',
    category: 'image_to_video',
    line: 'director',
    suggested_vram_gb: 24,
    api_json: directorGraph(),
  },
  {
    name: '导演台-h3-满血',
    category: 'image_to_video',
    line: 'director',
    suggested_vram_gb: 64,
    api_json: directorGraph({ full: true }),
  },
];

const DIRECTOR_RENAMES = {
  '导演台-h3': '导演台-h3-轻量',
};

module.exports = { DIRECTOR_TEMPLATES, DIRECTOR_RENAMES };
