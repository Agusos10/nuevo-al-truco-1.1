/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, ChevronRight, RotateCcw, ShieldAlert, BadgeAlert, Award, Flame } from 'lucide-react';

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
  const [trucoStateKey, setTrucoStateKey] = useState<string>('start');
  const [envidoStateKey, setEnvidoStateKey] = useState<string>('start');

  // Unified Cantos states dictionary
  const trucoStates: Record<string, StateNode> = {
    start: {
      title: 'Inicio del Diálogo del Truco 🗣️',
      pointsInPlay: '1 punto (Valor base por jugar la ronda de cartas sin cantos)',
      pointsOnForfeit: 'No aplica',
      narrative: '¿Quién toma la iniciativa en la ronda de Truco? Recuerda que se puede cantar en cualquiera de las 3 manos de la vuelta.',
      options: [
        { label: 'Yo canto "¡TRUCO!" ⚔️', nextStateKey: 'yo_canto_truco' },
        { label: 'El rival me cantó "¡TRUCO!" 🫣', nextStateKey: 'rival_canta_truco' },
      ],
    },
    yo_canto_truco: {
      title: 'Yo canté "¡TRUCO!"',
      pointsInPlay: '2 puntos (Si acepta o "quiere")',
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
    // Terminal state nodes for Truco to display nice final results:
    rival_acepta_truco: {
      title: '¡Truco Aceptado! 👍',
      pointsInPlay: '2 porotos para el ganador de la ronda de cartas',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El oponente aceptó tu desafío de Truco. Continúen jugando los naipes. Quien gane las manos de cartas correspondientes se llevará los 2 porotos.',
      options: [],
    },
    rival_no_quiero_truco: {
      title: '¡El Rival Rechazó el Truco! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto sumado para vos',
      narrative: 'El rival no aceptó la apuesta. La mano finaliza automáticamente para él, y tu equipo se lleva de inmediato 1 poroto de multa.',
      options: [],
    },
    yo_acepto_truco: {
      title: '¡Aceptaste el Truco! 👍',
      pointsInPlay: '2 porotos para el ganador de la ronda de cartas',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste el grito de Truco. Quien gane el curso de la mano sumará los 2 porotos.',
      options: [],
    },
    yo_no_quiero_truco: {
      title: '¡Rechazaste el Truco! (Mazo) 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto para el rival',
      narrative: 'Decidiste irte al mazo al no aceptar el Truco. Tus cartas se descartan y el rival suma 1 poroto.',
      options: [],
    },
    yo_acepto_retruco: {
      title: '¡Retruco Aceptado! 👍',
      pointsInPlay: '3 porotos en juego para el ganador de la ronda',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste el Re-Truco del rival. La ronda sube de rango y ahora vale 3 porotos para quien gane las cartas.',
      options: [],
    },
    yo_no_quiero_retruco: {
      title: '¡Rechazaste el Re-Truco! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos cobrados por el rival',
      narrative: 'Rechazaste el Re-Truco. Tus cartas van al descarte y el adversario se lleva los 2 porotos acumulados previamente por el Truco.',
      options: [],
    },
    rival_acepta_retruco: {
      title: '¡El Rival Aceptó el Re-Truco! 👍',
      pointsInPlay: '3 porotos en juego para el ganador de la ronda',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El rival aceptó tu desafío de Re-Truco. Se juegan la ronda de cartas por un botín de 3 porotos.',
      options: [],
    },
    rival_no_quiero_retruco: {
      title: '¡El Rival Rechazó el Re-Truco! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para vos',
      narrative: 'El oponente no aceptó tu grito de Re-Truco. Se guardan las cartas y tu equipo suma 2 porotos acumulados.',
      options: [],
    },
    juego_vale4_aceptado: {
      title: '¡VALE 4 Aceptado! 🔥',
      pointsInPlay: '4 porotos directos para el ganador de la ronda',
      pointsOnForfeit: 'Resolución de canto',
      narrative: '¡Duelo soberano absoluto! Se juega la mano a todo o nada por un enorme valor de 4 porotos.',
      options: [],
    },
    juego_vale4_escapado: {
      title: '¡El Oponente Rechazó el Vale 4! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '3 porotos sumados para vos',
      narrative: 'El rival se acobardó ante tu Vale 4. Cosechas los 3 porotos acumulados anteriores.',
      options: [],
    },
    juego_vale4_aceptado_yo: {
      title: '¡Aceptaste el VALE 4! 🔥',
      pointsInPlay: '4 porotos en disputa',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste de forma arriesgada. Quien gane las cartas sumará los 4 porotos directos del Vale 4.',
      options: [],
    },
    juego_vale4_escapado_yo: {
      title: '¡Rechazaste el Vale 4! (Mazo) 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '3 porotos para el rival',
      narrative: 'Corriste ante la presión del Vale 4. El rival se anota los 3 porotos anteriores acumulados.',
      options: [],
    }
  };

  const envidoStates: Record<string, StateNode> = {
    start: {
      title: 'Inicio de Cantos de Envido o Tantos 🪙',
      pointsInPlay: '2 puntos (Canto por defecto de Envido)',
      pointsOnForfeit: '1 punto de multa si se rechaza',
      narrative: 'El envido se canta tradicionalmente en la primera mano con todas las cartas tapadas. ¿Cómo se abre el envite?',
      options: [
        { label: 'Yo canto "¡ENVIDO!"', nextStateKey: 'yo_canto_envido' },
        { label: 'El rival me cantó "¡ENVIDO!"', nextStateKey: 'rival_canta_envido' },
        { label: 'El rival cantó "REAL ENVIDO" o "FALTA ENVIDO" directamente ⚡', nextStateKey: 'rival_canto_directo' },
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
      pointsInPlay: 'La Falta (Puntos para salir del líder del partido)',
      pointsOnForfeit: '3 puntos (Para vos si el rival rechaza)',
      narrative: 'Subís la apuesta al máximo. El rival decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'falta_sobre_real_aceptado', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_sobre_real_declinado', isTerminating: true, winScore: 3, forfeitScore: 0 },
      ],
    },
    rival_canto_falta_envido_directo: {
      title: 'El rival cantó "¡FALTA ENVIDO!" directamente',
      pointsInPlay: 'La Falta (Puntos para salir del dador que va ganando)',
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
      narrative: 'El rival responde con una de estas opciones del juego:',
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
    envido_revirado_falta: {
      title: 'Reviraste "FALTA ENVIDO" sobre Envido-Envido',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '4 puntos (Para vos si el rival rechaza)',
      narrative: 'Presionás al rival con la Falta tras el Envido-Envido. El rival decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'falta_juego_rival', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_sobre_envido_envido_arrugo_rival', isTerminating: true, winScore: 4, forfeitScore: 0 },
      ]
    },
    envido_revirado_falta_rival: {
      title: 'El rival reviró "FALTA ENVIDO" sobre tu Envido-Envido',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '4 puntos (Para el rival si rechazás)',
      narrative: 'El rival te corre con la Falta Envido luego del Envido-Envido. ¿Qué contestás?',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_juego', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'falta_sobre_envido_envido_arrugo_yo', isTerminating: true, winScore: 0, forfeitScore: 4 },
      ]
    },
    envido_revirado_real_rival: {
      title: 'El oponente reviró "REAL ENVIDO" (Sube a 7 puntos)',
      pointsInPlay: '7 puntos (2 Envidos + 1 Real)',
      pointsOnForfeit: '4 puntos (Para el rival si rechazás)',
      narrative: 'La apuesta de envido escaló a 7. ¿Qué contestás con tus tantos?',
      options: [
        { label: 'Digo "QUIERO" 👍', nextStateKey: 'envido_7_aceptado', isTerminating: true, winScore: 7, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'envido_7_declinado_yo', isTerminating: true, winScore: 0, forfeitScore: 4 },
        { label: 'Reviro: "¡FALTA ENVIDO!" 👑', nextStateKey: 'envido_7_revirado_falta' },
      ]
    },
    rival_revira_real_envido: {
      title: 'El rival reviró: "¡REAL ENVIDO!" (Suma 5 Puntos)',
      pointsInPlay: '5 puntos (Si aceptás. Envido 2 + Real Envido 3 = 5)',
      pointsOnForfeit: '2 puntos (Para el rival si decís "No quiero")',
      narrative: 'El valor sube a 5. ¿Querés seguir cantando, aceptar, o retirarte?',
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
      narrative: 'El oponente analiza si tiene mejor que tus porotos de envido:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'envido_5_aceptado_rival', isTerminating: true, winScore: 5, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'envido_5_declinado_rival', isTerminating: true, winScore: 2, forfeitScore: 0 },
        { label: 'Revira: "FALTA ENVIDO" 👑', nextStateKey: 'real_5_revirado_falta_rival' },
      ],
    },
    real_5_revirado_falta: {
      title: 'Reviraste "FALTA ENVIDO" sobre Envido + Real Envido',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '5 puntos (Para vos si el rival rechaza)',
      narrative: 'Subís la parada a la Falta sobre el de 5. El rival decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'falta_juego_rival', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_sobre_5_arrugo_rival', isTerminating: true, winScore: 5, forfeitScore: 0 },
      ]
    },
    real_5_revirado_falta_rival: {
      title: 'El rival reviró "FALTA ENVIDO" sobre tu Envido + Real Envido',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '5 puntos (Para el rival si rechazás)',
      narrative: 'El rival te presiona con la Falta Envido sobre la apuesta de 5. ¿Qué correspondés?',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_juego', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'falta_sobre_5_arrugo_yo', isTerminating: true, winScore: 0, forfeitScore: 5 },
      ]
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
    envido_7_revirado_falta_rival: {
      title: 'El rival reviró "FALTA ENVIDO" sobre tu apuesta de 7',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '7 puntos (Para el rival si rechazás)',
      narrative: 'El oponente decide subir a la Falta. ¿Tenés suficiente envido para dar guerra?',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_juego', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'envido_7_arrugo_yo', isTerminating: true, winScore: 0, forfeitScore: 7 },
      ]
    },
    envido_7_revirado_falta: {
      title: 'Reviraste "FALTA ENVIDO" sobre la apuesta de 7',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '7 puntos (Para vos si el rival rechaza)',
      narrative: 'Subís a la Falta. El dador oponente decide:',
      options: [
        { label: 'Dice "QUIERO" 👍', nextStateKey: 'falta_juego_rival', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'envido_7_arrugo_rival', isTerminating: true, winScore: 7, forfeitScore: 0 },
      ]
    },
    rival_revira_falta: {
      title: 'El rival cantó "¡FALTA ENVIDO!" Sobre tu Envido',
      pointsInPlay: 'La Falta (Los puntos necesarios del líder para ganar el partido)',
      pointsOnForfeit: '2 puntos (Para el rival si rechazás)',
      narrative: '¡Apuesta Máxima! El rival te corre con la Falta Envido. Es una respuesta decisiva:',
      options: [
        { label: 'Digo "QUIERO" 👑', nextStateKey: 'falta_juego', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Digo "NO QUIERO" 👎', nextStateKey: 'falta_arrugo', isTerminating: true, winScore: 0, forfeitScore: 2 },
      ],
    },
    yo_reviro_falta: {
      title: 'Reviraste "¡FALTA ENVIDO!" Sobre su Envido',
      pointsInPlay: 'La Falta',
      pointsOnForfeit: '2 puntos (Para vos si el rival rechaza)',
      narrative: 'Obligas al oponente a arriesgar su score completo. Su respuesta:',
      options: [
        { label: 'Dice "QUIERO" 👑', nextStateKey: 'falta_juego_rival', isTerminating: true, winScore: 30, forfeitScore: 0 },
        { label: 'Dice "NO QUIERO" 👎', nextStateKey: 'falta_arrugo_rival', isTerminating: true, winScore: 2, forfeitScore: 0 },
      ],
    },
    // Terminal state nodes for Envido to display nice final results:
    yo_acepto_real_directo: {
      title: '¡Real Envido Aceptado! 🪙',
      pointsInPlay: '3 porotos en juego para el mejor puntaje',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste el Real Envido del oponente. El de mayor puntaje cantado en la mesa se anota 3 porotos.',
      options: [],
    },
    yo_no_real_directo: {
      title: '¡Rechazaste el Real Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto para el rival',
      narrative: 'No aceptaste el Real Envido directo. El oponente se lleva 1 poroto de multa.',
      options: [],
    },
    falta_sobre_real_aceptado: {
      title: '¡Falta Envido Aceptada! 👑',
      pointsInPlay: 'La Falta (Puntos para terminar la partida)',
      pointsOnForfeit: 'Resolución de canto',
      narrative: '¡Pulseada suprema aceptada! El ganador de los tantos se lleva los porotos necesarios para ganar el partido.',
      options: [],
    },
    falta_sobre_real_declinado: {
      title: '¡El Rival Rechazó la Falta! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '3 porotos sumados para vos',
      narrative: 'El rival arrugó a la Falta Envido sobre su Real. Añades 3 porotos acumulados.',
      options: [],
    },
    falta_directa_aceptada: {
      title: '¡Falta Envido Directa Aceptada! 👑',
      pointsInPlay: 'La Falta para el ganador',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'La apuesta más rápida del partido ha sido aceptada. Quien gane el envido de esta mano se lleva el partido completo.',
      options: [],
    },
    falta_directa_declinada: {
      title: '¡Falta Envido Directa Rechazada! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto para el rival',
      narrative: 'Declinaste la Falta Envido directa del oponente en el inicio. Suman 1 poroto.',
      options: [],
    },
    rival_acepta_envido: {
      title: '¡Envido Aceptado por el Rival! 👍',
      pointsInPlay: '2 porotos en juego para el mayor puntaje',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El oponente aceptó tu Envido. Se cantan los tantos de cada uno y el ganador se anota 2 porotos.',
      options: [],
    },
    rival_no_envido: {
      title: '¡El Rival Rechazó tu Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto sumado para vos',
      narrative: 'Arrugaron a la apuesta de Envido standard. Sumás 1 poroto automáticamente.',
      options: [],
    },
    yo_acepto_envido: {
      title: '¡Envido Aceptado! 👍',
      pointsInPlay: '2 porotos para el mejor puntaje',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste el Envido del rival. El de mayor puntaje suma los 2 porotos.',
      options: [],
    },
    yo_no_envido: {
      title: '¡Envido Rechazado! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto para el rival',
      narrative: 'Rechazaste la apuesta elemental de Envido. El rival se anota 1 poroto.',
      options: [],
    },
    envido_4_aceptado: {
      title: '¡Envido-Envido Aceptado! ⚡',
      pointsInPlay: '4 porotos directos en disputa',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaste el Envido-Envido. Se cantan los tantos y quien tenga más se adueña de 4 porotos.',
      options: [],
    },
    envido_4_declinado: {
      title: '¡Envido-Envido Rechazado! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para el rival',
      narrative: 'Rechazaste la oferta acumulada de 4 porotos. El rival cobra los 2 porotos acumulados previamente.',
      options: [],
    },
    envido_4_aceptado_rival: {
      title: '¡Envido-Envido Aceptado por el Rival! ⚡',
      pointsInPlay: '4 porotos en disputa',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El oponente aceptó tu revire de Envido-Envido. El de mayor puntaje sumará los 4 porotos.',
      options: [],
    },
    envido_4_declinado_rival: {
      title: '¡El Rival Rechazó el Envido-Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para vos',
      narrative: 'El rival se echó atrás frente al Envido-Envido. Añades 2 porotos acumulados.',
      options: [],
    },
    real_aceptado: {
      title: '¡Real Envido Aceptado! 🪙',
      pointsInPlay: '3 porotos en juego',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El oponente aceptó tu Real Envido. El mejor puntaje se anota 3 porotos.',
      options: [],
    },
    real_declinado: {
      title: '¡Real Envido Rechazado por el Rival! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '1 poroto para vos',
      narrative: 'El dador rechazó el Real Envido. Ganás 1 poroto automático.',
      options: [],
    },
    envido_5_aceptado: {
      title: '¡Envido + Real Envido Aceptado! 🪙',
      pointsInPlay: '5 porotos en disputa',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Aceptaron el valor de 5. Quien tenga mejor mano de envido se lleva un bote gordo de 5 porotos.',
      options: [],
    },
    envido_5_declinado: {
      title: '¡Envido + Real Envido Rechazado! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para el rival',
      narrative: 'Corriste ante la apuesta de 5 porotos. El oponente se anota los 2 porotos ya fijados.',
      options: [],
    },
    envido_5_aceptado_rival: {
      title: '¡El Rival Aceptó los 5 Porotos! 🪙',
      pointsInPlay: '5 porotos en juego',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El dador rival aceptó la suma de Envido + Real Envido de 5 porotos. ¡A cantar con fuerza!',
      options: [],
    },
    envido_5_declinado_rival: {
      title: '¡El Rival Rechazó los 5 Porotos! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para vos',
      narrative: 'El oponente arrugó. Te anotas 2 porotos acumulados de multa.',
      options: [],
    },
    envido_7_aceptado: {
      title: '¡Apuesta de 7 Porotos Aceptada! 🔥',
      pointsInPlay: '7 porotos enormes en juego',
      pointsOnForfeit: 'Resolución de canto',
      narrative: '¡Duelo espectacular! Envido (2) + Envido (2) + Real Envido (3) = 7 porotos que destrabarán gran parte de la partida.',
      options: [],
    },
    envido_7_declinado: {
      title: '¡El Rival Rechazó la apuesta de 7! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '4 porotos para vos',
      narrative: 'El rival declinó los 7. Cobrás los 4 porotos del Envido-Envido acumulados previamente.',
      options: [],
    },
    envido_7_declinado_yo: {
      title: '¡Rechazaste la apuesta de 7! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '4 porotos para el rival',
      narrative: 'No quisiste la apuesta de 7 porotos. El rival se lleva los 4 acumulados anteriores.',
      options: [],
    },
    falta_juego: {
      title: '¡Se disputa la Falta Envido! 👑',
      pointsInPlay: 'La Falta (Puntos para el ganador)',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'Pulseada nacional aceptada. Quien gane los tantos se anota los porotos restantes para terminar el partido.',
      options: [],
    },
    falta_arrugo: {
      title: '¡Falta Envido Rechazada! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para el rival',
      narrative: 'Rechazaste la Falta Envido. El rival se anota los 2 porotos acumulados elementales.',
      options: [],
    },
    falta_juego_rival: {
      title: '¡El Rival Aceptó la Falta Envido! 👑',
      pointsInPlay: 'La Falta directa para el triunfador',
      pointsOnForfeit: 'Resolución de canto',
      narrative: 'El oponente aceptó tu grito de Falta Envido. Es el desenlace máximo de tantos de la partida actual.',
      options: [],
    },
    falta_arrugo_rival: {
      title: '¡El Rival Rechazó la Falta Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '2 porotos para vos',
      narrative: 'El oponente arrugó. Te anotas los 2 porotos acumulados por su Envido anterior.',
      options: [],
    },
    falta_sobre_envido_envido_arrugo_rival: {
      title: '¡Falta sobre Envido-Envido Rechazada! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '4 porotos para vos',
      narrative: 'El rival no quiso la Falta sobre tu Envido-Envido. Cobras 4 porotos acumulados de inmediato.',
      options: [],
    },
    falta_sobre_envido_envido_arrugo_yo: {
      title: '¡Rechazaste la Falta sobre Envido-Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '4 porotos para el rival',
      narrative: 'Rechazaste la Falta Envido del rival. Ellos se anotan los 4 porotos acumulados.',
      options: [],
    },
    falta_sobre_5_arrugo_rival: {
      title: '¡Falta sobre Envido-Real Rechazada! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '5 porotos para vos',
      narrative: 'El oponente arrugó a la Falta sobre tu Envido-Real de 5. Sumas 5 porotos acumulados de inmediato.',
      options: [],
    },
    falta_sobre_5_arrugo_yo: {
      title: '¡La Falta de 5 fue Rechazada! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '5 porotos para el rival',
      narrative: 'Rechazaste la Falta Envido del rival sobre la apuesta de 5. Ellos cobran los 5 porotos de multa.',
      options: [],
    },
    envido_7_arrugo_yo: {
      title: '¡Rechazaste la Falta sobre la apuesta de 7! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '7 porotos para el rival',
      narrative: 'Rechazaste la Falta sobre la apuesta de 7. El equipo rival se lleva los 7 porotos que ya estaban acumulados.',
      options: [],
    },
    envido_7_arrugo_rival: {
      title: '¡Falta sobre Apuesta de 7 Rechazada por el Rival! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '7 porotos para vos',
      narrative: 'El rival declinó tu Falta Envido sobre la apuesta de 7. Cobras la montaña de 7 porotos acumulados de multa.',
      options: [],
    },
    falta_sobre_real_arrugo_yo: {
      title: '¡Rechazaste la Falta sobre el Real Envido! 👎',
      pointsInPlay: 'Resolución de canto',
      pointsOnForfeit: '3 porotos para el rival',
      narrative: 'Declinaste la Falta Envido del rival tras el Real de 3. Ellos cobran 3 porotos acumulados.',
      options: [],
    }
  };

  const handleResetTruco = () => {
    setTrucoStateKey('start');
  };

  const handleResetEnvido = () => {
    setEnvidoStateKey('start');
  };

  const handleResetAll = () => {
    setTrucoStateKey('start');
    setEnvidoStateKey('start');
  };

  const currentTrucoNode: StateNode = trucoStates[trucoStateKey] || trucoStates['start'];
  const currentEnvidoNode: StateNode = envidoStates[envidoStateKey] || envidoStates['start'];

  return (
    <div id="interactive_flow_panel" className="bg-white border border-[#CBDFF2] rounded-2xl p-4 sm:p-5 shadow-felt flex flex-col gap-5">
      {/* Component Title */}
      <div className="pb-4 border-b border-[#CBDFF2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#74ACDF] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#74ACDF]" />
            Como se Canta en el Truco 🗣️
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Presioná qué te cantaron o qué querés gritar en tu mesa física para ver de inmediato las respuestas legales y calcular los porotos exactos que están en juego en ambas ramas del diálogo criollo.
          </p>
        </div>

        {(trucoStateKey !== 'start' || envidoStateKey !== 'start') && (
          <button
            id="flow_global_reset"
            onClick={handleResetAll}
            className="text-[10px] sm:text-xs font-bold text-sky-700 hover:text-sky-900 bg-[#EBF4FC]/80 hover:bg-[#EBF4FC]/100 border border-[#74ACDF]/30 py-1.5 px-3 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar Todo
          </button>
        )}
      </div>

      {/* Main dual columns grid displaying Truco and Envido side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* COLUMN 1: TRUCO ⚔️ */}
        <section id="truco_pane_card" className="border border-[#CBDFF2] bg-[#EBF4FC]/20 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-5 min-h-[380px]">
          <div>
            {/* Round Metadata Banner */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <span className="bg-sky-50 border border-[#74ACDF]/30 text-[#74ACDF] text-[9.5px] px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1 select-none">
                <Award className="w-3 h-3 text-[#74ACDF]" />
                Truco (Ronda de Cartas)
              </span>
              {trucoStateKey !== 'start' && (
                <button
                  id="flow_back_start_truco"
                  onClick={handleResetTruco}
                  className="bg-white border border-[#CBDFF2] text-[#74ACDF] hover:bg-[#EBF4FC] text-[9.5px] px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reiniciar Truco
                </button>
              )}
            </div>

            {/* Current title/situation */}
            <h3 className="text-sm sm:text-base font-serif font-black text-[#1E293B] mb-2 text-sky-905 flex items-center gap-1.5 border-b border-[#CBDFF2]/40 pb-1.5">
              <span className="text-base select-none">⚔️</span> {currentTrucoNode.title}
            </h3>
            
            {/* Narrative text prompting user choices */}
            <p id="narrative_truco" className="text-xs sm:text-sm text-[#1E293B] leading-relaxed bg-white/90 p-3 rounded-xl border border-[#CBDFF2]/70 italic font-serif">
              "{currentTrucoNode.narrative}"
            </p>

            {/* Action options buttons */}
            {currentTrucoNode.options.length > 0 ? (
              <div className="mt-4 space-y-2">
                <span className="text-[9.5px] text-[#475569] uppercase tracking-widest font-extrabold block">Respuestas del Truco:</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentTrucoNode.options.map((option, index) => (
                    <button
                      id={`truco_option_${option.nextStateKey}`}
                      key={index}
                      onClick={() => {
                        setTrucoStateKey(option.nextStateKey);
                      }}
                      className="bg-white hover:bg-sky-50/70 border border-stone-200 hover:border-[#74ACDF]/50 text-[#1E293B] hover:text-[#74ACDF] text-xs text-left p-3 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between group shadow-3xs"
                    >
                      <span className="font-semibold leading-tight">{option.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#74ACDF] shrink-0 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 text-xs flex flex-col gap-1 text-center">
                <p className="font-bold">¡Esta apuesta de Truco se ha definido!</p>
                <button
                  onClick={handleResetTruco}
                  className="mt-1.5 py-1 px-3 bg-white hover:bg-emerald-100/50 border border-emerald-350 text-emerald-800 font-extrabold text-[10px] rounded-lg self-center flex items-center gap-1 transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  Ir a otro canto de Truco
                </button>
              </div>
            )}
          </div>

          {/* Points analysis box embedded inside Truco panel */}
          <div className="bg-white/80 border border-[#CBDFF2] rounded-xl p-3 space-y-2">
            <h4 className="text-[9.5px] uppercase tracking-wider font-extrabold text-[#475569] border-b border-[#CBDFF2]/40 pb-1 flex justify-between">
              <span>Porotos en juego</span>
              <span className="font-mono text-stone-400 text-[8.5px]">Truco</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <div>
                <span className="block font-bold text-slate-500 text-[8.5px] uppercase leading-none mb-1">Si se dice "Quiero":</span>
                <span className="font-serif font-extrabold text-sky-800 leading-snug block">
                  {currentTrucoNode.pointsInPlay}
                </span>
              </div>
              <div className="border-l border-stone-150 pl-2">
                <span className="block font-bold text-slate-500 text-[8.5px] uppercase leading-none mb-1">Si se dice "No quiero":</span>
                <span className="text-stone-750 font-serif font-semibold leading-snug block">
                  {currentTrucoNode.pointsOnForfeit}
                </span>
              </div>
            </div>

            {/* Vale 4 alert */}
            {trucoStateKey.includes('vale4') && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-2.5 text-orange-950 flex items-start gap-1.5 mt-2 animate-pulse">
                <BadgeAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-orange-700" />
                <span className="text-[10px] leading-relaxed font-serif">
                  <strong>¡Duelo Máximo!</strong> El Vale 4 es el límite máximo del Truco. Quien acepte este desafío pone en jaque 4 porotos enteros de la partida.
                </span>
              </div>
            )}
          </div>
        </section>

        {/* COLUMN 2: ENVIDO 🪙 */}
        <section id="envido_pane_card" className="border border-amber-200 bg-[#FFFDF5]/40 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-5 min-h-[380px]">
          <div>
            {/* Round Metadata Banner */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <span className="bg-amber-50 border border-[#F6B426]/30 text-amber-800 text-[9.5px] px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1 select-none">
                <Flame className="w-3 h-3 text-[#F6B426]" />
                Envido (Pulseada de Tantos)
              </span>
              {envidoStateKey !== 'start' && (
                <button
                  id="flow_back_start_envido"
                  onClick={handleResetEnvido}
                  className="bg-white border border-[#CBDFF2] text-amber-850 hover:bg-[#FFFBEB] text-[9.5px] px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reiniciar Envido
                </button>
              )}
            </div>

            {/* Current title/situation */}
            <h3 className="text-sm sm:text-base font-serif font-black text-[#1E293B] mb-2 text-amber-900 flex items-center gap-1.5 border-b border-[#F6B426]/30 pb-1.5">
              <span className="text-base select-none">🪙</span> {currentEnvidoNode.title}
            </h3>
            
            {/* Narrative text prompting user choices */}
            <p id="narrative_envido" className="text-xs sm:text-sm text-[#1E293B] leading-relaxed bg-white/90 p-3 rounded-xl border border-amber-200/70 italic font-serif">
              "{currentEnvidoNode.narrative}"
            </p>

            {/* Action options buttons */}
            {currentEnvidoNode.options.length > 0 ? (
              <div className="mt-4 space-y-2">
                <span className="text-[9.5px] text-[#475569] uppercase tracking-widest font-extrabold block">Respuestas del Envido:</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentEnvidoNode.options.map((option, index) => (
                    <button
                      id={`envido_option_${option.nextStateKey}`}
                      key={index}
                      onClick={() => {
                        setEnvidoStateKey(option.nextStateKey);
                      }}
                      className="bg-white hover:bg-amber-50/50 border border-stone-200 hover:border-[#F6B426]/50 text-[#1E293B] hover:text-amber-850 text-xs text-left p-3 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between group shadow-3xs"
                    >
                      <span className="font-semibold leading-tight">{option.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-800 shrink-0 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 text-xs flex flex-col gap-1 text-center font-sans">
                <p className="font-bold">¡Esta apuesta de Envido se ha definido!</p>
                <button
                  onClick={handleResetEnvido}
                  className="mt-1.5 py-1 px-3 bg-white hover:bg-emerald-100/50 border border-emerald-350 text-emerald-800 font-extrabold text-[10px] rounded-lg self-center flex items-center gap-1 transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  Ir a otro canto de de Envido
                </button>
              </div>
            )}
          </div>

          {/* Points analysis box embedded inside Envido panel */}
          <div className="bg-white/80 border border-amber-200/50 rounded-xl p-3 space-y-2">
            <h4 className="text-[9.5px] uppercase tracking-wider font-extrabold text-[#475569] border-b border-amber-200/40 pb-1 flex justify-between">
              <span>Porotos en juego</span>
              <span className="font-mono text-stone-400 text-[8.5px]">Envido</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <div>
                <span className="block font-bold text-slate-500 text-[8.5px] uppercase leading-none mb-1">Si se dice "Quiero":</span>
                <span className="font-serif font-extrabold text-amber-700 leading-snug block">
                  {currentEnvidoNode.pointsInPlay}
                </span>
              </div>
              <div className="border-l border-stone-150 pl-2">
                <span className="block font-bold text-slate-500 text-[8.5px] uppercase leading-none mb-1">Si se dice "No quiero":</span>
                <span className="text-stone-750 font-serif font-semibold leading-snug block">
                  {currentEnvidoNode.pointsOnForfeit}
                </span>
              </div>
            </div>

            {/* Falta Alert */}
            {(envidoStateKey.includes('falta') || envidoStateKey.includes('arrugo')) && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-amber-950 flex items-start gap-1.5 mt-2">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                <span className="text-[10px] leading-relaxed font-serif">
                  <strong>La Falta:</strong> En el Envido tradicional, ganar "La Falta" otorga de manera directa los porotos necesarios para que el puntero salga (gane) el partido. ¡Es la apuesta definitiva de tantos de la ronda!
                </span>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
