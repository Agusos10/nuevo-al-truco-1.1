/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, MapPin, Award, ShieldAlert, Sparkles, Users } from 'lucide-react';
import { TRUCO_GLOSSARY, MAZO_RULES } from '../data/trucoData';

type TabType = 'Glossary' | 'Roles' | 'Team';

const TEAM_COMMUNICATIONS = [
  {
    term: '“Vení” (Vení a mi / Jugá bajito)',
    meaning: 'Tu compañero te pide que juegues una carta bajita (de bajo poder) para quemar la baza. Significa que él juego o guardará una carta extremadamente fuerte (como el Ancho de Espada o de Basto) lista para cerrar la mano y asegurar el punto.',
  },
  {
    term: '“Vamos” (Juego bajito para vos)',
    meaning: 'Tu compañero te avisa que él va a jugar una carta de bajo valor para dejarte el lugar libre, con el objetivo de que vos ganes la baza con una carta alta. No tires tus cartas fuertes en vano.',
  },
  {
    term: '“Pasá” (Dejala pasar)',
    meaning: 'Significa desestimar la baza actual para que el oponente se entusiasme y gaste sus naipes principales. Permite que el equipo concentre toda su fuerza en las últimas manos.',
  },
  {
    term: '“Cargá” (Forzar al oponente)',
    meaning: 'Te indica que tires tu mejor carta disponible para obligar al jugador rival de la derecha a "quemar" su mejor naipe o revelar si tiene cartas bravas.',
  },
  {
    term: '“Cuidá” (Reservá tu fuerza)',
    meaning: 'Te advierte que guardes tu carta más brava para la última mano (tercera mano) y no te apresures a jugarla precipitadamente.',
  },
  {
    term: '“Es mía” o “Dejamela”',
    meaning: 'Tu compañero te avisa que él tiene material suficiente para ganar la baza cómodamente, indicándote que guardes tu naipe valioso para no desperdiciarlo.'
  }
];

