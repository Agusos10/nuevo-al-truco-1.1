/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Card, TRUCO_DECK, calculateEnvido } from '../data/trucoData';
import { RotateCcw, AlertCircle, Sparkles, Check, Flame } from 'lucide-react';

export default function EnvidoCalculator() {
  const [withFlor, setWithFlor] = useState<boolean>(false);
  const [selectedCards, setSelectedCards] = useState<Card[]>([]);
  const [calculationResult, setCalculationResult] = useState<any>(null);

  const maxSelected = 3;

  // Re-calculate whenever selected cards change or rules change
  useEffect(() => {
    if (selectedCards.length >= 2 && selectedCards.length <= 3) {
      const getEnvidoValue = (c: Card) => (c.number >= 10 ? 0 : c.number);

      const isFlorCondition = 
        withFlor && 
        selectedCards.length === 3 && 
        selectedCards[0].suit === selectedCards[1].suit && 
        selectedCards[1].suit === selectedCards[2].suit;

      if (isFlorCondition) {
        const suit = selectedCards[0].suit;
        const val0 = getEnvidoValue(selectedCards[0]);
        const val1 = getEnvidoValue(selectedCards[1]);
        const val2 = getEnvidoValue(selectedCards[2]);
        const score = 20 + val0 + val1 + val2;

        setCalculationResult({
          score,
          isFlor: true,
          explanation: `¡Flor! 🌸 Tres de la misma pinta ${suit} (${selectedCards[0].number}, ${selectedCards[1].number} y ${selectedCards[2].number}). Suma 20 de base + ${val0} + ${val1} + ${val2} = ${score} puntos por Flor.`,
          cardsInvolved: [...selectedCards]
        });
      } else {
        const result = calculateEnvido(selectedCards);
        setCalculationResult({
          ...result,
          isFlor: false
        });
      }
    } else {
      setCalculationResult(null);
    }
  }, [selectedCards, withFlor]);

  const handleCardToggle = (card: Card) => {
    const isAlreadySelected = selectedCards.some(
      (c) => c.number === card.number && c.suit === card.suit
    );

    if (isAlreadySelected) {
      setSelectedCards(selectedCards.filter(
        (c) => !(c.number === card.number && c.suit === card.suit)
      ));
    } else {
      if (selectedCards.length < maxSelected) {
        setSelectedCards([...selectedCards, card]);
      }
    }
  };

  const handleReset = () => {
    setSelectedCards([]);
    setCalculationResult(null);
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

  // Strategic calling advice based on Envido score
  const getEnvidoAdvice = (score: number) => {
    if (score >= 31) {
      return {
        rating: '¡Excelente! 🔥🔥🔥',
        color: 'text-[#74ACDF] border-[#CBDFF2] bg-[#EBF4FC]',
        text: 'Tenés las cartas ganadoras de la mesa. Podés cantar Envido de una o Real Envido directamente para asustar o cosechar muchos puntos. ¡Si te reviran, metele Falta Envido sin dudar!'
      };
    } else if (score >= 27) {
      const isVieja = score === 27;
      const isPerdedora = score === 29;
      let title = isVieja ? '¡Tenés "Las Viejas" (27)! 👵' : isPerdedora ? '¡Tenés "Las Perdedoras" (29)! ⚠️' : '¡Muy Buen Puntaje! 😎';
      return {
        rating: title,
        color: 'text-[#74ACDF] border-[#CBDFF2] bg-[#EBF4FC]/50',
        text: `Es un excelente envido para pelear la ronda. ${
          isPerdedora 
            ? 'Guarda, se le llama "Las Perdedoras" because tienta a apostar fuerte pero a veces el rival tiene justo 30 o más. Jugá con inteligencia y medí las respuestas de los rivales.' 
            : 'Tenés muchísimas chances de ganar. Si ellos cantan primero, cantale "Envido" o "Real Envido" arriba ("revirar") para obligarlos a decidir.'
        }`
      };
    } else if (score >= 24) {
      return {
        rating: 'Puntaje Regular/Medio 🧐',
        color: 'text-[#1E293B] border-[#CBDFF2] bg-[#F3F8FC]/60',
        text: 'Es un envido decente pero no imbatible. Si jugás de Mano, podés cantar Envido para probar el agua o mentirles. Si ellos cantan primero e insisten fuerte con Real Envido, mejor decir "No Quiero" y regalar un solo punto en vez de arriesgar de más.'
      };
    } else if (score >= 20) {
      return {
        rating: 'Puntaje Flojo 🫣',
        color: 'text-stone-700 border-[#CBDFF2] bg-[#F3F8FC]/30',
        text: 'Tenés cartas del mismo palo pero son muy chicas (tal vez figuras, que valen 0). No te lances a pelear un envido cantado de forma genuina. Sirve un montón para clavar "La Mentira" (cantar vos primero de guapo para que el rival arrugue si tiene miedo). Pero si te dicen "Quiero", ¡estás al horno!'
      };
    } else {
      return {
        rating: 'Sin Juego (Puro Falso) 💨',
        color: 'text-stone-500 border-stone-200 bg-stone-50',
        text: 'No tenés cartas del mismo palo. Tu envido es bajísimo. Evitá cantar a menos que juegues de Mano y quieras arriesgar un bluff extremo ("La Mentira"). Si ellos cantan, un educado "No Quiero" es la mejor retirada.'
      };
    }
  };

  return (
    <div id="envido_calculator_panel" className="bg-white border border-[#CBDFF2] rounded-2xl p-5 shadow-felt">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#CBDFF2]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#74ACDF] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#74ACDF]" />
            Calculadora de Envido Interactiva
          </h2>
          <p className="text-xs text-[#475569]">
            Seleccioná 2 o 3 cartas de tu mano para calcular tus puntos de Envido y obtener consejos de juego al instante.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          {/* Flor Toggle Button */}
          <button
            id="toggle_flor_button"
            onClick={() => setWithFlor(!withFlor)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
              withFlor
                ? 'bg-[#F6B426] text-white border-[#E59A1E] shadow-sm hover:bg-[#E59A1E]'
                : 'bg-white text-[#475569] border-[#CBDFF2] hover:bg-[#EBF4FC] hover:text-[#74ACDF]'
            }`}
          >
            <span className="text-sm">🌸</span>
            <span>Jugar con Flor: {withFlor ? 'SÍ' : 'NO'}</span>
          </button>

          {selectedCards.length > 0 && (
            <button
              id="reset_calculator_button"
              onClick={handleReset}
              className="flex items-center gap-1 text-xs text-[#74ACDF] hover:text-[#1E293B] hover:bg-[#EBF4FC] bg-white px-3 py-1.5 rounded-lg border border-[#CBDFF2] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card Selector (Lefthand/Tophand panel) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">
              Paso 1: Elegí 2 o 3 cartas de tu mano
            </span>
            <span id="selected_counter" className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${(selectedCards.length >= 2 && selectedCards.length <= 3) ? 'bg-[#74ACDF]/10 text-[#74ACDF] border border-[#74ACDF]/25' : 'bg-[#EBF4FC] text-[#475569]'}`}>
              Seleccionadas: {selectedCards.length} de 3
            </span>
          </div>

          {/* Quick selection categories grouped by suits */}
          <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
            {['Espada', 'Basto', 'Oro', 'Copa'].map((suit) => {
              const suitCards = TRUCO_DECK.filter((c) => c.suit === suit).sort((a, b) => b.number - a.number);
              return (
                <div key={suit} className="bg-[#EBF4FC]/35 border border-[#CBDFF2] rounded-xl p-3">
                  <div className="text-xs font-bold text-[#1E293B] mb-2 flex items-center gap-1.5">
                    <span>{getSuitSymbol(suit)}</span>
                    Palo de {suit}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {suitCards.map((card) => {
                      const isSelected = selectedCards.some(
                        (c) => c.number === card.number && c.suit === card.suit
                      );
                      const isDisabled = selectedCards.length === maxSelected && !isSelected;

                      return (
                        <button
                          id={`select_card_${card.number}_${card.suit.toLowerCase()}`}
                          key={`${card.number}-${card.suit}`}
                          disabled={isDisabled}
                          onClick={() => handleCardToggle(card)}
                          className={`relative h-14 w-10 sm:h-16 sm:w-12 rounded-lg text-xs font-mono font-bold transition-all duration-200 flex flex-col justify-between p-1 select-none cursor-pointer ${
                            isSelected
                              ? 'bg-[#74ACDF] text-white border-2 border-[#74ACDF] scale-105 shadow-md font-sans'
                              : isDisabled
                              ? 'bg-stone-100 border border-stone-200 text-stone-300 opacity-30 cursor-not-allowed'
                              : 'bg-white border border-[#CBDFF2] text-[#1E293B] hover:scale-105 hover:bg-[#EBF4FC]'
                          }`}
                        >
                          <span className="text-[10px] sm:text-xs leading-none text-left">{card.number}</span>
                          <span className="text-sm sm:text-base mx-auto leading-none">{getSuitSymbol(card.suit)}</span>
                          <span className="text-[10px] sm:text-xs leading-none text-right scale-x-[-1] self-end">{card.number}</span>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1 bg-[#F6B426] text-white rounded-full p-0.5 border border-[#F6B426]/50">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic score calculations / results (Righthand/Bottom panel) */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#EBF4FC]/20 border border-[#CBDFF2] rounded-xl p-4.5 min-h-[300px]">
          {selectedCards.length < 2 ? (
            <div className="flex flex-col items-center justify-center text-center my-auto py-10">
              <AlertCircle className="w-10 h-10 text-[#74ACDF]/45 mb-3" />
              <p className="text-sm font-medium text-[#1E293B]">Esperando selección...</p>
              <p className="text-xs text-[#475569] mt-1 max-w-[200px]">
                Elegí 2 o 3 cartas arriba para calcular tus de puntos de Envido al instante.
              </p>
              
              {selectedCards.length > 0 && (
                <div className="flex gap-2 mt-4 flex-wrap justify-center">
                  {selectedCards.map((card) => (
                    <div key={`${card.number}-${card.suit}`} className="bg-white text-[#1E293B] border border-[#CBDFF2] rounded px-2.5 py-1 text-xs font-mono font-bold">
                      {card.number}{getSuitSymbol(card.suit)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Paso 2: Resultado de tu Cálculo
              </span>

              {/* Your Selected Cards Row */}
              <div className="flex gap-2.5 justify-center py-2 bg-white/70 rounded-xl border border-[#CBDFF2] flex-wrap">
                {selectedCards.map((card) => (
                  <div
                    key={`${card.number}-${card.suit}`}
                    className="w-12 h-18 bg-white border border-[#CBDFF2] rounded-xl flex flex-col justify-between p-1.5 shadow-sm select-none animate-fade-in"
                  >
                    <span className="text-stone-900 font-mono font-bold text-xs leading-none">{card.number}</span>
                    <span className="text-xl mx-auto leading-none">{getSuitSymbol(card.suit)}</span>
                    <span className="text-stone-900 font-mono font-bold text-xs leading-none self-end scale-x-[-1]">{card.number}</span>
                  </div>
                ))}
              </div>

              {/* Big Score Box */}
              <div className="bg-gradient-to-br from-[#EBF4FC] to-white border border-[#CBDFF2] rounded-2xl p-4 text-center">
                <div className="text-[10px] uppercase font-bold tracking-widest text-[#475569] leading-none mb-1">
                  {calculationResult?.isFlor ? 'Puntaje de Flor 🌸' : 'Puntaje de Envido'}
                </div>
                <div id="envido_score_value" className={`text-5xl font-serif font-black leading-none my-1 ${calculationResult?.isFlor ? 'text-[#F6B426] animate-pulse drop-shadow-[0_0_2px_rgba(246,180,38,0.4)]' : 'text-[#74ACDF]'}`}>
                  {calculationResult?.score}
                </div>
                <div className="text-[10.5px] text-[#1E293B] px-1.5 mt-2 font-serif italic leading-relaxed">
                  {calculationResult?.explanation}
                </div>
              </div>

              {/* Special Badge & Strategic Text Advisor */}
              {calculationResult && (() => {
                if (calculationResult.isFlor) {
                  return (
                    <div className="p-4 rounded-xl border border-[#F6B426] bg-[#F6B426]/10 text-amber-950 flex flex-col gap-1.5 shadow-xs">
                      <div className="text-xs font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F6B426]" />
                        ¡TENÉS FLOR! 🌸🌸🌸
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-amber-900 font-serif italic">
                        ¡Tremendo juego! Al tener 3 cartas del mismo palo tenés "Flor". Debes anunciarlo diciendo "¡Flor!" en tu turno para sumar puntos, o guardártelo si jugás bajo un reglamento donde se penalice cantarlo a destiempo. ¡Estate atento a si alguien más canta "Contraflor al Resto"!
                      </p>
                    </div>
                  );
                }
                const advice = getEnvidoAdvice(calculationResult.score);
                return (
                  <div className={`p-4 rounded-xl border ${advice.color} flex flex-col gap-1.5 shadow-xs`}>
                    <div className="text-xs font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      {advice.rating}
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[#1E293B] font-serif italic">
                      {advice.text}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}
          
          <div className="mt-4 pt-3 border-t border-[#CBDFF2] text-[11px] text-[#475569] text-center leading-normal font-serif italic">
            *¿Sabías qué? El dador del mazo reparte las cartas de a una. En caso de quedar empatados en los puntos de envido durante el "canto", el jugador que sea **Mano** gana inmediatamente por tener prioridad de turno.
          </div>
        </div>
      </div>
    </div>
  );
}
