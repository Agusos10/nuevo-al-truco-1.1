/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Award, Flame, Layers, BookOpen, Users, Compass, PlayCircle } from 'lucide-react';
import CardHierarchyList from './components/CardHierarchyList';
import EnvidoCalculator from './components/EnvidoCalculator';
import InteractiveGameFlow from './components/InteractiveGameFlow';
import TraditionalRulesGlossary from './components/TraditionalRulesGlossary';
import TeamCommunications from './components/TeamCommunications';
import LiveGameCompanion from './components/LiveGameCompanion';

type TabView = 'Flow' | 'Calculator' | 'TeamComm' | 'Hierarchy' | 'Glossary';
type MainMode = 'game' | 'study';

export default function App() {
  const [mainMode, setMainMode] = useState<MainMode>('game');
  const [activeTab, setActiveTab] = useState<TabView>('Hierarchy');

  return (
    <div className="min-h-screen bg-[#F3F8FC] text-[#1E293B] flex flex-col font-sans selection:bg-[#74ACDF] selection:text-white">
      {/* Decorative Top Argentine Flag Banner with Sol de Mayo */}
      <div className="h-2 w-full flex select-none">
        <div className="h-full bg-[#74ACDF] flex-1" />
        <div className="h-full bg-white w-10 flex items-center justify-center relative">
          <div className="absolute w-3 h-3 rounded-full bg-[#F6B426] animate-pulse flex items-center justify-center shadow-[0_0_8px_#F6B426]" />
        </div>
        <div className="h-full bg-[#74ACDF] flex-1" />
      </div>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 sm:py-9 flex flex-col gap-6">
        
        {/* Aesthetic Page Header */}
        <header id="app_header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4.5 border-b border-[#CBDFF2]">
          <div className="flex items-center gap-3">
            {/* Visual Logo Emblem - Added flag gold border */}
            <div className="w-12 h-12 bg-[#74ACDF] rounded-xl flex items-center justify-center font-display font-black text-2xl text-white shadow-sm transform rotate-2 select-none border-[1px] border-[#F6B426]">
              ⚔️
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[#74ACDF]">
                Asistente de Truco
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] font-serif italic font-medium">
                Tu compañero criollo y táctico.
              </p>
            </div>
          </div>
        </header>

        {/* MODE CONTROLLER (Division clearly into Modo Juego vs Modo Estudio) */}
        <div className="grid grid-cols-2 bg-white/80 border border-[#CBDFF2] p-1.5 rounded-2xl gap-2 shadow-sm">
          <button
            id="mode_game_Companion"
            onClick={() => setMainMode('game')}
            className={`flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-extrabold transition-all duration-250 cursor-pointer select-none border-[1px] ${
              mainMode === 'game'
                ? 'bg-[#74ACDF] text-white border-[#F6B426] shadow-md font-black scale-[1.01]'
                : 'text-[#475569] hover:text-[#74ACDF] hover:bg-sky-50/50 border-transparent'
            }`}
          >
            <PlayCircle className="w-4 h-4 shrink-0" />
            <span>MODO JUEGO ⚔️</span>
          </button>

          <button
            id="mode_study_guide"
            onClick={() => setMainMode('study')}
            className={`flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-extrabold transition-all duration-250 cursor-pointer select-none border-[1px] ${
              mainMode === 'study'
                ? 'bg-[#74ACDF] text-white border-[#F6B426] shadow-md font-black scale-[1.01]'
                : 'text-[#475569] hover:text-[#74ACDF] hover:bg-sky-50/50 border-transparent'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>MODO ESTUDIO 📚</span>
          </button>
        </div>

        {/* If Modo Estudio, show inner tabs navigation */}
        {mainMode === 'study' && (
          <nav id="navigation_menu" className="grid grid-cols-2 sm:flex bg-white/70 border border-[#CBDFF2] p-1.5 rounded-xl gap-1.5 shadow-xs overflow-x-auto">
            <button
              id="nav_item_hierarchy"
              onClick={() => setActiveTab('Hierarchy')}
              className={`flex items-center justify-center sm:justify-start gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 select-none ${
                activeTab === 'Hierarchy'
                  ? 'bg-[#74ACDF]/15 text-[#74ACDF] font-extrabold border border-[#F6B426]'
                  : 'text-[#475569] hover:text-[#74ACDF] hover:bg-white/50 border border-transparent'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>Orden de Cartas y Señas</span>
            </button>

            <button
              id="nav_item_calculator"
              onClick={() => setActiveTab('Calculator')}
              className={`flex items-center justify-center sm:justify-start gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 select-none ${
                activeTab === 'Calculator'
                  ? 'bg-[#74ACDF]/15 text-[#74ACDF] font-extrabold border border-[#F6B426]'
                  : 'text-[#475569] hover:text-[#74ACDF] hover:bg-white/50 border border-transparent'
              }`}
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>Calculadora de Envido</span>
            </button>

            <button
              id="nav_item_flow"
              onClick={() => setActiveTab('Flow')}
              className={`flex items-center justify-center sm:justify-start gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 select-none ${
                activeTab === 'Flow'
                  ? 'bg-[#74ACDF]/15 text-[#74ACDF] font-extrabold border border-[#F6B426]'
                  : 'text-[#475569] hover:text-[#74ACDF] hover:bg-white/50 border border-transparent'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Cantos</span>
            </button>

            <button
              id="nav_item_teamcomm"
              onClick={() => setActiveTab('TeamComm')}
              className={`flex items-center justify-center sm:justify-start gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 select-none ${
                activeTab === 'TeamComm'
                  ? 'bg-[#74ACDF]/15 text-[#74ACDF] font-extrabold border border-[#F6B426]'
                  : 'text-[#475569] hover:text-[#74ACDF] hover:bg-white/50 border border-transparent'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Códigos de Equipo (4 y 6)</span>
            </button>

            <button
              id="nav_item_glossary"
              onClick={() => setActiveTab('Glossary')}
              className={`flex items-center justify-center sm:justify-start gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 select-none ${
                activeTab === 'Glossary'
                  ? 'bg-[#74ACDF]/15 text-[#74ACDF] font-extrabold border border-[#F6B426]'
                  : 'text-[#475569] hover:text-[#74ACDF] hover:bg-white/50 border border-transparent'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Glosario y Reglas de Mazo</span>
            </button>
          </nav>
        )}

        {/* Dynamic Inner Tab View */}
        <main id="view_container" className="flex-1">
          {mainMode === 'game' ? (
            <LiveGameCompanion />
          ) : (
            <>
              {activeTab === 'Hierarchy' && <CardHierarchyList />}
              {activeTab === 'Calculator' && <EnvidoCalculator />}
              {activeTab === 'Flow' && <InteractiveGameFlow />}
              {activeTab === 'TeamComm' && <TeamCommunications />}
              {activeTab === 'Glossary' && <TraditionalRulesGlossary />}
            </>
          )}
        </main>

        {/* Informative Argentine Card Playing Traditional Footer */}
        <footer id="app_footer" className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-5 border-t border-[#CBDFF2] text-xs text-[#475569]">
          <div className="flex items-center gap-2 text-center sm:text-left leading-normal">
            <span>🇦🇷</span>
            <span>
              <strong>Asistente de Truco Criollo</strong>. Diseñado según el reglamento tradicional argentino. Sabiduría de "El Viejo Truquero".
            </span>
          </div>
          <div className="flex gap-4 shrink-0 font-medium">
            <span className="font-mono text-[10.5px]">
              V2.0 - Sin IA-Offline Soberano 🧉
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
