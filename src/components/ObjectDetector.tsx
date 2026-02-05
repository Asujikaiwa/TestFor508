import React, { useState, useRef } from 'react';
import { Upload, RefreshCw, Scan, Sparkles, Loader2 } from 'lucide-react';
import { detectObjects } from '../services/roboflowService';
import { analyzeImageStyle } from '../services/geminiService';
import { databaseService, type User } from '../services/userService';

interface ObjectDetectorProps {
  user: User;
}

export const ObjectDetector: React.FC<ObjectDetectorProps> = ({ user }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [results, setResults] = useState<any[] | null>(null);
  const [styleAdvice, setStyleAdvice] = useState<string | null>(null);
  const [detectedTone, setDetectedTone] = useState<'warm' | 'cool' | 'neutral' | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImage(result);
        setResults(null);
        setStyleAdvice(null);
        setDetectedTone(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const drawBoundingBoxes = (predictions: any[], tone: 'warm' | 'cool' | 'neutral' | null) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = image;
    
    img.onload = () => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        predictions.forEach(pred => {
            const x = pred.x - (pred.width / 2);
            const y = pred.y - (pred.height / 2);
            
            // 1. Determine Color based on Tone
            let strokeColor = '#d4af37'; // Default Gold
            let labelBg = 'rgba(255, 107, 157, 0.9)'; // Default Pink
            
            if (tone === 'warm') {
                strokeColor = '#f97316'; // Orange
                labelBg = 'rgba(249, 115, 22, 0.9)';
            } else if (tone === 'cool') {
                strokeColor = '#3b82f6'; // Blue
                labelBg = 'rgba(59, 130, 246, 0.9)';
            } else if (tone === 'neutral') {
                strokeColor = '#10b981'; // Emerald
                labelBg = 'rgba(16, 185, 129, 0.9)';
            } else if (!tone) {
                // Analyzing state
                strokeColor = '#9ca3af'; // Gray
                labelBg = 'rgba(75, 85, 99, 0.8)';
            }

            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 4;
            ctx.strokeRect(x, y, pred.width, pred.height);

            // 2. Determine Label Text based on Tone (User Request: "วัตถุที่ตรวจพบ อยากให้บอกเป็นคำที่ บอกผลลัพธ์เดียวกันกับ Tone")
            let labelText = "กำลังวิเคราะห์...";
            
            if (tone) {
                if (tone === 'warm') labelText = `Warm Tone (โทนร้อน)`;
                else if (tone === 'cool') labelText = `Cool Tone (โทนเย็น)`;
                else if (tone === 'neutral') labelText = `Neutral Tone (โทนกลาง)`;
            } else {
                // While waiting for Gemini, show specific status
                labelText = "กำลังระบุสีผิว...";
            }

            // Draw Label Background
            ctx.font = 'bold 16px Inter';
            const textWidth = ctx.measureText(labelText).width + 20;
            ctx.fillStyle = labelBg;
            ctx.fillRect(x, y - 30, textWidth, 30);

            // Draw Label Text
            ctx.fillStyle = 'white';
            ctx.fillText(labelText, x + 5, y - 8);
        });
    };
  };

  const handleAnalysis = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    setResults(null);
    setStyleAdvice(null);
    setDetectedTone(null);

    try {
      // 1. Detect Objects (Roboflow)
      setStatusText('กำลังตรวจจับวัตถุด้วย AI...');
      const predictions = await detectObjects(image);
      setResults(predictions);
      
      // Draw boxes immediately with "Analyzing..." label
      setTimeout(() => drawBoundingBoxes(predictions, null), 100);

      // 2. Analyze Personal Color (Gemini)
      setStatusText('Gemini Stylist กำลังวิเคราะห์...');
      const { text, tone } = await analyzeImageStyle(image);
      
      setStyleAdvice(text);
      setDetectedTone(tone);

      // Redraw boxes with the final Tone label
      setTimeout(() => drawBoundingBoxes(predictions, tone), 100);

      // 3. Save to History
      await databaseService.saveAnalysisRecord(user.username, {
        date: new Date().toISOString(),
        imagePreview: image.substring(0, 100) + '...',
        detections: predictions,
        styleAdvice: text
      });

    } catch (error) {
      console.error(error);
      setStyleAdvice("เกิดข้อผิดพลาดในการวิเคราะห์ โปรดลองใหม่อีกครั้ง");
    } finally {
      setIsAnalyzing(false);
      setStatusText('');
    }
  };

  const reset = () => {
    setImage(null);
    setResults(null);
    setStyleAdvice(null);
    setDetectedTone(null);
  };

  // Determine border color based on tone
  const getBorderColor = () => {
    switch (detectedTone) {
      case 'warm': return 'border-orange-400 shadow-[0_0_30px_rgba(251,146,60,0.5)]';
      case 'cool': return 'border-blue-400 shadow-[0_0_30px_rgba(96,165,250,0.5)]';
      case 'neutral': return 'border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.5)]';
      default: return 'border-gray-200 dark:border-white/10';
    }
  };

  return (
    <section id="detection" className="py-12 px-4 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left: Image Area */}
        <div className={`bg-white dark:bg-luxe-dark border-4 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-sm min-h-[500px] flex flex-col transition-all duration-1000 ${getBorderColor()}`}>
           {!image ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex flex-col items-center justify-center cursor-pointer group hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border-2 border-dashed border-gray-300 dark:border-gray-700 m-4 rounded-2xl"
            >
              <div className="w-20 h-20 rounded-full bg-luxe-gold/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Upload className="text-luxe-gold" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">อัปโหลดรูปภาพ</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">เพื่อวิเคราะห์สีผิวและสไตล์การแต่งตัว</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload} 
              />
            </div>
          ) : (
            <div className="relative flex-1 bg-gray-900 flex items-center justify-center overflow-hidden">
                {!results ? (
                    <img src={image} alt="Preview" className="max-h-[500px] w-auto object-contain" />
                ) : (
                    <canvas 
                        ref={canvasRef} 
                        width={640} 
                        height={640}
                        className="max-h-[500px] w-auto object-contain" 
                    />
                )}

                {isAnalyzing && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                        <div className="relative">
                            <div className="w-20 h-20 border-4 border-luxe-gold/30 rounded-full"></div>
                            <div className="w-20 h-20 border-4 border-luxe-gold border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                        </div>
                        <p className="text-white text-lg font-medium tracking-wide mt-6 animate-pulse">{statusText}</p>
                    </div>
                )}
            </div>
          )}

          {/* Action Bar */}
          {image && (
             <div className="p-6 bg-white dark:bg-luxe-darker border-t border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <button 
                    onClick={reset}
                    className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center gap-2 font-medium"
                >
                    <RefreshCw size={18} />
                    เริ่มใหม่
                </button>
                
                {!isAnalyzing && !styleAdvice && (
                    <button 
                        onClick={handleAnalysis}
                        className="px-6 py-2 rounded-xl bg-gradient-to-r from-luxe-gold to-yellow-600 text-white shadow-lg shadow-yellow-600/20 hover:shadow-yellow-600/40 hover:scale-105 transition-all flex items-center gap-2 font-bold"
                    >
                        <Sparkles size={18} />
                        วิเคราะห์สไตล์
                    </button>
                )}
            </div>
          )}
        </div>

        {/* Right: Results Area */}
        <div className="space-y-6">
           {/* Style Advice Card */}
           <div className={`h-full bg-white dark:bg-luxe-dark border border-gray-200 dark:border-white/10 rounded-3xl shadow-xl p-8 transition-all duration-500 ${styleAdvice ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-10'}`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="text-3xl">🎨</span> ผลลัพธ์ Personal Color
                </h3>
                {detectedTone && (
                  <span className={`px-4 py-1 rounded-full text-white text-sm font-bold uppercase tracking-wider
                    ${detectedTone === 'warm' ? 'bg-orange-500' : detectedTone === 'cool' ? 'bg-blue-500' : 'bg-emerald-500'}
                  `}>
                    {detectedTone} Tone
                  </span>
                )}
              </div>
              
              {!styleAdvice ? (
                <div className="h-64 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                   <Scan size={48} className="mb-4 opacity-50" />
                   <p>อัปโหลดรูปภาพเพื่อดูผลการวิเคราะห์</p>
                </div>
              ) : (
                <div className="prose dark:prose-invert max-w-none">
                   <div className={`p-6 rounded-2xl border mb-6
                      ${detectedTone === 'warm' ? 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800' : 
                        detectedTone === 'cool' ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800' : 
                        'bg-luxe-gold/10 border-luxe-gold/30'}
                   `}>
                      <h4 className={`font-bold text-lg mb-2 uppercase tracking-wider
                        ${detectedTone === 'warm' ? 'text-orange-600 dark:text-orange-400' : 
                          detectedTone === 'cool' ? 'text-blue-600 dark:text-blue-400' : 
                          'text-luxe-gold'}
                      `}>คำแนะนำจากสไตลิสต์</h4>
                      <div className="whitespace-pre-line text-gray-700 dark:text-gray-200 leading-relaxed">
                        {styleAdvice}
                      </div>
                   </div>
                   
                   {/* Detection Tags - Adjusted to just show count or meaningful summary since box labels are now Tone */}
                   {results && results.length > 0 && (
                     <div>
                       <h5 className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-3">การตรวจจับ</h5>
                       <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1 bg-gray-100 dark:bg-white/10 rounded-full text-xs font-medium">
                               พบวัตถุ {results.length} รายการ
                          </span>
                       </div>
                     </div>
                   )}
                </div>
              )}
           </div>
        </div>
      </div>
    </section>
  );
};