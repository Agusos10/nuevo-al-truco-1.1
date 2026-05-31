/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TRUCO_DECK, Card, calculateEnvido } from '../data/trucoData';
import { 
  Users, 
  RotateCcw, 
  Play, 
  CheckCircle, 
  ArrowRight, 
  Award, 
  ChevronRight, 
  Flame, 
  History, 
  Info, 
  Plus, 
  Minus,
  Check,
  Shield,
  Layers,
  HelpCircle
} from 'lucide-react';

import CardHierarchyList from './CardHierarchyList';
import EnvidoCalculator from './EnvidoCalculator';
import InteractiveGameFlow from './InteractiveGameFlow';
import TraditionalRulesGlossary from './TraditionalRulesGlossary';
import TeamCommunications from './TeamCommunications';

interface GameState {
  playerCount: 2 | 4 | 6;
  scoreLimit: 15 | 30;
  nosotrosScore: number;
  ellosScore: number;
  currentRound: number;
  dealerIndex: number; 
  selectedCards: Card[];
  playedCards: { card: Card; handIndex: number; outcome: 'Ganamos' | 'Ellos' | 'Parda' }[];
  currentHandIndex: number; 
  rivalMaxCardInHand: Card | null;
  history: RoundSummary[];
}

interface RoundSummary {
  roundNumber: number;
  myCards: Card[];
  envidoScore: number;
  position: 'Mano' | 'Pie' | 'Medio';
  dealer: string;
  handsPlayed: {
    handNumber: number;
    playedCard: string;
    rivalMax: string;
    outcome: 'Nosotros' | 'Ellos' | 'Parda';
  }[];
  trucoWinner: 'Nosotros' | 'Ellos' | 'Inconcluso/Mazo';
  trucoPoints: number;
  envidoWinner: 'Nosotros' | 'Ellos' | 'No Cantado';
  envidoPoints: number;
  totalNosotrosAdded: number;
  totalEllosAdded: number;
}

// Generate tally marks (fósforos)
const TallyMarks = ({ count }: { count: number }) => {
  const groupsCount = Math.floor(count / 5);
  const remainder = count % 5;

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {Array.from({ length: groupsCount }).map((_, i) => (
        <div key={`group-${i}`} className="relative w-6 h-6 border border-[#74ACDF]/20 rounded bg-[#EBF4FC]/40 p-0.5 flex items-center justify-center shrink-0">
          {/* Square tallies with elegant thin gold lines */}
          <div className="absolute top-0.5 left-1 right-1 h-0.5 bg-[#F6B426] rounded-sm" /> 
          <div className="absolute bottom-0.5 left-1 right-1 h-0.5 bg-[#F6B426] rounded-sm" /> 
          <div className="absolute top-1 bottom-1 left-0.5 w-0.5 bg-[#F6B426] rounded-sm" /> 
          <div className="absolute top-1 bottom-1 right-0.5 w-0.5 bg-[#F6B426] rounded-sm" /> 
          <div className="absolute top-1 left-1 bottom-1 right-1 w-0.5 bg-[#F6B426] rounded-sm transform rotate-45" /> 
        </div>
      ))}
      {remainder > 0 && (
        <div className="relative w-6 h-6 border border-dashed border-[#74ACDF]/20 rounded bg-white p-0.5 flex items-center justify-center shrink-0">
          {remainder >= 1 && <div className="absolute top-1 bottom-1 left-0.5 w-0.5 bg-amber-500 rounded-sm" />} 
          {remainder >= 2 && <div className="absolute top-0.5 left-1 right-1 h-0.5 bg-amber-500 rounded-sm" />} 
          {remainder >= 3 && <div className="absolute top-1 bottom-1 right-0.5 w-0.5 bg-amber-500 rounded-sm" />} 
          {remainder >= 4 && <div className="absolute bottom-0.5 left-1 right-1 h-0.5 bg-amber-500 rounded-sm" />} 
        </div>
      )}
      {count === 0 && (
        <span className="text-[10px] text-stone-400 font-serif italic">Sin porotos</span>
      )}
    </div>
  );
};

