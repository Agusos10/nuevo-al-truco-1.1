/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Card {
  number: number;
  suit: 'Espada' | 'Basto' | 'Oro' | 'Copa';
  name: string;
  power: number; // Smaller value means stronger card (1 is the strongest: 1 de Espada)
  seña: string;
  type: 'especial' | 'normal' | 'figura' | 'falso';
}

export interface RuleNode {
  title: string;
  points?: number;
  description: string;
  responses?: {
    action: string;
    targetPoints: string;
    subsequent?: string[];
  }[];
}

// Complete deck with Truco power ranking and gestures (señas) from the mind map
export const TRUCO_DECK: Card[] = [
  // 1. Unos
  { number: 1, suit: 'Espada', name: '1 de Espada - Ancho de Espada', power: 1, seña: 'Levantar ambas cejas', type: 'especial' },
  { number: 1, suit: 'Basto', name: '1 de Basto - Ancho de Basto', power: 2, seña: 'Guiñar un ojo', type: 'especial' },
  // 2. Sietes bravos
  { number: 7, suit: 'Espada', name: '7 de Espada', power: 3, seña: 'Sonrisita para un solo lado', type: 'especial' },
  { number: 7, suit: 'Oro', name: '7 de Oro', power: 4, seña: 'Sonrisita para un solo lado', type: 'especial' },
  // 3. Treses
  { number: 3, suit: 'Espada', name: '3 de Espada', power: 5, seña: 'Morder el labio de abajo', type: 'normal' },
  { number: 3, suit: 'Basto', name: '3 de Basto', power: 5, seña: 'Morder el labio de abajo', type: 'normal' },
  { number: 3, suit: 'Oro', name: '3 de Oro', power: 5, seña: 'Morder el labio de abajo', type: 'normal' },
  { number: 3, suit: 'Copa', name: '3 de Copa', power: 5, seña: 'Morder el labio de abajo', type: 'normal' },
  // 4. Doses
  { number: 2, suit: 'Espada', name: '2 de Espada', power: 6, seña: 'Labios en forma de beso o puchero', type: 'normal' },
  { number: 2, suit: 'Basto', name: '2 de Basto', power: 6, seña: 'Labios en forma de beso o puchero', type: 'normal' },
  { number: 2, suit: 'Oro', name: '2 de Oro', power: 6, seña: 'Labios en forma de beso o puchero', type: 'normal' },
  { number: 2, suit: 'Copa', name: '2 de Copa', power: 6, seña: 'Labios en forma de beso o puchero', type: 'normal' },
  // 5. Unos falsos
  { number: 1, suit: 'Copa', name: '1 de Copa - Ancho Falso', power: 7, seña: 'Abrir la boca', type: 'falso' },
  { number: 1, suit: 'Oro', name: '1 de Oro - Ancho Falso', power: 7, seña: 'Abrir la boca', type: 'falso' },
  // 6. Doces (Reyes)
  { number: 12, suit: 'Espada', name: '12 de Espada', power: 8, seña: 'Mano al hombro', type: 'figura' },
  { number: 12, suit: 'Basto', name: '12 de Basto', power: 8, seña: 'Mano al hombro', type: 'figura' },
  { number: 12, suit: 'Oro', name: '12 de Oro', power: 8, seña: 'Mano al hombro', type: 'figura' },
  { number: 12, suit: 'Copa', name: '12 de Copa', power: 8, seña: 'Mano al hombro', type: 'figura' },
  // 7. Onces (Caballos)
  { number: 11, suit: 'Espada', name: '11 de Espada', power: 9, seña: 'Mano al codo', type: 'figura' },
  { number: 11, suit: 'Basto', name: '11 de Basto', power: 9, seña: 'Mano al codo', type: 'figura' },
  { number: 11, suit: 'Oro', name: '11 de Oro', power: 9, seña: 'Mano al codo', type: 'figura' },
  { number: 11, suit: 'Copa', name: '11 de Copa', power: 9, seña: 'Mano al codo', type: 'figura' },
  // 8. Dieces (Sotas)
  { number: 10, suit: 'Espada', name: '10 de Espada', power: 10, seña: 'Mano a la muñeca', type: 'figura' },
  { number: 10, suit: 'Basto', name: '10 de Basto', power: 10, seña: 'Mano a la muñeca', type: 'figura' },
  { number: 10, suit: 'Oro', name: '10 de Oro', power: 10, seña: 'Mano a la muñeca', type: 'figura' },
  { number: 10, suit: 'Copa', name: '10 de Copa', power: 10, seña: 'Mano a la muñeca', type: 'figura' },
  // 9. Sietes falsos
  { number: 7, suit: 'Copa', name: '7 de Copa - Siete Falso', power: 11, seña: '', type: 'falso' },
  { number: 7, suit: 'Basto', name: '7 de Basto - Siete Falso', power: 11, seña: '', type: 'falso' },
  // 10. Seises
  { number: 6, suit: 'Espada', name: '6 de Espada', power: 12, seña: '', type: 'normal' },
  { number: 6, suit: 'Basto', name: '6 de Basto', power: 12, seña: '', type: 'normal' },
  { number: 6, suit: 'Oro', name: '6 de Oro', power: 12, seña: '', type: 'normal' },
  { number: 6, suit: 'Copa', name: '6 de Copa', power: 12, seña: '', type: 'normal' },
  // 11. Cincos
  { number: 5, suit: 'Espada', name: '5 de Espada', power: 13, seña: '', type: 'normal' },
  { number: 5, suit: 'Basto', name: '5 de Basto', power: 13, seña: '', type: 'normal' },
  { number: 5, suit: 'Oro', name: '5 de Oro', power: 13, seña: '', type: 'normal' },
  { number: 5, suit: 'Copa', name: '5 de Copa', power: 13, seña: '', type: 'normal' },
  // 12. Cuatros
  { number: 4, suit: 'Espada', name: '4 de Espada', power: 14, seña: '', type: 'normal' },
  { number: 4, suit: 'Basto', name: '4 de Basto', power: 14, seña: '', type: 'normal' },
  { number: 4, suit: 'Oro', name: '4 de Oro', power: 14, seña: '', type: 'normal' },
  { number: 4, suit: 'Copa', name: '4 de Copa', power: 14, seña: '', type: 'normal' },
];

