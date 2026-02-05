import React from 'react';
import { Zap, Target, Lock } from 'lucide-react';

export const Features: React.FC = () => {
  const features = [
    {
      icon: <Zap className="text-luxe-gold" size={32} />,
      title: "วิเคราะห์รวดเร็ว",
      description: "ประมวลผลรูปภาพทันทีด้วย AI ขั้นสูง ไม่ต้องรอนาน"
    },
    {
      icon: <Target className="text-luxe-pink" size={32} />,
      title: "แม่นยำสูง",
      description: "วิเคราะห์สีผิวและโทนสีได้อย่างละเอียดด้วยเทคโนโลยี Vision ล่าสุด"
    },
    {
      icon: <Lock className="text-purple-500" size={32} />,
      title: "ปลอดภัยและเป็นส่วนตัว",
      description: "ข้อมูลของคุณจะถูกเก็บรักษาอย่างปลอดภัย"
    }
  ];

  return (
    <section id="features" className="py-20 bg-white dark:bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            ทรงพลัง. แม่นยำ. มืออาชีพ.
          </h2>
          <p className="mt-4 text-gray-500 dark:text-gray-400">
            ออกแบบมาเพื่อช่วยให้คุณดูดีที่สุดในทุกวัน
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="p-8 rounded-3xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:border-luxe-pink/30 hover:shadow-xl transition-all duration-300 group"
            >
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-black border border-gray-100 dark:border-white/10 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};