export default function TraditionalRulesGlossary() {
  const [activeTab, setActiveTab] = useState<TabType>('Glossary');

  return (
    <div id="glossary_rules_panel" className="bg-white border border-[#d4d4c9] rounded-2xl p-5 shadow-felt">
      {/* Component Title & Tab Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#d4d4c9]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#5A5A40] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#5A5A40]" />
            Códigos de Truco y Reglamento de Mesa
          </h2>
          <p className="text-xs text-[#8a8a75]">
            Familiarizate con el vocabulario tradicional ("La Mentira", "Rabón") y el orden reglamentario del reparto de cartas.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-[#edece3] p-1 rounded-xl border border-[#d4d4c9] shrink-0 overflow-x-auto max-w-full">
          <button
            id="tab_rules_glossary"
            onClick={() => setActiveTab('Glossary')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Glossary'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#8a8a75] hover:text-[#5A5A40]'
            }`}
          >
            Códigos y Jerga 🗣️
          </button>
          <button
            id="tab_rules_roles"
            onClick={() => setActiveTab('Roles')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Roles'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#8a8a75] hover:text-[#5A5A40]'
            }`}
          >
            Dador, Mano y Pie 🃏
          </button>
          <button
            id="tab_rules_team"
            onClick={() => setActiveTab('Team')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Team'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#8a8a75] hover:text-[#5A5A40]'
            }`}
          >
            Señas de Equipo (4 y 6) 👥
          </button>
        </div>
      </div>

      {/* Glossary Terms Tab */}
      {activeTab === 'Glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TRUCO_GLOSSARY.map((item, index) => {
            const isSpecialTerm = item.term.includes('Perdedoras') || item.term.includes('viejas');
            return (
              <div
                id={`glossary_item_${index}`}
                key={index}
                className="bg-[#edece3]/25 hover:bg-[#edece3]/45 border border-[#d4d4c9] hover:border-[#5A5A40]/30 rounded-xl p-4 transition-all duration-200 flex items-start gap-3.5 group animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isSpecialTerm ? 'bg-[#5A5A40]/10 text-[#5A5A40]' : 'bg-white border border-[#d4d4c9] text-stone-500'
                }`}>
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#424231] group-hover:text-[#5A5A40] transition-colors flex items-center gap-1.5">
                    {item.term}
                    {isSpecialTerm && (
                      <span className="text-[9px] bg-[#5A5A40]/10 text-[#5A5A40] px-1.5 rounded-full uppercase tracking-wider font-mono font-semibold">
                        Especial Envido
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-[#8a8a75] mt-1 leading-relaxed">
                    {item.meaning}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'Roles' ? (
        /* Dealer and Position Rules Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAZO_RULES.map((rule, idx) => {
            const isMano = rule.title.includes('Mano');
            const isPie = rule.title.includes('Pie');

            return (
              <div
                id={`role_rule_item_${idx}`}
                key={idx}
                className="bg-white border border-[#d4d4c9] rounded-xl p-4 flex items-start gap-3.5 animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isMano 
                    ? 'bg-[#5A5A40]/15 text-[#5A5A40]' 
                    : isPie 
                    ? 'bg-[#5A5A40]/10 text-[#5A5A40]' 
                    : 'bg-[#edece3] text-[#8a8a75]'
                }`}>
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#424231] flex items-center gap-2">
                    {rule.title}
                    {isMano && (
                      <span className="text-[9px] bg-[#5A5A40]/10 text-[#5A5A40] px-1.5 rounded-full uppercase font-mono font-semibold">
                        Prioridad Absoluta ⭐️
                      </span>
                    )}
                    {isPie && (
                      <span className="text-[9px] bg-[#edece3] text-[#5A5A40] px-1.5 rounded-full uppercase font-mono font-semibold border border-[#d4d4c9]">
                        Estratega 🧠
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-[#8a8a75] mt-1.5 leading-relaxed">
                    {rule.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Team Communications Rules Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEAM_COMMUNICATIONS.map((item, index) => {
            const isVeniVamos = item.term.includes('Vení') || item.term.includes('Vamos');
            return (
              <div
                id={`team_comm_item_${index}`}
                key={index}
                className="bg-[#edece3]/25 hover:bg-[#edece3]/45 border border-[#d4d4c9] hover:border-[#5A5A40]/30 rounded-xl p-4 transition-all duration-200 flex items-start gap-3.5 group animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isVeniVamos ? 'bg-[#5A5A40]/15 text-[#5A5A40]' : 'bg-white border border-[#d4d4c9] text-stone-500'
                }`}>
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#424231] group-hover:text-[#5A5A40] transition-colors flex items-center gap-1.5">
                    {item.term}
                    {isVeniVamos && (
                      <span className="text-[9px] bg-[#5A5A40]/10 text-[#5A5A40] px-1.5 rounded-full uppercase tracking-wider font-mono font-semibold">
                        Clave de Equipo 🤝
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-[#8a8a75] mt-1 leading-relaxed">
                    {item.meaning}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rules Footer Alert Box */}
      <div className="mt-4 bg-[#edece3]/35 border border-[#d4d4c9] rounded-xl p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#5A5A40] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-[#424231]">¿Cómo funciona una partida de cartas típica?</h4>
          <p className="text-[11.5px] text-[#8a8a75] mt-1 leading-relaxed font-serif italic">
            Se juegan 3 manos por ronda (primera, segunda y tercera mano) para acumular puntos (hasta alcanzar 15 o 30 totales para ganar la partida). En cada mano, cada jugador juega una de sus tres cartas boca arriba en la mesa. Ganar 2 de las 3 manos te otorga los puntos de Truco en juego. ¡Fácil de jugar pero lleno de trucos de psicología mental!
          </p>
        </div>
      </div>
    </div>
  );
}