const COMPANION_ENVIDO_STATES: Record<string, {
  title: string;
  pointsInPlay: string;
  pointsOnForfeit: string;
  narrative: string;
  options: {
    label: string;
    nextStateKey: string;
    setWinner?: 'Nosotros' | 'Ellos' | 'No Cantado';
    setPoints?: number;
    voiceCall?: string;
    voiceEmitter?: string;
  }[];
}> = {
  start: {
    title: '🪙 Inicio del Diálogo del Envido / Tanto',
    pointsInPlay: '2 porotos (Canto estándar "Envido")',
    pointsOnForfeit: '1 poroto (Para quien se eche atrás)',
    narrative: 'El Envido se canta tradicionalmente en la primera mano con todas las cartas tapadas. ¿Quién abre el diálogo de tantos?',
    options: [
      { label: '🗣️ Gritamos "¡ENVIDO!" Nosotros', nextStateKey: 'nosotros_envido', voiceCall: 'Envido', voiceEmitter: 'Vos', setWinner: 'Nosotros', setPoints: 2 },
      { label: '🗣️ El Rival grita "¡ENVIDO!"', nextStateKey: 'rival_envido', voiceCall: 'Envido', voiceEmitter: 'Rival Izquierdo', setWinner: 'Ellos', setPoints: 2 },
      { label: '⚡ Gritamos "¡REAL ENVIDO!" Nosotros', nextStateKey: 'nosotros_real_envido', voiceCall: 'Real Envido', voiceEmitter: 'Vos', setWinner: 'Nosotros', setPoints: 3 },
      { label: '⚡ El Rival grita "¡REAL ENVIDO!"', nextStateKey: 'rival_real_envido', voiceCall: 'Real Envido', voiceEmitter: 'Rival Izquierdo', setWinner: 'Ellos', setPoints: 3 },
      { label: '🔥 Gritamos "¡FALTA ENVIDO!" Nosotros', nextStateKey: 'nosotros_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Vos', setWinner: 'Nosotros', setPoints: 12 },
      { label: '🔥 El Rival grita "¡FALTA ENVIDO!"', nextStateKey: 'rival_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Rival Izquierdo', setWinner: 'Ellos', setPoints: 12 },
    ]
  },
  nosotros_envido: {
    title: 'Gritamos "¡ENVIDO!" Nosotros',
    pointsInPlay: '2 porotos (Si el rival acepta)',
    pointsOnForfeit: '1 poroto (Suma de inmediato para nosotros si rechaza)',
    narrative: 'El rival tiene que responder nuestro grito. ¿Qué hace?',
    options: [
      { label: '👍 Dice "QUIERO" (Se revelan los tantos)', nextStateKey: 'envido_aceptado_2', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo' },
      { label: '👎 Dice "NO QUIERO" (Suma 1 punto para nosotros)', nextStateKey: 'envido_rechazado_rival_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 1, setWinner: 'Nosotros' },
      { label: '🪙 Revira: "¡ENVIDO!" (Envido-Envido. Sube a 4 pts)', nextStateKey: 'rival_revira_envido', voiceCall: 'Envido', voiceEmitter: 'Rival Izquierdo', setPoints: 4 },
      { label: '⚡ Revira: "¡REAL ENVIDO!" (Sube a 5 pts)', nextStateKey: 'rival_revira_real_envido', voiceCall: 'Real Envido', voiceEmitter: 'Rival Izquierdo', setPoints: 5 },
      { label: '🔥 Revira: "¡FALTA ENVIDO!" (Disputa del partido/chicos)', nextStateKey: 'rival_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Rival Izquierdo', setPoints: 12 },
    ]
  },
  rival_envido: {
    title: 'El Rival gritó "¡ENVIDO!"',
    pointsInPlay: '2 porotos (Si aceptamos)',
    pointsOnForfeit: '1 poroto (Para el rival si no queremos)',
    narrative: 'El adversario nos tiró sus tantos. ¿Cómo respondemos?',
    options: [
      { label: '👍 Decimos "QUIERO" (Mostramos tantos)', nextStateKey: 'envido_aceptado_2_yo', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos' },
      { label: '👎 Decimos "NO QUIERO" (Se le da 1 punto de multa al rival)', nextStateKey: 'envido_rechazado_yo_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 1, setWinner: 'Ellos' },
      { label: '🪙 Reviramos: "¡ENVIDO!" (Envido-Envido. Sube a 4 pts)', nextStateKey: 'nosotros_revira_envido', voiceCall: 'Envido', voiceEmitter: 'Vos', setPoints: 4 },
      { label: '⚡ Reviramos: "¡REAL ENVIDO!" (Sube a 5 pts)', nextStateKey: 'nosotros_revira_real_envido', voiceCall: 'Real Envido', voiceEmitter: 'Vos', setPoints: 5 },
      { label: '🔥 Reviramos: "¡FALTA ENVIDO!" (Apuesta máxima de juego)', nextStateKey: 'nosotros_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Vos', setPoints: 12 },
    ]
  },
  nosotros_real_envido: {
    title: 'Gritamos "¡REAL ENVIDO!" (3 pts)',
    pointsInPlay: '3 porotos (Si el rival dice Quiero)',
    pointsOnForfeit: '1 poroto (Si dice No Quiero)',
    narrative: 'Queremos forzar puntos. ¿Cómo responde el rival?',
    options: [
      { label: '👍 Dice "QUIERO"', nextStateKey: 'envido_aceptado_3', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo' },
      { label: '👎 Dice "NO QUIERO" (Ganamos 1 punto de multa)', nextStateKey: 'envido_rechazado_rival_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 1, setWinner: 'Nosotros' },
      { label: '🔥 Revira: "¡FALTA ENVIDO!" (Sube a Falta)', nextStateKey: 'rival_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Rival Izquierdo', setPoints: 12 },
    ]
  },
  rival_real_envido: {
    title: 'El Rival cantó "¡REAL ENVIDO!" (3 pts)',
    pointsInPlay: '3 porotos (Si aceptamos)',
    pointsOnForfeit: '1 poroto (Si rechazamos)',
    narrative: 'El oponente nos presiona con 3 puntos en juego. ¿Qué decidimos?',
    options: [
      { label: '👍 Digo "QUIERO"', nextStateKey: 'envido_aceptado_3_yo', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos' },
      { label: '👎 Digo "NO QUIERO" (Se anota 1 punto el rival)', nextStateKey: 'envido_rechazado_yo_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 1, setWinner: 'Ellos' },
      { label: '🔥 Reviro: "¡FALTA ENVIDO!"', nextStateKey: 'nosotros_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Vos', setPoints: 12 },
    ]
  },
  nosotros_falta_envido: {
    title: 'Gritamos "¡FALTA ENVIDO!" Nosotros 🔥',
    pointsInPlay: 'Falta (Puntos faltantes para que el puntero gane el juego, típicamente 12+ pts)',
    pointsOnForfeit: '1 poroto (Suma de inmediato si el rival arruga)',
    narrative: '¡Ponemos el juego entero en la parrilla! ¿Qué contesta el rival?',
    options: [
      { label: '👍 Dice "QUIERO" (¡Quien tiene más tantos gana el chico!)', nextStateKey: 'envido_aceptado_falta', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 15 },
      { label: '👎 Dice "NO QUIERO" (Subimos 1 punto de multa)', nextStateKey: 'envido_rechazado_rival_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 1, setWinner: 'Nosotros' },
    ]
  },
  rival_falta_envido: {
    title: 'El Rival nos cantó "¡FALTA ENVIDO!" 🔥',
    pointsInPlay: 'Falta (Puntos faltantes para que gane la mesa)',
    pointsOnForfeit: '1 poroto (Si decimos No Quiero)',
    narrative: 'El rival nos desafía a duelo total de tantos. ¿Tenemos buen puntaje para envido?',
    options: [
      { label: '👍 Digo "QUIERO" (Tiramos los números para el campeonato)', nextStateKey: 'envido_aceptado_falta_yo', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 15 },
      { label: '👎 Digo "NO QUIERO" (Le regalamos 1 punto de multa al rival)', nextStateKey: 'envido_rechazado_yo_1', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 1, setWinner: 'Ellos' },
    ]
  },
  rival_revira_envido: {
    title: 'El Rival revira: "¡ENVIDO!" (4 pts) 🪙',
    pointsInPlay: '4 porotos en juego',
    pointsOnForfeit: '2 porotos (Suma el rival si nos acobardamos)',
    narrative: '¡Apuesta duplicada! ¿Qué decidimos ante sus 4 puntos?',
    options: [
      { label: '👍 Digo "QUIERO" (Se juega por 4 porotos)', nextStateKey: 'envido_aceptado_4_nos', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 4, setWinner: 'Nosotros' },
      { label: '👎 Digo "NO QUIERO" (Le cediendo 2 puntos de multa al oponente)', nextStateKey: 'envido_rechazado_yo_2', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 2, setWinner: 'Ellos' },
      { label: '🔥 Reviro: "¡FALTA ENVIDO!"', nextStateKey: 'nosotros_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Vos', setPoints: 12 },
    ]
  },
  nosotros_revira_envido: {
    title: 'Reviramos: "¡ENVIDO!" Nosotros (4 pts) 🪙',
    pointsInPlay: '4 porotos en juego',
    pointsOnForfeit: '2 porotos (Sumamos nosotros si el rival dice no)',
    narrative: 'Le devolvemos el envase y duplicamos a 4 tantos. ¿Qué dice el rival?',
    options: [
      { label: '👍 Dice "QUIERO"', nextStateKey: 'envido_aceptado_4_rival', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 4, setWinner: 'Nosotros' },
      { label: '👎 Dice "NO QUIERO" (Ganamos 2 porotos)', nextStateKey: 'envido_rechazado_rival_2', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 2, setWinner: 'Nosotros' },
      { label: '🔥 Revira: "¡FALTA ENVIDO!"', nextStateKey: 'rival_revira_falta_envido', voiceCall: 'Falta Envido', voiceEmitter: 'Rival Izquierdo', setPoints: 12 },
    ]
  },
  rival_revira_real_envido: {
    title: 'El Rival revira "REAL ENVIDO" (5 pts)',
    pointsInPlay: '5 porotos acumulables',
    pointsOnForfeit: '2 porotos',
    narrative: '¡La presión sube! ¿Queremos apostar 5 puntos totales?',
    options: [
      { label: '👍 Digo "QUIERO" (Batalla por 5 porotos)', nextStateKey: 'envido_aceptado_5', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 5 },
      { label: '👎 Digo "NO QUIERO"', nextStateKey: 'envido_rechazado_yo_2', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 2, setWinner: 'Ellos' },
    ]
  },
  nosotros_revira_real_envido: {
    title: 'Reviramos "REAL ENVIDO" Nosotros (5 pts)',
    pointsInPlay: '5 porotos acumulables',
    pointsOnForfeit: '2 porotos',
    narrative: 'Metemos 5 puntos de golpe. ¿Qué decide el rival?',
    options: [
      { label: '👍 Dice "QUIERO"', nextStateKey: 'envido_aceptado_5_rival', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 5 },
      { label: '👎 Dice "NO QUIERO" (Sembramos 2 puntos directos)', nextStateKey: 'envido_rechazado_rival_2', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 2, setWinner: 'Nosotros' },
    ]
  },
  rival_revira_falta_envido: {
    title: 'El Rival busca matarnos: "¡FALTA ENVIDO!" 🔥',
    pointsInPlay: 'La Falta',
    pointsOnForfeit: 'puntos acumulados anteriormente (2 o más)',
    narrative: 'Última respuesta disponible. ¿Aceptamos el Falta Envido?',
    options: [
      { label: '👍 Digo "QUIERO" (Choque total de tantos)', nextStateKey: 'envido_aceptado_falta_yo', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Vos', setPoints: 12 },
      { label: '👎 Digo "NO QUIERO" (Se retira con puntos acumulados)', nextStateKey: 'envido_rechazado_yo_acumulado', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Vos' },
    ]
  },
  nosotros_revira_falta_envido: {
    title: 'Gritamos la Revancha: "¡FALTA ENVIDO!" Nosotros 🔥',
    pointsInPlay: 'La Falta',
    pointsOnForfeit: 'puntos de multa acumulados',
    narrative: 'Le declaramos combate de tantos al oponente. ¿Qué responde?',
    options: [
      { label: '👍 Dice "QUIERO"', nextStateKey: 'envido_aceptado_falta', voiceCall: '¡Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo', setPoints: 12 },
      { label: '👎 Dice "NO QUIERO" (Sumamos puntos acumulados)', nextStateKey: 'envido_rechazado_rival_acumulado', voiceCall: '¡No Quiero! (Envido)', voiceEmitter: 'Rival Izquierdo' },
    ]
  },
  envido_aceptado_2: {
    title: '👍 ¡Envido Aceptado! (2 pts)',
    pointsInPlay: '2 porotos directos en mesa',
    pointsOnForfeit: 'Resultado guardado',
    narrative: 'Ambos equipos cantaron y aceptaron. El vencedor con el puntaje más alto se anota 2 porotos.',
    options: []
  },
  envido_rechazado_rival_1: {
    title: '👎 ¡Rival No Quiso! (+1 pt)',
    pointsInPlay: '1 poroto para nosotros',
    pointsOnForfeit: 'La multa se aplica',
    narrative: 'El oponente arrugó. Nuestro equipo suma automáticamente 1 poroto de multa.',
    options: []
  },
  envido_aceptado_2_yo: {
    title: '👍 ¡Aceptaste el Envido! (2 pts)',
    pointsInPlay: '2 porotos en juego',
    pointsOnForfeit: 'Suma el ganador',
    narrative: 'Aceptaste el desafío. Compare sus tantos del Envido; el puntaje mayor suma los 2 porotos.',
    options: []
  },
  envido_rechazado_yo_1: {
    title: '👎 ¡No quisiste el Envido! (+1 pt Rival)',
    pointsInPlay: '1 poroto para el rival',
    pointsOnForfeit: 'Multa',
    narrative: 'Al no aceptar el Envido del rival, el adversario se lleva de inmediato 1 poroto a su casillero.',
    options: []
  },
  envido_aceptado_3: {
    title: '👍 Real Envido Aceptado (3 pts)',
    pointsInPlay: '3 porotos en juego',
    pointsOnForfeit: 'Ronda finalizada',
    narrative: 'El Real Envido fue querido. Quien ostente el puntaje de Envido superior suma los 3 puntos.',
    options: []
  },
  envido_aceptado_3_yo: {
    title: '👍 Aceptaste el Real Envido (3 pts)',
    pointsInPlay: '3 porotos para el ganador de tantos',
    pointsOnForfeit: 'Ronda finalizada',
    narrative: 'Aceptaste sus 3 de Real Envido. Quien tenga los tantos de mayor jerarquía suma los 3 puntos.',
    options: []
  },
  envido_aceptado_falta: {
    title: '🔥 ¡Falta Envido Aceptado! (A Todo o Nada)',
    pointsInPlay: 'La Falta',
    pointsOnForfeit: 'Ganador absoluto de tantos',
    narrative: '¡Se abren los naipes del envido! El que posea la suma mayor de tantos gana los puntos restantes.',
    options: []
  },
  envido_aceptado_falta_yo: {
    title: '🔥 ¡Aceptaste la Falta Envido! (Todo o Nada)',
    pointsInPlay: 'La Falta',
    pointsOnForfeit: 'Quien gane los tantos',
    narrative: 'Aceptaste la apuesta máxima de tantos. Quien gane se lleva los puntos disputados del Falta.',
    options: []
  },
  envido_aceptado_4_nos: {
    title: '🪙 Envido-Envido Aceptado (4 pts)',
    pointsInPlay: '4 porotos',
    pointsOnForfeit: 'Resolución de cartas',
    narrative: 'Se disputan un valioso pozo de 4 porotos. El que tenga mejores tantos sumará 4 de inmediato.',
    options: []
  },
  envido_aceptado_4_rival: {
    title: '🪙 ¡Rival Aceptó Envido-Envido! (4 pts)',
    pointsInPlay: '4 porotos',
    pointsOnForfeit: 'Cálculo de envido',
    narrative: 'El contrincante aceptó y subieron a 4 puntos de Envido. Se revelan tanteadores.',
    options: []
  },
  envido_rechazado_yo_2: {
    title: '👎 Rechazaste Envido-Envido (2 pts Rival)',
    pointsInPlay: '2 porotos de multa para el rival',
    pointsOnForfeit: 'Anotación instantánea',
    narrative: 'Rechazaste las apuestas. El oponente se anota 2 puntos por los envidos cantados previamente.',
    options: []
  },
  envido_rechazado_rival_2: {
    title: '👎 ¡Oponente Rechazó! (Ganamos 2 pts)',
    pointsInPlay: '2 porotos para nuestro equipo',
    pointsOnForfeit: 'Suma inmediata',
    narrative: 'El oponente no aceptó el envido revirado. Se guardan las cartas de tanto y sumamos 2 porotos.',
    options: []
  },
  envido_aceptado_5: {
    title: '👍 ¡Envido Aceptado por 5 pts!',
    pointsInPlay: '5 porotos en juego',
    pointsOnForfeit: 'Mostrado de cartas',
    narrative: 'Gran pozo de tantos. El que tenga mayor valor de envido suma los 5 puntos directos.',
    options: []
  },
  envido_aceptado_5_rival: {
    title: '👍 ¡Rival aceptó por 5 pts!',
    pointsInPlay: '5 porotos en juego',
    pointsOnForfeit: 'Suma directo',
    narrative: 'El rival quiso apostar 5 de tantos. Compare en su mesa y sume de acuerdo a las cartas en mano.',
    options: []
  },
  envido_rechazado_yo_acumulado: {
    title: '👎 No quisiste la Falta',
    pointsInPlay: 'Puntos calculados',
    pointsOnForfeit: 'Multas previas',
    narrative: 'Escapaste al Falta Envido revirado. El rival se lleva los puntos acumulados por las apuestas anteriores (generalmente 2 o 3 porotos).',
    options: []
  },
  envido_rechazado_rival_acumulado: {
    title: '👎 El Rival Rechazó la Falta (Ganás Puntos)',
    pointsInPlay: 'Puntos acumulados',
    pointsOnForfeit: 'Suma directa',
    narrative: 'El contrincante se rehusó al Falta Envido. Te anotas de inmediato el acumulado anterior (2, 3 o 4 porotos).',
    options: []
  }
};

const COMPANION_TRUCO_STATES: Record<string, {
  title: string;
  pointsInPlay: string;
  pointsOnForfeit: string;
  narrative: string;
  options: {
    label: string;
    nextStateKey: string;
    setWinner?: 'Nosotros' | 'Ellos' | 'Inconcluso/Mazo';
    setPoints?: number;
    voiceCall?: string;
    voiceEmitter?: string;
  }[];
}> = {
  start: {
    title: '⚔️ Inicio de la Apuesta de Truco',
    pointsInPlay: '1 punto (Valor base por ronda sin cantos)',
    pointsOnForfeit: 'No aplica (Se juega por 1 punto)',
    narrative: 'El Truco se grita en cualquier mano de la partida. Quien lo hace fuerza la apuesta a 2 puntos. ¿Quién abre el juego?',
    options: [
      { label: '🗣️ Gritamos "¡TRUCO!" Nosotros', nextStateKey: 'nosotros_truco', voiceCall: 'Truco', voiceEmitter: 'Vos', setPoints: 2 },
      { label: '🗣️ El Rival grita "¡TRUCO!"', nextStateKey: 'rival_truco', voiceCall: 'Truco', voiceEmitter: 'Rival Izquierdo', setPoints: 2 }
    ]
  },
  nosotros_truco: {
    title: 'Gritamos "¡TRUCO!" Nosotros ⚔️',
    pointsInPlay: '2 porotos (Si el rival acepta)',
    pointsOnForfeit: '1 poroto (Para nosotros si se va al mazo)',
    narrative: 'Interpelamos al oponente con un grito desafiante. ¿Qué responde el rival?',
    options: [
      { label: '👍 Dice "QUIERO" (Se juega por 2 porotos)', nextStateKey: 'truco_querido_2_nos', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 2, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Dice "NO QUIERO" (Irse al mazo. Ganamos 1 poroto)', nextStateKey: 'truco_no_querido_2_nos', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 1, setWinner: 'Nosotros' },
      { label: '⚡ Revira: "¡QUIERO RE-TRUCO!" (Sube a 3 pts)', nextStateKey: 'rival_retruco', voiceCall: 'Retruco', voiceEmitter: 'Rival Izquierdo', setPoints: 3 }
    ]
  },
  rival_truco: {
    title: 'El Rival nos grita "¡TRUCO!" 🫣',
    pointsInPlay: '2 porotos (Si aceptamos con Quiero)',
    pointsOnForfeit: '1 poroto (Cobrado por el rival si nos vamos al mazo)',
    narrative: 'El contrincante nos mide el pulso. ¿Cómo deciden actuar?',
    options: [
      { label: '👍 Decimos "QUIERO" (Disputamos por 2 porotos)', nextStateKey: 'truco_querido_2_yo', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 2, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Decimos "NO QUIERO" (Mazo. El rival gana 1 punto)', nextStateKey: 'truco_no_querido_2_yo', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 1, setWinner: 'Ellos' },
      { label: '⚡ Reviramos: "¡QUIERO RE-TRUCO!" (Subimos a 3 pts)', nextStateKey: 'nosotros_retruco', voiceCall: 'Retruco', voiceEmitter: 'Vos', setPoints: 3 }
    ]
  },
  nosotros_retruco: {
    title: 'Reviramos: "🗣️ ¡QUIERO RE-TRUCO!" (3 pts)',
    pointsInPlay: '3 porotos (Si el contrario acepta)',
    pointsOnForfeit: '2 porotos (Multa si declina el rival)',
    narrative: 'Sube la apuesta. ¿Qué hace el oponente ante nuestro Re-Truco?',
    options: [
      { label: '👍 Dice "QUIERO" (Se disputan 3 porotos)', nextStateKey: 'truco_querido_3_nos', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 3, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Dice "NO QUIERO" (Mazo. Sumamos 2 porotos)', nextStateKey: 'truco_no_querido_3_nos', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 2, setWinner: 'Nosotros' },
      { label: '🔥 Revira: "¡QUIERO VALE 4!"', nextStateKey: 'rival_vale_4', voiceCall: 'Vale 4', voiceEmitter: 'Rival Izquierdo', setPoints: 4 }
    ]
  },
  rival_retruco: {
    title: 'El Rival nos revira: "🗣️ ¡QUIERO RE-TRUCO!" (3 pts)',
    pointsInPlay: '3 porotos (Si aceptamos)',
    pointsOnForfeit: '2 porotos (Cobra el rival si rechazamos)',
    narrative: 'El rival nos devuelve la estocada. ¿Qué respondemos?',
    options: [
      { label: '👍 Decimos "QUIERO" (Disputamos por 3 porotos con naipes)', nextStateKey: 'truco_querido_3_yo', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 3, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Decimos "NO QUIERO" (Suma 2 porotos el rival)', nextStateKey: 'truco_no_querido_3_yo', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 2, setWinner: 'Ellos' },
      { label: '🔥 Reviramos: "¡QUIERO VALE 4!" (¡Duelo a muerte!)', nextStateKey: 'nosotros_vale_4', voiceCall: 'Vale 4', voiceEmitter: 'Vos', setPoints: 4 }
    ]
  },
  nosotros_vale_4: {
    title: 'Gritamos el final: "🔥 ¡QUIERO VALE 4!"',
    pointsInPlay: '4 porotos de Truco',
    pointsOnForfeit: '3 porotos (Suma directa si el rival arruga)',
    narrative: '¡Las cartas queman! El oponente decide la vida del partido entero:',
    options: [
      { label: '👍 Dice "QUIERO" (¡Bazas por 4 porotos directos!)', nextStateKey: 'truco_querido_4_nos', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 4, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Dice "NO QUIERO" (Sumamos 3 porotos directos de multa)', nextStateKey: 'truco_no_querido_4_nos', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Rival Izquierdo', setPoints: 3, setWinner: 'Nosotros' }
    ]
  },
  rival_vale_4: {
    title: 'El Rival nos grita: "🔥 ¡QUIERO VALE 4!"',
    pointsInPlay: '4 porotos directos de Truco',
    pointsOnForfeit: '3 porotos de multa',
    narrative: 'El rival se juega el todo por el todo. ¿Nuestros naipes dan la talla?',
    options: [
      { label: '👍 Decimos "QUIERO" (¡La mesa vale 4 porotos!)', nextStateKey: 'truco_querido_4_yo', voiceCall: '¡Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 4, setWinner: 'Inconcluso/Mazo' },
      { label: '👎 Decimos "NO QUIERO" (El oponente se la lleva con 3 porotos)', nextStateKey: 'truco_no_querido_4_yo', voiceCall: '¡No Quiero! (Truco)', voiceEmitter: 'Vos', setPoints: 3, setWinner: 'Ellos' }
    ]
  },
  truco_querido_2_nos: {
    title: '👍 ¡Truco Querido! (2 pts)',
    pointsInPlay: '2 porotos para el ganador de la mesa',
    pointsOnForfeit: 'La mano sigue normal',
    narrative: 'El Truco está en juego por 2 porotos. Continúen la partida tirando sus naipes. El ganador de las bazas se llevará 2 porotos.',
    options: []
  },
  truco_no_querido_2_nos: {
    title: '👎 ¡Rival Rechazó! (Ganamos +1 pt)',
    pointsInPlay: '1 poroto para nuestro equipo',
    pointsOnForfeit: 'Fin de la ronda de trucos',
    narrative: 'El oponente no quiso el Truco; se fue al mazo. Cobramos 1 poroto y finaliza la simulación.',
    options: []
  },
  truco_querido_2_yo: {
    title: '👍 ¡Aceptaste el Truco! (2 pts)',
    pointsInPlay: '2 porotos para el ganador de la mesa',
    pointsOnForfeit: 'La mano sigue su curso',
    narrative: 'Aceptaste el truco. Quien gane las bazas correspondientes a las tres manos se adjudica 2 porotos en el casillero oficial.',
    options: []
  },
  truco_no_querido_2_yo: {
    title: '👎 ¡Rechazaste el Truco! (Rival suma +1 pt)',
    pointsInPlay: '1 poroto anotado para el rival',
    pointsOnForfeit: 'Fin de mano',
    narrative: 'Te fuiste al mazo al considerar que tus cartas eran débiles para sostener los 2 puntos. El oponente se lleva 1 punto de multa.',
    options: []
  },
  truco_querido_3_nos: {
    title: '👍 ¡Re-Truco Querido! (3 pts)',
    pointsInPlay: '3 porotos en disputa',
    pointsOnForfeit: 'Ronda ardiente',
    narrative: '¡Se redobla la apuesta! El partido ahora entrega 3 porotos reglamentarios al bando vencedor de las cartas.',
    options: []
  },
  truco_no_querido_3_nos: {
    title: '👎 ¡Rival Rechazó Re-Truco! (Ganamos +2 pts)',
    pointsInPlay: '2 porotos para nuestro casillero',
    pointsOnForfeit: 'Ronda finalizada',
    narrative: 'El rival declinó tu Re-Truco. Cobramos de inmediato los 2 porotos acumulados por la apuesta de Truco anterior.',
    options: []
  },
  truco_querido_3_yo: {
    title: '👍 ¡Aceptaron el Re-Truco! (3 pts)',
    pointsInPlay: '3 porotos para el ganador',
    pointsOnForfeit: 'Ronda de cartas',
    narrative: 'Aceptaste el Re-Truco del rival. La ronda entera se definirá en el campo de cartas por un botín de 3 porotos.',
    options: []
  },
  truco_no_querido_3_yo: {
    title: '👎 ¡Rechazaste el Re-Truco! (Rival suma +2 pts)',
    pointsInPlay: '2 porotos cobrados por el rival',
    pointsOnForfeit: 'Ronda cerrada',
    narrative: 'No quisiste el Re-Truco. Tus naipes van al descarte y el contrincante se anota los 2 porotos acumulados del truco anterior.',
    options: []
  },
  truco_querido_4_nos: {
    title: '💀 ¡VALE CUATRO Querido! (4 pts)',
    pointsInPlay: '4 porotos directos al ganador',
    pointsOnForfeit: 'Batalla suprema o mazo',
    narrative: '¡Soberana apuesta aceptada! Se juega el duelo supremo. El campeón de la ronda de cartas reclama el premio de 4 porotos.',
    options: []
  },
  truco_no_querido_4_nos: {
    title: '👎 ¡Rival corrió del Vale 4! (Ganamos +3 pts)',
    pointsInPlay: '3 porotos directos',
    pointsOnForfeit: 'Cosecha de porotos',
    narrative: 'El oponente arrugó frente al Vale 4. Nos cobramos de inmediato los 3 porotos cosechados anteriores.',
    options: []
  },
  truco_querido_4_yo: {
    title: '💀 ¡Aceptaste el VALE CUATRO! (4 pts)',
    pointsInPlay: '4 porotos en juego directo',
    pointsOnForfeit: 'Ronda extrema',
    narrative: 'Decidiste aguantar el Vale 4 del rival. La ronda se redefine íntegra en la mesa de juego para ver quién se anota los 4 porotos.',
    options: []
  },
  truco_no_querido_4_yo: {
    title: '👎 ¡Arrugaste en el Vale 4! (Rival suma +3 pts)',
    pointsInPlay: '3 porotos directos para el rival',
    pointsOnForfeit: 'Suma instantánea',
    narrative: 'Rechazaste el Vale 4. Tirás tus cartas al mazo y tu adversario se anota los 3 porotos de las apuestas del Re-Truco.',
    options: []
  }
};

export default function LiveGameCompanion() {
  // Simulator configurations
  const [playerCount, setPlayerCount] = useState<2 | 4 | 6>(4);
  const [scoreLimit, setScoreLimit] = useState<15 | 30>(30);
  const [nosotrosScore, setNosotrosScore] = useState(0);
  const [ellosScore, setEllosScore] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const [dealerIndex, setDealerIndex] = useState(0); 
  
  // Active game states
  const [gameStep, setGameStep] = useState<'setup' | 'cards_select' | 'play_hands' | 'round_resolve'>('setup');
  const [selectedCards, setSelectedCards] = useState<Card[]>([]);
  const [playedCards, setPlayedCards] = useState<{ card: Card; handIndex: number; outcome: 'Ganamos' | 'Ellos' | 'Parda' }[]>([]);
  const [currentHandIndex, setCurrentHandIndex] = useState(0); 
  const [rivalMaxCardInHand, setRivalMaxCardInHand] = useState<Card | null>(null);
  const [history, setHistory] = useState<RoundSummary[]>([]);

  // Table visual simulation of actual played cards for each hand index
  const [tablePlayedHistory, setTablePlayedHistory] = useState<Record<number, Record<'top' | 'left' | 'right' | 'bottom', Card | null>>>({
    0: { top: null, left: null, right: null, bottom: null },
    1: { top: null, left: null, right: null, bottom: null },
    2: { top: null, left: null, right: null, bottom: null }
  });
  const [focusedMyCard, setFocusedMyCard] = useState<Card | null>(null);
  const [activeTablePlayer, setActiveTablePlayer] = useState<'top' | 'left' | 'right'>('right');

  // Tree Card Picker states (Vos input)
  const [pickerSelectedSuit, setPickerSelectedSuit] = useState<'Espada' | 'Basto' | 'Oro' | 'Copa'>('Espada');

  // Tree Card Picker states (Rival input)
  const [rivalPickerSuit, setRivalPickerSuit] = useState<'Espada' | 'Basto' | 'Oro' | 'Copa' | null>(null);

  // Resolution states
  const [trucoWinner, setTrucoWinner] = useState<'Nosotros' | 'Ellos' | 'Inconcluso/Mazo'>('Nosotros');
  const [trucoPoints, setTrucoPoints] = useState<number>(2); 
  const [envidoWinner, setEnvidoWinner] = useState<'Nosotros' | 'Ellos' | 'No Cantado'>('No Cantado');
  const [envidoPoints, setEnvidoPoints] = useState<number>(2); 

  // Call flow logging state (Requisito 1)
  const [voiceHistory, setVoiceHistory] = useState<{ player: string; call: string; handIndex: number }[]>([]);

  // Hierarchy Dropdown and Interactive States
  const [isHierarchyDropdownOpen, setIsHierarchyDropdownOpen] = useState(false);
  const [interactiveEnvidoState, setInteractiveEnvidoState] = useState<string>('start');
  const [interactiveTrucoState, setInteractiveTrucoState] = useState<string>('start');
  const [cantosActiveTab, setCantosActiveTab] = useState<'envido' | 'truco'>('envido');

  // Fullscreen and Help Guide Drawer States
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [activeHelpTab, setActiveHelpTab] = useState<'hierarchy' | 'envido' | 'cantos' | 'communications' | 'rules'>('hierarchy'); 
  const [advisorTab, setAdvisorTab] = useState<'card' | 'envido' | 'truco'>('envido');
  const [isGuidedFlowOpen, setIsGuidedFlowOpen] = useState(false);

  // Auto-switch advisor tabs depending on round progression for optimized UX
  useEffect(() => {
    if (currentHandIndex === 0) {
      setAdvisorTab('envido');
    } else {
      setAdvisorTab('card');
    }
  }, [currentHandIndex]); 

  // Trigger true browser level fullscreen when state changes (Requisito 1)
  useEffect(() => {
    const pane = document.getElementById('companion_live_pane');
    if (!pane) return;

    if (isFullscreen) {
      if (pane.requestFullscreen) {
        pane.requestFullscreen().catch((err) => {
          console.warn('Could not launch true fullscreen:', err);
        });
      } else if ((pane as any).webkitRequestFullscreen) { // Safari
        (pane as any).webkitRequestFullscreen();
      } else if ((pane as any).msRequestFullscreen) { // IE11
        (pane as any).msRequestFullscreen();
      }
    } else {
      // Exit fullscreen if browser is currently in fullscreen
      if (document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).msFullscreenElement) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch((err) => {
            console.warn('Error exiting fullscreen:', err);
          });
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          (document as any).msExitFullscreen();
        }
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement || 
                                    !!(document as any).webkitFullscreenElement || 
                                    !!(document as any).msFullscreenElement;
      if (!isCurrentlyFullscreen && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [isFullscreen]);

  // Specific role math based on who is dealing, following user rule:
  // "El pie de cada equipo es la persona que tiene el ultimo turno. la mano de cada equipo es la primera persona que tiene el turno. El que va primero es mano el que va despues es pie"
  const getPlayerRoleInGame = (playerIdx: number, dealerIdx: number, totalPlayers: number): 'Mano' | 'Pie' | 'Medio' => {
    if (totalPlayers === 2) {
      return playerIdx === dealerIdx ? 'Pie' : 'Mano';
    }

    const playerTeam = playerIdx % 2; // Even team (0, 2, 4) vs Odd team (1, 3, 5)
    
    // Get absolute clockwise turn order for each player (0 is plays first, totalPlayers - 1 plays last)
    const getPlayPosition = (x: number) => {
      return (x - (dealerIdx + 1) + totalPlayers * 2) % totalPlayers;
    };

    const sameTeamPlayers: { idx: number; order: number }[] = [];
    for (let p = 0; p < totalPlayers; p++) {
      if (p % 2 === playerTeam) {
        sameTeamPlayers.push({ idx: p, order: getPlayPosition(p) });
      }
    }

    // Sort by chronological play order
    sameTeamPlayers.sort((a, b) => a.order - b.order);

    if (playerIdx === sameTeamPlayers[0].idx) {
      return 'Mano';
    } else if (playerIdx === sameTeamPlayers[sameTeamPlayers.length - 1].idx) {
      return 'Pie';
    } else {
      return 'Medio';
    }
  };

  // Position logic wrapper (clock-wise seating of Vos)
  const getPlayerPosition = (dealerIdx: number, players: 2 | 4 | 6): 'Mano' | 'Pie' | 'Medio' => {
    return getPlayerRoleInGame(0, dealerIdx, players);
  };

  const currentPosition = getPlayerPosition(dealerIndex, playerCount);

  const getVisualDealerSlot = (idx: number, playersCount: number): 'bottom' | 'right' | 'top' | 'left' => {
    if (playersCount === 2) {
      return idx === 0 ? 'bottom' : 'top';
    }
    if (playersCount === 6) {
      if (idx === 0) return 'bottom';
      if (idx === 1 || idx === 3) return 'right';
      if (idx === 2 || idx === 4) return 'top';
      return 'left';
    }
    // 4 players
    if (idx === 0) return 'bottom';
    if (idx === 1) return 'right';
    if (idx === 2) return 'top';
    return 'left';
  };

  const getHandPlayOrder = (handIdx: number): ('bottom' | 'top' | 'left' | 'right')[] => {
    const slots: ('bottom' | 'top' | 'left' | 'right')[] = playerCount === 2 
      ? ['bottom', 'top'] 
      : ['bottom', 'right', 'top', 'left'];

    if (handIdx === 0) {
      const visualDealer = getVisualDealerSlot(dealerIndex, playerCount);
      const dealerIdxInSlots = slots.indexOf(visualDealer);
      const playOrder: ('bottom' | 'top' | 'left' | 'right')[] = [];
      for (let i = 1; i <= slots.length; i++) {
        playOrder.push(slots[(dealerIdxInSlots + i) % slots.length]);
      }
      return playOrder;
    } else {
      // For hands 1 or 2, start with the winner of the previous hand
      const winnerSlot = getTrickWinnerSlot(handIdx - 1);
      const winnerIdxInSlots = slots.indexOf(winnerSlot);
      const playOrder: ('bottom' | 'top' | 'left' | 'right')[] = [];
      for (let i = 0; i < slots.length; i++) {
        playOrder.push(slots[(winnerIdxInSlots + i) % slots.length]);
      }
      return playOrder;
    }
  };

  const getTrickWinnerSlot = (handIdx: number): 'bottom' | 'top' | 'left' | 'right' => {
    if (handIdx < 0) return 'bottom';
    
    const hHistory = tablePlayedHistory[handIdx] || { top: null, left: null, right: null };
    const myCard = playedCards.find(pc => pc.handIndex === handIdx)?.card;
    
    interface PlayedRecord {
      slot: 'bottom' | 'top' | 'left' | 'right';
      card: Card;
    }
    
    const cards: PlayedRecord[] = [];
    if (myCard) cards.push({ slot: 'bottom', card: myCard });
    if (hHistory.top) cards.push({ slot: 'top', card: hHistory.top });
    if (hHistory.left) cards.push({ slot: 'left', card: hHistory.left });
    if (hHistory.right) cards.push({ slot: 'right', card: hHistory.right });
    
    if (cards.length === 0) return 'bottom';
    
    // Sort by card.power ascending (strongest first, lower power value is stronger)
    const sorted = [...cards].sort((a, b) => a.card.power - b.card.power);
    if (sorted.length > 1 && sorted[0].card.power === sorted[1].card.power) {
      // Tie (Parda). Falls back to the player who played first in that hand.
      return getHandPlayOrder(handIdx)[0];
    }
    
    return sorted[0].slot;
  };

  const getNextTurnSlot = (): 'bottom' | 'top' | 'left' | 'right' | null => {
    const order = getHandPlayOrder(currentHandIndex);
    for (const slot of order) {
      if (slot === 'bottom') {
        const hasPlayed = playedCards.some(pc => pc.handIndex === currentHandIndex);
        if (!hasPlayed) return 'bottom';
      } else {
        const card = tablePlayedHistory[currentHandIndex]?.[slot];
        if (!card) return slot;
      }
    }
    return null;
  };

  const getPlayOrderNamesList = (): string[] => {
    const order = getHandPlayOrder(currentHandIndex);
    return order.map(slot => {
      if (slot === 'bottom') return 'Vos';
      if (slot === 'top') return playerCount === 2 ? 'Rival' : 'Compañero';
      if (slot === 'left') return 'Rival Izq';
      return 'Rival Der';
    });
  };

  // Synchronize activeTablePlayer dynamically with the next turn slot
  useEffect(() => {
    if (gameStep !== 'play_hands') return;
    const nextSlot = getNextTurnSlot();
    if (nextSlot && nextSlot !== 'bottom') {
      setActiveTablePlayer(nextSlot);
    }
  }, [currentHandIndex, tablePlayedHistory, playedCards, dealerIndex, playerCount, gameStep]);

  // Synchronize rivalMaxCardInHand with selected cards on the table
  useEffect(() => {
    const currentHandCards = tablePlayedHistory[currentHandIndex] || { top: null, left: null, right: null };
    const rPositions = playerCount === 2 ? ['top'] : ['left', 'right'];
    const rCards = rPositions
      .map(pos => currentHandCards[pos as 'top' | 'left' | 'right'])
      .filter((c): c is Card => !!c);

    if (rCards.length > 0) {
      const maxRivalCard = [...rCards].sort((a, b) => a.power - b.power)[0];
      setRivalMaxCardInHand(maxRivalCard);
    } else {
      setRivalMaxCardInHand(null);
    }
  }, [tablePlayedHistory, currentHandIndex, playerCount]);

  const handleNextTablePlayer = () => {
    if (playerCount === 2) {
      setActiveTablePlayer('top');
    } else {
      if (activeTablePlayer === 'right') setActiveTablePlayer('top');
      else if (activeTablePlayer === 'top') setActiveTablePlayer('left');
      else setActiveTablePlayer('right');
    }
  };

  const handlePrevTablePlayer = () => {
    if (playerCount === 2) {
      setActiveTablePlayer('top');
    } else {
      if (activeTablePlayer === 'right') setActiveTablePlayer('left');
      else if (activeTablePlayer === 'left') setActiveTablePlayer('top');
      else setActiveTablePlayer('right');
    }
  };

  const getTablePlayerName = (pos: 'top' | 'left' | 'right') => {
    if (pos === 'top') {
      return playerCount === 2 ? 'el Rival' : 'tu Compañero';
    } else if (pos === 'left') {
      return 'el Rival Izq';
    } else {
      return 'el Rival Der';
    }
  };

  const getDealerName = (idx: number, players: 2 | 4 | 6): string => {
    if (players === 2) {
      return idx === 0 ? 'Vos' : 'Rival';
    } else if (players === 4) {
      if (idx === 0) return 'Vos';
      if (idx === 1) return 'Oponente Derecha';
      if (idx === 2) return 'Tu Comp';
      return 'Oponente Izquierda';
    } else { // 6 players (Piquete / Tres contra tres)
      if (idx === 0) return 'Vos';
      if (idx === 1) return 'Oponente Derecha 1';
      if (idx === 2) return 'Tu Comp 1';
      if (idx === 3) return 'Oponente Derecha 2';
      if (idx === 4) return 'Tu Comp 2';
      return 'Oponente Izquierda';
    }
  };

  const handleStartGame = () => {
    setGameStep('cards_select');
    setSelectedCards([]);
    setPlayedCards([]);
    setCurrentHandIndex(0);
    setHistory([]);
    setRivalMaxCardInHand(null);
    setRivalPickerSuit(null);
    setTablePlayedHistory({
      0: { top: null, left: null, right: null, bottom: null },
      1: { top: null, left: null, right: null, bottom: null },
      2: { top: null, left: null, right: null, bottom: null }
    });
    setFocusedMyCard(null);
    setEnvidoWinner('No Cantado');
    setEnvidoPoints(2);
    setTrucoWinner('Nosotros');
    setTrucoPoints(2);
    setIsFullscreen(true); // Entrar automáticamente en pantalla completa al iniciar el juego
  };

  const handleResetMatch = () => {
    if (window.confirm('¿Estás seguro de que querés reiniciar toda la partida? Se perderán los porotos y el historial de rondas.')) {
      setNosotrosScore(0);
      setEllosScore(0);
      setCurrentRound(1);
      setDealerIndex(0);
      setGameStep('setup');
      setSelectedCards([]);
      setPlayedCards([]);
      setCurrentHandIndex(0);
      setHistory([]);
      setRivalMaxCardInHand(null);
      setRivalPickerSuit(null);
      setTablePlayedHistory({
        0: { top: null, left: null, right: null, bottom: null },
        1: { top: null, left: null, right: null, bottom: null },
        2: { top: null, left: null, right: null, bottom: null }
      });
      setFocusedMyCard(null);
      setEnvidoWinner('No Cantado');
      setEnvidoPoints(2);
      setTrucoWinner('Nosotros');
      setTrucoPoints(2);
      setInteractiveEnvidoState('start');
      setInteractiveTrucoState('start');
      setCantosActiveTab('envido');
      setVoiceHistory([]);
      setIsFullscreen(false); // Salir de pantalla completa cuando volvemos a setup
    }
  };

  const handleUndoPlayCard = () => {
    if (playedCards.length === 0) {
      // If no cards are played, go back to card selection!
      setGameStep('cards_select');
      return;
    }
    
    // Pop last played card
    const updatedPlayed = [...playedCards];
    const undone = updatedPlayed.pop();
    setPlayedCards(updatedPlayed);
    
    if (undone) {
      setTablePlayedHistory(prev => ({
        ...prev,
        [undone.handIndex]: {
          ...prev[undone.handIndex],
          bottom: null
        }
      }));
      setCurrentHandIndex(undone.handIndex);
    }
    setFocusedMyCard(null);
  };

  // Card Selection Handlers
  const handleCardToggleSelection = (card: Card) => {
    const isAlreadySelected = selectedCards.some(c => c.number === card.number && c.suit === card.suit);
    if (isAlreadySelected) {
      setSelectedCards(selectedCards.filter(c => !(c.number === card.number && c.suit === card.suit)));
    } else {
      if (selectedCards.length < 3) {
        setSelectedCards([...selectedCards, card]);
      }
    }
  };

  const handleConfirmCards = () => {
    if (selectedCards.length === 3) {
      setGameStep('play_hands');
      setCurrentHandIndex(0);
      setPlayedCards([]);
      setRivalMaxCardInHand(null);
      setRivalPickerSuit(null);
      setTablePlayedHistory({
        0: { top: null, left: null, right: null, bottom: null },
        1: { top: null, left: null, right: null, bottom: null },
        2: { top: null, left: null, right: null, bottom: null }
      });
      setFocusedMyCard(null);
    }
  };

  const currentEnvidoObj = selectedCards.length >= 2 ? calculateEnvido(selectedCards) : { score: 0, explanation: '' };

  // Advisor logic based on exact cards available in hand and physical context
  const getSimulatedRecommendation = () => {
    const remainingToPlay = selectedCards.filter(
      c => !playedCards.some(pc => pc.card.number === c.number && pc.card.suit === c.suit)
    );

    const sortedRemaining = [...selectedCards].filter(
      sc => !playedCards.some(pc => pc.card.number === sc.number && pc.card.suit === sc.suit)
    ).sort((a, b) => a.power - b.power);

    const strongestRemaining = sortedRemaining[0];
    const weakestRemaining = sortedRemaining[sortedRemaining.length - 1];

    let cardToPlay: Card | null = null;
    let cardQuote = "";

    // Helper to check if we have any premium cards remaining
    const premiumRemaining = sortedRemaining.find(c => 
      (c.number === 1 && c.suit === 'Espada') ||
      (c.number === 1 && c.suit === 'Basto') ||
      (c.number === 7 && c.suit === 'Espada') ||
      (c.number === 7 && c.suit === 'Oro')
    );

    const hasWonFirstHand = playedCards.length > 0 && playedCards[0]?.outcome === 'Ganamos';
    const hasWonAnyHand = playedCards.some(pc => pc.outcome === 'Ganamos');

    if (sortedRemaining.length === 0) {
      cardToPlay = null;
      cardQuote = "Ya jugaste todas tus cartas, che. Guardemos el resultado de la ronda.";
    } else if (rivalMaxCardInHand) {
      const winners = sortedRemaining.filter(c => c.power < rivalMaxCardInHand.power);
      const ties = sortedRemaining.filter(c => c.power === rivalMaxCardInHand.power);

      if (winners.length > 0) {
        const weakestWinner = [...winners].sort((a, b) => b.power - a.power)[0];
        cardToPlay = weakestWinner;
        cardQuote = `El rival anunció un ${rivalMaxCardInHand.name}. Podés ganarle con tu ${weakestWinner.name}. Te aconsejo jugarla para dominar la ronda sin quemar un naipe más fuerte.`;
      } else if (ties.length > 0) {
        const tieCard = ties[0];
        cardToPlay = tieCard;
        cardQuote = `No le ganás a ese ${rivalMaxCardInHand.name}, pero podés empatar ('pardar') con tu ${tieCard.name}. Pardar es un excelente recurso si ganamos la mano anterior.`;
      } else {
        cardToPlay = weakestRemaining;
        cardQuote = `La carta del rival (${rivalMaxCardInHand.name}) es muy brava para vos. ¡No quemes pólvora al cohete! Tirá tu descarte más débil: el ${weakestRemaining.name}.`;
      }
    } else {
      if (currentHandIndex === 0) {
        if (strongestRemaining.power <= 4) {
          cardToPlay = strongestRemaining;
          cardQuote = `Arrancás vos como Mano: ¡meté miedo de entrada! Tirale tu carta brava (${strongestRemaining.name}) para asustarlos y obligarlos a jugar a la defensiva.`;
        } else {
          const suggestCard = sortedRemaining[Math.floor(sortedRemaining.length / 2)];
          cardToPlay = suggestCard;
          cardQuote = `Jugá tu carta media (${suggestCard.name}) para iniciar la ronda y testear qué traen ellos en su manga.`;
        }
      } else if (currentHandIndex === 1) {
        if (hasWonFirstHand) {
          cardToPlay = strongestRemaining;
          cardQuote = `¡Ya ganamos la Primera Mano! Presioná fuerte tirando tu ${strongestRemaining.name} para sentenciar y ganar la ronda de Truco ahora.`;
        } else if (playedCards.length > 0 && playedCards[0]?.outcome === 'Ellos') {
          cardToPlay = strongestRemaining;
          cardQuote = `Ellos ganaron la Primera: estamos obligados a ganar esta mano o se termina. Tirale sin asco con tu carta más fuerte: el ${strongestRemaining.name}.`;
        } else {
          cardToPlay = strongestRemaining;
          cardQuote = `Pardamos la Primera: quien gane esta mano se lleva el truco entero. ¡Jugá tu carta más alta (${strongestRemaining.name}) a matar o morir!`;
        }
      } else {
        cardToPlay = strongestRemaining;
        cardQuote = `Llegamos a la Tercera Mano: es la última bala que nos queda. ¡Jugá tu última carta (${strongestRemaining.name}) y que la suerte criolla te acompañe!`;
      }
    }

    // Overwrite cardQuote with high tactical emphasis if user has premium cards and already has a hand won (User Request 2)
    if (premiumRemaining && (hasWonAnyHand || hasWonFirstHand)) {
      cardQuote = `⚡ ¡RECOMENDACIÓN CRUCIAL! Ya ganamos la mano anterior y en tu manga está el poderosísimo **${premiumRemaining.name}**. ¡Escribí la historia cantándole TRUCO (o RETRUCO si ya cantaron) ANTES de arrojar este ${premiumRemaining.name}! Si tirás la carta con mayor poder sin cantar Truco, regalás los porotos de suspenso y les dejás irse al mazo de forma barata.`;
    }

    // 2. ENVIDO TACTICAL ADVICE (With Player Count & Positional Awareness)
    const envidoScore = currentEnvidoObj.score;
    let envidoAdvice = "";
    
    // Position-specific string
    let envidoPosText = "";
    if (playerCount > 2) {
      if (currentPosition === 'Mano') {
        envidoPosText = "Sos MANO: abrís la mesa. Hacé señas a tu compañero o cantá con decisión para tantear qué guardan.";
      } else if (currentPosition === 'Pie') {
        envidoPosText = "Sos PIE (puesto final de la mano): toda la definición recae sobre vos después de ver las cartas e intenciones previas.";
      } else {
        envidoPosText = "Jugás de MEDIO: tu rol es dar señas discretas de tu juego y preparar el terreno para que tu compañero remate.";
      }
    } else {
      envidoPosText = currentPosition === 'Mano' ? "Jugás de MANO (salís primero)." : "Jugás de PIE (definís vos).";
    }

    if (currentHandIndex > 0) {
      envidoAdvice = `El Envido ya expiró o se deparó en la Primera Mano. Tu tanto inicial era de ${envidoScore} pts (con ${selectedCards.map(c => `${c.number} de ${c.suit}`).join(', ')}). ${envidoPosText}`;
    } else {
      if (envidoScore >= 31) {
        envidoAdvice = `🔥 ¡Tanto letal de ${envidoScore} pts! ${envidoPosText} Cantá "Envido" o "Real Envido" inmediatamente para obligarlos. Si la partida viene picante, ¡mandale "Falta Envido"!`;
      } else if (envidoScore >= 27 && envidoScore <= 30) {
        envidoAdvice = `🟢 Buen Envido de ${envidoScore} puntos. ${envidoPosText} Te sugiero cantar "Envido" de entrada para picar en punta y subir la apuesta temprano.`;
      } else if (envidoScore >= 24 && envidoScore <= 26) {
        envidoAdvice = `🟡 Envido modesto de ${envidoScore} puntos. ${envidoPosText} No te tires al vacío cantando vos primero, pero si el rival inicia perezoso podés intentar un bluff simpático para robar 1 poroto.`;
      } else {
        envidoAdvice = `❌ Envido bajo de ${envidoScore} puntos. ${envidoPosText} No cantes de ninguna manera. Si ellos cantan, decile "No Quiero" enseguida para conservar porotos para la partida de Truco.`;
      }
    }

    // 3. TRUCO TACTICAL ADVICE (With Player Count & Positional Awareness)
    let trucoAdvice = "";
    let trucoPosText = "";
    if (playerCount > 2) {
      if (currentPosition === 'Mano') {
        trucoPosText = "Como MANO tenés la ventaja de liderar la salida táctica.";
      } else if (currentPosition === 'Pie') {
        trucoPosText = "Como PIE podés evaluar el panorama completo de los descartes antes de arriesgar.";
      } else {
        trucoPosText = "Como MEDIO tu tarea es custodiar la baza y asistir a tu compañero sin regalarte.";
      }
    } else {
      trucoPosText = currentPosition === 'Mano' ? "Como MANO salís vos." : "Al jugar de PIE respondés vos.";
    }

    if (currentHandIndex === 0) {
      if (premiumRemaining) {
        trucoAdvice = `⚔️ ¡Arrancás con una bestia de carta (${premiumRemaining.name}) y tu puesto te define en una posición ideal! ${trucoPosText} Cantale "¡Truco!" de guapo de entrada para descolocar al rival de inmediato.`;
      } else if (strongestRemaining && strongestRemaining.power <= 6) {
        trucoAdvice = `🟢 Tenés un ${strongestRemaining.name} listo para defender. ${trucoPosText} Mantené perfil bajo e intentá ganar la primera hand sin cantar primero ("ganar la primera es ley").`;
      } else {
        trucoAdvice = `⚔️ Tus cartas son regulares o bajas. No fuerces la apuesta ahora. ${trucoPosText} Jugá a la defensiva y buscá empardar si se da el caso.`;
      }
    } else if (currentHandIndex === 1) {
      if (hasWonFirstHand || hasWonAnyHand) {
        if (premiumRemaining) {
          trucoAdvice = `⚡ **¡¡SITUACIÓN PERFECTA EXCEPCIONAL!!** Ganamos la baza anterior y tenés el invencible **${premiumRemaining.name}**. ${trucoPosText} **¡CANTÁ TRUCO ANTES de jugar la carta!** Es imperativo obligarlos ahora.`;
        } else if (strongestRemaining && strongestRemaining.power <= 7) {
          trucoAdvice = `🟢 Ganamos la Primera. Con el ${strongestRemaining.name} en mano podemos cantar Truco y presionar de inmediato para que mochen o aumenten las apuestas de porotos.`;
        } else {
          trucoAdvice = `🟡 Ganamos la Primera Mano. Aunque tus cartas son algo débiles, un canto de Truco audaz ("bluff") puede forzarlos a marcharse al mazo de espanto.`;
        }
      } else if (playedCards.length > 0 && playedCards[0]?.outcome === 'Ellos') {
        if (premiumRemaining) {
          trucoAdvice = `⚠️ Ellos ganaron la Primera. ¡Estamos contra las cuerdas! ${trucoPosText} Jugá tu ${premiumRemaining.name} para empardar sí o sí, o cantá Truco para obligarlos a sudar frío.`;
        } else {
          trucoAdvice = `❌ Ellos ganaron la Primera y tus naipes son promedio. Priorizá defenderte tirando lo mejor o andate al mazo si te cantan Truco para evitar darles porotos extras gratis.`;
        }
      } else {
        // Parda la primera
        if (strongestRemaining && strongestRemaining.power <= 6) {
          trucoAdvice = `🔥 ¡Pardamos la Primera! La mano es de quien gane esta baza. Tenés el ${strongestRemaining.name}. ${trucoPosText} ¡Cantá Truco antes de jugar la carta y reclamá los puntos!`;
        } else {
          trucoAdvice = `🔥 ¡Pardamos la Primera! Ronda decisiva. Al no contar con cartas robustas, no te regales cantando Truco pero estate bien alerta a los gestos y señas de la mesa.`;
        }
      }
    } else {
      // Third hand
      if (premiumRemaining) {
        trucoAdvice = `🔥 ¡Tercera Mano definitiva! Te queda el impecable **${premiumRemaining.name}**. ¡Cantá Truco o Retruco / Vale 4 de una antes de soltarla sobre el felt verde!`;
      } else if (strongestRemaining && strongestRemaining.power <= 6) {
        trucoAdvice = `🔥 ¡Tercera Mano decisiva! Te queda el ${strongestRemaining.name}. Si aún no se cantó Truco en la ronda, gritale "¡Truco!" antes de colocarla en el tapete. Si ya se cantó y se puede, ¡mandale "Retruco"!`;
      } else {
        trucoAdvice = `⚠️ Tercera mano y te queda un descarte débil. Si el rival te canta Truco ahora, lo más sensato es marchar al mazo para salvaguardar porotos.`;
      }
    }

    return {
      cardToPlay,
      quote: cardQuote,
      envidoAdvice,
      trucoAdvice,
      envidoScore
    };
  };

  const recommendation = getSimulatedRecommendation();

  const getCalculatedOutcome = (card: Card): 'Ganamos' | 'Ellos' | 'Parda' => {
    const currentHandCards = tablePlayedHistory[currentHandIndex] || { top: null, left: null, right: null };
    
    // Team "Nosotros": consists of `card` (ours) and, in 4 or 6 player games, `top` (tu compañero)
    let nosotrosBestPower = card.power;
    if (playerCount > 2 && currentHandCards.top) {
      nosotrosBestPower = Math.min(nosotrosBestPower, currentHandCards.top.power);
    }
    
    // Team "Ellos": consists of `top` (el rival) in 2 player games, or `left` (rival izq) and `right` (rival der) in 4 or 6 player games
    let ellosBestPower: number | null = null;
    if (playerCount === 2) {
      if (currentHandCards.top) {
        ellosBestPower = currentHandCards.top.power;
      }
    } else {
      const leftPower = currentHandCards.left ? currentHandCards.left.power : null;
      const rightPower = currentHandCards.right ? currentHandCards.right.power : null;
      if (leftPower !== null && rightPower !== null) {
        ellosBestPower = Math.min(leftPower, rightPower);
      } else if (leftPower !== null) {
        ellosBestPower = leftPower;
      } else if (rightPower !== null) {
        ellosBestPower = rightPower;
      }
    }
    
    if (ellosBestPower === null) {
      return 'Ganamos';
    }
    
    if (nosotrosBestPower < ellosBestPower) {
      return 'Ganamos'; // lower power is stronger/better in Truco rankings
    } else if (nosotrosBestPower > ellosBestPower) {
      return 'Ellos';
    } else {
      return 'Parda';
    }
  };

  const handlePlayCard = (card: Card, outcome: 'Ganamos' | 'Ellos' | 'Parda') => {
    setPlayedCards([
      ...playedCards,
      { card, handIndex: currentHandIndex, outcome }
    ]);
    setTablePlayedHistory(prev => ({
      ...prev,
      [currentHandIndex]: {
        ...prev[currentHandIndex],
        bottom: card
      }
    }));
    setFocusedMyCard(null);
  };

  // Automated Hand Completer: Transitions to next hand or round resolution once everybody has played
  useEffect(() => {
    if (gameStep !== 'play_hands') return;

    const order = getHandPlayOrder(currentHandIndex);
    const everyonePlayed = order.every(slot => {
      if (slot === 'bottom') {
        return playedCards.some(pc => pc.handIndex === currentHandIndex);
      } else {
        return tablePlayedHistory[currentHandIndex]?.[slot] !== null;
      }
    });

    if (everyonePlayed) {
      const timer = setTimeout(() => {
        if (currentHandIndex < 2) {
          setCurrentHandIndex(prev => prev + 1);
          setRivalMaxCardInHand(null);
          setRivalPickerSuit(null);
        } else {
          setGameStep('round_resolve');
        }
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [currentHandIndex, tablePlayedHistory, playedCards, gameStep]);

  const handleGoToMazo = () => {
    setGameStep('round_resolve');
    setTrucoWinner('Ellos');
    setTrucoPoints(1); 
  };

  const handleSaveRound = () => {
    let nosAdded = 0;
    let ellosAdded = 0;

    if (trucoWinner === 'Nosotros') {
      nosAdded += trucoPoints;
    } else if (trucoWinner === 'Ellos') {
      ellosAdded += trucoPoints;
    }

    if (envidoWinner === 'Nosotros') {
      nosAdded += envidoPoints;
    } else if (envidoWinner === 'Ellos') {
      ellosAdded += envidoPoints;
    }

    const newNostroScore = nosotrosScore + nosAdded;
    const newEllosScore = ellosScore + ellosAdded;

    const handsSummary = playedCards.map((p, index) => ({
      handNumber: index + 1,
      playedCard: `${p.card.number} de ${p.card.suit}`,
      rivalMax: rivalMaxCardInHand ? `${rivalMaxCardInHand.number} de ${rivalMaxCardInHand.suit}` : 'No se ingresó',
      outcome: p.outcome
    }));

    const roundSummaryObj: RoundSummary = {
      roundNumber: currentRound,
      myCards: [...selectedCards],
      envidoScore: currentEnvidoObj.score,
      position: currentPosition,
      dealer: getDealerName(dealerIndex, playerCount),
      handsPlayed: handsSummary,
      trucoWinner,
      trucoPoints,
      envidoWinner,
      envidoPoints: envidoWinner !== 'No Cantado' ? envidoPoints : 0,
      totalNosotrosAdded: nosAdded,
      totalEllosAdded: ellosAdded
    };

    setHistory([roundSummaryObj, ...history]);
    setNosotrosScore(Math.min(newNostroScore, scoreLimit));
    setEllosScore(Math.min(newEllosScore, scoreLimit));

    setDealerIndex((dealerIndex + 1) % playerCount);
    setCurrentRound(currentRound + 1);

    setSelectedCards([]);
    setPlayedCards([]);
    setCurrentHandIndex(0);
    setRivalMaxCardInHand(null);
    setRivalPickerSuit(null);
    setTablePlayedHistory({
      0: { top: null, left: null, right: null, bottom: null },
      1: { top: null, left: null, right: null, bottom: null },
      2: { top: null, left: null, right: null, bottom: null }
    });
    setFocusedMyCard(null);
    setEnvidoWinner('No Cantado');
    setEnvidoPoints(2);
    setTrucoWinner('Nosotros');
    setTrucoPoints(2);
    setInteractiveEnvidoState('start');
    setInteractiveTrucoState('start');
    setCantosActiveTab('envido');
    setVoiceHistory([]);

    if (newNostroScore >= scoreLimit || newEllosScore >= scoreLimit) {
      // El fin de partido se maneja visualmente con un banner/overlay de celebración interactiva
    } else {
      setGameStep('cards_select');
    }
  };

  const suitSymbols = {
    Espada: '⚔️',
    Basto: '🪵',
    Oro: '🟡',
    Copa: '🏆'
  };

  const getSuitStyles = (suit: 'Espada' | 'Basto' | 'Oro' | 'Copa', isActive: boolean) => {
    if (suit === 'Espada') {
      return isActive 
        ? 'bg-[#E6F4FE] text-[#74ACDF] border-[#74ACDF] font-bold shadow-xs' 
        : 'bg-white hover:bg-[#E6F4FE]/20 text-slate-700 border-stone-200';
    }
    if (suit === 'Basto') {
      return isActive 
        ? 'bg-[#ECFDF5] text-[#059669] border-[#059669] font-bold shadow-xs' 
        : 'bg-white hover:bg-[#ECFDF5]/20 text-slate-700 border-stone-200';
    }
    if (suit === 'Oro') {
      return isActive 
        ? 'bg-[#FFFBEB] text-[#D97706] border-[#F6B426] font-bold shadow-xs' 
        : 'bg-white hover:bg-[#FFFBEB]/20 text-slate-700 border-[#F6B426]/30';
    }
    // Copa
    return isActive 
      ? 'bg-[#FFF1F2] text-[#E11D48] border-[#E11D48] font-bold shadow-xs' 
      : 'bg-white hover:bg-[#FFF1F2]/20 text-slate-700 border-stone-200';
  };

  // Safe fetch of card from deck
  const fetchCard = (number: number, suit: 'Espada' | 'Basto' | 'Oro' | 'Copa'): Card => {
    return TRUCO_DECK.find(c => c.number === number && c.suit === suit) || {
      number,
      suit,
      name: `${number} de ${suit}`,
      power: 14,
      seña: '',
      type: 'normal'
    };
  };

  // traditional phase naming (Malas / Buenas)
  const getTraditionalPhase = (score: number, limit: number) => {
    if (limit === 30) {
      if (score === 0) return '0 Malas';
      if (score <= 15) return `${score} Malas`;
      return `${score - 15} Buenas`;
    }
    return `${score} Puntos`;
  };

  return (
    <div 
      id="companion_live_pane" 
      className={
        isFullscreen 
          ? "fixed inset-0 z-50 bg-[#F3F8FC] flex flex-col overflow-hidden w-full h-full animate-fade-in" 
          : "bg-white border border-[#CBDFF2] rounded-2xl p-4 sm:p-5 shadow-felt flex flex-col gap-6 relative"
      }
    >
      {/* Decorative thin gold sol line on top when fullscreen */}
      {isFullscreen && <div className="h-1 w-full bg-[#F6B426] shrink-0" />}

      {/* Immersive Top Bar if fullscreen */}
      {isFullscreen && (
        <div className="bg-[#74ACDF] text-white px-4 py-2 flex items-center justify-between shadow-md select-none shrink-0 border-b border-[#CBDFF2]/35">
          <button
            onClick={() => setIsFullscreen(false)}
            className="flex items-center gap-1 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white font-extrabold text-[11px] px-2.5 py-1.5 rounded-lg border border-white/20 transition-all cursor-pointer"
          >
            ✕ Salir de Mesa
          </button>
          
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-sm font-serif font-black tracking-wide uppercase">Mesa en Vivo ({playerCount} jug)</span>
          </div>

          <button
            onClick={() => {
              setIsHelpOpen(true);
              setActiveHelpTab('hierarchy');
            }}
            className="flex items-center gap-1 bg-[#F6B426] hover:bg-amber-500 active:scale-95 text-slate-900 font-extrabold text-[10.5px] px-2.5 py-1.5 rounded-xl border border-white/15 shadow-sm transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Ayuda 📖</span>
          </button>
        </div>
      )}

      {/* Normal mode: Button to enter fullscreen */}
      {!isFullscreen && (
        <div className="bg-gradient-to-r from-sky-50 to-white border border-[#CBDFF2] p-2.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">📱</span>
            <div>
              <h4 className="text-[11px] font-black text-sky-850 uppercase tracking-tight">Modo Inmersivo de Mesa</h4>
              <p className="text-[10px] text-[#475569] leading-none">Ideal para emular el partido en vivo en tu celular cómodamente.</p>
            </div>
          </div>
          <button
            onClick={() => setIsFullscreen(true)}
            className="w-full sm:w-auto px-4 py-1.5 bg-[#74ACDF] hover:bg-sky-700 text-white text-[10.5px] font-extrabold rounded-xl border border-[#F6B426] transition-all flex items-center justify-center gap-1.5 uppercase select-none cursor-pointer"
          >
            <span>Ver Pantalla Completa 📱</span>
          </button>
        </div>
      )}

      {/* Main Content Area Wrapper */}
      <div className={isFullscreen ? "flex-1 overflow-y-auto px-4 py-4 space-y-5 pb-24 w-full max-w-full mx-auto" : "flex flex-col gap-6"}>

      {/* COMPANION WIZARD MAP (Guiando lo que hay que hacer después) */}
      {gameStep !== 'setup' && (
        <div className="bg-[#EBF4FC]/40 border border-[#CBDFF2]/70 rounded-xl p-2.5 sm:p-3 flex flex-col gap-2 shadow-xs transition-all">
          {/* Header click triggers toggle - Requisito 5 */}
          <button
            type="button"
            onClick={() => setIsGuidedFlowOpen(!isGuidedFlowOpen)}
            className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 select-none">
              <span className="text-sm">🗺️</span>
              <span className="text-[11px] uppercase font-black text-sky-850 tracking-wider group-hover:text-sky-650 transition-colors">
                Flujo Guiado de Partido
              </span>
              <span className="text-[9.5px] font-mono bg-white text-sky-800 border border-sky-100 px-2 py-0.5 rounded-full font-black">
                {gameStep === 'cards_select' ? 'Fase 1/3' : gameStep === 'play_hands' ? 'Fase 2/3' : 'Fase 3/3'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 select-none">
              <span className="text-[9.5px] font-mono font-black text-sky-700 bg-sky-100/85 px-2 py-0.5 rounded-md border border-sky-200/50">
                {isGuidedFlowOpen ? 'Ocultar ◀' : 'Ver Guía ▶'}
              </span>
            </div>
          </button>
          
          {/* Collapsible area */}
          {isGuidedFlowOpen && (
            <div className="space-y-3 pt-2.5 border-t border-[#CBDFF2]/35 animate-fade-in">
              <div className="grid grid-cols-3 gap-1 text-[10px] sm:text-xs">
                <div className={`p-1.5 rounded-lg border text-center transition-all ${
                  gameStep === 'cards_select' 
                    ? 'bg-[#74ACDF] text-white font-extrabold border-[#F6B426]' 
                    : 'bg-white text-stone-400 border-stone-100'
                }`}>
                  1. Cargar Mano
                </div>
                <div className={`p-1.5 rounded-lg border text-center transition-all ${
                  gameStep === 'play_hands' 
                    ? 'bg-[#74ACDF] text-white font-extrabold border-[#F6B426]' 
                    : 'bg-white text-stone-400 border-stone-100'
                }`}>
                  2. Jugar Manos
                </div>
                <div className={`p-1.5 rounded-lg border text-center transition-all ${
                  gameStep === 'round_resolve' 
                    ? 'bg-[#74ACDF] text-white font-extrabold border-[#F6B426]' 
                    : 'bg-white text-stone-400 border-stone-100'
                }`}>
                  3. Sumar Porotos
                </div>
              </div>

              <div className="text-[11px] font-medium text-slate-800 bg-white border border-[#CBDFF2]/60 p-2.5 rounded-lg flex items-start gap-1.5 text-left shadow-3xs">
                <span className="text-amber-500 shrink-0">👉</span>
                <div>
                  {gameStep === 'cards_select' && (
                    <span><strong>¿Qué hacer ahora?</strong> Seleccioná en el árbol tus 3 cartas. Toca en el mazo (Espada, Basto, etc.) y elegí su número. Al terminar, presioná el botón azul para iniciar la ronda táctica.</span>
                  )}
                  {gameStep === 'play_hands' && (
                    <span><strong>¿Qué hacer ahora?</strong> Tocá la zona de los rivales en la mesa para registrar las cartas que jugaron. Luego, hacé click en una de tus cartas para enfocarla; verás el poroto de mano calculado. Presioná "Jugar 🃏" para jugarla en la mesa táctica.</span>
                  )}
                  {gameStep === 'round_resolve' && (
                    <span><strong>¿Qué hacer ahora?</strong> La ronda de manos terminó. Seleccioná el equipo ganador del Truco y si se disputó Envido o Flor, luego dale al botón verde para registrar los porotos en el tablero oficial.</span>
                  )}
                </div>
              </div>

              {/* QUICK DYNAMIC CONTROLS (Undo / Restart) */}
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                {gameStep === 'play_hands' && (
                  <button
                    onClick={handleUndoPlayCard}
                    className="flex-grow bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 py-1.5 px-3 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all flex items-center justify-center gap-1 uppercase tracking-wider"
                    title="Deshace la última carta jugada y vuelve atrás"
                  >
                    ◀ Deshacer Jugada
                  </button>
                )}
                
                <button
                  onClick={handleResetMatch}
                  className="flex-grow bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-250 py-1.5 px-3 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all flex items-center justify-center gap-1 uppercase tracking-wider"
                  title="Reiniciar toda la simulación de juego"
                >
                  🔄 Reiniciar Partido
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DROPDOWN JERARQUÍA DE CARTAS EN MODO JUEGO (Requisito 3) */}
      {gameStep !== 'setup' && (
        <div className="bg-[#FFFDF5] border border-[#F6B426]/30 rounded-xl p-2.5 sm:p-3 flex flex-col gap-2 shadow-xs transition-all">
          <button
            type="button"
            onClick={() => setIsHierarchyDropdownOpen(!isHierarchyDropdownOpen)}
            className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 select-none">
              <span className="text-sm">🃏</span>
              <span className="text-[11px] uppercase font-black text-[#D97706] tracking-wider group-hover:text-amber-700 transition-colors">
                Orden de las Cartas y Poder (Jerarquía)
              </span>
            </div>
            <div className="flex items-center gap-1.5 select-none">
              <span className="text-[9.5px] font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                {isHierarchyDropdownOpen ? 'Cerrar Orden ◀' : 'Mostrar Orden ▶'}
              </span>
            </div>
          </button>

          {isHierarchyDropdownOpen && (
            <div className="mt-2.5 border-t border-[#F6B426]/20 pt-2.5 animate-fade-in max-h-[350px] overflow-y-auto pr-1">
              <CardHierarchyList />
            </div>
          )}
        </div>
      )}

      {/* STEP 0: Game Setup */}
      {gameStep === 'setup' && (
        <div className="text-center py-8 max-w-md mx-auto flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-[#EBF4FC] rounded-2xl flex items-center justify-center text-3xl select-none relative border border-[#CBDFF2]">
            ⚔️
            <div className="absolute -inset-1 rounded-2xl border-[1px] border-dashed border-[#F6B426]/30 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-black text-slate-800">
              Mesa de Truco Interactiva
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed max-w-sm mt-1">
              Espejá la mesa de juego de la vida real. Entrá tus naipes, rastreá las caídas de tus rivales y recibí la jugada ideal según la posición del mazo.
            </p>
          </div>

          <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#475569] mb-1.5">Jugadores en tu Mesa Real:</label>
              <div className="grid grid-cols-3 gap-2">
                {[2, 4, 6].map(num => (
                  <button
                    key={num}
                    onClick={() => {
                      setPlayerCount(num as 2 | 4 | 6);
                      setDealerIndex(0); // auto reset dealer to Vos on size shift
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                      playerCount === num 
                        ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-xs'
                        : 'bg-white text-slate-600 border-stone-200 hover:bg-slate-50'
                    }`}
                  >
                    {num} Jugadores
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#475569] mb-1.5">Meta Oficial:</label>
              <div className="grid grid-cols-2 gap-2">
                {[15, 30].map(limit => (
                  <button
                    key={limit}
                    onClick={() => setScoreLimit(limit as 15 | 30)}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                      scoreLimit === limit 
                        ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-xs'
                        : 'bg-white text-slate-600 border-stone-200 hover:bg-slate-50'
                    }`}
                  >
                    A los {limit} puntos
                  </button>
                ))}
              </div>
            </div>

            {/* Dador y Distribución Táctica de Roles Unificados (Requisito 4) */}
            <div className="bg-[#EBF4FC]/40 border border-[#CBDFF2]/50 rounded-xl p-4 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#475569] mb-1.5 flex items-center gap-1">
                  <span>¿Quién reparte al inicio (Dador)?</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {Array.from({ length: playerCount }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDealerIndex(i)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border cursor-pointer transition-all text-center ${
                        dealerIndex === i
                          ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-xs font-black'
                          : 'bg-white text-slate-600 border-stone-200 hover:bg-slate-50'
                      }`}
                    >
                      {getDealerName(i, playerCount)} {dealerIndex === i ? '⚔️' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#CBDFF2]/40 pt-3 space-y-2">
                <span className="block text-[9.5px] uppercase font-extrabold text-[#74ACDF] tracking-wider">
                  Distribución táctica de roles estimativos:
                </span>
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  {Array.from({ length: playerCount }).map((_, i) => {
                    const role = getPlayerRoleInGame(i, dealerIndex, playerCount);
                    const isDealer = dealerIndex === i;
                    const name = getDealerName(i, playerCount);
                    return (
                      <div 
                        key={i} 
                        className={`p-2 rounded-lg border flex items-center justify-between ${
                          isDealer 
                            ? 'bg-[#FFFDF5] border-[#F6B426]/40 text-amber-950 font-extrabold shadow-2xs'
                            : 'bg-white border-stone-150 text-slate-700'
                        }`}
                      >
                        <span className="truncate max-w-[110px]">{name}</span>
                        <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-black font-mono leading-none ${
                          isDealer 
                            ? 'bg-[#F6B426]/25 text-amber-900 border border-[#F6B426]/40' 
                            : role === 'Mano' 
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                            : 'bg-slate-50 text-slate-500 border border-slate-100'
                        }`}>
                          {isDealer ? `DADOR (${role})` : role}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[9.5px] text-[#475569] leading-normal italic font-serif">
                  ℹ️ La Mano (derecha del dador) inicia la baza. El Pie (el dador o su extremo opuesto) decide el cierre de la ronda o de las apuestas.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleStartGame}
            className="w-full mt-1 bg-[#74ACDF] hover:bg-sky-700 text-white font-extrabold py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 border-[1px] border-[#F6B426] hover:shadow-md transition-all cursor-pointer text-xs uppercase"
          >
            <Play className="w-4 h-4" />
            Tomar Asiento en la Mesa
          </button>
        </div>
      )}

      {/* STEP 1: Cards Selection (Pick 3 starting cards) */}
      {gameStep === 'cards_select' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#CBDFF2]/60">
            <span className="font-serif font-black text-slate-800 text-sm">
              Cargá tus 3 cartas
            </span>
            <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${
              selectedCards.length === 3 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {selectedCards.length} de 3 Cargadas
            </span>
          </div>

          {/* User selected hand preview */}
          {selectedCards.length > 0 && (
            <div className="bg-[#EBF4FC]/25 border border-[#CBDFF2]/50 rounded-xl p-3 flex flex-col items-center gap-2">
              <span className="text-[9px] text-[#74ACDF] font-bold uppercase tracking-wider">Tus cartas en mano actual:</span>
              <div className="flex gap-2 justify-center">
                {selectedCards.map(c => (
                  <div 
                    key={`${c.number}-${c.suit}`}
                    onClick={() => handleCardToggleSelection(c)}
                    className="relative w-15 h-20 bg-white rounded-xl border border-[#74ACDF] shadow-md p-2 flex flex-col justify-between cursor-pointer select-none hover:scale-105 transition-transform"
                  >
                    <div className="font-mono font-black text-[11px] text-[#74ACDF] leading-none">{c.number}</div>
                    <div className="text-lg text-center leading-none">{suitSymbols[c.suit]}</div>
                    <div className="font-mono font-black text-[11px] text-[#74ACDF] leading-none self-end scale-x-[-1]">{c.number}</div>
                    
                    <div className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center border border-white">
                      ✕
                    </div>
                  </div>
                ))}
              </div>

              {selectedCards.length >= 2 && (
                <div className="text-center mt-1 border-t border-[#CBDFF2]/40 pt-1.5 w-full">
                  <span className="text-[10px] text-stone-500 font-bold">Envido Estimado:</span>{' '}
                  <strong className="text-[#74ACDF] font-serif ml-0.5 font-black bg-white px-2 py-0.5 rounded border border-[#CBDFF2]/65 text-xs">
                    {currentEnvidoObj.score} Pts
                  </strong>
                  <div className="text-[9.5px] italic text-[#475569] mt-1 line-clamp-1">
                    "{currentEnvidoObj.explanation}"
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TREE CARD PICKER (Tier 1: Suits, Tier 2: Selected Suit Numbers) */}
          <div className="space-y-3 bg-stone-50/70 border border-stone-200/60 rounded-xl p-3">
            <div>
              <span className="block text-[10px] uppercase font-bold text-[#475569] mb-1.5 tracking-wider">Paso 1.1: Elegí el palo (Pinta)</span>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Espada', 'Basto', 'Oro', 'Copa'] as const).map(suit => (
                  <button
                    key={suit}
                    onClick={() => setPickerSelectedSuit(suit)}
                    className={`py-2 px-1 rounded-lg border text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                      getSuitStyles(suit, pickerSelectedSuit === suit)
                    }`}
                  >
                    <span className="text-lg leading-none">{suitSymbols[suit]}</span>
                    <span className="text-[9px] font-bold uppercase tracking-tight">{suit}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[10px] uppercase font-bold text-[#475569] mb-1.5 tracking-wider">
                Paso 1.2: Elegí el número de {pickerSelectedSuit}
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map(num => {
                  const targetCard = fetchCard(num, pickerSelectedSuit);
                  const isSelected = selectedCards.some(sc => sc.number === num && sc.suit === pickerSelectedSuit);
                  
                  return (
                    <button
                      key={num}
                      onClick={() => handleCardToggleSelection(targetCard)}
                      disabled={!isSelected && selectedCards.length >= 3}
                      className={`p-1.5 h-10 rounded-lg border flex flex-col justify-center items-center cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-[#74ACDF] border-[#F6B426] text-white font-extrabold shadow-sm'
                          : selectedCards.length >= 3 
                          ? 'bg-stone-50 border-stone-100 text-stone-300 opacity-40 cursor-not-allowed'
                          : 'bg-white hover:bg-sky-50 border-stone-200 text-slate-800 font-bold'
                      }`}
                    >
                      <span className="text-xs leading-none">{num}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleConfirmCards}
              disabled={selectedCards.length !== 3}
              className={`w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 font-extrabold transition-all cursor-pointer text-xs uppercase border-[1px] ${
                selectedCards.length === 3 
                  ? 'bg-sky-600 border-[#F6B426] hover:bg-sky-700 text-white shadow-md'
                  : 'bg-stone-105 border-stone-200 text-stone-400 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirmar Cartas Elegidas</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Play Hands with dynamic table simulation */}
      {gameStep === 'play_hands' && (() => {
        const currentHandTableCards = tablePlayedHistory[currentHandIndex] || { top: null, left: null, right: null, bottom: null };
        return (
          <div className="space-y-5">
            
            {/* Active hand progress overview */}
            <div className="flex justify-between items-center pb-2 border-b border-[#CBDFF2]/60">
              <span className="font-serif font-black text-slate-800 text-sm">
                Mano en Curso: <span className="text-[#74ACDF]">{currentHandIndex === 0 ? '1ra Mano' : currentHandIndex === 1 ? '2da Mano' : '3ra Mano'}</span>
              </span>
              <div className="flex gap-1.5 font-mono text-[9px] font-black">
                <span className={`px-1.5 py-0.5 rounded ${currentHandIndex === 0 ? 'bg-[#74ACDF] text-white border border-[#F6B426]' : 'bg-stone-100 text-stone-400'}`}>1RA</span>
                <span className={`px-1.5 py-0.5 rounded ${currentHandIndex === 1 ? 'bg-[#74ACDF] text-white border border-[#F6B426]' : 'bg-stone-100 text-stone-400'}`}>2DA</span>
                <span className={`px-1.5 py-0.5 rounded ${currentHandIndex === 2 ? 'bg-[#74ACDF] text-white border border-[#F6B426]' : 'bg-stone-100 text-stone-400'}`}>3RA</span>
              </div>
            </div>



            {/* VIRTUAL FELT TRUCO TABLE SIMULATION (Requisito 1, 2.1 & 4) */}
            <div className="text-center w-full">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#475569] mb-1.5 block select-none">
                Mesa de Simulación en Vivo (Tamaño Completo) 🧉
              </span>
              
              {/* Emerald Feel Felt Table Box - Expanded width and generous height (Requisito 4) */}
              <div className={`bg-[#0f341d] border border-[#F6B426]/40 rounded-[28px] p-5 sm:p-7 relative w-full mx-auto shadow-felt flex flex-col justify-between items-center overflow-hidden transition-all ${
                isFullscreen 
                  ? 'min-h-[520px] md:min-h-[640px] w-full max-w-full border-2 border-[#F6B426]' 
                  : 'min-h-[480px] md:min-h-[580px] w-full max-w-full border border-[#F6B426]/45'
              }`}>
                <div className="absolute inset-2 rounded-[22px] border-[1px] border-dashed border-emerald-400/20 pointer-events-none" />
                
                {/* Center Arena Marker */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-12 rounded-full border border-dashed border-emerald-400/15 flex items-center justify-center font-serif text-[10.5px] text-emerald-300 italic opacity-40 select-none pointer-events-none">
                  Paredes
                </div>

                {/* HELPER BLOCK: Render stacked fanned cards for prior rounds (Requisito 2) */}
                {(() => {
                  const renderPlayerCardStack = (slot: 'top' | 'left' | 'right' | 'bottom') => {
                    const cardItems = [0, 1, 2].map(hIdx => {
                      return {
                        handIndex: hIdx,
                        card: tablePlayedHistory[hIdx]?.[slot]
                      };
                    }).filter(item => item.card !== null && item.card !== undefined);

                    if (cardItems.length === 0) {
                      // Clickable "+" block to assign next card
                      const isEmptyClickable = slot !== 'bottom' && playerCount > 2;
                      return (
                        <div 
                          onClick={(e) => {
                            if (isEmptyClickable) {
                              e.stopPropagation();
                              setActiveTablePlayer(slot as any);
                            }
                          }}
                          className={`mt-1 border border-emerald-600/30 rounded-md bg-[#ffffff]/5 flex items-center justify-center text-emerald-400 font-serif italic cursor-pointer relative hover:bg-white/10 transition-all ${
                            isFullscreen ? 'w-12 h-16 text-xs' : 'w-9 h-11 text-[10px]'
                          }`}
                        >
                          <span className={isFullscreen ? 'text-lg text-emerald-500/50' : 'text-[12px] text-emerald-500/50'}>+</span>
                        </div>
                      );
                    }

                    // Render overlapped layered cards horizontally so you see past cards (Requisito 2)
                    return (
                      <div className="relative flex items-center justify-center my-1 select-none" style={{ width: isFullscreen ? '82px' : '65px', height: isFullscreen ? '62px' : '44px' }}>
                        {cardItems.map((item, index) => {
                          const cCard = item.card!;
                          const isCurrentHand = item.handIndex === currentHandIndex;
                          
                          // Fine-tuned translate offset spacing to prevent complete covering
                          const offsetStyle = {
                            transform: `translateX(${(index - (cardItems.length - 1) / 2) * (isFullscreen ? 19 : 14)}px) translateY(${index * -1}px) rotate(${(index - (cardItems.length - 1) / 2) * 5}deg)`,
                            zIndex: isCurrentHand ? 30 : index + 10,
                          };

                          const handleRemoveCard = (e: React.MouseEvent) => {
                            e.stopPropagation();
                            if (slot === 'bottom') {
                              handleUndoPlayCard();
                            } else {
                              setTablePlayedHistory(prev => ({
                                ...prev,
                                [item.handIndex]: { ...prev[item.handIndex], [slot]: null }
                              }));
                            }
                          };

                          return (
                            <div
                              key={item.handIndex}
                              style={offsetStyle}
                              className={`absolute rounded-md border text-slate-900 font-sans shadow-md flex flex-col justify-between transition-all duration-300 leading-none ${
                                isCurrentHand
                                  ? 'bg-white border-[#F6B426] ring-2 ring-amber-500/40 scale-105'
                                  : 'bg-stone-105/95 border-slate-300 opacity-60 scale-[0.88]'
                              } ${
                                isFullscreen 
                                  ? 'w-11 h-15 p-1' 
                                  : 'w-8 h-10 p-0.5'
                              }`}
                            >
                              {/* Hand iteration indicator overlay badge */}
                              <div className="absolute -bottom-1 -left-1 bg-slate-800 text-white rounded-[2px] font-mono font-black border border-slate-650 flex items-center justify-center"
                                   style={{ width: isFullscreen ? '12px' : '9.5px', height: isFullscreen ? '12px' : '9.5px', fontSize: isFullscreen ? '8px' : '6px' }}>
                                {item.handIndex + 1}
                              </div>

                              <div className="flex justify-between items-start w-full">
                                <span className={`font-mono font-black ${
                                  isCurrentHand ? 'text-sky-850' : 'text-slate-500'
                                } ${isFullscreen ? 'text-[11px]' : 'text-[9px]'}`}>
                                  {cCard.number}
                                </span>
                                
                                <button
                                  type="button"
                                  onClick={handleRemoveCard}
                                  className="rounded-full bg-rose-600 text-white font-bold flex items-center justify-center border border-white hover:bg-rose-700 cursor-pointer text-center select-none"
                                  style={{
                                    width: isFullscreen ? '12px' : '9.5px',
                                    height: isFullscreen ? '12px' : '9.5px',
                                    fontSize: isFullscreen ? '8px' : '6px',
                                    marginTop: '-3px',
                                    marginRight: '-3px'
                                  }}
                                >
                                  ×
                                </button>
                              </div>

                              <span className={`text-center ${isFullscreen ? 'text-lg' : 'text-xs'}`}>
                                {suitSymbols[cCard.suit]}
                              </span>

                              <span className="h-1" />
                            </div>
                          );
                        })}
                      </div>
                    );
                  };

                  // Absolute coordinates positioning the deck adjacent to the dealer (Requisito 2.1)
                  const getDeckPositionClass = () => {
                    const visualDealer = getVisualDealerSlot(dealerIndex, playerCount);
                    switch (visualDealer) {
                      case 'bottom':
                        return 'absolute right-[24%] bottom-[13%] rotate-[12deg]';
                      case 'top':
                        return 'absolute left-[24%] top-[13%] rotate-[-12deg]';
                      case 'left':
                        return 'absolute left-[18%] top-[24%] rotate-[35deg]';
                      case 'right':
                        return 'absolute right-[18%] bottom-[24%] rotate-[-35deg]';
                      default:
                        return 'absolute right-[24%] bottom-[13%]';
                    }
                  };

                  return (
                    <>
                      {/* PHYSICAL DECK - Dynamically adjacent to Dealer's right coordinate (Requisito 2.1) */}
                      <div className={`pointer-events-none select-none z-20 flex flex-col items-center transition-all duration-500 ease-in-out ${getDeckPositionClass()}`}>
                        <div className={`relative bg-amber-50 rounded-md border border-[#F6B426]/75 shadow-md flex flex-col items-center justify-center transition-all ${
                          isFullscreen ? 'w-11 h-15' : 'w-8 h-11'
                        }`}>
                          <div className="absolute inset-0.5 bg-gradient-to-b from-[#74ACDF] to-[#74ACDF]/75 rounded-sm flex items-center justify-center">
                            <span className={`${isFullscreen ? 'text-[9.5px]' : 'text-[7px]'} text-white font-serif italic text-center leading-none`}>Sol</span>
                          </div>
                          <div className="absolute w-full h-full bg-stone-300 rounded-md -bottom-0.5 -right-0.5 border border-stone-400/50 -z-10" />
                          <div className="absolute w-full h-full bg-[#cbdff2] rounded-md -bottom-1 -right-1 border border-stone-400/50 -z-20" />
                        </div>
                        <span className={`${isFullscreen ? 'text-[8.5px] mt-1.5 px-1.5' : 'text-[6.5px] mt-1 px-1'} font-mono text-[#F6B426] bg-emerald-950/90 border border-[#F6B426]/20 rounded uppercase font-bold tracking-wider`}>
                          EL MAZO
                        </span>
                      </div>

                      {/* Position: TOP PLAYER (Partner / Teammate or Opponent in 2 players) */}
                      <div 
                        onClick={() => {
                          setActiveTablePlayer('top');
                        }}
                        className={`z-10 flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer select-none ${
                          activeTablePlayer === 'top' 
                            ? 'border-[#F6B426] bg-emerald-950/80 ring-2 ring-[#F6B426]/60 scale-105 shadow-md' 
                            : 'border-transparent hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {activeTablePlayer === 'top' && <span className="text-[#F6B426] animate-pulse text-[9.5px]">⬇️</span>}
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[9px] border bg-emerald-900 border-[#CBDFF2]/35 text-[#EBF4FC] shrink-0`}>
                            {playerCount === 2 ? '👤' : '🤝'}
                          </div>
                          <div className="text-left leading-none">
                            <div className={`${isFullscreen ? 'text-[11px]' : 'text-[9px]'} font-bold text-white uppercase`}>{playerCount === 2 ? 'el Rival' : 'Comp'}</div>
                            <div className={`${isFullscreen ? 'text-[8.5px]' : 'text-[7px]'} text-emerald-300 font-mono italic`}>
                              {playerCount > 2 && dealerIndex === 2 ? 'Dador ⚔️' : ''}
                            </div>
                          </div>
                        </div>

                        {/* Top stack */}
                        {renderPlayerCardStack('top')}
                      </div>

                      {/* Middle Row: Left and Right Opponents */}
                      <div className="w-full flex justify-between px-2 items-center z-10 my-auto">
                        
                        {/* Position: LEFT PLAYER (Oponente Izquierda) */}
                        <div 
                          onClick={() => {
                            if (playerCount > 2) {
                              setActiveTablePlayer('left');
                            }
                          }}
                          className={`flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer select-none ${
                            playerCount === 2 
                              ? 'opacity-20 pointer-events-none' 
                              : activeTablePlayer === 'left'
                              ? 'border-[#F6B426]/70 bg-emerald-[#092213] ring-2 ring-[#F6B426]/40 scale-105 shadow-md'
                              : 'border-transparent hover:bg-white/5'
                          }`}
                        >
                          <div className="flex gap-1 items-center">
                            {activeTablePlayer === 'left' && <span className="text-[#F6B426] animate-pulse text-[9.5px]">➡️</span>}
                            <div className="w-5 h-5 rounded-full flex bg-stone-900 border border-[#CBDFF2]/35 items-center justify-center text-[9px] text-rose-350 shrink-0">😈</div>
                            <div className="text-left leading-none">
                              <div className={`${isFullscreen ? 'text-[11px]' : 'text-[9px]'} font-bold text-white uppercase`}>Rival Izq</div>
                              <div className={`${isFullscreen ? 'text-[8.5px]' : 'text-[7px]'} text-emerald-300 font-mono italic`}>
                                {playerCount > 2 && dealerIndex === 3 ? 'Dador ⚔️' : ''}
                              </div>
                            </div>
                          </div>

                          {/* Left Stack */}
                          {renderPlayerCardStack('left')}
                        </div>

                        {/* Middle invisible spacing box replacing previous center deck */}
                        <div className="w-14 h-16 pointer-events-none select-none opacity-0" />

                        {/* Position: RIGHT PLAYER (Oponente Derecha) */}
                        <div 
                          onClick={() => {
                            if (playerCount > 2) {
                              setActiveTablePlayer('right');
                            }
                          }}
                          className={`flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer select-none ${
                            playerCount === 2 
                              ? 'opacity-20 pointer-events-none'
                              : activeTablePlayer === 'right'
                              ? 'border-[#F6B426]/70 bg-emerald-950/80 ring-2 ring-[#F6B426]/40 scale-105 shadow-md'
                              : 'border-transparent hover:bg-white/5'
                          }`}
                        >
                          <div className="flex gap-1 items-center">
                            <div className="w-5 h-5 rounded-full flex bg-stone-955 border border-[#CBDFF2]/35 items-center justify-center text-[9px] text-rose-350 shrink-0">😈</div>
                            <div className="text-left leading-none">
                              <div className={`${isFullscreen ? 'text-[11px]' : 'text-[9px]'} font-bold text-white uppercase`}>Rival Der</div>
                              <div className={`${isFullscreen ? 'text-[8.5px]' : 'text-[7.5px]'} text-[#A7F3D0] font-mono italic`}>
                                {dealerIndex === 1 ? 'Dador ⚔️' : ''}
                              </div>
                            </div>
                            {activeTablePlayer === 'right' && <span className="text-[#F6B426] animate-pulse text-[9.5px]">⬅️</span>}
                          </div>

                          {/* Right Stack */}
                          {renderPlayerCardStack('right')}
                        </div>

                      </div>

                      {/* Position: BOTTOM (Vos / Player) */}
                      <div className="z-10 flex flex-col items-center select-none p-1.5 rounded-xl border border-transparent transition-all">
                        {/* Stacked Hand Cards view for Bottom (You) */}
                        {renderPlayerCardStack('bottom')}

                        <div className="flex gap-1 items-center mt-1">
                          <div className="w-6 h-6 rounded-full flex bg-[#74ACDF] border border-[#F6B426] text-white items-center justify-center text-[9.5px] font-extrabold shadow-sm">
                            Vos
                          </div>
                          <div className="text-left leading-none">
                            <div className={`${isFullscreen ? 'text-[12px]' : 'text-[10px]'} font-extrabold text-[#ffffff] uppercase flex items-center gap-0.5`}>
                              {currentPosition} <span className="text-amber-400">★</span>
                            </div>
                            <div className={`${isFullscreen ? 'text-[8.5px]' : 'text-[7px]'} text-[#A7F3D0] font-mono italic`}>
                              {dealerIndex === 0 ? 'Dador ⚔️ (Mazo a tu der)' : ''}
                            </div>
                          </div>
                        </div>
                      </div>

                    </>
                  );
                })()}

              </div>
            </div>

            {/* 🗣️ REGISTRO DE CANTOS (Interactivos por Pasos, Requisitos 1 y 2) */}
            <div className="bg-[#1E293B] border border-slate-700/60 rounded-2xl p-4 text-left space-y-4 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                <span className="font-serif font-black text-[#F6B426] text-xs uppercase tracking-wider">
                  🗣️ Registrar Cantos EN MESA
                </span>
              </div>

              {/* Tabs for Envido vs Truco Interactive Flows */}
              <div className="flex bg-slate-900/60 p-1 rounded-xl border border-slate-805">
                <button
                  type="button"
                  onClick={() => setCantosActiveTab('envido')}
                  className={`flex-grow py-2 rounded-lg text-xs font-black transition-all cursor-pointer text-center ${
                    cantosActiveTab === 'envido'
                      ? 'bg-[#74ACDF] text-white shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  🪙 Diálogo del Envido
                </button>
                <button
                  type="button"
                  onClick={() => setCantosActiveTab('truco')}
                  className={`flex-grow py-2 rounded-lg text-xs font-black transition-all cursor-pointer text-center ${
                    cantosActiveTab === 'truco'
                      ? 'bg-[#E29A26] text-white shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  ⚔️ Diálogo del Truco
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* INTERACTIVE STATE ENGINE PANEL */}
                <div className="lg:col-span-7 space-y-3.5 bg-slate-900/40 p-4 rounded-xl border border-slate-805">
                  {cantosActiveTab === 'envido' ? (
                    // Envido Interactive Guide
                    (() => {
                      const currState = COMPANION_ENVIDO_STATES[interactiveEnvidoState] || COMPANION_ENVIDO_STATES['start'];
                      return (
                        <div className="space-y-3 flex flex-col justify-between h-full">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-2 border-b border-slate-800 pb-2">
                              <div>
                                <h4 className="text-xs font-black text-sky-400 uppercase tracking-tight">
                                  {currState.title}
                                </h4>
                                <p className="text-[10px] text-slate-350 leading-snug mt-1">
                                  {currState.narrative}
                                </p>
                              </div>
                            </div>

                            <div className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-2.5 space-y-1.5 text-[9.5px] font-mono leading-none">
                              <div className="flex justify-between text-slate-450">
                                <span>Puntos disputados (si se quiere):</span>
                                <span className="text-sky-300 font-bold">{currState.pointsInPlay}</span>
                              </div>
                              <div className="flex justify-between text-slate-450 mt-1">
                                <span>Puntos de multa (si se rechaza):</span>
                                <span className="text-rose-400 font-bold">{currState.pointsOnForfeit}</span>
                              </div>
                            </div>

                            {/* Options */}
                            <div className="space-y-1.5 pt-1.5">
                              <span className="block text-[8px] uppercase tracking-wider font-mono font-black text-slate-400 mb-1">
                                Elegí lo que se responde/canta en la mesa:
                              </span>
                              {currState.options.length > 0 ? (
                                <div className="flex flex-col gap-1.5">
                                  {currState.options.map((option, optIdx) => (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      onClick={() => {
                                        // Apply side-effects (points, winner, voice call)
                                        if (option.setPoints !== undefined) {
                                          setEnvidoPoints(option.setPoints);
                                        }
                                        if (option.setWinner !== undefined) {
                                          setEnvidoWinner(option.setWinner);
                                        }
                                        if (option.voiceCall && option.voiceEmitter) {
                                          // Push to voice log
                                          setVoiceHistory(prev => [
                                            ...prev,
                                            { player: option.voiceEmitter!, call: option.voiceCall!, handIndex: currentHandIndex }
                                          ]);
                                        }
                                        setInteractiveEnvidoState(option.nextStateKey);
                                      }}
                                      className="w-full text-left bg-sky-950/25 hover:bg-sky-900/40 border border-sky-900/35 hover:border-[#74ACDF]/50 text-[#E2E8F0] hover:text-white text-[10.5px] py-2 px-3 rounded-xl transition-all cursor-pointer font-bold flex items-center justify-between"
                                    >
                                      <span>{option.label}</span>
                                      <span className="text-[9px] text-[#74ACDF] font-mono font-black bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-900/50">
                                        Seleccionar ▶
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <div className="bg-[#74ACDF]/5 border border-[#74ACDF]/20 p-3 rounded-lg text-center text-xs text-slate-300 font-medium">
                                  El diálogo de Envido de esta mano ha finalizado. 🎉
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Reset button inside the panel */}
                          <button
                            type="button"
                            onClick={() => {
                              setInteractiveEnvidoState('start');
                              setEnvidoWinner('No Cantado');
                              setEnvidoPoints(2);
                            }}
                            className="mt-4 text-[10px] w-full text-center py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer font-bold border border-slate-700"
                          >
                            Reiniciar Diálogo de Envido ↩
                          </button>
                        </div>
                      );
                    })()
                  ) : (
                    // Truco Interactive Guide
                    (() => {
                      const currState = COMPANION_TRUCO_STATES[interactiveTrucoState] || COMPANION_TRUCO_STATES['start'];
                      return (
                        <div className="space-y-3 flex flex-col justify-between h-full">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-2 border-b border-slate-800 pb-2">
                              <div>
                                <h4 className="text-xs font-black text-amber-400 uppercase tracking-tight">
                                  {currState.title}
                                </h4>
                                <p className="text-[10px] text-slate-350 leading-snug mt-1">
                                  {currState.narrative}
                                </p>
                              </div>
                            </div>

                            <div className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-2.5 space-y-1.5 text-[9.5px] font-mono leading-none">
                              <div className="flex justify-between text-slate-450">
                                <span>Puntos disputados (si se quiere):</span>
                                <span className="text-amber-400 font-bold">{currState.pointsInPlay}</span>
                              </div>
                              <div className="flex justify-between text-slate-450 mt-1">
                                <span>Puntos de multa (si se rechaza):</span>
                                <span className="text-rose-400 font-bold">{currState.pointsOnForfeit}</span>
                              </div>
                            </div>

                            {/* Options */}
                            <div className="space-y-1.5 pt-1.5">
                              <span className="block text-[8px] uppercase tracking-wider font-mono font-black text-slate-400 mb-1">
                                Elegí lo que se responde/canta en la mesa:
                              </span>
                              {currState.options.length > 0 ? (
                                <div className="flex flex-col gap-1.5">
                                  {currState.options.map((option, optIdx) => (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      onClick={() => {
                                        // Apply side-effects (points, winner, voice call)
                                        if (option.setPoints !== undefined) {
                                          setTrucoPoints(option.setPoints);
                                        }
                                        if (option.setWinner !== undefined) {
                                          setTrucoWinner(option.setWinner);
                                        }
                                        if (option.voiceCall && option.voiceEmitter) {
                                          // Push to voice log
                                          setVoiceHistory(prev => [
                                            ...prev,
                                            { player: option.voiceEmitter!, call: option.voiceCall!, handIndex: currentHandIndex }
                                          ]);
                                        }
                                        setInteractiveTrucoState(option.nextStateKey);
                                      }}
                                      className="w-full text-left bg-amber-950/15 hover:bg-amber-900/25 border border-amber-900/30 hover:border-amber-400/50 text-[#E2E8F0] hover:text-white text-[10.5px] py-2 px-3 rounded-xl transition-all cursor-pointer font-bold flex items-center justify-between"
                                    >
                                      <span>{option.label}</span>
                                      <span className="text-[9px] text-[#F6B426] font-mono font-black bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-900/50">
                                        Seleccionar ▶
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <div className="bg-amber-500/5 border border-amber-500/15 p-3 rounded-lg text-center text-xs text-slate-300 font-medium">
                                  El diálogo de Truco de esta mano ha finalizado. 🎉
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Reset button inside the panel */}
                          <button
                            type="button"
                            onClick={() => {
                              setInteractiveTrucoState('start');
                              setTrucoPoints(2);
                              setTrucoWinner('Inconcluso/Mazo');
                            }}
                            className="mt-4 text-[10px] w-full text-center py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer font-bold border border-slate-700"
                          >
                            Reiniciar Diálogo de Truco ↩
                          </button>
                        </div>
                      );
                    })()
                  )}
                </div>

                {/* LOGS AND SYNCED STATUS */}
                <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900/70 rounded-xl p-3 border border-slate-800 min-h-[290px]">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                      <span className="text-[8.5px] uppercase font-mono font-black text-slate-400">Historial de Voces (Mano {currentHandIndex + 1})</span>
                      {voiceHistory.length > 0 && (
                        <button
                          onClick={() => setVoiceHistory([])}
                          className="text-[8px] text-red-400 hover:text-red-300 hover:underline cursor-pointer transition-all"
                        >
                          Limpiar Logs
                        </button>
                      )}
                    </div>
                    <div className="max-h-[180px] overflow-y-auto space-y-1.5 pr-1 text-[10px]">
                      {voiceHistory.length === 0 ? (
                        <div className="text-slate-500 italic text-[9.5px] py-8 text-center">
                          Aún no se registró ningún canto en este diálogo interactivo. 💬
                        </div>
                      ) : (
                        voiceHistory.map((item, keyIdx) => {
                          const isOurs = item.player === 'Vos' || item.player.startsWith('Tu Comp');
                          return (
                            <div 
                              key={keyIdx} 
                              className={`flex items-center justify-between p-1.5 rounded text-[10px] ${
                                isOurs ? 'bg-sky-500/10 border border-sky-500/15' : 'bg-rose-500/10 border border-rose-500/15'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px]">💬</span>
                                <span className={`font-extrabold ${isOurs ? 'text-sky-300' : 'text-rose-300'}`}>
                                  {item.player === 'Vos' ? 'Vos' : item.player}:
                                </span>
                                <span className="text-white font-serif italic text-[10.5px]">
                                  "{item.call}"
                                </span>
                              </div>
                              <button
                                onClick={() => {
                                  setVoiceHistory(prev => prev.filter((_, idx) => idx !== keyIdx));
                                }}
                                className="text-[8px] bg-slate-800 text-slate-400 hover:text-red-400 px-1 py-0.5 rounded cursor-pointer transition-all border border-slate-700/50"
                                title="Eliminar este canto"
                              >
                                ✕
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Synced board statuses */}
                  <div className="pt-2 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-[9px] font-mono leading-none mt-2">
                    <div className="bg-slate-950/45 p-1.5 rounded border border-slate-800 text-left">
                      <span className="text-slate-500 block mb-0.5">ESTADO ENVIDO:</span>
                      <span className={`font-bold ${envidoWinner !== 'No Cantado' ? 'text-sky-400' : 'text-slate-400'}`}>
                        {envidoWinner === 'No Cantado' ? 'No Cantado' : `${envidoWinner === 'Nosotros' ? 'Ganamos' : 'Rival'} (+${envidoPoints} pts)`}
                      </span>
                    </div>
                    <div className="bg-slate-950/45 p-1.5 rounded border border-slate-800 text-left">
                      <span className="text-slate-500 block mb-0.5">ESTADO TRUCO:</span>
                      <span className="font-bold text-amber-400">
                        Nivel {trucoPoints} ({trucoWinner === 'Inconcluso/Mazo' ? 'Disputando' : `Gana ${trucoWinner === 'Nosotros' ? 'Nos' : 'Rival'}`})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIVAL TREE CARD SELECTOR */}
            <div className="bg-[#FFFDF5] border border-[#F6B426]/25 rounded-xl p-3.5 space-y-3 shadow-inner">
              <div className="flex justify-between items-center bg-[#F6B426]/10 p-2 rounded-lg border border-[#F6B426]/20">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] uppercase font-black text-[#D97706] tracking-wider block">
                    Paso 2.1: Registrar mesa real (Demás Jugadores)
                  </span>
                  <span className="text-[9.5px] text-stone-650 mt-0.5">
                    Cargando la carta de: <strong className="text-[#D97706] font-extrabold uppercase">{getTablePlayerName(activeTablePlayer)}</strong>
                  </span>
                </div>
                
                {/* Navigation helpers */}
                {playerCount > 2 && (
                  <div className="flex gap-1.5 shadow-2xs">
                    <button
                      onClick={handlePrevTablePlayer}
                      className="text-[9px] bg-white border border-stone-250 py-1 px-2.5 rounded-lg hover:bg-slate-50 active:bg-slate-100 cursor-pointer font-black transition-all flex flex-col items-center justify-center gap-0.5 min-w-[55px] leading-none"
                      title="Jugador anterior"
                    >
                      <span className="text-[11px] leading-none">◀</span>
                      <span className="leading-none mt-0.5">Ant.</span>
                    </button>
                    <button
                      onClick={handleNextTablePlayer}
                      className="text-[9px] bg-white border border-stone-250 py-1 px-3 rounded-lg hover:bg-slate-50 active:bg-slate-100 cursor-pointer font-black transition-all flex flex-col items-center justify-center gap-0.5 min-w-[55px] leading-none"
                      title="Jugador siguiente"
                    >
                      <span className="text-[11px] leading-none">▶</span>
                      <span className="leading-none mt-0.5">Siguiente</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Tree Step 1: Select Suit */}
              <div>
                <div className="grid grid-cols-5 gap-1.5 text-[10.5px]">
                  <button
                    onClick={() => {
                      setTablePlayedHistory(prev => ({
                        ...prev,
                        [currentHandIndex]: {
                          ...prev[currentHandIndex],
                          [activeTablePlayer]: null
                        }
                      }));
                      setRivalPickerSuit(null);
                    }}
                    className={`py-1.5 px-1 rounded-lg border text-center transition-all cursor-pointer font-bold ${
                      currentHandTableCards[activeTablePlayer] === null && rivalPickerSuit === null
                        ? 'bg-slate-700 text-white border-slate-700 font-black shadow-xs shrink-0'
                        : 'bg-white text-slate-600 border-stone-200 hover:bg-slate-50'
                    }`}
                  >
                    💨 Limpiar
                  </button>
                  {(['Espada', 'Basto', 'Oro', 'Copa'] as const).map(suit => (
                    <button
                      key={suit}
                      onClick={() => setRivalPickerSuit(suit)}
                      className={`py-1.5 px-1 rounded-lg border text-center flex items-center justify-center gap-0.5 cursor-pointer transition-all ${
                        getSuitStyles(suit, rivalPickerSuit === suit)
                      }`}
                    >
                      <span className="text-xs">{suitSymbols[suit]}</span>
                      <span className="text-[8.5px] font-bold uppercase tracking-tight">{suit.substring(0, 4)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tree Step 2: Show Numbers for selected suit */}
              {rivalPickerSuit && (
                <div className="bg-white rounded-lg p-2.5 border border-stone-150 animate-fade-in shadow-2xs text-left">
                  <span className="block text-[8.5px] text-stone-500 font-mono uppercase tracking-wider mb-2">
                    Seleccioná el número de {rivalPickerSuit} para {getTablePlayerName(activeTablePlayer)}:
                  </span>
                  
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map(num => {
                      const rivalCardObj = fetchCard(num, rivalPickerSuit);
                      const isSelected = currentHandTableCards[activeTablePlayer] !== null && currentHandTableCards[activeTablePlayer]?.number === num && currentHandTableCards[activeTablePlayer]?.suit === rivalPickerSuit;
                      
                      const isPlayedElsewhere = 
                        playedCards.some(pc => pc.card.number === num && pc.card.suit === rivalPickerSuit) ||
                        (Object.values(tablePlayedHistory) as Record<'top' | 'left' | 'right' | 'bottom', Card | null>[]).some(hand => {
                          return (
                            (hand.top?.number === num && hand.top?.suit === rivalPickerSuit) ||
                            (hand.left?.number === num && hand.left?.suit === rivalPickerSuit) ||
                            (hand.right?.number === num && hand.right?.suit === rivalPickerSuit) ||
                            (hand.bottom?.number === num && hand.bottom?.suit === rivalPickerSuit)
                          );
                        });

                      const isAlreadyPlayedElsewhere = isPlayedElsewhere && !isSelected;

                      return (
                        <button
                          key={num}
                          disabled={isAlreadyPlayedElsewhere}
                          onClick={() => {
                            if (isAlreadyPlayedElsewhere) return;
                            setTablePlayedHistory(prev => {
                              const currentCards = prev[currentHandIndex] || { top: null, left: null, right: null, bottom: null };
                              return {
                                ...prev,
                                [currentHandIndex]: {
                                  ...currentCards,
                                  [activeTablePlayer]: rivalCardObj
                                }
                              };
                            });
                            setRivalPickerSuit(null);
                          }}
                          className={`py-1.5 rounded-lg border text-xs font-black text-center cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                              : isAlreadyPlayedElsewhere
                              ? 'bg-stone-100 border-stone-200 text-stone-300 opacity-40 cursor-not-allowed'
                              : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-800'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentHandTableCards[activeTablePlayer] ? (
                <div className="text-[10px] text-stone-700 bg-white border border-amber-200/50 p-2.5 rounded-xl flex items-center justify-between font-mono shadow-3xs text-left">
                  <span>Carta cargada para {getTablePlayerName(activeTablePlayer)}:</span>
                  <span className="font-extrabold text-[#D97706] uppercase bg-amber-50 px-2 py-0.5 rounded border border-amber-250 flex items-center gap-1">
                    <span>{suitSymbols[currentHandTableCards[activeTablePlayer]!.suit]}</span>
                    <span>{currentHandTableCards[activeTablePlayer]!.number} de {currentHandTableCards[activeTablePlayer]!.suit}</span>
                  </span>
                </div>
              ) : (
                <p className="text-[9.5px] italic text-stone-400 text-center bg-white/50 rounded-xl py-2 border border-stone-150 shadow-3xs">
                  No hay carta asignada para {getTablePlayerName(activeTablePlayer)} todavía.
                </p>
              )}
            </div>

            {/* SIMULATED ADVISOR QUOTE (Mesa Táctica Inteligente con Pestañas - Requisito 3) */}
            {getNextTurnSlot() === 'bottom' && gameStep === 'play_hands' && (
              <div className="bg-[#EBF4FC]/40 border border-[#CBDFF2]/70 rounded-2xl p-3.5 sm:p-4 shadow-xs text-left space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#CBDFF2]/35 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#F6B426]/10 rounded-lg flex items-center justify-center text-base border border-[#F6B426]/30 animate-pulse">
                      🧉
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-sky-850 uppercase tracking-wider font-mono block leading-none">Consejero Táctico</span>
                      <span className="text-[8.5px] text-amber-700 font-bold bg-amber-50 px-1.5 rounded border border-amber-200/45 inline-block mt-0.5">Sabiduría Criolla</span>
                    </div>
                  </div>

                  {/* Tab buttons */}
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-205">
                    <button
                      onClick={() => setAdvisorTab('card')}
                      className={`px-2.5 py-1 rounded-md text-[9px] font-extrabold transition-all cursor-pointer ${
                        advisorTab === 'card'
                          ? 'bg-[#74ACDF] text-white shadow-3xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      🃏 Carta
                    </button>
                    <button
                      onClick={() => setAdvisorTab('envido')}
                      className={`px-2.5 py-1 rounded-md text-[9px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                        advisorTab === 'envido'
                          ? 'bg-[#74ACDF] text-white shadow-3xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      🪙 Envido
                      {currentHandIndex === 0 && (
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping shrink-0" />
                      )}
                    </button>
                    <button
                      onClick={() => setAdvisorTab('truco')}
                      className={`px-2.5 py-1 rounded-md text-[9px] font-extrabold transition-all cursor-pointer ${
                        advisorTab === 'truco'
                          ? 'bg-[#74ACDF] text-white shadow-3xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      ⚔️ Truco
                    </button>
                  </div>
                </div>

                {/* Dynamic recommendation content depending on advisorTab */}
                <div className="bg-white/95 border border-[#CBDFF2]/40 rounded-xl p-3 shadow-3xs">
                  {advisorTab === 'card' && (
                    <div className="space-y-1 animate-fade-in text-[11px] leading-relaxed">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[10px] uppercase">
                        <span>🃏 Recomendación de Juego</span>
                        {recommendation.cardToPlay && (
                          <span className="bg-emerald-50 text-emerald-800 text-[8.5px] px-1.5 py-0.5 rounded border border-emerald-150 uppercase tracking-tighter">
                            Jugar {recommendation.cardToPlay.number} de {recommendation.cardToPlay.suit}
                          </span>
                        )}
                      </div>
                      <p className="text-[#334155] font-serif font-black">
                        "{recommendation.quote}"
                      </p>
                    </div>
                  )}

                  {advisorTab === 'envido' && (
                    <div className="space-y-1 animate-fade-in text-[11px] leading-relaxed">
                      <div className="flex justify-between items-center bg-sky-50/50 p-1.5 rounded-lg border border-sky-100/50 mb-1">
                        <span className="font-bold text-sky-850 text-[10px] uppercase">🪙 Estrategia del Envido</span>
                        <span className="bg-[#74ACDF] text-white font-mono font-black text-[9.5px] px-2 py-0.5 rounded-md border border-[#F6B426]">
                          Tus Tantos: {recommendation.envidoScore} pts
                        </span>
                      </div>
                      <p className="text-[#1E293B] font-serif font-black">
                        {recommendation.envidoAdvice}
                      </p>
                      {currentHandIndex === 0 && (
                        <p className="text-[8.5px] text-stone-500 font-mono italic mt-1 leading-normal">
                          💡 Recordá que el Envido sólo se puede cantar en la primera mano antes de que nadie tire su carta en esa mano.
                        </p>
                      )}
                    </div>
                  )}

                  {advisorTab === 'truco' && (
                    <div className="space-y-1 animate-fade-in text-[11px] leading-relaxed">
                      <div className="flex items-center justify-between bg-amber-50/50 p-1.5 rounded-lg border border-amber-100/50 mb-1">
                        <span className="font-bold text-slate-800 text-[10px] uppercase">⚔️ Estrategia del Truco</span>
                        <span className="bg-amber-100 text-amber-800 text-[8.5px] px-1.5 py-0.5 rounded border border-amber-200 font-mono font-black uppercase">
                          Mano {currentHandIndex === 0 ? '1ra' : currentHandIndex === 1 ? '2da' : '3ra'}
                        </span>
                      </div>
                      <p className="text-[#1E293B] font-serif font-black">
                        {recommendation.trucoAdvice}
                      </p>
                      <p className="text-[8.5px] text-stone-500 font-mono italic mt-1 leading-normal">
                        💡 Las recomendaciones consideran tu rol como "{currentPosition === 'Mano' ? 'Mano' : currentPosition === 'Pie' ? 'Pie' : 'Medio'}" y los resultados de las bazas previas.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* YOUR AVAILABLE CARDS TO THROW IN ACTIVE HAND */}
          <div className="space-y-3">
                   <div className="grid grid-cols-3 gap-2.5 justify-items-center">
              {selectedCards.map(c => {
                const isPlayed = playedCards.some(pc => pc.card.number === c.number && pc.card.suit === c.suit);
                const isRecommended = recommendation.cardToPlay && recommendation.cardToPlay.number === c.number && recommendation.cardToPlay.suit === c.suit;
                const isFocused = focusedMyCard && focusedMyCard.number === c.number && focusedMyCard.suit === c.suit;
                
                return (
                  <div key={`${c.number}-${c.suit}`} className="relative flex flex-col items-center gap-1.5 w-full max-w-[100px]">
                    <div 
                      onClick={() => {
                        if (!isPlayed) {
                          if (isFocused) {
                            setFocusedMyCard(null);
                          } else {
                            setFocusedMyCard(c);
                          }
                        }
                      }}
                      className={`relative aspect-[3/4] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between select-none w-full shadow-md cursor-pointer transition-all ${
                        isPlayed 
                          ? 'bg-stone-50 border-stone-200 text-stone-200 pointer-events-none opacity-20'
                          : isFocused
                          ? 'bg-amber-50/80 border-[#F6B426] ring-4 ring-[#F6B426]/50 scale-105 shadow-xl'
                          : isRecommended
                          ? 'bg-[#F6B426]/5 border border-[#F6B426] border-dashed ring-1 ring-[#F6B426]/15'
                          : 'bg-white border-stone-250 text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="font-mono font-black text-[10px] text-slate-700 leading-none">{c.number}</div>
                      <div className="text-xl sm:text-2xl text-center leading-none">{suitSymbols[c.suit]}</div>
                      <div className="font-mono font-black text-[10px] text-slate-705 leading-none self-end scale-x-[-1]">{c.number}</div>

                      {isRecommended && !isPlayed && (
                        <span className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-[#F6B426] border border-[#D97706] text-[7.5px] uppercase tracking-wider font-extrabold text-white px-1 rounded shadow-xs">
                          IDEAL
                        </span>
                      )}
                    </div>

                    {!isPlayed && c.seña && (
                      <div className="text-[7.5px] text-amber-900 font-bold bg-[#F6B426]/10 border border-[#F6B426]/25 rounded px-1.5 py-0.5 mt-0.5 text-center leading-normal truncate w-full" title={c.seña}>
                        👉 {c.seña}
                      </div>
                    )}

                    {/* Button outcome display & play button only if focused */}
                    {!isPlayed && isFocused && (() => {
                      const outcome = getCalculatedOutcome(c);
                      return (
                        <div className="w-full flex flex-col gap-1.5 mt-0.5 animate-fade-in">
                          {/* Non-clickable dynamic outcome badge */}
                          <div className="flex justify-center">
                            {outcome === 'Ganamos' && (
                              <div className="bg-emerald-600 border border-emerald-500 text-white font-extrabold text-[9.5px] py-1 px-3 rounded-full shadow-2xs font-sans uppercase leading-none select-none pointer-events-none text-center">
                                Nosotros
                              </div>
                            )}
                            {outcome === 'Ellos' && (
                              <div className="bg-rose-600 border border-rose-500 text-white font-extrabold text-[9.5px] py-1 px-3 rounded-full shadow-2xs font-sans uppercase leading-none select-none pointer-events-none text-center">
                                Ellos
                              </div>
                            )}
                            {outcome === 'Parda' && (
                              <div className="bg-amber-500 border border-amber-400 text-slate-900 font-extrabold text-[9.5px] py-1 px-3 rounded-full shadow-2xs font-sans uppercase leading-none select-none pointer-events-none text-center">
                                Parda
                              </div>
                            )}
                          </div>
                          
                          {/* Play Confirm trigger */}
                          <button
                            onClick={() => {
                              handlePlayCard(c, outcome);
                              setFocusedMyCard(null);
                            }}
                            className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-[9.5px] py-1.5 px-1.5 rounded-lg cursor-pointer text-center leading-none shadow-2xs transition-all uppercase"
                          >
                            Jugar 🃏
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fuimos al Mazo quick resolution */}
          <div className="pt-2 flex justify-between gap-2 border-t border-[#CBDFF2]/60">
            <button
              onClick={handleGoToMazo}
              className="bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-105 text-[10px] py-2 px-3 rounded-xl transition-colors cursor-pointer font-bold"
            >
              🏳️ Fuimos al Mazo (Punto a Ellos)
            </button>

            <button
              onClick={() => setGameStep('round_resolve')}
              className="bg-[#74ACDF] hover:bg-sky-700 text-white font-extrabold text-[10px] py-2 px-3.5 rounded-xl flex items-center gap-1 cursor-pointer shadow-xs transition-colors"
            >
              Terminar Manos
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      );
    })()}

      {/* STEP 3: Resolution & point scoring allocation */}
      {gameStep === 'round_resolve' && (
        <div className="space-y-4">
          <div className="pb-2 border-b border-[#CBDFF2]">
            <h3 className="text-base font-serif font-black text-slate-800 flex items-center gap-1.5">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              Ingresar Porotos Ganados
            </h3>
            <p className="text-xs text-[#475569]">
              Seleccioná las apuestas que se cantaron en esta mano real para sumarlo automáticamente al poroteador.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            
            {/* Truco resolution box */}
            <div className="border border-[#CBDFF2] rounded-xl p-3.5 bg-slate-50/50 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">⚔️ Apuestas de Truco:</span>
              
              <div>
                <label className="block text-[10px] text-stone-500 mb-1">¿Quién se llevó el Truco?</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Nosotros', value: 'Nosotros' },
                    { label: 'Ellos', value: 'Ellos' },
                    { label: 'Mazo / Arrugar', value: 'Inconcluso/Mazo' }
                  ].map(item => (
                    <button
                      key={item.value}
                      onClick={() => setTrucoWinner(item.value as any)}
                      className={`py-1.5 px-2 rounded-lg border text-[10.5px] font-bold cursor-pointer text-center transition-all ${
                        trucoWinner === item.value 
                          ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-xs'
                          : 'bg-white hover:bg-sky-50 border-stone-200 text-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-stone-500 mb-1">Puntos disputados en el Truco:</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'No query (1)', value: 1 },
                    { label: 'Truco (2)', value: 2 },
                    { label: 'Retruco (3)', value: 3 },
                    { label: 'Vale 4 (4)', value: 4 }
                  ].map(pItem => (
                    <button
                      key={pItem.value}
                      onClick={() => setTrucoPoints(pItem.value)}
                      className={`p-1.5 rounded-lg border text-[10px] font-bold cursor-pointer text-center transition-all ${
                        trucoPoints === pItem.value 
                          ? 'bg-sky-600 border-[#F6B426] text-white'
                          : 'bg-white border-stone-200 text-slate-700'
                      }`}
                    >
                      {pItem.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Envido resolution box */}
            <div className="border border-[#CBDFF2] rounded-xl p-3.5 bg-slate-50/50 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">🪙 Apuestas de Envido:</span>

              <div>
                <label className="block text-[10px] text-stone-500 mb-1">¿Quién ganó los tantos?</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Nosotros', value: 'Nosotros' },
                    { label: 'Ellos', value: 'Ellos' },
                    { label: 'No se deparó', value: 'No Cantado' }
                  ].map(eItem => (
                    <button
                      key={eItem.value}
                      onClick={() => setEnvidoWinner(eItem.value as any)}
                      className={`py-1.5 px-2 rounded-lg border text-[10.5px] font-bold cursor-pointer text-center transition-all ${
                        envidoWinner === eItem.value 
                          ? 'bg-[#74ACDF] border-[#F6B426] text-white shadow-xs'
                          : 'bg-white hover:bg-sky-50 border-stone-200 text-slate-700'
                      }`}
                    >
                      {eItem.label}
                    </button>
                  ))}
                </div>
              </div>

              {envidoWinner !== 'No Cantado' && (
                <div>
                  <label className="block text-[10px] text-stone-500 mb-1">Porotos disputados:</label>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { label: 'No Querido (1)', value: 1 },
                      { label: 'Envido (2)', value: 2 },
                      { label: 'Real Envido (3)', value: 3 },
                      { label: 'EnvidoEnvido (4)', value: 4 },
                      { label: 'Falta Envido (5)', value: 5 },
                      { label: 'Falta Envido (8)', value: 8 },
                    ].map(peItem => (
                      <button
                        key={peItem.value}
                        onClick={() => setEnvidoPoints(peItem.value)}
                        className={`p-1 rounded text-[9px] font-bold cursor-pointer text-center border transition-all ${
                          envidoPoints === peItem.value 
                            ? 'bg-sky-600 border-[#F6B426] text-white'
                            : 'bg-white border-stone-200 text-slate-700'
                        }`}
                      >
                        {peItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Confirm Resolve button */}
          <button
            onClick={handleSaveRound}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1 border border-[#F6B426] shadow-md cursor-pointer transition-colors uppercase leading-none"
          >
            <CheckCircle className="w-4 h-4" />
            Guardar Ronda de Porotos 🧉
          </button>
        </div>
      )}

      {/* Relocated Scoreboard Header with tally marks (Reubicado de arriba - Requisito 5) */}
      {gameStep !== 'setup' && (
        <div className="flex flex-col md:flex-row items-stretch justify-between gap-4 bg-gradient-to-br from-[#EBF4FC]/40 to-white border border-[#CBDFF2] p-4 rounded-xl mt-4">
          <div className="grid grid-cols-2 gap-3.5 flex-1">
            <div className="bg-white border border-[#CBDFF2]/70 rounded-xl p-3 relative hover:shadow-2xs transition-shadow">
              <div className="text-[10px] uppercase font-bold text-sky-600 tracking-wide flex items-center gap-1">
                <span>NOSOTROS</span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" />
              </div>
              <div className="text-3xl font-serif font-black text-slate-800 my-1 flex items-baseline gap-1">
                {nosotrosScore}
                <span className="text-xs font-mono font-medium text-slate-400">/{scoreLimit} pts</span>
              </div>
              <div className="mt-2 text-xs">
                <TallyMarks count={nosotrosScore} />
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                <button 
                  onClick={() => setNosotrosScore(Math.max(0, nosotrosScore - 1))}
                  className="w-5 h-5 bg-stone-50 hover:bg-stone-100 rounded border border-stone-200 flex items-center justify-center text-xs font-bold text-stone-500 cursor-pointer"
                  title="Restar poroto"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => setNosotrosScore(Math.min(scoreLimit, nosotrosScore + 1))}
                  className="w-5 h-5 bg-[#74ACDF]/10 hover:bg-[#74ACDF]/20 rounded border border-[#74ACDF]/20 flex items-center justify-center text-xs font-bold text-sky-750 cursor-pointer"
                  title="Sumar poroto"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#CBDFF2]/70 rounded-xl p-3 relative hover:shadow-2xs transition-shadow">
              <div className="text-[10px] uppercase font-bold text-rose-500 tracking-wide">ELLOS</div>
              <div className="text-3xl font-serif font-black text-slate-800 my-1 flex items-baseline gap-1">
                {ellosScore}
                <span className="text-xs font-mono font-medium text-slate-400">/{scoreLimit} pts</span>
              </div>
              <div className="mt-2 text-xs">
                <TallyMarks count={ellosScore} />
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                <button 
                  onClick={() => setEllosScore(Math.max(0, ellosScore - 1))}
                  className="w-5 h-5 bg-stone-50 hover:bg-stone-100 rounded border border-stone-200 flex items-center justify-center text-xs font-bold text-stone-400 cursor-pointer"
                  title="Restar poroto"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => setEllosScore(Math.min(scoreLimit, ellosScore + 1))}
                  className="w-5 h-5 bg-rose-50 hover:bg-rose-100 rounded border border-rose-150 flex items-center justify-center text-xs font-bold text-rose-600 cursor-pointer"
                  title="Sumar poroto"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Round Meta info */}
          <div className="flex flex-col justify-between sm:w-[240px] bg-sky-50/25 border-l border-[#F6B426] border-y border-r border-[#CBDFF2]/60 rounded-xl p-3 text-xs">
            <div className="flex items-center justify-between font-mono pb-1 border-b border-[#CBDFF2]/40 text-[#475569]">
              <span className="font-bold">Mesa #{currentRound}</span>
              <span className="bg-[#74ACDF]/15 text-[#74ACDF] font-bold px-1.5 py-0.5 rounded text-[10px]">
                {playerCount} de Mesa
              </span>
            </div>
            <div className="my-1.5 space-y-0.5 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Reparte (Dador):</span>
                <span className="font-semibold text-slate-800">{getDealerName(dealerIndex, playerCount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tu rol tactico:</span>
                <span className="font-bold text-sky-800 flex items-center gap-0.5">
                  👑 {currentPosition}
                </span>
              </div>
            </div>
            <button
              onClick={handleResetMatch}
              className="flex items-center justify-center gap-1 text-[10px] font-bold text-[#74ACDF] hover:text-sky-850 hover:bg-sky-50 p-1 rounded-md border border-[#CBDFF2]/35 bg-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reiniciar Partida
            </button>
          </div>
        </div>
      )}

      {/* ROUND LOGS TIMELINE HISTORY */}
      <div className="pt-2 border-t border-[#CBDFF2]">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-4.5 h-4.5 text-[#74ACDF]" />
          <h3 className="text-sm font-serif font-bold text-slate-800">
            Historial del Partido
          </h3>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-[#CBDFF2] rounded-xl bg-slate-50/50">
            <p className="text-[11px] text-stone-400 font-serif italic">Todavía no hay porotos anotados en este partido criollo.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {history.map((sum, idx) => (
              <div key={idx} className="bg-slate-50 border border-[#CBDFF2]/70 rounded-xl p-3 space-y-2 text-xs">
                
                {/* Round Header */}
                <div className="flex justify-between items-center bg-[#EBF4FC]/40 p-1.5 rounded-lg border border-[#CBDFF2]/50 gap-2 font-mono text-[9px]">
                  <span className="font-extrabold text-slate-700">Ronda #{sum.roundNumber}</span>
                  <div className="flex gap-2">
                    <span className="bg-white border border-[#CBDFF2] rounded px-1.5 py-0.5 text-[#74ACDF] font-bold">
                      Tantos: {sum.envidoScore} pts
                    </span>
                    <span className="bg-stone-100 border border-stone-250 rounded px-1.5 py-0.5 text-stone-600">
                      Rol: {sum.position}
                    </span>
                  </div>
                </div>

                {/* Hand breakdown */}
                <div className="space-y-1">
                  <span className="font-bold text-[9px] uppercase tracking-wider text-slate-500 block">⏱️ Caída de Cartas:</span>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    {sum.handsPlayed.map(h => (
                      <div key={h.handNumber} className="bg-white border border-stone-150 rounded p-1.5 flex flex-col justify-between">
                        <span className="font-mono text-[8px] font-black text-[#74ACDF]">Mano #{h.handNumber}</span>
                        <div className="my-0.5 space-y-0.5 leading-none text-[9.5px]">
                          <div><span className="text-stone-400">Tiraste:</span> <span className="font-bold">{h.playedCard.substring(0, 8)}</span></div>
                          <div><span className="text-stone-400">Rival:</span> <span className="font-bold">{h.rivalMax.substring(0, 8)}</span></div>
                        </div>
                        <span className={`text-[8px] font-bold self-start mt-1 px-1 rounded-sm ${
                          h.outcome === 'Ganamos' 
                            ? 'bg-emerald-50 text-emerald-800'
                            : h.outcome === 'Ellos'
                            ? 'bg-rose-55 text-[#e11d48]'
                            : 'bg-stone-100 text-stone-600'
                        }`}>
                          {h.outcome}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Wisdom recap */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-stone-200/40 text-[10px]">
                  <p className="font-serif italic text-stone-500 bg-white border border-stone-150 rounded p-2 leading-relaxed">
                    {sum.totalNosotrosAdded > sum.totalEllosAdded 
                      ? `¡Linda vuelta! Sumamos +${sum.totalNosotrosAdded} porotos para el casillero. Los amansaste lindo.`
                      : sum.totalEllosAdded > sum.totalNosotrosAdded
                      ? `Vino torcida. Ellos se llevaron +${sum.totalEllosAdded} porotos. A poner la cabeza en frío para la próxima.`
                      : `Empataron la suma en esta vuelta. ¡Soberana partida de Truco!`}
                  </p>

                  <div className="bg-white border border-stone-150 p-2 rounded-lg font-mono flex flex-col justify-between text-[9px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Nosotros:</span>
                      <strong className="text-emerald-700 font-sans">+{sum.totalNosotrosAdded} pts</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Ellos:</span>
                      <strong className="text-rose-650 font-sans">+{sum.totalEllosAdded} pts</strong>
                    </div>
                    <div className="border-t border-stone-100 pt-1 flex justify-between text-[8px] mt-1 text-slate-400 uppercase">
                      <span>Truco: {sum.trucoWinner === 'Nosotros' ? 'Nos' : sum.trucoWinner === 'Ellos' ? 'Ellos' : 'Mazo'}</span>
                      <span>Envido: {sum.envidoWinner === 'No Cantado' ? 'No' : sum.envidoWinner === 'Nosotros' ? 'Nos' : 'Ellos'}</span>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      </div> {/* This closes our custom flex/scrollable content wrapper */}

      {/* CELEBRATION OVERLAY FOR GAME OVER */}
      {(nosotrosScore >= scoreLimit || ellosScore >= scoreLimit) && (
        <div className="bg-[#0f172a]/75 backdrop-blur-md fixed inset-0 z-55 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-[#F6B426] rounded-2xl p-6 sm:p-8 text-center max-w-sm w-full shadow-2xl relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#F6B426] text-slate-900 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white">
              ¡PARTIDO FINALIZADO!
            </div>
            <div className="text-5xl mt-2 animate-bounce">🏆</div>
            <h3 className="text-xl font-serif font-black text-slate-800 mt-3 animate-pulse">
              ¡Victoria Criolla!
            </h3>
            <p className="text-sm text-stone-605 mt-2 leading-relaxed">
              El equipo de <strong className="text-sky-700 uppercase font-black">{nosotrosScore >= scoreLimit ? 'NOSOTROS' : 'ELLOS'}</strong> ha alcanzado el límite oficial de <strong className="text-amber-700 font-bold">{scoreLimit}</strong> porotos en el juego.
            </p>

            <div className="my-5 p-3.5 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-center gap-4 text-center">
              <div>
                <span className="text-[9px] block text-sky-600 font-bold uppercase pb-0.5">Nosotros</span>
                <span className="text-2xl font-serif font-black text-slate-800">{nosotrosScore}</span>
                <span className="text-[8px] block text-teal-800 font-bold font-mono">({getTraditionalPhase(nosotrosScore, scoreLimit)})</span>
              </div>
              <div className="text-stone-300 font-bold">vs</div>
              <div>
                <span className="text-[9px] block text-rose-500 font-bold uppercase pb-0.5">Ellos</span>
                <span className="text-2xl font-serif font-black text-slate-800">{ellosScore}</span>
                <span className="text-[8px] block text-rose-700 font-bold font-mono">({getTraditionalPhase(ellosScore, scoreLimit)})</span>
              </div>
            </div>

            <button
              onClick={handleResetMatch}
              className="w-full py-3 bg-[#74ACDF] hover:bg-sky-700 text-white text-xs font-extrabold uppercase rounded-xl border border-[#F6B426] shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Armar Partido Nuevo 🧉</span>
            </button>
          </div>
        </div>
      )}

      {/* STUDY REFERENCES & EXPERT TRUCO MANUAL OVERLAY MODAL */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/70 backdrop-blur-md flex flex-col animate-fade-in text-[#1e293b]">
          {/* Top Header of Manual */}
          <div className="bg-[#74ACDF] text-white px-4 py-3 flex items-center justify-between shadow-md border-b border-[#F6B426] select-none shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xl">📖</span>
              <div>
                <h3 className="text-xs sm:text-sm font-serif font-black tracking-tight">Manual del Trucador Real</h3>
                <p className="text-[8.5px] text-sky-100 uppercase tracking-wider leading-none font-bold">Ayudas completas sin salir del juego</p>
              </div>
            </div>

            <button
              onClick={() => setIsHelpOpen(false)}
              className="bg-[#F6B426] hover:bg-amber-500 active:scale-95 text-slate-900 font-extrabold uppercase text-[10.5px] px-3.5 py-1.5 rounded-xl border border-white/20 shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              Volver a la Mesa ✕
            </button>
          </div>

          {/* Tab Navigation Menu */}
          <div className="bg-white border-b border-[#CBDFF2] px-3 py-2 flex gap-1 overflow-x-auto shrink-0 select-none scrollbar-none">
            {[
              { id: 'hierarchy', label: '🏆 Jerarquía y Señas' },
              { id: 'envido', label: '🧮 Calcular Envido' },
              { id: 'cantos', label: '🗣️ Cantos y Envido' },
              { id: 'communications', label: '🤝 Códigos de Señas' },
              { id: 'rules', label: '📖 Reglas y Glosario' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveHelpTab(tab.id as any)}
                className={`py-1.5 px-3 rounded-lg text-[10px] font-extrabold transition-all duration-200 cursor-pointer shrink-0 border whitespace-nowrap ${
                  activeHelpTab === tab.id
                    ? 'bg-[#74ACDF] text-white border-dashed border-[#F6B426] shadow-sm'
                    : 'bg-[#F3F8FC]/60 text-slate-650 hover:bg-sky-50 border-stone-200 hover:text-sky-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Helper Content Area (Scrollable container for maximum modular readability) */}
          <div className="flex-1 overflow-y-auto bg-[#F3F8FC] p-4 sm:p-5">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-[#CBDFF2] animate-fade-in">
              {activeHelpTab === 'hierarchy' && <CardHierarchyList />}
              {activeHelpTab === 'envido' && <EnvidoCalculator />}
              {activeHelpTab === 'cantos' && <InteractiveGameFlow />}
              {activeHelpTab === 'communications' && <TeamCommunications />}
              {activeHelpTab === 'rules' && <TraditionalRulesGlossary />}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