// Slang and terms glossary from "Códigos" node
export const TRUCO_GLOSSARY = [
  { term: 'La Mentira', meaning: 'Mentir cantando "Envido" con pocos puntos para asustar al rival.' },
  { term: 'El Rabón', meaning: 'No cantar Envido e ir directo a cantar "Truco" (se pasa de largo el envido).' },
  { term: 'Las Negras', meaning: 'Término coloquial para referirse a las figuras: los 10, 11 y 12.' },
  { term: 'Las Perdedoras', meaning: 'Tener 29 puntos en el Envido. Históricamente considerada una puntuación engañosa porque suele perder contra manos de 30 o más.' },
  { term: 'Las Viejas', meaning: 'Tener 27 puntos de Envido (usualmente un 7 y una figura del mismo palo).' },
  { term: 'La Parda', meaning: 'Empate de cartas del mismo nivel táctico de poder durante una de las tres manos del Truco. Altera las reglas de victoria de la ronda.' },
];

// Dealer and Deck rules from "Mazo" node
export const MAZO_RULES = [
  { title: 'La Mano', text: 'El jugador sentado más cerca a la derecha del que reparte (del mazo). Juega primero en cada mano de la ronda. En caso de empatar el Envido con un rival, la Mano gana por prioridad.' },
  { title: 'El Pie', text: 'El jugador sentado más alejado a la derecha del que reparte (juega último). En partidas grupales (de 4 o 6 personas), es el encargado de dirigir y coordinar la estrategia del equipo.' },
  { title: 'El Mazo', text: 'Se coloca siempre a la derecha del jugador que reparte (el dador).' },
  { title: 'El Reparto', text: 'El dador debe empezar a repartir las cartas una a una por el jugador sentado inmediatamente a su derecha e ir girando en sentido antihorario.' },
  { title: 'La Parda de Baza', text: 'Si en la primera mano se empata (parda), quien gane la segunda mano gana el truco. Si la primera mano tuvo ganador pero la segunda es parda, gana quien ganó la primera baza. Si tres manos terminan en parda, se premia a "La Mano" por prioridad de asiento.' },
];

/**
 * Calculates the Envido score for a hand of two or three cards.
 */
