"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLang, type Bi } from "@/lib/i18n";

const properties: {
  image: string;
  alt: Bi;
  amount: Bi;
  growth: Bi;
  position: string;
}[] = [
  {
    image: "/image/images4.jpg",
    alt: { bn: "আধুনিক রিসোর্ট প্রপার্টি", en: "Modern resort property" },
    amount: { bn: "৳২৯,০০০/মাস", en: "৳29,000/month" },
    growth: { bn: "+৮% ↑", en: "+8% ↑" },
    position: "left-0 top-0",
  },
  {
    image: "/image/images5.jpg",
    alt: { bn: "আবাসিক বাড়ি", en: "Residential home" },
    amount: { bn: "৳১৪,০০০/মাস", en: "৳14,000/month" },
    growth: { bn: "+৬% ↑", en: "+6% ↑" },
    position: "left-[45%] sm:left-[52%] top-[34%]",
  },
  {
    image: "/image/images6.jpg",
    alt: { bn: "বাণিজ্যিক ভবন", en: "Commercial building" },
    amount: { bn: "৳১৫,০০০/মাস", en: "৳15,000/month" },
    growth: { bn: "+১২% ↑", en: "+12% ↑" },
    position: "bottom-0 left-2",
  },
];

export function RentalIncomeSection() {
  const { t } = useLang();

  return (
    <section className="overflow-hidden bg-slate-50 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -48, scale: 0.96 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto h-[430px] w-full max-w-[520px] sm:h-[500px]"
        >
          {properties.map((property, index) => (
            <motion.div
              key={property.image}
              initial={{ opacity: 0, y: index === 1 ? 40 : -24, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 1, delay: 0.2 * index, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute ${property.position} h-44 w-44 sm:h-52 sm:w-52 lg:h-56 lg:w-56`}
            >
              <div
                className="absolute inset-0 overflow-hidden bg-slate-700"
                style={{
                  clipPath:
                    "polygon(50% 0%, 91% 24%, 100% 72%, 69% 100%, 22% 91%, 0% 50%, 14% 18%)",
                }}
              >
                <Image
                  src={property.image}
                  alt={t(property.alt)}
                  fill
                  sizes="(max-width: 640px) 176px, (max-width: 1024px) 208px, 224px"
                  className="object-cover"
                />
              </div>

              <div className="absolute left-[52%] top-1/2 flex -translate-y-1/2 items-stretch overflow-hidden rounded-full bg-white shadow-xl">
                <span className="flex items-center px-3 py-3 text-xs font-semibold whitespace-nowrap text-[#10183e] sm:px-4 sm:text-sm">
                  {t(property.amount)}
                </span>
                <span className="flex items-center bg-emerald-500 px-3 text-xs font-bold whitespace-nowrap text-white sm:px-4 sm:text-sm">
                  {t(property.growth)}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 48 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <span className="mb-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-sm font-bold text-violet-600">
            2
          </span>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {t({
              bn: "নিয়মিত ভাড়ার আয় পান",
              en: "Automatically receive rental income",
            })}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            {t({
              bn: "প্রপার্টি থেকে ভাড়া আয় হলে আপনার শেয়ার অনুযায়ী আয়ের অংশ পান। আপনার বিনিয়োগের অগ্রগতি ও আয়ের বিবরণ ড্যাশবোর্ডে সহজেই দেখুন।",
              en: "When a property generates rental income, receive your share of the proceeds. Track your investment and income details from your dashboard.",
            })}
          </p>
          <p className="mt-6 text-xs leading-relaxed text-slate-500">
            {t({
              bn: "দেখানো অঙ্কগুলো উদাহরণমাত্র; প্রকৃত আয় প্রপার্টি ও বিনিয়োগের শর্তের ওপর নির্ভরশীল।",
              en: "Figures shown are illustrative; actual income depends on the property and investment terms.",
            })}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
