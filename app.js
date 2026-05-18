// ==================== 常量 ====================
const FACE_API_MODEL_PATH = 'lib/face-api.js/models';
const WORKER_URL = 'https://your-worker.workers.dev/api/analyze'; // 替换为实际 Worker URL

// ==================== 状态 ====================
let currentView = 'intro';
let uploadedImage = null;
let faceDescriptor = null;
let analysisResult = null;

// ==================== DOM 元素 ====================
const views = {
  intro: document.getElementById('view-intro'),
  upload: document.getElementById('view-upload'),
  waiting: document.getElementById('view-waiting'),
  payment: document.getElementById('view-payment'),
  result: document.getElementById('view-result')
};

// ==================== 视图导航 ====================
function showView(viewName) {
  Object.values(views).forEach(v => v.classList.remove('active'));
  views[viewName].classList.add('active');
  currentView = viewName;
}

// ==================== 上传页逻辑 ====================
document.getElementById('btn-upload').addEventListener('click', () => {
  showView('upload');
});

document.getElementById('btn-select-photo').addEventListener('click', () => {
  document.getElementById('file-input').click();
});

document.getElementById('file-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    handleImageSelect(file);
  }
});

document.getElementById('upload-area').addEventListener('click', () => {
  document.getElementById('file-input').click();
});

document.getElementById('btn-take-photo').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.capture = 'environment';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageSelect(file);
    }
  };
  input.click();
});

function handleImageSelect(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedImage = new Image();
    uploadedImage.onload = () => {
      const preview = document.getElementById('preview-image');
      preview.src = e.target.result;
      preview.hidden = false;
      document.querySelector('.upload-placeholder').hidden = true;
      document.getElementById('btn-start-analysis').disabled = false;
    };
    uploadedImage.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

document.getElementById('btn-start-analysis').addEventListener('click', async () => {
  if (!uploadedImage) return;
  showView('waiting');
  await runAnalysis();
});

async function runAnalysis() {
  const progressFill = document.getElementById('progress-fill');
  const progressSteps = [20, 40, 60, 80, 100];

  try {
    // 步骤 1: 加载 face-api 模型
    progressFill.style.width = progressSteps[0] + '%';
    await faceapi.nets.tinyFaceDetector.loadFromUri(FACE_API_MODEL_PATH);
    await faceapi.nets.faceLandmark68TinyNet.loadFromUri(FACE_API_MODEL_PATH);

    // 步骤 2: 检测人脸
    progressFill.style.width = progressSteps[1] + '%';
    const detections = await faceapi.detectAllFaces(uploadedImage, new faceapi.TinyFaceDetectorOptions());

    if (detections.length === 0) {
      alert('未检测到人脸，请上传清晰的正面照片');
      showView('upload');
      return;
    }

    // 步骤 3: 获取面部特征点
    progressFill.style.width = progressSteps[2] + '%';
    const landmarks = await faceapi.detectFaceLandmarks68Tiny(uploadedImage, detections[0]);

    // 步骤 4: 提取面部特征
    progressFill.style.width = progressSteps[3] + '%';
    faceDescriptor = extractFaceFeatures(landmarks, detections[0]);

    // 步骤 5: 调用 AI API
    progressFill.style.width = progressSteps[4] + '%';
    analysisResult = await callAnalysisAPI(faceDescriptor);

    // 步骤 6: 显示付费页
    showView('payment');

  } catch (error) {
    console.error('分析错误:', error);
    alert('分析失败，请重试');
    showView('upload');
  }
}

function extractFaceFeatures(landmarks, detection) {
  const box = detection.box;
  const jaw = landmarks.jaw;
  const leftEye = landmarks.leftEye;
  const rightEye = landmarks.rightEye;
  const nose = landmarks.nose;
  const mouth = landmarks.mouth;
  const leftEyebrow = landmarks.leftEyebrow;
  const rightEyebrow = landmarks.rightEyebrow;

  // 计算脸部长宽比
  const faceRatio = box.height / box.width;

  // 计算眼距比例
  const leftEyeCenter = averagePoint(leftEye);
  const rightEyeCenter = averagePoint(rightEye);
  const eyeDistance = distance(leftEyeCenter, rightEyeCenter);
  const eyeDistanceRatio = eyeDistance / box.width;

  // 计算眉毛角度
  const eyebrowAngle = calculateAngle(leftEyebrow[0], leftEyebrow[3]);

  // 计算鼻子比例
  const noseBridge = distance(nose[0], nose[3]);
  const noseWidth = distance(nose[4], nose[8]);
  const noseRatio = noseBridge / noseWidth;

  // 计算嘴唇比例
  const upperLip = mouth[0];
  const lowerLip = mouth[6];
  const lipRatio = distance(upperLip, lowerLip) / distance(mouth[0], mouth[6]);

  return {
    faceRatio: faceRatio.toFixed(2),
    eyeDistanceRatio: eyeDistanceRatio.toFixed(2),
    eyebrowAngle: eyebrowAngle.toFixed(1),
    noseRatio: noseRatio.toFixed(2),
    lipRatio: lipRatio.toFixed(2),
    box: {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height
    }
  };
}

function averagePoint(points) {
  const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
}

function distance(p1, p2) {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

function calculateAngle(p1, p2) {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI;
}

async function callAnalysisAPI(faceData) {
  const prompt = buildAnalysisPrompt(faceData);

  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt,
        user_id: 'user_' + Date.now()
      })
    });

    if (!response.ok) {
      throw new Error('API 请求失败');
    }

    const data = await response.json();
    return parseAnalysisResult(data.text);

  } catch (error) {
    console.error('API 错误:', error);
    // 返回模拟数据用于测试
    return getMockAnalysisResult();
  }
}

