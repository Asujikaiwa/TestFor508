import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-luxe-gold/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-40 right-10 w-64 h-64 bg-luxe-pink/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 dark:from-white dark:via-gray-200 dark:to-gray-400 animate-slide-up leading-tight">
          ค้นหาสไตล์ที่ใช่<br/>ด้วย AI อัจฉริยะ
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 dark:text-gray-400 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          วิเคราะห์ Personal Color และแนะนำการแต่งตัวระดับมืออาชีพ
          <span className="text-luxe-pink font-medium ml-1">แม่นยำและรวดเร็ว</span>
        </p>
      </div>
    </section>
  );
};