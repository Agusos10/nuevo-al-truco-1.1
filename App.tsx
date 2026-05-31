/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, MessageSquareCode, Award, Flame, Layers, BookOpen, ExternalLink, HelpCircle, Users } from 'lucide-react';
import CardHierarchyList from './components/CardHierarchyList';
import EnvidoCalculator from './components/EnvidoCalculator';
import InteractiveGameFlow from './components/InteractiveGameFlow';
import TraditionalRulesGlossary from './components/TraditionalRulesGlossary';
import AiTrucoCoach from './components/AiTrucoCoach';
import TeamCommunications from './components/TeamCommunications';

type TabView = 'Flow' | 'Calculator' | 'TeamComm' | 'Hierarchy' | 'Coach' | 'Glossary';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabView>('Flow');

  return (
    <div className="min-h-screen bg-[#f5f5f0] text-[#424231] flex flex-col font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Decorative Top Natural Olive Banner */}
      <div className="h-1 bg-[#5A5A40] w-full" />

      {/* Main Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-9 flex flex-col gap-6">
        
        {/* Aesthetic Page Header */}
        <header id="app_header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4.5 border-b border-[#d4d4c9]">
          <div className="flex items-center gap-3">
            {/* Visual Logo Emblem */}
            <div className="w-12 h-12 bg-[#5A5A40] rounded-xl flex items-center justify-center font-display font-black text-2xl text-white shadow-sm transform rotate-2 select-none">
              ⚔️
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[#5A5A40]">
                Asistente de Truco
              </h1>
              <p className="text-xs sm:text-sm text-[#8a8a75] font-serif italic">
                Tu compañero criollo y táctico de bolsillo, diseñado para aprender y consultar mientras jugás.
              </p>
            </div>
          </div>

          {/* Quick Stats overview badge */}
          <div className="flex gap-2 shrink-0">
            <span className="text-[10px] sm:text-xs font-semibold bg-[#edece3] border border-[#d4d4c9] text-[#5A5A40] px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm font-sans leading-none select-none">
              ⚔️ REGLAS COMPLETAS
            </span>
          </div>
        </header>

        {/* Global Navigation Tabs Section (Optimized for Natural Tones look) */}
        <nav id="navigation_menu" className="grid grid-cols-2 sm:flex bg-white/70 border border-[#d4d4c9] p-1.5 rounded-2xl gap-1.5 shadow-sm overflow-x-auto">
          <button
            id="nav_item_flow"
            onClick={() => setActiveTab('Flow')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'Flow'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Árbol de Cantos</span>
          </button>

          <button
            id="nav_item_calculator"
            onClick={() => setActiveTab('Calculator')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'Calculator'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span>Calculadora Envido</span>
          </button>

          <button
            id="nav_item_teamcomm"
            onClick={() => setActiveTab('TeamComm')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'TeamComm'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Códigos de Equipo (4 y 6)</span>
          </button>

          <button
            id="nav_item_hierarchy"
            onClick={() => setActiveTab('Hierarchy')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'Hierarchy'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Orden y Señas</span>
          </button>
 
          <button
            id="nav_item_glossary"
            onClick={() => setActiveTab('Glossary')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'Glossary'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Códigos y Mazo</span>
          </button>

          <button
            id="nav_item_coach"
            onClick={() => setActiveTab('Coach')}
            className={`flex items-center justify-center sm:justify-start gap-1.5 py-2.5 px-3 sm:px-4.5 rounded-xl text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 select-none ${
              activeTab === 'Coach'
                ? 'bg-[#5A5A40] text-white shadow-sm font-bold scale-[1.01]'
                : 'text-[#8a8a75] hover:text-[#5A5A40] hover:bg-white/50'
            }`}
          >
            <MessageSquareCode className="w-4 h-4 shrink-0" />
            <span>Entrenador de IA</span>
            <span className={`text-[8.5px] px-1 rounded ml-1 uppercase tracking-wide leading-none font-mono ${
              activeTab === 'Coach' ? 'bg-white text-[#5A5A40] font-bold' : 'bg-[#edece3] text-[#5A5A40] border border-[#d4d4c9]'
            }`}>
              IA
            </span>
          </button>
        </nav>

        {/* Dynamic Inner Tab View */}
        <main id="view_container" className="flex-1">
          {activeTab === 'Flow' && <InteractiveGameFlow />}
          {activeTab === 'Calculator' && <EnvidoCalculator />}
          {activeTab === 'TeamComm' && <TeamCommunications />}
          {activeTab === 'Hierarchy' && <CardHierarchyList />}
          {activeTab === 'Coach' && <AiTrucoCoach />}
          {activeTab === 'Glossary' && <TraditionalRulesGlossary />}
        </main>

        {/* Informative Argentine Card Playing Traditional Footer */}
        <footer id="app_footer" className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-5 border-t border-[#d4d4c9] text-xs text-[#8a8a75]">
          <div className="flex items-center gap-2 text-center sm:text-left leading-normal">
            <span>⚔️</span>
            <span>
              <strong>Asistente de Truco</strong>. Diseñado según el flujo del reglamento argentino tradicional de naipes españoles.
            </span>
          </div>
          <div className="flex gap-4 shrink-0">
            <span className="font-mono font-medium text-[10.5px]">
              V1.4 - Criollo Tradicional
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
