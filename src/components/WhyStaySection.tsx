"use client";

import { motion } from "framer-motion";
import {
  BedDouble,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Trees,
  Wind,
} from "lucide-react";
import type { PropertyInventory } from "@/types/homestay";

interface WhyStaySectionProps {
  inventory: PropertyInventory;
}

export function WhyStaySection({ inventory }: WhyStaySectionProps) {
  const reasons = [
    {
      icon: BedDouble,
      title: `${inventory.totalRooms} Comfortable Rooms & ${inventory.outhouses} Outhouse`,
      description: `Clean, restful bedrooms across ${inventory.totalRooms} rooms plus ${inventory.outhouses} separate outhouse with fresh white bedding.`,
    },
    {
      icon: Wind,
      title: "AC & Non-AC Options",
      description:
        "Choose simple, budget-friendly Non-AC rooms or cool AC comfort.",
    },
    {
      icon: Sparkles,
      title: "Peaceful Environment",
      description:
        "Quiet residential surroundings suited for an unhurried Kerala stay.",
    },
    {
      icon: Trees,
      title: "Garden Surroundings",
      description:
        "Lush greenery, flowering plants, and a serene garden entrance pathway.",
    },
    {
      icon: MessageCircle,
      title: "Easy Call & WhatsApp Enquiry",
      description:
        "Check availability and confirm rates directly with the host by phone or WhatsApp.",
    },
    {
      icon: HeartHandshake,
      title: "Friendly Hospitality",
      description:
        "Warm, attentive, family-friendly welcome with kitchen facility available so you feel at home.",
    },
  ];

  return (
    <section
      aria-labelledby="why-aveariah-heading"
      className="border-t border-[#153C50]/10 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
              Why Stay With Us
            </span>
          </div>
          <h2
            id="why-aveariah-heading"
            className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
          >
            Why Choose Aveariah?
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="rounded-2xl border border-[#153C50]/10 bg-[#F7F4EC]/75 p-5 sm:p-6"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#153C50] shadow-xs ring-1 ring-[#C9A24A]/35">
                  <Icon className="h-5 w-5 text-[#8A6A1F]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#153C50]">
                  {reason.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#123E50]/80">
                  {reason.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
