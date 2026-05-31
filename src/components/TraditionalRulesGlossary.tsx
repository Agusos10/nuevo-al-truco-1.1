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
    <div id="glossary_rules_panel" className="bg-white border border-[#CBDFF2] rounded-2xl p-5 shadow-felt">
      {/* Component Title & Tab Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#CBDFF2]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#74ACDF] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#74ACDF]" />
            Códigos de Truco y Reglamento de Mesa
          </h2>
          <p className="text-xs text-[#475569]">
            Familiarizate con el vocabulario tradicional ("La Mentira", "Rabón") y el orden reglamentario del reparto de cartas.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-[#EBF4FC] p-1 rounded-xl border border-[#CBDFF2] shrink-0 overflow-x-auto max-w-full">
          <button
            id="tab_rules_glossary"
            onClick={() => setActiveTab('Glossary')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Glossary'
                ? 'bg-[#74ACDF] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#74ACDF]'
            }`}
          >
            Códigos y Jerga 🗣️
          </button>
          <button
            id="tab_rules_roles"
            onClick={() => setActiveTab('Roles')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Roles'
                ? 'bg-[#74ACDF] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#74ACDF]'
            }`}
          >
            Dador, Mano y Pie ⚔️
          </button>
          <button
            id="tab_rules_team"
            onClick={() => setActiveTab('Team')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all shrink-0 ${
              activeTab === 'Team'
                ? 'bg-[#74ACDF] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#74ACDF]'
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
                className="bg-[#EBF4FC]/25 hover:bg-[#EBF4FC]/45 border border-[#CBDFF2] hover:border-[#74ACDF]/30 rounded-xl p-4 transition-all duration-200 flex items-start gap-3.5 group animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isSpecialTerm ? 'bg-[#74ACDF]/10 text-[#74ACDF]' : 'bg-white border border-[#CBDFF2] text-stone-500'
                }`}>
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#1E293B] group-hover:text-[#74ACDF] transition-colors flex items-center gap-1.5">
                    {item.term}
                    {isSpecialTerm && (
                      <span className="text-[9px] bg-[#74ACDF]/10 text-[#74ACDF] px-1.5 rounded-full uppercase tracking-wider font-mono font-semibold">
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
                className="bg-white border border-[#CBDFF2] rounded-xl p-4 flex items-start gap-3.5 animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isMano 
                    ? 'bg-[#74ACDF]/15 text-[#74ACDF]' 
                    : isPie 
                    ? 'bg-[#74ACDF]/10 text-[#74ACDF]' 
                    : 'bg-[#EBF4FC] text-[#475569]'
                }`}>
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#1E293B] flex items-center gap-2">
                    {rule.title}
                    {isMano && (
                      <span className="text-[9px] bg-[#74ACDF]/10 text-[#74ACDF] px-1.5 rounded-full uppercase font-mono font-semibold">
                        Prioridad Absoluta ⭐️
                      </span>
                    )}
                    {isPie && (
                      <span className="text-[9px] bg-[#EBF4FC] text-[#74ACDF] px-1.5 rounded-full uppercase font-mono font-semibold border border-[#CBDFF2]">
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
                className="bg-[#EBF4FC]/25 hover:bg-[#EBF4FC]/45 border border-[#CBDFF2] hover:border-[#74ACDF]/30 rounded-xl p-4 transition-all duration-200 flex items-start gap-3.5 group animate-fade-in"
              >
                <div className={`p-2 rounded-lg shrink-0 ${
                  isVeniVamos ? 'bg-[#74ACDF]/15 text-[#74ACDF]' : 'bg-white border border-[#CBDFF2] text-stone-500'
                }`}>
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#1E293B] group-hover:text-[#74ACDF] transition-colors flex items-center gap-1.5">
                    {item.term}
                    {isVeniVamos && (
                      <span className="text-[9px] bg-[#74ACDF]/10 text-[#74ACDF] px-1.5 rounded-full uppercase tracking-wider font-mono font-semibold">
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
      <div className="mt-4 bg-[#EBF4FC]/35 border border-[#CBDFF2] rounded-xl p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#74ACDF] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-[#1E293B]">¿Cómo funciona una partida de cartas típica?</h4>
          <p className="text-[11.5px] text-[#475569] mt-1 leading-relaxed font-serif italic">
            Se juegan 3 manos por ronda (primera, segunda y tercera mano) para acumular puntos (hasta alcanzar 15 o 30 totales para ganar la partida). En cada mano, cada jugador juega una de sus tres cartas boca arriba en la mesa. Ganar 2 de las 3 manos te otorga los puntos de Truco en juego. ¡Fácil de jugar pero lleno de trucos de psicología mental!
          </p>
        </div>
      </div>
    </div>
  );
}
