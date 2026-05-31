/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Card, TRUCO_DECK } from '../data/trucoData';
import { MessageSquareCode, Send, RotateCcw, Sparkles, User, ShieldAlert, Cpu, Check } from 'lucide-react';

export default function AiTrucoCoach() {
  const [selectedCards, setSelectedCards] = useState<Card[]>([]);
  const [gameStage, setGameStage] = useState<string>('Primera Mano');
  const [opponentCall, setOpponentCall] = useState<string>('Nada todavía');
  const [myPoints, setMyPoints] = useState<number>(0);
  const [opponentPoints, setOpponentPoints] = useState<number>(0);
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [adviceResult, setAdviceResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingComment, setLoadingComment] = useState<string>('');

  const loadingPhrases = [
    'Poniendo la yerba en el mate... 🧉',
    'Barajando las cartas españolas... 🃏',
    'Espiando con disimulo las cartas del rival... 🫣',
    'Consultando al Viejo Truquero en la pulpería... 🛖',
    'Acomodando el poncho para cantar retruco... 🧣',
    'Calculando los engaños y las mentiras... 🤫',
  ];

  const presetQuestions = [
    '¿Qué hago en la primera mano si juego de Mano?',
    '¿Cómo miento (La Mentira) si tengo menos de 24 de envido?',
    'El oponente me cantó Truco y no tengo cartas bravas, ¿conviene ir al mazo?',
    '¿Cómo coordino señas con mi compañero si soy Pie?',
  ];

  const handleCardToggle = (card: Card) => {
    const isAlreadySelected = selectedCards.some(
      (c) => c.number === card.number && c.suit === card.suit
    );

    if (isAlreadySelected) {
      setSelectedCards(selectedCards.filter(
        (c) => !(c.number === card.number && c.suit === card.suit)
      ));
    } else {
      if (selectedCards.length < 3) {
        setSelectedCards([...selectedCards, card]);
      }
    }
  };

  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'Espada': return '⚔️';
      case 'Basto': return '🪵';
      case 'Oro': return '🟡';
      case 'Copa': return '🏆';
      default: return '🃏';
    }
  };

  // Safe manual markdown and text parser to render pristine JSX without third-party dependencies in React 19
  const parseCoachAdvice = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');

    return lines.map((line, idx) => {
      let content = line;
      
      // Check for bullet lines
      const isBullet = content.trim().startsWith('*') || content.trim().startsWith('-');
      if (isBullet) {
        content = content.trim().replace(/^[\*\-]\s+/, '');
      }

      // Check for numbered lists
      const numberedRegex = /^(\d+)\.\s+/;
      const isNumbered = numberedRegex.test(content.trim());
      if (isNumbered) {
        content = content.trim().replace(numberedRegex, '');
      }

      // Regex replace **text** with bold tags
      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        // Text before match
        if (match.index > lastIndex) {
          parts.push(<span key={`t-${lastIndex}`}>{content.substring(lastIndex, match.index)}</span>);
        }
        // Bold match
        parts.push(
          <strong key={`b-${match.index}`} className="text-[#5A5A40] font-bold">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }

      if (lastIndex < content.length) {
        parts.push(<span key={`t-${lastIndex}`}>{content.substring(lastIndex)}</span>);
      }

      const finalLine = parts.length > 0 ? parts : content;

      if (isBullet) {
        return (
          <li key={idx} className="ml-5 list-disc text-xs text-[#424231] mt-1.5 leading-relaxed font-serif italic">
            {finalLine}
          </li>
        );
      }

      if (isNumbered) {
        return (
          <div key={idx} className="ml-2 mt-3 flex gap-2 items-start text-xs text-[#424231] leading-relaxed">
            <span className="bg-[#5A5A40]/15 text-[#5A5A40] font-mono font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">
              {idx}
            </span>
            <span>{finalLine}</span>
          </div>
        );
      }

      // Safe header styling
      if (content.trim().startsWith('###')) {
        return (
          <h4 key={idx} className="text-xs uppercase font-extrabold tracking-wider text-[#5A5A40] mt-4 mb-1">
            {content.replace('###', '').trim()}
          </h4>
        );
      }
      if (content.trim().startsWith('##')) {
        return (
          <h3 key={idx} className="text-sm font-serif font-bold text-[#424231] mt-5 border-b border-[#d4d4c9] pb-1 mb-2">
            {content.replace('##', '').trim()}
          </h3>
        );
      }

      return (
        <p key={idx} className={`text-xs text-[#8a8a75] leading-relaxed ${content.trim() === '' ? 'h-2' : 'mt-1.5'}`}>
          {finalLine}
        </p>
      );
    });
  };

  const handleAskCoach = async (questionText = customQuestion) => {
    setIsLoading(true);
    
    // Cycle custom loading phrases nicely
    let phraseIdx = 0;
    setLoadingComment(loadingPhrases[phraseIdx]);
    const phraseInterval = setInterval(() => {
      phraseIdx = (phraseIdx + 1) % loadingPhrases.length;
      setLoadingComment(loadingPhrases[phraseIdx]);
    }, 2000);

    try {
      const response = await fetch('/api/truco/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerHand: selectedCards,
          gameStage,
          opponentCall,
          myPoints,
          opponentPoints,
          customQuestion: questionText,
        }),
      });
      const data = await response.json();
      if (data.error) {
        setAdviceResult(`⚠️ Error: ${data.error}`);
      } else {
        setAdviceResult(data.advice);
      }
    } catch (err: any) {
      console.error(err);
      setAdviceResult('⚠️ No se pudo conectar con el Coach de Truco. Revisá tu conexión.');
    } finally {
      clearInterval(phraseInterval);
      setIsLoading(false);
    }
  };

  const handleResetForm = () => {
    setSelectedCards([]);
    setGameStage('Primera Mano');
    setOpponentCall('Nada todavía');
    setMyPoints(0);
    setOpponentPoints(0);
    setCustomQuestion('');
    setAdviceResult('');
  };

  return (
    <div id="ai_coach_panel" className="bg-white border border-[#d4d4c9] rounded-2xl p-5 shadow-felt">
      {/* Component Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#d4d4c9]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#5A5A40] flex items-center gap-2">
            <MessageSquareCode className="w-5 h-5 text-[#5A5A40]" />
            Entrenador de IA "El Viejo Truquero" 🧉
          </h2>
          <p className="text-xs text-[#8a8a75]">
            ¿Estás en un aprieto? Contale tus cartas y la situación al Viejo Truquero, el mentor criollo con inteligencia artificial.
          </p>
        </div>
        
        {adviceResult && (
          <button
            id="reset_coach_button"
            onClick={handleResetForm}
            className="flex items-center gap-1 text-xs text-[#5A5A40] hover:text-[#424231] hover:bg-[#edece3] bg-white px-3 py-1.5 rounded-lg border border-[#d4d4c9] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar Consulta
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters Form (Left Half) */}
        <div className="lg:col-span-6 space-y-4">
          
          {/* Card Selection */}
          <div>
            <span className="text-xs font-bold text-[#8a8a75] uppercase tracking-widest block mb-1.5">
              1. Cargá tus cartas en mano:
            </span>
            <div className="flex gap-1 overflow-x-auto pb-1 mb-2.5">
              {['Espada', 'Basto', 'Oro', 'Copa'].map((suit) => {
                const miniCards = [1, 2, 3, 7, 10, 11, 12];
                return (
                  <div key={suit} className="bg-[#edece3]/35 border border-[#d4d4c9] rounded-lg p-1.5 shrink-0">
                    <span className="text-[10px] font-bold block text-[#424231] mb-1 text-center font-serif">
                      {getSuitSymbol(suit)} {suit}
                    </span>
                    <div className="flex gap-1">
                      {miniCards.map((num) => {
                        const targetCard = TRUCO_DECK.find(c => c.number === num && c.suit === suit);
                        if (!targetCard) return null;
                        const isSelected = selectedCards.some(
                          c => c.number === num && c.suit === suit
                        );
                        return (
                          <button
                            id={`coach_card_${num}_${suit.toLowerCase()}`}
                            key={num}
                            onClick={() => handleCardToggle(targetCard)}
                            className={`w-7.5 h-10.5 rounded text-[10px] font-extrabold font-mono transition-all flex flex-col justify-between p-0.5 select-none cursor-pointer ${
                              isSelected
                                ? 'bg-[#5A5A40] text-white border-2 border-[#5A5A40] scale-105 shadow-sm'
                                : 'bg-white text-stone-850 hover:bg-[#edece3] border border-stone-200'
                            }`}
                          >
                            <span>{num}</span>
                            <span className="text-xs mx-auto">{getSuitSymbol(suit)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            {selectedCards.length > 0 ? (
              <div className="flex items-center gap-2 mt-1 px-1">
                <span className="text-[11px] text-[#8a8a75]">Cartas cargadas:</span>
                <div className="flex gap-1.5">
                  {selectedCards.map(c => (
                    <span key={`${c.number}-${c.suit}`} className="bg-white border border-[#d4d4c9] px-2 py-0.5 rounded text-[10.5px] font-mono font-bold text-[#5A5A40]">
                      {c.number} de {c.suit} {getSuitSymbol(c.suit)}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <span className="text-[10.5px] text-[#5A5A40] bg-[#5A5A40]/5 py-1 px-2.5 rounded-lg border border-[#d4d4c9] block font-serif italic">
                💡 Podés elegir hasta 3 cartas para que el Viejo te diga el envido y la fuerza precisa.
              </span>
            )}
          </div>

          {/* Core game stage & opponent calls */}
          <div className="space-y-3.5">
            <div>
              <label htmlFor="selector_game_stage" className="text-xs font-bold text-[#8a8a75] uppercase tracking-widest block mb-1">
                2. Mano actual:
              </label>
              <select
                id="selector_game_stage"
                value={gameStage}
                onChange={(e) => setGameStage(e.target.value)}
                className="w-full bg-white border border-[#d4d4c9] rounded-xl py-2 px-3 text-xs text-[#424231] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
              >
                <option value="Primera Mano">Primera Mano (1ra)</option>
                <option value="Segunda Mano">Segunda Mano (2da)</option>
                <option value="Tercera Mano">Tercera Mano (3ra)</option>
              </select>
            </div>

            <div>
              <label htmlFor="selector_opponent_call" className="text-xs font-bold text-[#8a8a75] uppercase tracking-widest block mb-1">
                3. Grito del Rival:
              </label>
              <select
                id="selector_opponent_call"
                value={opponentCall}
                onChange={(e) => setOpponentCall(e.target.value)}
                className="w-full bg-white border border-[#d4d4c9] rounded-xl py-2 px-3 text-xs text-[#424231] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
              >
                <option value="Nada todavía">Nada de nada todavía</option>
                <option value="Cantó Envido">Cantó "¡Envido! (2 pts)"</option>
                <option value="Cantó Real Envido">Cantó "¡Real Envido! (3 pts)"</option>
                <option value="Cantó Falta Envido">Cantó "¡Falta Envido!"</option>
                <option value="Cantó Truco">Cantó "¡Truco! (2 pts)"</option>
                <option value="Cantó Re-Truco">Cantó "¡Re-Truco! (3 pts)"</option>
                <option value="Cantó Vale 4">Cantó "¡Vale 4! (4 pts)"</option>
              </select>
            </div>
          </div>

          {/* Custom Question Text area */}
          <div>
            <label htmlFor="custom_prompt_input" className="text-xs font-bold text-[#8a8a75] uppercase tracking-widest block mb-1">
              4. Escribile tu duda o usá un Preset:
            </label>
            <div className="relative">
              <textarea
                id="custom_prompt_input"
                rows={3}
                placeholder="Escribí tu pregunta criolla... Ej: 'Tengo un 2 de Oro, ¿cómo le miento el envido?' o '¿Conviene irse al mazo si voy abajo?'"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                className="w-full bg-white border border-[#d4d4c9] text-[#424231] placeholder-stone-400 rounded-xl p-3 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-[#5A5A40] font-sans resize-none leading-relaxed"
              />
              <button
                id="submit_advice_button"
                disabled={isLoading}
                onClick={() => handleAskCoach()}
                className={`absolute right-3.5 bottom-3.5 p-1.5 rounded-lg border cursor-pointer transition-colors ${
                  isLoading
                    ? 'bg-stone-50 border-stone-200 text-stone-300 cursor-not-allowed'
                    : 'bg-[#5A5A40] border-[#5A5A40] text-white hover:bg-[#424231] shadow-xs'
                }`}
                title="Pedir consejo"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            
            {/* Presets Grid */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {presetQuestions.map((qt, index) => (
                <button
                  id={`preset_question_${index}`}
                  key={index}
                  onClick={() => {
                    setCustomQuestion(qt);
                    handleAskCoach(qt);
                  }}
                  className="bg-[#edece3]/45 hover:bg-[#edece3]/80 text-[#8a8a75] hover:text-[#5A5A40] text-[10px] py-1 px-2.5 rounded-lg border border-[#d4d4c9] transition-all cursor-pointer truncate max-w-xs"
                >
                  💬 {qt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output Advisor Box (Right Half) */}
        <div className="lg:col-span-6 bg-[#edece3]/20 border border-[#d4d4c9] rounded-2xl p-5 flex flex-col justify-between min-h-[350px]">
          {isLoading ? (
            /* Loading State Animation */
            <div className="flex flex-col items-center justify-center text-center my-auto py-12 animate-pulse">
              <Cpu className="w-12 h-12 text-[#5A5A40]/50 mb-4 animate-spin shrink-0" />
              <p className="text-sm font-serif font-black text-[#5A5A40]">Consultando al Viejo Truquero en la Pulpería...</p>
              <p className="text-xs text-[#8a8a75] mt-2 font-serif italic">
                "{loadingComment}"
              </p>
            </div>
          ) : adviceResult ? (
            /* Recommendations Loaded Render */
            <div className="space-y-4 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between border-b border-[#d4d4c9] pb-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#5A5A40]" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8a8a75]">Consejo del Viejuquero Coach</span>
                  </div>
                  <span className="text-[9px] bg-[#5A5A40]/10 border border-[#5A5A40]/20 text-[#5A5A40] rounded px-2 font-bold font-serif">IA Criolla</span>
                </div>

                <div className="text-left bg-white border border-[#d4d4c9] p-4 rounded-xl shadow-inner max-h-[320px] overflow-y-auto space-y-1 pr-1.5">
                  {parseCoachAdvice(adviceResult)}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#d4d4c9] flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#5A5A40] shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-[#8a8a75] font-serif italic leading-normal">
                  Este consejo de IA se basa en reglas y probabilidades del Truco Argentino. Usalo como referencia para sorprender a tu oponente, pero recordá que al final de la ronda, ganan los naipes más bravos y tu propia labia.
                </p>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center text-center my-auto py-12">
              <div className="p-3 bg-[#5A5A40]/5 border border-[#5A5A40]/10 rounded-full mb-3.5 text-[#5A5A40]">
                <MessageSquareCode className="w-8 h-8 shrink-0" />
              </div>
              <p className="text-sm font-medium text-[#424231]">Esperando tus cartas o pregunta...</p>
              <p className="text-xs text-[#8a8a75] mt-1 max-w-[240px] leading-relaxed font-serif italic">
                Rellená los parámetros del partido a la izquierda y dale click a enviar, o tocá un Preset para ver los mejores consejos tácticos criollos.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
