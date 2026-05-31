/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TRUCO_DECK, Card } from '../data/trucoData';
import { Search, Sparkles, AlertCircle, Eye, ShieldAlert, EyeOff } from 'lucide-react';

export default function CardHierarchyList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSuit, setSelectedSuit] = useState<string>('Todos');

  const filteredDeck = TRUCO_DECK.filter((card) => {
    const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          card.seña.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          card.suit.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSuit = selectedSuit === 'Todos' || card.suit === selectedSuit;
    return matchesSearch && matchesSuit;
  });

  // Helper to determine background style and text based on rank/power
  const getCardBadgeInfo = (number: number, power: number, isSingle: boolean, card: Card) => {
    // 1. Special cards
    if (power === 1 || power === 2 || (number === 7 && (card.suit === 'Espada' || card.suit === 'Oro'))) {
      return {
        text: isSingle ? 'Carta Brava 🔥' : 'Cartas Bravas 🔥',
        styles: 'bg-[#F6B426]/15 border-[#F6B426] text-amber-800 font-bold'
      };
    }
    // 2. Good cards (3 and 2)
    if (number === 3 || number === 2) {
      return {
        text: isSingle ? 'Buena Carta 👍' : 'Buenas Cartas 👍',
        styles: 'bg-emerald-50 border-emerald-250 text-emerald-850 font-bold'
      };
    }
    // 3. False aces (1 of Copa / Oro)
    if (power === 7) {
      return {
        text: isSingle ? 'Ancho Falso ⚠️' : 'Anchos Falsos ⚠️',
        styles: 'bg-amber-50 border-amber-200 text-amber-850 font-medium'
      };
    }
    // 4. Kings, Horses, Jacks (12, 11, 10)
    if (number === 12) {
      return {
        text: isSingle ? 'Rey 👑' : 'Reyes 👑',
        styles: 'bg-violet-50 border-violet-200 text-violet-850 font-medium'
      };
    }
    if (number === 11) {
      return {
        text: isSingle ? 'Caballo 🐴' : 'Caballos 🐴',
        styles: 'bg-violet-50 border-violet-200 text-violet-850 font-medium'
      };
    }
    if (number === 10) {
      return {
        text: isSingle ? 'Sota 💂' : 'Sotas 💂',
        styles: 'bg-violet-50 border-violet-200 text-violet-850 font-medium'
      };
    }
    // 5. Weak cards (False 7s, 6s, 5s, 4s)
    if (power === 11 || number === 6 || number === 5 || number === 4) {
      return {
        text: isSingle ? 'Carta Débil ❄️' : 'Cartas Débiles ❄️',
        styles: 'bg-stone-50 border-stone-200 text-stone-400 font-medium font-serif italic'
      };
    }
    // 6. Fallback
    return {
      text: isSingle ? 'Carta Común ⚔️' : 'Cartas Comunes ⚔️',
      styles: 'bg-stone-50 border-stone-200 text-stone-600 font-medium'
    };
  };

  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'Espada': return '⚔️';
      case 'Basto': return '🪵';
      case 'Oro': return '🟡';
      case 'Copa': return '🏆';
      default: return '⚔️';
    }
  };

  const getSuitColor = (suit: string) => {
    switch (suit) {
      case 'Espada': return 'text-sky-600';
      case 'Basto': return 'text-emerald-700';
      case 'Oro': return 'text-yellow-500';
      case 'Copa': return 'text-rose-600';
      default: return 'text-stone-500';
    }
  };

  // Group cards by power ranking for dynamic concise display
  const groupMap: { [key: number]: Card[] } = {};
  filteredDeck.forEach(card => {
    if (!groupMap[card.power]) {
      groupMap[card.power] = [];
    }
    groupMap[card.power].push(card);
  });

  const sortedPowers = Object.keys(groupMap)
    .map(Number)
    .sort((a, b) => a - b);

  const getGroupTitle = (cardNumber: number, power: number) => {
    if (power === 7) return "Los Anchos Falsos 💨";
    if (power === 11) return "Los Sietes Falsos 💨";
    switch (cardNumber) {
      case 3: return "Todos los 3 🪵";
      case 2: return "Todos los 2 💋";
      case 12: return "Todos los 12 👑";
      case 11: return "Todos los 11 🐴";
      case 10: return "Todos los 10 💂";
      case 6: return "Todos los 6 ⚔️";
      case 5: return "Todos los 5 ⚔️";
      case 4: return "Todos los 4 ⚔️";
      default: return `Cartas de valor ${cardNumber}`;
    }
  };

  return (
    <div id="card_hierarchy_panel" className="bg-white border border-[#CBDFF2] rounded-2xl p-5 shadow-felt">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#CBDFF2]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#74ACDF] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#74ACDF]" />
            Orden de Cartas y Sus Señas
          </h2>
          <p className="text-xs text-[#475569]">
            De la más fuerte con nivel de poder 1 a la más débil con nivel de poder 14. Aprendé las señas para avisar a tu pareja de forma concisa.
          </p>
        </div>
        <div className="text-right text-[11px] bg-[#EBF4FC] border border-[#CBDFF2] rounded-lg py-1 px-3 text-[#74ACDF] self-start sm:self-center font-mono font-semibold">
          Total: 40 Naipes - 14 Niveles
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-[#475569]" />
          <input
            id="hierarchy_search_input"
            type="text"
            placeholder="Buscar por carta o por seña (ej: cejas, morder, espada)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#CBDFF2] rounded-xl py-2 pl-10 pr-4 text-xs text-[#1E293B] placeholder-[#475569]/70 focus:outline-none focus:ring-1 focus:ring-[#74ACDF] focus:border-[#74ACDF]"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['Todos', 'Espada', 'Basto', 'Oro', 'Copa'].map((suit) => (
            <button
               id={`filter_suit_${suit.toLowerCase()}`}
              key={suit}
              onClick={() => setSelectedSuit(suit)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 shrink-0 select-none ${
                selectedSuit === suit
                  ? 'bg-[#74ACDF] text-white font-bold shadow-sm'
                  : 'bg-white hover:bg-[#EBF4FC] text-[#475569] hover:text-[#74ACDF] border border-[#CBDFF2]'
              }`}
            >
              <span className="mr-1">{suit !== 'Todos' ? getSuitSymbol(suit) : '🌍'}</span>
              {suit}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Cards Grid/List */}
      <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
        {sortedPowers.length === 0 ? (
          <div className="text-center py-12 text-[#8a8a75] border border-dashed border-[#d4d4c9] rounded-xl">
            <AlertCircle className="w-8 h-8 text-[#8a8a75]/60 mx-auto mb-2" />
            <p className="text-sm">No se encontraron naipes que coincidan con tu búsqueda.</p>
          </div>
        ) : (
          sortedPowers.map((power) => {
            const cardsInGroup = groupMap[power];
            const firstCard = cardsInGroup[0];
            const isTopFour = power <= 4;
            const isSingle = cardsInGroup.length === 1;

            return (
              <div
                id={`hierarchy_power_tier_${power}`}
                key={power}
                className={`group flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl transition-all duration-250 border gap-3 ${
                  isTopFour 
                    ? 'bg-gradient-to-r from-[#EBF4FC]/50 to-white border-[#F6B426]/30 hover:border-[#F6B426]' 
                    : 'bg-white border-[#CBDFF2]/70 hover:border-[#74ACDF]/30'
                }`}
              >
                {/* Power Rank & Visual Cards Card Row */}
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  {/* Rank Circle - Styled with celestial blue and gold rim */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs select-none border-2 shrink-0 ${
                    isTopFour 
                      ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-md font-sans' 
                      : 'bg-[#EBF4FC] border-[#CBDFF2] text-[#475569]'
                  }`}>
                    {power}
                  </div>
                  
                  {/* Card visualizations (Single Consistent Card Representation) */}
                  <div className="shrink-0">
                    <div 
                      className="w-10 h-14 bg-gradient-to-br from-stone-50 to-[#fdfdfc] rounded-lg flex flex-col justify-between p-1.5 shadow-xs border border-stone-300 select-none group-hover:scale-105 transition-transform"
                      title={isSingle ? firstCard.name : `${cardsInGroup.length} naipes de valor ${firstCard.number}`}
                    >
                      <span className="text-stone-900 font-mono font-bold text-[10px] leading-none">
                        {firstCard.number}
                      </span>
                      
                      <div className="flex items-center justify-center text-center my-0.5 min-h-[18px]">
                        {isSingle ? (
                          <span className="text-base leading-none">
                            {getSuitSymbol(firstCard.suit)}
                          </span>
                        ) : (
                          <div className="grid grid-cols-2 gap-0.5 leading-none items-center justify-items-center">
                            {cardsInGroup.map((c) => (
                              <span key={c.suit} className="text-[9.5px]" title={c.name}>
                                {getSuitSymbol(c.suit)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <span className="text-stone-900 font-mono font-bold text-[10px] leading-none self-end scale-x-[-1]">
                        {firstCard.number}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[13px] font-serif font-bold text-[#1E293B] truncate">
                      {isSingle ? firstCard.name : getGroupTitle(firstCard.number, power)}
                      {isSingle && (
                        <span className={`ml-1.5 ${getSuitColor(firstCard.suit)}`}>
                          {getSuitSymbol(firstCard.suit)}
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {(() => {
                        const badgeInfo = getCardBadgeInfo(firstCard.number, power, isSingle, firstCard);
                        return (
                          <span className={`text-[9.5px] px-1.5 py-0.5 rounded-md border font-mono ${badgeInfo.styles}`}>
                            {badgeInfo.text}
                          </span>
                        );
                      })()}
                      {power === 1 && (
                        <span className="bg-red-50 border border-red-200 text-red-800 text-[9.5px] px-1.5 py-0.5 rounded-md font-mono font-semibold">
                          Mata Todo ⚡
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gesture Column */}
                {firstCard.seña ? (
                  <div className="mt-2 sm:mt-0 flex items-center gap-2 bg-[#EBF4FC]/40 border border-[#CBDFF2] rounded-xl px-4 py-2 sm:max-w-[40%] w-full sm:w-auto shrink-0">
                    <div className="p-1 rounded-lg bg-[#74ACDF]/10 text-[#74ACDF]">
                      <Eye className="w-4 h-4 text-[#74ACDF]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] text-[#475569] uppercase font-bold tracking-wider leading-none">Seña</div>
                      <div className="text-[11.5px] font-medium text-[#74ACDF] truncate group-hover:text-[#1E293B] transition-colors">
                        {firstCard.seña}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 sm:mt-0 flex items-center gap-2 bg-stone-50 border border-stone-200/60 rounded-xl px-4 py-2 sm:max-w-[40%] w-full sm:w-auto shrink-0 select-none opacity-60">
                    <div className="p-1 rounded-lg bg-stone-100 text-stone-400">
                      <EyeOff className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] text-stone-400 uppercase font-bold tracking-wider leading-none">Seña</div>
                      <div className="text-[11px] font-sans italic text-stone-400 truncate">
                        No tiene seña 🚫
                      </div>
                    </div>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* Pro Tips on Communication */}
      <div className="mt-4 bg-[#EBF4FC]/30 border-y border-r border-[#CBDFF2] border-l-4 border-l-[#F6B426]/70 rounded-xl p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-[#74ACDF] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-[#1E293B] leading-snug">Consejo de Transmisión de Señas / Códigos de Mesa:</h4>
          <p className="text-[11px] text-[#475569] mt-1 leading-relaxed font-serif italic">
            Hacé la seña únicamente cuando tu compañero te esté mirando fijamente y los oponentes estén distraídos (por ejemplo, acomodando sus cartas o buscando el mate). Si arrugás la nariz, estás cantando que tenés muchísimos puntos para el envido. Cerrar ambos ojos de forma sutil significa que "no tenés nada de cartas bravas"; le avisa a tu compañero que mienta o dirija él la ronda si tiene mejores cartas.
          </p>
        </div>
      </div>

      {/* Ley de la Parda Card (Requisito 4) */}
      <div className="mt-3.5 bg-slate-50 border-r border-y border-[#CBDFF2] border-l-4 border-l-[#74ACDF] rounded-xl p-3.5 flex items-start gap-2.5">
        <div className="w-5 h-5 flex items-center justify-center text-sm shrink-0 mt-0.5">⚖️</div>
        <div>
          <h4 className="text-xs font-bold text-[#1E293B] leading-snug">La Ley de la Parda (Empates de Cartas):</h4>
          <p className="text-[11px] text-[#475569] mt-1 leading-relaxed font-serif italic">
            Cuando se defienden bazas con cartas de idéntico valor en el Truco, la baza <strong>"se va parda"</strong>. El reglamento criollo dictamina:
          </p>
          <ul className="list-disc pl-4 mt-1.5 text-[10.5px] text-[#475569] space-y-1 font-serif">
            <li>Si la <strong>1ra baza</strong> va parda: el equipo que adquiera la 2ra reclama el Truco.</li>
            <li>Si la <strong>2da baza</strong> va parda: el equipo que coronó la 1ra reclama el Truco.</li>
            <li>Si la <strong>1ra y 2da</strong> van pardas: se resuelve en la 3ra baza de cartas.</li>
            <li>Si <strong>todas las bazas</strong> concluyen pardas: se adjudica el Truco al equipo del jugador que ostenta la <strong>Mano</strong> (el dador es el Pie, el de su derecha es Mano, con máxima prioridad reglamentaria).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
