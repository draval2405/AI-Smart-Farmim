import { Language } from "../types";
import { translations } from "../translations";
import { Sprout, Globe } from "lucide-react";

interface HeaderProps {
  currentLang: Language;
  onLangChange: (lang: Language) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({ currentLang, onLangChange, activeTab, setActiveTab }: HeaderProps) {
  const t = translations[currentLang];

  const menuItems = [
    { id: "home", label: t.home },
    { id: "disease", label: t.disease },
    { id: "fertilizer", label: t.fertilizer },
    { id: "soil", label: t.soil },
    { id: "voice", label: t.voice },
  ];

  return (
    <header className="bg-emerald-800 text-white shadow-xl sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Logo and Title */}
        <div 
          onClick={() => setActiveTab("home")}
          className="flex items-center gap-3 cursor-pointer group"
          id="brand-logo"
        >
          <div className="bg-emerald-600 p-2 rounded-xl text-white group-hover:scale-110 transition-transform duration-300 shadow-md">
            <Sprout className="w-6 h-6 md:w-8 md:h-8" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-sans font-bold tracking-tight text-white flex items-center gap-1">
              {t.title}
            </h1>
            <p className="text-[10px] md:text-xs text-emerald-200 mt-0.5 line-clamp-1 max-w-lg font-sans">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Global Language Selector Panel */}
        <div className="flex items-center gap-2 bg-emerald-900/60 p-1.5 rounded-xl border border-emerald-700 shadow-inner">
          <Globe className="w-4 h-4 text-emerald-300 ml-1.5" />
          <button
            onClick={() => onLangChange("en")}
            className={`px-3 py-1 text-xs md:text-sm font-semibold rounded-lg transition-all duration-200 ${
              currentLang === "en" ? "bg-white text-emerald-900 shadow-md scale-105" : "text-emerald-100 hover:bg-emerald-800"
            }`}
            id="lang-btn-en"
          >
            English
          </button>
          <button
            onClick={() => onLangChange("hi")}
            className={`px-3 py-1 text-xs md:text-sm font-semibold rounded-lg transition-all duration-200 ${
              currentLang === "hi" ? "bg-white text-emerald-900 shadow-md scale-105" : "text-emerald-100 hover:bg-emerald-800"
            }`}
            id="lang-btn-hi"
          >
            हिंदी
          </button>
          <button
            onClick={() => onLangChange("gu")}
            className={`px-3 py-1 text-xs md:text-sm font-semibold rounded-lg transition-all duration-200 ${
              currentLang === "gu" ? "bg-white text-emerald-900 shadow-md scale-105" : "text-emerald-100 hover:bg-emerald-800"
            }`}
            id="lang-btn-gu"
          >
            ગુજરાતી
          </button>
        </div>
      </div>

      {/* Navigation Links (Farmer Mobile Friendly - Scrollable Row on small screen) */}
      <nav className="bg-emerald-900 border-t border-emerald-800/60 overflow-x-auto scrollbar-none shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex space-x-1 md:space-x-4 min-w-max">
          {menuItems.map((item) => {
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-3 px-4 font-sans text-xs md:text-sm font-medium transition-all duration-200 border-b-2 relative ${
                  isSelected
                    ? "text-white border-white scale-102 bg-emerald-800/40"
                    : "text-emerald-200 border-transparent hover:text-white hover:bg-emerald-800/20"
                }`}
                id={`nav-${item.id}`}
              >
                {item.label}
                {isSelected && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-300 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
