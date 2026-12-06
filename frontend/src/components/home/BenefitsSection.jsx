import React from 'react';
import { Truck, Smartphone, MessageCircle, Heart } from 'lucide-react';

export const BenefitsSection = () => {
  const benefits = [
    {
      title: 'Envíos a Todo Costa Rica',
      desc: 'Entregas seguras por Istmo Center y mensajería express en el GAM. Envío gratis en compras mayores a ₡35,000.',
      icon: Truck
    },
    {
      title: 'Pago con SINPE Móvil Oficial',
      desc: 'Paga directo con SINPE Móvil o transferencia bancaria, de forma simple, inmediata y segura.',
      icon: Smartphone
    },
    {
      title: 'Asesoría Cálida por WhatsApp',
      desc: 'Te ayudamos con cariño sobre aromas, medidas, disponibilidad y sugerencias de regalos para tus fechas especiales.',
      icon: MessageCircle
    },
    {
      title: 'Empaque Hecho con Amor',
      desc: 'Cada compra es empacada a mano, perfumada con nuestra esencia insignia y sellada con un detalle especial.',
      icon: Heart
    }
  ];

  return (
    <section className="w-full bg-gradient-to-b from-[#FAF3EB] via-[#FDF8F3] to-[#F5EBF1] text-[#1A0D26] py-16 sm:py-20 px-4 sm:px-8 border-y border-[#E9DCD0] relative overflow-hidden">
      {/* Brillos ambientales suaves para dar profundidad */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-gold-light/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-galaxy-light/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {benefits.map((b, idx) => {
          const Icon = b.icon;
          return (
            <div
              key={idx}
              className="group relative rounded-3xl bg-gradient-to-b from-white via-white to-[#FCF8F4] p-6 sm:p-7 border border-[#E7DBD0] border-t-white shadow-[0_18px_38px_-16px_rgba(43,18,76,0.16),0_4px_12px_-4px_rgba(184,134,11,0.10)] hover:-translate-y-1.5 hover:border-gold-DEFAULT/45 hover:shadow-[0_26px_48px_-14px_rgba(43,18,76,0.22),0_10px_24px_-6px_rgba(212,175,55,0.22)] transition-all duration-300 flex flex-col items-center text-center space-y-3.5"
            >
              {/* Reflejo dorado superior */}
              <div
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold-DEFAULT/45 to-transparent"
                aria-hidden="true"
              />

              {/* Medallón 3D Dorado */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F6E8CE] border border-gold-DEFAULT/45 flex items-center justify-center text-[#A87708] shadow-[0_10px_22px_-8px_rgba(184,134,11,0.38),inset_0_2px_4px_rgba(255,255,255,0.95)] group-hover:scale-105 group-hover:-translate-y-0.5 transition-transform duration-300 mb-0.5">
                <Icon className="w-7 h-7 stroke-[1.75]" />
              </div>

              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#160826] tracking-tight">
                {b.title}
              </h3>

              <p className="text-[14.5px] text-[#453755] leading-relaxed font-sans">{b.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BenefitsSection;