function buildAnalysisPrompt(faceData) {
  return `你是一位面相大师，精通《麻衣神相》《柳庄相法》《冰鉴》等古籍。
根据以下面部特征，给出专业面相分析：

面部特征数据：
- 脸型：${faceData.faceRatio > 1.3 ? '长脸' : faceData.faceRatio < 0.9 ? '圆脸' : '椭圆脸'}
- 眼睛间距：${faceData.eyeDistanceRatio > 0.35 ? '宽' : faceData.eyeDistanceRatio < 0.3 ? '窄' : '中等'}
- 眉毛角度：${faceData.eyebrowAngle > 10 ? '上扬' : faceData.eyebrowAngle < -10 ? '下垂' : '平直'}
- 鼻子形态：${faceData.noseRatio > 1.5 ? '高挺' : faceData.noseRatio < 1.2 ? '圆润' : '标准'}
- 嘴唇形态：${faceData.lipRatio > 0.5 ? '厚唇' : faceData.lipRatio < 0.4 ? '薄唇' : '中等'}

请从以下五个维度进行分析，每个维度附带星级评分（1-5星）和古籍引用：
1. 性格特质
2. 感情姻缘
3. 事业发展
4. 健康提示
5. 人生建议

要求：
- 语言专业但易懂
- 每个维度开头引用对应古籍原文（用《》标注出处）
- 评分用星级符号表示
- JSON格式输出`;
}

function parseAnalysisResult(text) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.log('解析错误，使用文本格式');
  }
  return getMockAnalysisResult();
}

function getMockAnalysisResult() {
  return {
    personality: {
      stars: 4,
      quote: '《麻衣神相》云："眉为保寿官，清秀而弯者贵。"',
      text: '你的眉毛浓密且平直，代表你性格沉稳踏实，做事认真负责。待人真诚，注重承诺，言出必行。'
    },
    love: {
      stars: 3,
      quote: '《柳庄相法》记载："眼为监察官，眼神清秀者感情专一。"',
      text: '你的眼睛清澈，眼神温和，在感情中倾向于认真专一。需注意在沟通中表达真实情感。'
    },
    career: {
      stars: 4,
      quote: '《冰鉴》曰："鼻为审辨官，端庄挺直者事业有成。"',
      text: '你的鼻子端正挺直，具备清晰的思维和判断力。适合需要分析能力和决策力的工作。'
    },
    health: {
      stars: 3,
      quote: '《麻衣神相》："额为寿宫，丰满光润者福寿。"',
      text: '你的额头饱满，体质良好。平时注意规律作息，适量运动即可保持健康。'
    },
    advice: {
      stars: 4,
      quote: '《柳庄相法》："凡相，观其神骨为先。"',
      text: '建议你把握时机，敢于尝试新事物。多与志同道合者交流，相互学习，共同进步。'
    }
  };
}

// ==================== 付费页逻辑 ====================
document.getElementById('btn-unlock').addEventListener('click', () => {
  // V1: 信任模式解锁
  showResult();
});

function showResult() {
  showView('result');
  displayResult(analysisResult);
  generateResultCanvas();
}

function displayResult(result) {
  ['personality', 'love', 'career', 'health', 'advice'].forEach(dimension => {
    const r = result[dimension];
    document.getElementById(`stars-${dimension}`).textContent = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
    document.getElementById(`quote-${dimension}`).textContent = r.quote;
    document.getElementById(`text-${dimension}`).textContent = r.text;
  });
}

async function generateResultCanvas() {
  const resultContainer = document.getElementById('view-result');

  try {
    const canvas = await html2canvas(resultContainer, {
      backgroundColor: '#FAF8F5',
      scale: 2
    });

    const resultCanvas = document.getElementById('result-canvas');
    resultCanvas.width = canvas.width;
    resultCanvas.height = canvas.height;
    const ctx = resultCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0);
  } catch (error) {
    console.error('画布生成错误:', error);
  }
}

// ==================== 结果页逻辑 ====================
document.getElementById('btn-save-image').addEventListener('click', () => {
  const canvas = document.getElementById('result-canvas');
  const link = document.createElement('a');
  link.download = '面相分析结果.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

document.getElementById('btn-restart').addEventListener('click', () => {
  uploadedImage = null;
  faceDescriptor = null;
  analysisResult = null;
  document.getElementById('preview-image').hidden = true;
  document.getElementById('preview-image').src = '';
  document.querySelector('.upload-placeholder').hidden = false;
  document.getElementById('btn-start-analysis').disabled = true;
  document.getElementById('file-input').value = '';
  document.getElementById('progress-fill').style.width = '0%';
  showView('intro');
});

// ==================== 初始化 ====================
async function init() {
  // 后台预热模型
  setTimeout(async () => {
    try {
      await faceapi.nets.tinyFaceDetector.loadFromUri(FACE_API_MODEL_PATH);
      console.log('Face-api 模型已加载');
    } catch (error) {
      console.warn('模型预加载跳过:', error);
    }
  }, 1000);
}

init();