export function calculateEnvido(cards: Card[]): { score: number; explanation: string; cardsInvolved: Card[] } {
  if (cards.length === 2) {
    const c0 = cards[0];
    const c1 = cards[1];
    const getEnvidoValue = (c: Card) => (c.number >= 10 ? 0 : c.number);
    const val0 = getEnvidoValue(c0);
    const val1 = getEnvidoValue(c1);

    if (c0.suit === c1.suit) {
      const score = 20 + val0 + val1;
      return {
        score,
        explanation: `Dos de su misma pinta ${c0.suit} (${c0.number} y ${c1.number}). Suma 20 de base + ${val0} + ${val1} = ${score} puntos para el Envido.`,
        cardsInvolved: [c0, c1]
      };
    } else {
      const highest = val0 >= val1 ? c0 : c1;
      const highestVal = getEnvidoValue(highest);
      return {
        score: highestVal,
        explanation: `Palo diferente (${c0.suit} y ${c1.suit}). Cuenta solo la carta más alta: ${highest.number} de ${highest.suit} que vale ${highestVal} puntos para el Envido.`,
        cardsInvolved: [highest]
      };
    }
  }

  if (cards.length !== 3) {
    return { score: 0, explanation: 'Se necesitan exactamente 2 o 3 cartas para efectuar el cálculo.', cardsInvolved: [] };
  }

  // Group cards by suit
  const groupedBySuit: { [key: string]: Card[] } = {};
  cards.forEach(card => {
    if (!groupedBySuit[card.suit]) {
      groupedBySuit[card.suit] = [];
    }
    groupedBySuit[card.suit].push(card);
  });

  let bestScore = 0;
  let explanation = '';
  let cardsInvolved: Card[] = [];

  // Check for 3 cards of the same suit ("Flor" is not always played, but under standard Envido we look at suits)
  const suits = Object.keys(groupedBySuit);
  let hasSameSuit = false;

  for (const suit of suits) {
    const suitCards = groupedBySuit[suit];
    if (suitCards.length >= 2) {
      hasSameSuit = true;
      // Get the two cards that yield the maximum envido score
      // Figures (10, 11, 12) represent 0 points. Numbers 1..7 keep their value
      const getEnvidoValue = (c: Card) => (c.number >= 10 ? 0 : c.number);

      if (suitCards.length === 3) {
        // Find best pairing out of the 3 cards of same suit
        const val0 = getEnvidoValue(suitCards[0]);
        const val1 = getEnvidoValue(suitCards[1]);
        const val2 = getEnvidoValue(suitCards[2]);

        const pair1 = 20 + val0 + val1;
        const pair2 = 20 + val1 + val2;
        const pair3 = 20 + val0 + val2;

        const max = Math.max(pair1, pair2, pair3);
        if (max > bestScore) {
          bestScore = max;
          if (max === pair1) {
            cardsInvolved = [suitCards[0], suitCards[1]];
          } else if (max === pair2) {
            cardsInvolved = [suitCards[1], suitCards[2]];
          } else {
            cardsInvolved = [suitCards[0], suitCards[2]];
          }
          explanation = `Tres de ${suit} (${suitCards.map(c => c.number).join(', ')}). El mejor par es ${cardsInvolved[0].number} y ${cardsInvolved[1].number}, sumando 20 + ${getEnvidoValue(cardsInvolved[0])} + ${getEnvidoValue(cardsInvolved[1])} = ${bestScore}.`;
        }
      } else {
        // Exactly 2 of same suit
        const val0 = getEnvidoValue(suitCards[0]);
        const val1 = getEnvidoValue(suitCards[1]);
        const score = 20 + val0 + val1;
        if (score > bestScore) {
          bestScore = score;
          cardsInvolved = [suitCards[0], suitCards[1]];
          explanation = `Dos de ${suit} (${suitCards[0].number} y ${suitCards[1].number}). Suma 20 de base + ${val0} + ${val1} = ${bestScore} puntos.`;
        }
      }
    }
  }

  // If no 2 cards are of the same suit, the score is the value of the highest single card (figures worth 0)
  if (!hasSameSuit) {
    const getSingleValue = (c: Card) => (c.number >= 10 ? 0 : c.number);
    let highestCard = cards[0];
    let highestVal = getSingleValue(cards[0]);

    for (let i = 1; i < cards.length; i++) {
      const val = getSingleValue(cards[i]);
      if (val > highestVal) {
        highestVal = val;
        highestCard = cards[i];
      }
    }

    bestScore = highestVal;
    cardsInvolved = [highestCard];
    explanation = `Ninguna carta es del mismo palo. Cuenta solo la carta más alta: ${highestCard.number} de ${highestCard.suit} que vale ${highestVal} puntos para el Envido.`;
  }

  return { score: bestScore, explanation, cardsInvolved };
}
