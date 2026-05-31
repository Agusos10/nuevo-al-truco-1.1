/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, ChevronRight, RotateCcw, HelpCircle, ShieldAlert, BadgeAlert } from 'lucide-react';

type GameMode = 'Envido' | 'Truco';

interface StateNode {
  title: string;
  pointsInPlay: string;
  pointsOnForfeit: string;
  narrative: string;
  options: {
    label: string;
    nextStateKey: string;
    isTerminating?: boolean;
    forfeitScore?: number;
    winScore?: number;
  }[];
}

export default function InteractiveGameFlow() {
  const [activeMode, setActiveMode] = useState<GameMode>('Truco');
  const [currentStateKey, setCurrentStateKey] = useState<string>('start');

  // Interactive Arbol de Cantos (Dialog/Raise tree data structure matching mind maps)
  const trucoStates: Record<string, StateNode> = {
    start: {
      title: 'Inicio del Diálogo del Truco 🗣️',
      pointsInPlay: '1 punto (Valor base por jugar la ronda de cartas sin cantos)',
      pointsOnForfeit: 'No aplica',
      narrative: '¿Quién toma la iniciativa en la ronda de Truco?',
      options: [
        { label: 'Yo canto "¡TRUCO!" ⚔️', nextStateKey: 'yo_canto_truco' },
        { label: 'El rival me cantó "¡TRUCO!" 🫣', nextStateKey: 'rival_canta_truco' },
      ],
    },
    yo_canto_truco: {
      title: 'Yo canté "¡TRUCO!"',
      pointsInPlay: '2 puntos (Si acepta)',
      pointsOnForfeit: '1 punto (Para mí, si dice "No quiero")',
      narrative: 'El rival debe responder con una de estas opciones:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'rival_acepta_truco', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'rival_no_quiero_truco', isTerminating: true, winScore: 1, forfeitScore: 0 },
        { label: 'Revira: "¡QUIERO RE-TRUCO!" ⚡', nextStateKey: 'rival_canta_retruco' },
      ],
    },
    rival_canta_truco: {
      title: 'El rival cantó "¡TRUCO!"',
      pointsInPlay: '2 puntos (Si aceptás)',
      pointsOnForfeit: '1 punto (Para el rival, si decís "No quiero")',
      narrative: '¿Qué querés responder? Tenés estas opciones:',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'yo_acepto_truco', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" (Ir al mazo) 👎', nextStateKey: 'yo_no_quiero_truco', isTerminating: true, winScore: 0, forfeitScore: 1 },
        { label: 'Reviro: "¡QUIERO RE-TRUCO!" ⚡', nextStateKey: 'yo_canto_retruco' },
      ],
    },
    rival_canta_retruco: {
      title: 'El rival reviró "¡QUIERO RE-TRUCO!"',
      pointsInPlay: '3 puntos (Si aceptás)',
      pointsOnForfeit: '2 puntos (Cosecha el rival si decís "No quiero")',
      narrative: 'El valor sube a 3. ¿Qué hacés con tus cartas?',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'yo_acepto_retruco', isTerminating: true, winScore: 3, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'yo_no_quiero_retruco', isTerminating: true, winScore: 0, forfeitScore: 2 },
        { label: 'Reviro: "¡QUIERO VALE 4!" 🔥', nextStateKey: 'yo_canto_vale4' },
      ],
    },
    yo_canto_retruco: {
      title: 'Yo reviré "¡QUIERO RE-TRUCO!"',
      pointsInPlay: '3 puntos (Si el rival acepta)',
      pointsOnForfeit: '2 puntos (Cosechamos nosotros si dice "No quiero")',
      narrative: 'El rival piensa su respuesta a nuestro grito:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'rival_acepta_retruco', isTerminating: true, winScore: 3, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'rival_no_quiero_retruco', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Revira: "¡QUIERO VALE 4!" 🔥', nextStateKey: 'rival_canta_vale4' },
      ],
    },
    yo_canto_vale4: {
      title: '¡Reviraste a "VALE 4"!',
      pointsInPlay: '4 puntos (Máximo de la ronda de trucos)',
      pointsOnForfeit: '3 puntos (Para mí, si se echan atrás)',
      narrative: '¡Las cartas queman! El oponente decide el destino del partido:',
      options: [
        { label: 'Dice "QUIERO" (¡Duelo a todo o nada!) 🔥', nextStateKey: 'juego_vale4_aceptado', isTerminating: true, winScore: 4, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" (Se rinde) 👎', nextStateKey: 'juego_vale4_escapado', isTerminating: true, winScore: 3, forfeitScore: 0 },
      ],
    },
    rival_canta_vale4: {
      title: 'El rival reviró "¡VALE 4!"',
      pointsInPlay: '4 puntos (¡Límite de apuesta!)',
      pointsOnForfeit: '3 puntos (Para el rival, si decís "No quiero")',
      narrative: '¿Tus cartas aguantan la presión? Decidí ahora:',
      options: [
        { label: 'Digo "QUIERO" (¡Todo o nada!) 🔥', nextStateKey: 'juego_vale4_aceptado_yo', isTerminating: true, winScore: 4, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" (Arrugo) 👎', nextStateKey: 'juego_vale4_escapado_yo', isTerminating: true, winScore: 0, forfeitScore: 3 },
      ],
    },
  };

  const envidoStates: Record<string, StateNode> = {
    start: {
      title: 'Inicio del Envido (Por puntos) 🪙',
      pointsInPlay: '2 puntos (Canto por defecto de Envido)',
      pointsOnForfeit: '1 punto',
      narrative: 'El envido se canta de forma temprana en la 1ra mano. Elegí quién empieza:',
      options: [
        { label: 'Yo canto "¡ENVIDO!"', nextStateKey: 'yo_canto_envido' },
        { label: 'El rival me cantó "¡ENVIDO!"', nextStateKey: 'rival_canta_envido' },
        { label: 'El rival me cantó "REAL ENVIDO" o "FALTA ENVIDO" directamente ⚡', nextStateKey: 'rival_canto_directo' },
      ],
    },
    rival_canto_directo: {
      title: 'El rival cantó directo ⚡',
      pointsInPlay: 'Depende de la opción elegida',
      pointsOnForfeit: 'Depende de la opción elegida',
      narrative: '¿Qué cantó exactamente el oponente?',
      options: [
        { label: 'Cantó "¡REAL ENVIDO!" directamente 🪙', nextStateKey: 'rival_canto_real_envido_directo' },
        { label: 'Cantó "¡FALTA ENVIDO!" directamente 👑', nextStateKey: 'rival_canto_falta_envido_directo' },
      ],
    },
    rival_canto_real_envido_directo: {
      title: 'El rival cantó "¡REAL ENVIDO!" directamente',
      pointsInPlay: '3 puntos (Si aceptás)',
      pointsOnForfeit: '1 punto (Para el rival si rechazás)',
      narrative: 'Evaluá tus puntos de envido para tomar la decisión:',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'yo_acepto_real_directo', isTerminating: true, winScore: 3, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'yo_no_real_directo', isTerminating: true, winScore: 0, forfeitScore: 1 },
        { label: 'Reviro: "¡FALTA ENVIDO!" 👑', nextStateKey: 'yo_reviro_falta_sobre_real_directo' },
      ],
    },
    yo_reviro_falta_sobre_real_directo: {
      title: 'Reviraste "¡FALTA ENVIDO!" sobre el Real Envido directo',
      pointsInPlay: 'La Falta (Puntos para salir del que va ganando el partido)',
      pointsOnForfeit: '3 puntos (Para vos si el rival rechaza)',
      narrative: 'Subís la apuesta al máximo. El rival decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'falta_sobre_real_aceptado', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_sobre_real_declinado', isTerminating: true, winScore: 3, forfeitScore: 0 },
      ],
    },
    rival_canto_falta_envido_directo: {
      title: 'El rival cantó "¡FALTA ENVIDO!" directamente',
      pointsInPlay: 'La Falta (Puntos para salir del que va ganando)',
      pointsOnForfeit: '1 punto (Para el rival si rechazás)',
      narrative: '¡Apuesta rápida y extrema! ¿Qué querés responder?',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_directa_aceptada', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'falta_directa_declinada', isTerminating: true, winScore: 0, forfeitScore: 1 },
      ],
    },
    yo_canto_envido: {
      title: 'Yo canté "¡ENVIDO!"',
      pointsInPlay: '2 puntos (Si acepta)',
      pointsOnForfeit: '1 punto (Para mí, si rechaza)',
      narrative: 'El rival responde con una de estas opciones del mapa mental:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'rival_acepta_envido', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'rival_no_envido', isTerminating: true, winScore: 1, forfeitScore: 0 },
        { label: 'Revira: "ENVIDO" (Acumula a 4 puntos) ⚡', nextStateKey: 'rival_revira_envido_envido' },
        { label: 'Revira: "REAL ENVIDO" (Acumula a 5 puntos) 🪙', nextStateKey: 'rival_revira_real_envido' },
        { label: 'Revira: "FALTA ENVIDO" (¡Todo el partido!) 👑', nextStateKey: 'rival_revira_falta' },
      ],
    },
    rival_canta_envido: {
      title: 'El rival cantó "¡ENVIDO!"',
      pointsInPlay: '2 puntos (Si aceptás)',
      pointsOnForfeit: '1 punto (Para el rival, si rechazás)',
      narrative: '¿Cuál es tu respuesta? Evaluá tus puntos de envido:',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'yo_acepto_envido', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'yo_no_envido', isTerminating: true, winScore: 0, forfeitScore: 1 },
        { label: 'Reviro: "ENVIDO" (Sube a 4 puntos) ⚡', nextStateKey: 'yo_reviro_envido_envido' },
        { label: 'Reviro: "REAL ENVIDO" (Sube a 5 puntos) 🪙', nextStateKey: 'yo_reviro_real_envido' },
        { label: 'Reviro: "FALTA ENVIDO" (¡Máximo riesgo!) 👑', nextStateKey: 'yo_reviro_falta' },
      ],
    },
    rival_revira_envido_envido: {
      title: 'El rival reviró: "¡ENVIDO!" (Suma 4 Puntos)',
      pointsInPlay: '4 puntos (Si se acepta)',
      pointsOnForfeit: '2 puntos (Para el rival, si decís "No quiero")',
      narrative: 'El envido acumulado sube a 4 puntos. ¿Cómo reaccionás?',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'envido_4_aceptado', isTerminating: true, winScore: 4, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'envido_4_declinado', isTerminating: true, winScore: 0, forfeitScore: 2 },
        { label: 'Reviro: "REAL ENVIDO" (Sube a 7 puntos) 🪙', nextStateKey: 'envido_revirado_real' },
        { label: 'Reviro: "FALTA ENVIDO" (Sube a la Falta) 👑', nextStateKey: 'envido_revirado_falta' },
      ],
    },
    yo_reviro_envido_envido: {
      title: 'Reviraste "¡ENVIDO!" (Pasa a 4 Puntos)',
      pointsInPlay: '4 puntos (Si el rival acepta)',
      pointsOnForfeit: '2 puntos (Para vos, si el rival dice "No quiero")',
      narrative: 'Apuestas de Envido suben a 4. El rival responde:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'envido_4_aceptado_rival', isTerminating: true, winScore: 4, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'envido_4_declinado_rival', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Revira: "REAL ENVIDO" (Sube a 7 puntos) 🪙', nextStateKey: 'envido_revirado_real_rival' },
        { label: 'Revira: "FALTA ENVIDO" 👑', nextStateKey: 'envido_revirado_falta_rival' },
      ],
    },
    canto_real_envido_directo: {
      title: 'Canto de "¡REAL ENVIDO!" Directo',
      pointsInPlay: '3 puntos (Si se acepta)',
      pointsOnForfeit: '1 punto (Para el dador si se declina)',
      narrative: 'Saltaste directamente a Real Envido. El rival decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'real_aceptado', isTerminating: true, winScore: 3, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'real_declinado', isTerminating: true, winScore: 1, forfeitScore: 0 },
        { label: 'Revira: "FALTA ENVIDO" (Aumenta a Falta) 👑', nextStateKey: 'real_revirado_falta_rival' },
      ],
    },
    rival_revira_real_envido: {
      title: 'El rival reviró: "¡REAL ENVIDO!" (Suma 5 Puntos)',
      pointsInPlay: '5 puntos (Si aceptás. Envido 2 + Real Envido 3 = 5)',
      pointsOnForfeit: '2 puntos (Para el rival si decís "No quiero")',
      narrative: 'El valor sube a 5. ¿Querés seguir cantando?',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'envido_5_aceptado', isTerminating: true, winScore: 5, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'envido_5_declinado', isTerminating: true, winScore: 0, forfeitScore: 2 },
        { label: 'Reviro: "FALTA ENVIDO" (¡A todo o nada!) 👑', nextStateKey: 'real_5_revirado_falta' },
      ],
    },
    yo_reviro_real_envido: {
      title: 'Reviraste "¡REAL ENVIDO!" (Suma 5 Puntos)',
      pointsInPlay: '5 puntos (Si el rival acepta)',
      pointsOnForfeit: '2 puntos (Para vos, si el rival declina)',
      narrative: 'El rival analiza si tiene mejor que 27 puntos:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'envido_5_aceptado_rival', isTerminating: true, winScore: 5, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'envido_5_declinado_rival', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Revira: "FALTA ENVIDO" 👑', nextStateKey: 'real_5_revirado_falta_rival' },
      ],
    },
    envido_revirado_real: {
      title: 'Reviraste "REAL ENVIDO" Sobre el Envido Envido (Suma 7 Puntos)',
      pointsInPlay: '7 puntos (Si aceptan: Envido 2 + Envido 2 + Real Envido 3 = 7)',
      pointsOnForfeit: '4 puntos (Para vos, si se acobarda)',
      narrative: 'Puntos en mesa: 7. El rival tiene la última palabra:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'envido_7_aceptado', isTerminating: true, winScore: 7, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'envido_7_declinado', isTerminating: true, winScore: 4, forfeitScore: 0 },
        { label: 'Revira: "FALTA ENVIDO" 👑', nextStateKey: 'envido_7_revirado_falta_rival' },
      ],
    },
    rival_revira_falta: {
      title: 'El rival cantó "¡FALTA ENVIDO!" Sobre tu Envido',
      pointsInPlay: 'La Falta (Los puntos necesarios del líder para ganar el partido)',
      pointsOnForfeit: '2 puntos (Para el rival si rechazás)',
      narrative: '¡Apuesta Máxima! El rival te corre con Falta Envido:',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_juego', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" (Retirada pacífica) 👎', nextStateKey: 'falta_arrugo', isTerminating: true, winScore: 0, forfeitScore: 2 },
      ],
    },
    yo_reviro_falta: {
      title: 'Reviraste "¡FALTA ENVIDO!" Sobre su Envido',
      pointsInPlay: 'La Falta (Puntos para salir del que va ganando)',
      pointsOnForfeit: '2 puntos (Para vos si el rival rechaza)',
      narrative: 'Obligas al oponente a arriesgar su score. Su respuesta:',
      options: [
        { label: 'Dice "QUIERO" 👑', nextStateKey: 'falta_juego_rival', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_arrugo_rival', isTerminating: true, winScore: 2, forfeitScore: 0 },
      ],
    },
  };

  // Get current active directory node based on state key
  const states = activeMode === 'Truco' ? trucoStates : envidoStates;
  const currentNode: StateNode = states[currentStateKey] || states['start'];

  const handleReset = () => {
    setCurrentStateKey('start');
  };

  const handleModeSwitch = (mode: GameMode) => {
    setActiveMode(mode);
    setCurrentStateKey('start');
  };

  return (
    <div id="interactive_flow_panel" className="bg-white border border-[#d4d4c9] rounded-2xl p-5 shadow-felt">
      {/* Component Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#d4d4c9]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#5A5A40] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#5A5A40]" />
            Asistente de "Cantos" (Árbol de Decisión)
          </h2>
          <p className="text-xs text-[#8a8a75]">
            Navegá las apuestas en vivo. Tocá lo que está pasando en tu mesa física y mirá qué opciones legales tenés y cuántos puntos están en juego.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-[#edece3] p-1 rounded-xl border border-[#d4d4c9] shrink-0">
          <button
            id="tab_flow_truco"
            onClick={() => handleModeSwitch('Truco')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeMode === 'Truco'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#8a8a75] hover:text-[#5A5A40]'
            }`}
          >
            Apostar al Truco ⚔️
          </button>
          <button
            id="tab_flow_envido"
            onClick={() => handleModeSwitch('Envido')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeMode === 'Envido'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#8a8a75] hover:text-[#5A5A40]'
            }`}
          >
            Apuestas de Envido 🪙
          </button>
        </div>
      </div>

      {/* Decision Display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Main interactive state box */}
        <div className="md:col-span-8 bg-[#edece3]/40 border border-[#d4d4c9] rounded-2xl p-5 flex flex-col justify-between min-h-[300px]">
          <div>
            {/* Round Metadata Banners */}
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white border border-[#d4d4c9] text-[#5A5A40] text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                Rama: {activeMode}
              </span>
              {currentStateKey !== 'start' && (
                <button
                  id="flow_back_start"
                  onClick={handleReset}
                  className="bg-white border border-[#d4d4c9] text-[#5A5A40] hover:bg-[#edece3] text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Volver al inicio
                </button>
              )}
            </div>

            {/* Current title/situation */}
            <h3 className="text-base font-serif font-bold text-[#424231] mb-2">
              {currentNode.title}
            </h3>
            
            {/* Narrative text prompting user choices */}
            <p className="text-sm text-[#424231] leading-relaxed bg-white/80 p-4 rounded-xl border border-[#d4d4c9] italic font-serif">
              "{currentNode.narrative}"
            </p>
          </div>

          {/* Action options buttons */}
          <div className="mt-6 space-y-2">
            <span className="text-[10px] text-[#8a8a75] uppercase tracking-widest font-bold">Opciones Disponibles:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentNode.options.map((option, index) => (
                <button
                  id={`flow_option_${option.nextStateKey}`}
                  key={index}
                  onClick={() => {
                    setCurrentStateKey(option.nextStateKey);
                  }}
                  className="bg-white hover:bg-[#edece3] border border-[#d4d4c9] text-[#424231] hover:text-[#5A5A40] hover:border-[#5A5A40]/40 text-xs text-left p-3.5 rounded-xl cursor-pointer transition-all duration-200 flex items-center justify-between group"
                >
                  <span className="font-semibold leading-tight">{option.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#8a8a75] group-hover:text-[#5A5A40] shrink-0 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Informative stats panel / points tally (Right Rail) */}
        <div className="md:col-span-4 flex flex-col justify-between bg-[#edece3]/20 border border-[#d4d4c9] rounded-2xl p-5">
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-wider font-bold text-[#8a8a75]">
              Análisis de Apuestas
            </h4>

            {/* Points at Stake Display */}
            <div className="bg-[#edece3] border border-[#d4d4c9] rounded-xl p-3.5 shadow-inner">
              <div className="text-[10px] font-bold text-[#8a8a75] uppercase">
                Si se dice "¡QUIERO!":
              </div>
              <div id="points_stake_text" className="text-sm font-bold text-[#5A5A40] mt-1 leading-snug">
                {currentNode.pointsInPlay}
              </div>
            </div>

            {/* Point Forfeits */}
            <div className="bg-white border border-[#d4d4c9] rounded-xl p-3.5">
              <div className="text-[10px] font-bold text-[#8a8a75] uppercase">
                Si se dice "¡NO QUIERO!":
              </div>
              <div id="points_forfeit_text" className="text-xs text-[#424231] mt-1 leading-snug">
                {currentNode.pointsOnForfeit}
              </div>
            </div>

            {/* Status alerts */}
            {currentStateKey.includes('vale4') && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-orange-950 flex items-start gap-2">
                <BadgeAlert className="w-4 h-4 shrink-0 mt-0.5 text-orange-700" />
                <span className="text-[10.5px] leading-relaxed font-serif">
                  <strong>¡Duelo Máximo!</strong> El Vale 4 es la apuesta definitiva. No existen más retrucos. Quien acepte este desafío pone en riesgo una porción enorme de la partida.
                </span>
              </div>
            )}
            
            {currentStateKey.includes('falta') && (
              <div className="bg-[#edece3] border border-[#d4d4c9] rounded-xl p-3 text-[#424231] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#5A5A40]" />
                <span className="text-[10.5px] leading-relaxed font-serif">
                  <strong>La Falta:</strong> Si el dador que va ganando tiene (por ejemplo) 23 puntos, lo que le falta para salir (ganar) son 7 puntos. Eso es exactamente lo que gana el triunfador del Envido si aceptan la Falta!
                </span>
              </div>
            )}
          </div>

          {/* Reset block */}
          <div className="mt-4 pt-4 border-t border-[#d4d4c9]">
            <button
              id="flow_global_reset"
              onClick={handleReset}
              className="w-full bg-white hover:bg-[#edece3] text-[#5A5A40] text-xs py-2 rounded-xl flex items-center justify-center gap-1 border border-[#d4d4c9] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar Árbol de Diálogos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
