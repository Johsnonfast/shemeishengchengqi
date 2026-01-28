import React, { useState, useRef, useEffect } from 'react';
import { 
  Scissors, 
  RotateCw, 
  Sun, 
  Contrast, 
  Palette as PaletteIcon,
  Download,
  X,
  Check,
  Undo2,
  Redo2,
  Move,
  ZoomIn
} from 'lucide-react';
import { toast } from 'sonner';
import { ModalAnimation } from './animations/AnimatedComponents';

interface ImageEditorProps {
  imageUrl: string;
  onClose: () => void;
  onSave: (editedImageUrl: string) => void;
  isDark?: boolean;
}

export const ImageEditor: React.FC<ImageEditorProps> = ({
  imageUrl,
  onClose,
  onSave,
  isDark = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [currentImage, setCurrentImage] = useState<string>(imageUrl);
  const [activeTool, setActiveTool] = useState<string>('none');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [cropMode, setCropMode] = useState(false);
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 100, height: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [history, setHistory] = useState<string[]>([imageUrl]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // 初始化画布
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setOriginalImage(img);
      drawCanvas();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // 绘制画布
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = originalImage;

    if (!canvas || !ctx || !img) return;

    // 设置画布大小
    canvas.width = img.width;
    canvas.height = img.height;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 保存状态
    ctx.save();

    // 应用滤镜
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

    // 应用变换
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-canvas.width / 2 + position.x, -canvas.height / 2 + position.y);

    // 绘制图片
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // 恢复状态
    ctx.restore();

    // 绘制裁剪框
    if (cropMode) {
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
      ctx.setLineDash([]);
    }
  };

  // 更新画布
  useEffect(() => {
    drawCanvas();
  }, [brightness, contrast, saturation, rotation, cropArea, cropMode, scale, position]);

  // 应用编辑
  const applyEdits = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const editedUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCurrentImage(editedUrl);
      
      // 添加到历史记录
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(editedUrl);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      
      toast('编辑已应用');
    }
  };

  // 重置编辑
  const resetEdits = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setRotation(0);
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setCropMode(false);
    setActiveTool('none');
    toast('已重置所有编辑');
  };

  // 撤销
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentImage(history[historyIndex - 1]);
      toast('已撤销');
    }
  };

  // 重做
  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentImage(history[historyIndex + 1]);
      toast('已重做');
    }
  };

  // 下载编辑后的图片
  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `edited_image_${Date.now()}.jpg`;
          a.click();
          URL.revokeObjectURL(url);
          toast('图片已下载');
        }
      }, 'image/jpeg', 0.9);
    }
  };

  // 处理鼠标事件（裁剪）
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!cropMode) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDragging(true);
    setDragStart({ x, y });
    setCropArea({ x, y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !cropMode) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = x - dragStart.x;
    const height = y - dragStart.y;

    setCropArea({
      x: width < 0 ? x : dragStart.x,
      y: height < 0 ? y : dragStart.y,
      width: Math.abs(width),
      height: Math.abs(height)
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 应用裁剪
  const applyCrop = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!canvas || !ctx || !originalImage) return;

    const croppedCanvas = document.createElement('canvas');
    const croppedCtx = croppedCanvas.getContext('2d');
    
    if (!croppedCtx) return;

    croppedCanvas.width = cropArea.width;
    croppedCanvas.height = cropArea.height;

    croppedCtx.drawImage(
      canvas,
      cropArea.x, cropArea.y, cropArea.width, cropArea.height,
      0, 0, cropArea.width, cropArea.height
    );

    const croppedUrl = croppedCanvas.toDataURL('image/jpeg', 0.9);
    setCurrentImage(croppedUrl);
    setCropMode(false);
    
    // 更新历史记录
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(croppedUrl);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    toast('裁剪已应用');
  };

  const tools = [
    { id: 'brightness', icon: Sun, label: '亮度', value: brightness, setter: setBrightness, min: 0, max: 200 },
    { id: 'contrast', icon: Contrast, label: '对比度', value: contrast, setter: setContrast, min: 0, max: 200 },
    { id: 'saturation', icon: PaletteIcon, label: '饱和度', value: saturation, setter: setSaturation, min: 0, max: 200 },
  ];

  return (
    <ModalAnimation isOpen={true} onClose={onClose}>
      <div className={`rounded-2xl shadow-2xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold">图片编辑器</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={undo}
              disabled={historyIndex === 0}
              className={`p-2 rounded-lg transition-colors ${
                historyIndex === 0
                  ? 'opacity-50 cursor-not-allowed'
                  : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
              title="撤销"
            >
              <Undo2 size={16} />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex === history.length - 1}
              className={`p-2 rounded-lg transition-colors ${
                historyIndex === history.length - 1
                  ? 'opacity-50 cursor-not-allowed'
                  : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
              title="重做"
            >
              <Redo2 size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
              title="关闭"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4">
          {/* 工具栏 */}
          <div className="lg:col-span-1 space-y-4">
            {/* 编辑工具 */}
            <div className={`rounded-lg p-3 ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className="text-sm font-medium mb-3">编辑工具</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveTool('rotate')}
                  className={`p-2 rounded-lg flex flex-col items-center transition-colors ${
                    activeTool === 'rotate'
                      ? 'bg-indigo-500 text-white'
                      : isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                  }`}
                  title="旋转"
                >
                  <RotateCw size={16} />
                  <span className="text-xs mt-1">旋转</span>
                </button>
                <button
                  onClick={() => setCropMode(!cropMode)}
                  className={`p-2 rounded-lg flex flex-col items-center transition-colors ${
                    cropMode
                      ? 'bg-indigo-500 text-white'
                      : isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                  }`}
                  title="裁剪"
                >
                  <Scissors size={16} />
                  <span className="text-xs mt-1">裁剪</span>
                </button>
                <button
                  onClick={() => setScale(scale === 1 ? 1.2 : 1)}
                  className={`p-2 rounded-lg flex flex-col items-center transition-colors ${
                    scale !== 1
                      ? 'bg-indigo-500 text-white'
                      : isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                  }`}
                  title="缩放"
                >
                  <ZoomIn size={16} />
                  <span className="text-xs mt-1">缩放</span>
                </button>
                <button
                  onClick={() => setPosition({ x: 0, y: 0 })}
                  className={`p-2 rounded-lg flex flex-col items-center transition-colors ${
                    position.x !== 0 || position.y !== 0
                      ? 'bg-indigo-500 text-white'
                      : isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
                  }`}
                  title="移动"
                >
                  <Move size={16} />
                  <span className="text-xs mt-1">移动</span>
                </button>
              </div>
            </div>

            {/* 滤镜调整 */}
            {activeTool === 'none' && (
              <div className={`rounded-lg p-3 ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h4 className="text-sm font-medium mb-3">滤镜调整</h4>
                <div className="space-y-3">
                  {tools.map(tool => (
                    <div key={tool.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium flex items-center">
                          <tool.icon size={12} className="mr-1" />
                          {tool.label}
                        </label>
                        <span className="text-xs">{Math.round(tool.value)}%</span>
                      </div>
                      <input
                        type="range"
                        min={tool.min}
                        max={tool.max}
                        value={tool.value}
                        onChange={(e) => tool.setter(Number(e.target.value))}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 旋转控制 */}
            {activeTool === 'rotate' && (
              <div className={`rounded-lg p-3 ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h4 className="text-sm font-medium mb-3">旋转角度</h4>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-600"
                  />
                  <div className="text-center text-sm">{rotation}°</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setRotation(-90)}
                      className="p-2 text-xs rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      -90°
                    </button>
                    <button
                      onClick={() => setRotation(0)}
                      className="p-2 text-xs rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      0°
                    </button>
                    <button
                      onClick={() => setRotation(90)}
                      className="p-2 text-xs rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      90°
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="space-y-2">
              <button
                onClick={applyEdits}
                className="w-full py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center space-x-2"
              >
                <Check size={16} />
                <span>应用编辑</span>
              </button>
              {cropMode && (
                <button
                  onClick={applyCrop}
                  className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  应用裁剪
                </button>
              )}
              <button
                onClick={resetEdits}
                className="w-full py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重置
              </button>
              <button
                onClick={downloadImage}
                className="w-full py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Download size={16} />
                <span>下载</span>
              </button>
            </div>
          </div>

          {/* 画布区域 */}
          <div className="lg:col-span-3">
            <div className={`rounded-lg overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto cursor-crosshair"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
          </div>
        </div>

        {/* 底部操作 */}
        <div className="flex justify-end space-x-3 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => onSave(currentImage)}
            className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
          >
            保存编辑
          </button>
        </div>
      </div>
    </ModalAnimation>
  );
};