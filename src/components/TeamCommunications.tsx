/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Users, MessageSquare, ArrowRight, Shield, HeartHandshake, Sparkles, HelpCircle, Lightbulb, Volume2, Info } from 'lucide-react';

interface CommItem {
  id: string;
  phrase: string;
  meaning: string;
  scenario: string;
  objective: string;
  icon: React.ReactNode;
  category: 'Juego' | 'Táctica' | 'Envido';
}

export default function TeamCommunications() {
  const [selectedCommId, setSelectedCommId] = useState<string>('veni');
  const [playerCount, setPlayerCount] = useState<4 | 6>(4);

  const COMMUNICATIONS: CommItem[] = [
    {
      id: 'veni',
      phrase: '“Vení” (Vení a mi / Jugá bajito)',
      meaning: 'Tu compañero te pide que juegues la carta más baja posible para dejarle el triunfo del turno a él.',
      scenario: 'Tu compañero tiene una carta sumamente fuerte (como el Ancho de Espada o de Basto) y quiere asegurar ganar la baza él, reservando tus mejores cartas para las manos siguientes.',
      objective: 'Quemarla con un naipe inútil (como un 4 o 5) para que tu compañero tome el control de la baza con su fuerza.',
      icon: <Users className="w-5 h-5" />,
      category: 'Juego'
    },
    {
      id: 'vamos',
      phrase: '“Vamos” (Juego bajito para que entres vos)',
      meaning: 'Tu compañero te avisa que él jugará una carta de bajo valor para dejarte el lugar libre a vos.',
      scenario: 'Él sabe que tenés una buena carta o intuye que es tu turno de brillar. Él "regala" la baza jugando muy bajo para que vos definas con firmeza.',
      objective: 'No dejar pasar la oportunidad: jugá una de tus cartas ganadoras o cartas bravas para asegurar la baza de tu equipo.',
      icon: <HeartHandshake className="w-5 h-5" />,
      category: 'Juego'
    },
    {
      id: 'pasa',
      phrase: '“Pasá” o “Dejala pasar”',
      meaning: 'Significa ignorar, no pelear o regalar la baza actual de forma deliberada.',
      scenario: 'El equipo contrario tiró una carta media o alta y no vale la pena gastar un recurso valioso para superarla ahora, o bien se busca que el rival se confíe.',
      objective: 'Regalar tácticamente la primera mano para concentrar todas las cartas fuertes en la segunda y tercera mano, donde se define la partida.',
      icon: <ArrowRight className="w-5 h-5" />,
      category: 'Táctica'
    },
    {
      id: 'carga',
      phrase: '“Cargá” (Cargale el juego)',
      meaning: 'Te indica que tires tu mejor valor disponible inmediata para presionar fuertemente a los rivales que siguen.',
      scenario: 'El oponente que juega después de vos tiene cartas dudosas, y tu compañero quiere obligarlo a "quemar" su mejor carta o descubrir su juego.',
      objective: 'Forzar al rival de la derecha a gastar su carta máxima o revelar si está jugando una mentira.',
      icon: <Volume2 className="w-5 h-5" />,
      category: 'Táctica'
    },
    {
      id: 'cuida',
      phrase: '“Cuidá” (Cuidá tu carta / Cuidate)',
      meaning: 'Te advierte que no gastes tu carta brava en esta baza; guardala celosamente.',
      scenario: 'Tu compañero ya tiene controlada la baza actual o prefiere darla por perdida antes que desperdiciar el único recurso fuerte que te queda.',
      objective: 'Retener tu carta fuerte (como un 3 o un 2) para el momento del cierre (la tercera mano) o un posible canje en Truco.',
      icon: <Shield className="w-5 h-5" />,
      category: 'Táctica'
    },
    {
      id: 'tengo_tanto',
      phrase: '“Tengo Tanto / Tengo Lindo”',
      meaning: 'Se usa para insinuar en secreto los puntos de Envido sin cantar directamente el número.',
      scenario: 'Al jugar de a 4 o 6, el equipo debe coordinar quién tiene el Envido más fuerte para cantarlo de forma segura sin regalar información al rival.',
      objective: 'Darle el pie a tu compañero que tiene más puntos para que sea él quien lo cante formalmente.',
      icon: <Sparkles className="w-5 h-5" />,
      category: 'Envido'
    },
    {
      id: 'estoy_ciego',
      phrase: '“Estoy ciego” o “No tengo nada”',
      meaning: 'Informar con honestidad a tu compañero que tu mano no contiene cartas útiles.',
      scenario: 'Tenés puros cuatros, cincos o seises sin señas ni puntos de Envido. Sos soporte de mesa.',
      objective: 'Actuar de "carne de cañón" quemando tus cartas para forzar bazas enemigas mientras tu partner define.',
      icon: <Info className="w-5 h-5" />,
      category: 'Táctica'
    }
  ];

  const currentComm = COMMUNICATIONS.find(c => c.id === selectedCommId) || COMMUNICATIONS[0];

  return (
    <div id="team_communications_panel" className="bg-white border border-[#CBDFF2] rounded-2xl p-5 shadow-felt animate-fade-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#CBDFF2]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#74ACDF] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#74ACDF]" />
            Códigos de Equipo (Mesa de 4 y 6)
          </h2>
          <p className="text-xs text-[#475569]">
            El Truco en equipo exige una sincronización perfecta. Aprendé los códigos hablados tradicionales para guiar a tus compañeros de mesa.
          </p>
        </div>
        <div className="flex bg-[#EBF4FC] p-1 rounded-lg border border-[#CBDFF2] text-xs self-start sm:self-center">
          <button
            id="switch_players_4"
            onClick={() => setPlayerCount(4)}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-all ${
              playerCount === 4
                ? 'bg-[#74ACDF] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#74ACDF]'
            }`}
          >
            4 Jugadores 👥
          </button>
          <button
            id="switch_players_6"
            onClick={() => setPlayerCount(6)}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-all ${
              playerCount === 6
                ? 'bg-[#74ACDF] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#74ACDF]'
            }`}
          >
            6 Jugadores (Punta y Hacha) ⚔️
          </button>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left column: List of actions */}
        <div className="lg:col-span-5 space-y-2">
          <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block mb-2">
            Dichos y Códigos Frecuentes:
          </span>
          <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
            {COMMUNICATIONS.map((item) => {
              const isSelected = item.id === selectedCommId;
              return (
                <button
                  id={`comm_btn_${item.id}`}
                  key={item.id}
                  onClick={() => setSelectedCommId(item.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 group ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#EBF4FC] to-white border-[#74ACDF] shadow-xs'
                      : 'bg-white border-[#CBDFF2]/70 hover:border-[#74ACDF]/50 hover:bg-[#EBF4FC]/20'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                    isSelected ? 'bg-[#74ACDF] text-white' : 'bg-[#EBF4FC] text-[#475569] group-hover:bg-[#74ACDF]/10 group-hover:text-[#74ACDF]'
                  }`}>
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-bold leading-tight truncate ${
                      isSelected ? 'text-[#1E293B]' : 'text-stone-700'
                    }`}>
                      {item.phrase}
                    </p>
                    <span className="text-[9px] uppercase tracking-wider font-mono text-[#475569] block mt-0.5">
                      Categoría: {item.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Interactive explainer */}
        <div className="lg:col-span-7 bg-[#EBF4FC]/25 border border-[#CBDFF2] rounded-2xl p-4.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <span className="bg-[#74ACDF]/15 text-[#74ACDF] border border-[#74ACDF]/25 text-[9.5px] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono font-bold">
                Análisis Táctico 🧠
              </span>
              <span className="text-[10px] text-[#475569] font-serif italic">
                Formato: de a {playerCount} criollos
              </span>
            </div>

            {/* Simulated Chat bubble */}
            <div className="bg-white border border-[#CBDFF2] rounded-2xl p-4 shadow-xs relative mb-4">
              <div className="absolute -left-2 top-6 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-white border-b-8 border-b-transparent"></div>
              <div className="absolute -left-2 top-6 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-[#CBDFF2] border-b-8 border-b-transparent -z-10"></div>
              
              <div className="flex items-center gap-1.5 mb-1 text-[#74ACDF]">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[11px] font-sans font-extrabold uppercase tracking-wider">
                  Tu Compañero dice:
                </span>
              </div>
              <blockquote className="text-sm font-serif font-extrabold text-[#1E293B] italic my-1 pb-1">
                {currentComm.phrase}
              </blockquote>
              <p className="text-xs text-[#475569] leading-relaxed pt-1.5 border-t border-[#EBF4FC]">
                <strong>Significado real:</strong> {currentComm.meaning}
              </p>
            </div>

            {/* Strategic scenarios */}
            <div className="space-y-3">
              <div className="bg-white/50 border border-[#CBDFF2]/70 rounded-xl p-3 flex items-start gap-2.5">
                <div className="p-1 rounded bg-[#74ACDF]/10 text-[#74ACDF] shrink-0 mt-0.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-700">Situación típica de juego:</h4>
                  <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                    {currentComm.scenario}
                  </p>
                </div>
              </div>

              <div className="bg-[#74ACDF]/5 border border-[#74ACDF]/15 rounded-xl p-3 flex items-start gap-2.5">
                <div className="p-1 rounded bg-[#74ACDF]/10 text-[#74ACDF] shrink-0 mt-0.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#74ACDF]" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#74ACDF]">Tu acción sugerida (Qué deberías jugar):</h4>
                  <p className="text-xs text-[#74ACDF] font-semibold mt-0.5 leading-relaxed">
                    {currentComm.objective}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick table/note about the Player Hierarchy Rules (Mano, Pie, etc) */}
          <div className="mt-4 pt-3.5 border-t border-[#CBDFF2] text-[10.5px] text-[#475569] flex items-center gap-2">
            <span className="text-base">👥</span>
            <p className="leading-normal">
              {playerCount === 4 ? (
                <>
                  En el Truco de <strong>4 de a dos parejas</strong>, los códigos se hablan a viva voz pero con disimulo. El <strong>“Pie”</strong> registra los cantos y define la tercera mano en base a lo que su compañero le indicó.
                </>
              ) : (
                <>
                  En el de <strong>6 jugadores (tres contra tres)</strong>, se destaca el famoso duelo <strong>“Punta y Hacha”</strong>. Los códigos se cruzan solo entre compañeros de tríos en las rondas generales para coordinar las bazas antes de que empiece el mano a mano directo.
                </>
              )}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
