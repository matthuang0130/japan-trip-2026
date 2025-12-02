import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Camera, Coffee, ShoppingBag, Train, CheckCircle, ChevronDown, ChevronUp, Star, Heart, ArrowRight, Menu, X, Plane, Bed, Utensils, Mountain, Edit2, Plus, Trash2, Save, XCircle, ArrowUp, ArrowDown, Users, Cloud, PieChart, Wallet, Map, Smartphone, Type, Receipt, Image as ImageIcon, Settings, PenTool, Share2, Copy } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, onSnapshot, setDoc, collection } from "firebase/firestore";

// --- Firebase Setup (已填入您的設定) ---
const firebaseConfig = {
  apiKey: "AIzaSyD1YMYBnvRlRTzO5h2LD2y2_lDpAwRZeWs",
  authDomain: "my-trip-2026-d7524.firebaseapp.com",
  projectId: "my-trip-2026-d7524",
  storageBucket: "my-trip-2026-d7524.firebasestorage.app",
  messagingSenderId: "329823869662",
  appId: "1:329823869662:web:6629801b7ce135a421404f",
  measurementId: "G-0HP8M37GEC"
};

// Initialize Firebase with check to prevent hot-reload errors
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (e) {
  // Ignore if already initialized
}
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "my-awesome-trip-2026"; 

// --- Components & Styles ---

const Sticker = ({ text, color = "bg-yellow-400", rotate = "rotate-3", className = "" }) => (
  <div className={`absolute ${color} text-black font-bold border-2 border-black px-3 py-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform ${rotate} z-10 ${className}`}>
    {text}
  </div>
);

// Helper to get icon based on type
const getTypeIcon = (type) => {
  switch (type) {
    case 'transport': return <Train size={16} />;
    case 'hotel': return <Bed size={16} />;
    case 'food': return <Utensils size={16} />;
    case 'sight': return <Camera size={16} />;
    default: return <Star size={16} />;
  }
};

const BudgetBreakdown = ({ items }) => {
  const categories = {
    transport: { label: 'Transport', color: 'bg-blue-500', icon: Train },
    hotel: { label: 'Hotel', color: 'bg-purple-500', icon: Bed },
    food: { label: 'Food', color: 'bg-orange-500', icon: Utensils },
    sight: { label: 'Sightseeing', color: 'bg-green-500', icon: Camera },
    other: { label: 'Other', color: 'bg-gray-500', icon: ShoppingBag },
  };

  const totals = items.reduce((acc, item) => {
    const type = categories[item.type] ? item.type : 'other';
    // Estimated
    acc[type] = (acc[type] || 0) + (item.cost || 0);
    acc.total = (acc.total || 0) + (item.cost || 0);
    // Actual
    acc.actualTotal = (acc.actualTotal || 0) + (item.actualCost || 0);
    return acc;
  }, { total: 0, actualTotal: 0 });

  const diff = totals.total - totals.actualTotal;
  const isOverBudget = diff < 0;

  return (
    <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
      <div className="absolute -top-3 left-4 bg-black text-white px-2 py-0.5 text-xs font-bold transform -rotate-1 flex items-center gap-1">
        <Wallet size={12} /> BUDGET ANALYSIS
      </div>
      
      <div className="mt-2 mb-4 flex justify-between items-end border-b-2 border-dashed border-gray-200 pb-4">
        <div>
          <div className="text-xs text-gray-500 font-bold mb-1">ESTIMATED (預算)</div>
          <div className="text-2xl font-black italic tracking-tighter text-gray-400">¥{totals.total.toLocaleString()}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500 font-bold mb-1">ACTUAL (實際)</div>
          <div className={`text-3xl font-black italic tracking-tighter ${isOverBudget ? 'text-red-500' : 'text-black'}`}>
            ¥{totals.actualTotal.toLocaleString()}
          </div>
        </div>
      </div>
      
      {/* Budget Balance Indicator */}
      <div className="mb-6 bg-gray-100 p-2 rounded border border-gray-200 flex justify-between items-center">
         <span className="text-xs font-bold">BALANCE:</span>
         <span className={`text-sm font-black font-mono ${isOverBudget ? 'text-red-500' : 'text-green-600'}`}>
           {isOverBudget ? '-' : '+'}¥{Math.abs(diff).toLocaleString()}
         </span>
      </div>

      <div className="space-y-3">
        {Object.entries(categories).map(([key, config]) => {
          const amount = totals[key] || 0;
          const percent = totals.total > 0 ? (amount / totals.total) * 100 : 0;
          if (amount === 0) return null;

          return (
            <div key={key}>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="flex items-center gap-1">
                  <config.icon size={12} /> {config.label}
                </span>
                <span className="text-gray-500">Est. ¥{amount.toLocaleString()} ({Math.round(percent)}%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2 border border-black rounded-full overflow-hidden">
                <div 
                  className={`h-full ${config.color}`} 
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Map Modal ---
const MapModal = ({ isOpen, location, onClose }) => {
  if (!isOpen || !location) return null;

  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_#fff] w-full max-w-lg h-[60vh] flex flex-col relative">
        <div className="bg-black text-white p-3 flex justify-between items-center sticky top-0 z-10">
          <h3 className="font-bold tracking-wider flex items-center gap-2 uppercase truncate max-w-[200px]">
            <MapPin size={16}/> {location}
          </h3>
          <button onClick={onClose} className="hover:bg-gray-800 p-1 rounded"><X size={20} /></button>
        </div>
        <div className="flex-1 bg-gray-100 relative">
          <iframe 
            title="Map"
            width="100%" 
            height="100%" 
            frameBorder="0" 
            scrolling="no" 
            marginHeight="0" 
            marginWidth="0" 
            src={mapUrl}
            className="w-full h-full"
          ></iframe>
          <div className="absolute bottom-2 right-2">
             <a 
               href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} 
               target="_blank" 
               rel="noreferrer"
               className="bg-white border border-black px-2 py-1 text-xs font-bold shadow-md hover:bg-gray-50 flex items-center gap-1"
             >
               Open in Google Maps <ArrowRight size={10}/>
             </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Generic Text Edit Modal ---
const TextEditModal = ({ isOpen, label, currentValue, onClose, onSave }) => {
  const [value, setValue] = useState(currentValue || '');

  useEffect(() => {
    setValue(currentValue || '');
  }, [currentValue, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_#fff] w-full max-w-sm flex flex-col">
        <div className="bg-black text-white p-3 flex justify-between items-center">
          <h3 className="font-bold tracking-wider flex items-center gap-2"><PenTool size={16}/> EDIT TEXT</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1 uppercase">{label || 'TEXT CONTENT'}</label>
            <textarea 
              value={value} 
              onChange={(e) => setValue(e.target.value)}
              className="w-full h-32 border-2 border-black p-2 font-bold text-lg focus:outline-none focus:bg-yellow-50"
              autoFocus
            />
            <p className="text-[10px] text-gray-400 mt-1">
               {label === 'Tips Content (One per line)' 
                 ? 'Each line will be displayed as a separate bullet point.'
                 : (label === 'Bottom Title' || label === 'Issue Tag' ? 'Tip: Use {days} to automatically insert trip duration.' : 'Supports multiple lines.')}
            </p>
          </div>
          <button 
            onClick={() => onSave(value)}
            className="w-full px-4 py-3 bg-black text-white font-bold hover:bg-gray-800 flex items-center justify-center gap-2"
          >
            <Save size={16} /> SAVE CHANGE
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Title Edit Modal (Wrapper for Day Titles) ---
const TitleModal = ({ isOpen, day, currentTitle, onClose, onSave }) => {
  return (
    <TextEditModal 
      isOpen={isOpen}
      label={`DAY ${day} TITLE`}
      currentValue={currentTitle}
      onClose={onClose}
      onSave={(val) => onSave(day, val)}
    />
  );
};

// --- Cover Image Edit Modal ---
const CoverModal = ({ isOpen, day, currentCover, onClose, onSave }) => {
  const [coverUrl, setCoverUrl] = useState(currentCover || '');

  useEffect(() => {
    setCoverUrl(currentCover || '');
  }, [currentCover, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_#fff] w-full max-w-sm flex flex-col">
        <div className="bg-black text-white p-3 flex justify-between items-center">
          <h3 className="font-bold tracking-wider flex items-center gap-2"><ImageIcon size={16}/> DAY {day} COVER</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">IMAGE URL</label>
            <input 
              value={coverUrl} 
              onChange={(e) => setCoverUrl(e.target.value)}
              className="w-full border-2 border-black p-2 focus:outline-none text-xs text-gray-600"
              placeholder="https://..."
              autoFocus
            />
            <p className="text-[10px] text-gray-400 mt-1">Paste an image URL to set as background.</p>
          </div>
          {coverUrl && (
            <div className="h-32 w-full border border-gray-300 overflow-hidden relative">
               <img src={coverUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
               <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs -z-10">Preview</div>
            </div>
          )}
          <div className="flex gap-2">
             <button 
              onClick={() => onSave(day, '')}
              className="px-4 py-3 border-2 border-black text-red-600 font-bold hover:bg-red-50 flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> CLEAR
            </button>
            <button 
              onClick={() => onSave(day, coverUrl)}
              className="flex-1 px-4 py-3 bg-black text-white font-bold hover:bg-gray-800 flex items-center justify-center gap-2"
            >
              <Save size={16} /> SAVE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Trip Settings Modal ---
const TripSettingsModal = ({ isOpen, currentSettings, onClose, onSave, onExport, onImport }) => {
  const [settings, setSettings] = useState(currentSettings);
  const [importData, setImportData] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exportString, setExportString] = useState("");

  useEffect(() => {
    setSettings(currentSettings);
  }, [currentSettings, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: name === 'totalDays' ? parseInt(value) || 1 : value
    }));
  };

  const handleCopyExport = () => {
      navigator.clipboard.writeText(exportString)
        .then(() => alert("行程資料已複製！"))
        .catch(() => {
            // Fallback: user manually copy
            alert("自動複製失敗，請手動選取文字框內容複製。");
        });
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_#fff] w-full max-w-sm flex flex-col max-h-[90vh] overflow-y-auto">
        <div className="bg-black text-white p-3 flex justify-between items-center sticky top-0">
          <h3 className="font-bold tracking-wider flex items-center gap-2"><Settings size={16}/> SETTINGS</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <div className="p-4 space-y-6">
          {/* Basic Settings */}
          <div className="space-y-4">
            <h4 className="text-xs font-black bg-yellow-300 inline-block px-1">TRIP DETAILS</h4>
            <div>
              <label className="block text-xs font-bold mb-1">START DATE (出發日期)</label>
              <input 
                type="date"
                name="startDate"
                value={settings.startDate} 
                onChange={handleChange}
                className="w-full border-2 border-black p-2 font-mono font-bold focus:outline-none focus:bg-yellow-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">TOTAL DAYS (總天數)</label>
              <input 
                type="number"
                name="totalDays"
                min="1"
                max="60"
                value={settings.totalDays} 
                onChange={handleChange}
                className="w-full border-2 border-black p-2 font-mono font-bold focus:outline-none focus:bg-yellow-50"
              />
            </div>
            <button 
              onClick={() => onSave(settings)}
              className="w-full px-4 py-3 bg-black text-white font-bold hover:bg-gray-800 flex items-center justify-center gap-2"
            >
              <Save size={16} /> SAVE SETTINGS
            </button>
          </div>

          <div className="border-t-2 border-black border-dashed pt-6 space-y-4">
            <h4 className="text-xs font-black bg-blue-300 inline-block px-1">DATA MANAGEMENT</h4>
             <p className="text-[10px] text-gray-500">
               Use this to backup your trip data or transfer it to another device.
             </p>
             
             {/* Export Section */}
             {!showExport ? (
                <button 
                    onClick={() => {
                        const data = onExport(); // Get string
                        setExportString(data);
                        setShowExport(true);
                        setShowImport(false);
                    }}
                    className="w-full px-4 py-2 border-2 border-black font-bold hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                    <Copy size={16} /> EXPORT DATA (BACKUP)
                </button>
             ) : (
                <div className="space-y-2 animate-fade-in mb-4 p-2 bg-gray-50 border border-gray-200">
                    <label className="text-[10px] font-bold uppercase text-gray-500">Copy the code below:</label>
                    <textarea 
                        readOnly
                        value={exportString}
                        className="w-full h-24 border-2 border-black p-2 text-xs font-mono focus:outline-none bg-white"
                        onClick={(e) => e.target.select()}
                    />
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setShowExport(false)}
                            className="px-3 py-2 border border-black text-xs font-bold bg-white"
                        >
                            CLOSE
                        </button>
                        <button 
                            onClick={handleCopyExport}
                            className="flex-1 px-3 py-2 bg-black text-white text-xs font-bold hover:bg-gray-800"
                        >
                            COPY TO CLIPBOARD
                        </button>
                    </div>
                </div>
             )}
             
             {/* Import Section */}
             {!showImport ? (
               <button 
                  onClick={() => { setShowImport(true); setShowExport(false); }}
                  className="w-full px-4 py-2 border-2 border-black text-gray-600 font-bold hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <Cloud size={16} /> IMPORT DATA
               </button>
             ) : (
               <div className="space-y-2 animate-fade-in p-2 bg-gray-50 border border-gray-200">
                 <label className="text-[10px] font-bold uppercase text-gray-500">Paste backup code here:</label>
                 <textarea 
                   value={importData}
                   onChange={(e) => setImportData(e.target.value)}
                   placeholder="Paste your backup data here..."
                   className="w-full h-24 border-2 border-black p-2 text-xs font-mono focus:outline-none bg-white"
                 />
                 <div className="flex gap-2">
                    <button 
                      onClick={() => setShowImport(false)}
                      className="px-3 py-2 border border-black text-xs font-bold bg-white"
                    >
                      CANCEL
                    </button>
                    <button 
                      onClick={() => { onImport(importData); setImportData(""); setShowImport(false); }}
                      className="flex-1 px-3 py-2 bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                    >
                      CONFIRM IMPORT
                    </button>
                 </div>
                 <p className="text-[10px] text-red-500 font-bold">Warning: This will overwrite current trip data.</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const EditModal = ({ isOpen, item, onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState(item || {});

  useEffect(() => {
    if (item) setFormData({ ...item });
  }, [item]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'cost' || name === 'actualCost') ? parseInt(value) || 0 : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
      <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_#fff] w-full max-w-sm max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="bg-black text-white p-3 flex justify-between items-center sticky top-0 z-10">
          <h3 className="font-bold tracking-wider flex items-center gap-2"><Edit2 size={16}/> EDIT ACTIVITY</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">ACTIVITY NAME</label>
            <input 
              name="activity" 
              value={formData.activity || ''} 
              onChange={handleChange}
              className="w-full border-2 border-black p-2 font-bold focus:outline-none focus:bg-yellow-50"
              placeholder="e.g. Visit Nagoya Castle"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">TYPE</label>
              <select 
                name="type" 
                value={formData.type || 'sight'} 
                onChange={handleChange}
                className="w-full border-2 border-black p-2 bg-white focus:outline-none"
              >
                <option value="sight">Sightseeing</option>
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="hotel">Hotel</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
               <label className="block text-xs font-bold mb-1">TIME</label>
               <input 
                name="time" 
                value={formData.time || ''} 
                onChange={handleChange}
                className="w-full border-2 border-black p-2 focus:outline-none"
                placeholder="e.g. 14:00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">LOCATION</label>
            <input 
              name="location" 
              value={formData.location || ''} 
              onChange={handleChange}
              className="w-full border-2 border-black p-2 focus:outline-none"
              placeholder="Location name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-bold mb-1 text-gray-500">EST. COST (¥)</label>
                <input 
                  name="cost" 
                  type="number"
                  value={formData.cost || 0} 
                  onChange={handleChange}
                  className="w-full border-2 border-gray-300 p-2 focus:outline-none focus:border-black font-mono text-gray-600"
                />
            </div>
            <div>
                <label className="block text-xs font-bold mb-1 text-black">ACTUAL COST (¥)</label>
                <input 
                  name="actualCost" 
                  type="number"
                  value={formData.actualCost || 0} 
                  onChange={handleChange}
                  className="w-full border-2 border-black p-2 focus:outline-none font-mono font-bold bg-yellow-50"
                  placeholder="0"
                />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">DESCRIPTION</label>
            <textarea 
              name="description" 
              value={formData.description || ''} 
              onChange={handleChange}
              className="w-full border-2 border-black p-2 focus:outline-none min-h-[80px]"
              placeholder="Details about the activity..."
            />
          </div>
          
           <div>
            <label className="block text-xs font-bold mb-1">IMAGE URL (Optional)</label>
            <input 
              name="imageUrl" 
              value={formData.imageUrl || ''} 
              onChange={handleChange}
              className="w-full border-2 border-black p-2 focus:outline-none text-xs text-gray-600"
              placeholder="https://..."
            />
            <p className="text-[10px] text-gray-400 mt-1">Paste a URL to update the photo.</p>
          </div>
        </div>

        <div className="p-4 border-t-2 border-black bg-gray-50 flex gap-2">
          {formData.id && (
            <button 
              onClick={() => { onDelete(formData.id); onClose(); }}
              className="px-4 py-2 border-2 border-black text-red-600 font-bold hover:bg-red-50 flex-1 flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> DELETE
            </button>
          )}
          <button 
            onClick={() => { onSave(formData); onClose(); }}
            className="px-4 py-2 bg-black text-white font-bold hover:bg-gray-800 flex-[2] flex items-center justify-center gap-2"
          >
            <Save size={16} /> SAVE
          </button>
        </div>
      </div>
    </div>
  );
};

const DayCard = ({ day, title, location, dateStr, weekDay, activities, tags, isOpen, onClick, isEditMode, onEditItem, onAddItem, onMoveItem, onShowMap, onEditTitleClick, coverImage, onEditCoverClick }) => {
  const dailyEst = activities.reduce((sum, item) => sum + (item.cost || 0), 0);
  const dailyAct = activities.reduce((sum, item) => sum + (item.actualCost || 0), 0);
  
  // Use custom cover first, then fallback to first activity image
  const backgroundImageUrl = coverImage || activities.find(a => a.imageUrl)?.imageUrl;

  return (
    <div 
      className={`relative mb-6 border-2 border-black bg-white transition-all duration-300 overflow-hidden group/card
      ${isOpen ? 'shadow-[8px_8px_0px_0px_#000]' : 'shadow-[4px_4px_0px_0px_#ccc] hover:shadow-[4px_4px_0px_0px_#000]'}
      `}
    >
      <div className="flex cursor-pointer" onClick={onClick}>
        {/* ENHANCED DATE BLOCK */}
        <div className="bg-black text-white flex flex-col items-center justify-center p-2 w-16 shrink-0 z-10 border-r-2 border-white/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-pink-500"></div>
          <span className="text-[10px] font-bold tracking-[0.2em] opacity-80 mt-1">DAY</span>
          <span className="text-4xl font-serif font-black leading-none my-1">{day}</span>
          <span className="text-[10px] font-bold tracking-wider bg-white text-black px-1 transform -rotate-2">{weekDay}</span>
        </div>
        
        <div className="p-4 flex-1 relative overflow-hidden group">
          {/* Background image effect for closed state */}
          {!isOpen && backgroundImageUrl && (
             <div className="absolute inset-0 opacity-10 bg-cover bg-center group-hover:opacity-20 transition-opacity" style={{ backgroundImage: `url(${backgroundImageUrl})` }}></div>
          )}
          
          <div className="relative z-10 flex justify-between items-start">
            <div className="flex-1 pr-2">
              <div className="text-xs font-black text-pink-600 tracking-widest mb-1">{dateStr}</div>
              
              {/* ENHANCED TITLE TYPOGRAPHY & CLICK AREA */}
              <div 
                className={`flex items-center gap-2 mb-2 w-fit ${isEditMode ? 'cursor-pointer hover:bg-yellow-100 p-1 -ml-1 rounded border border-transparent hover:border-black border-dashed transition-all' : ''}`}
                onClick={(e) => {
                  if (isEditMode) {
                    e.stopPropagation();
                    onEditTitleClick(day, title);
                  }
                }}
              >
                <h3 className="font-black text-xl italic tracking-tight leading-none uppercase">{title}</h3>
                {isEditMode && (
                  <div className="bg-white border border-black rounded-full p-1 shadow-sm shrink-0">
                    <Edit2 size={10} className="text-black"/>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onShowMap(location); }}
                  className="flex items-center text-sm text-gray-600 font-serif italic hover:text-blue-600 hover:bg-blue-50 px-1 -ml-1 rounded transition-colors border-b border-transparent hover:border-blue-600"
                >
                  <MapPin size={12} className="mr-1" />
                  {location}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
               {isOpen ? <ChevronUp size={20} strokeWidth={3} /> : <ChevronDown size={20} strokeWidth={3} />}
            </div>
          </div>
        </div>
      </div>
      
      {/* Expanded Content */}
      <div className={`bg-[#f8f8f8] border-t-2 border-black transition-all duration-300 ${isOpen ? 'max-h-[2000px] opacity-100 p-4' : 'max-h-0 opacity-0 p-0 overflow-hidden'}`}>
        
        {/* Daily Total Cost Display - "Receipt" Style with Comparison */}
        <div className="flex justify-between items-center mb-6 bg-white border-2 border-black p-3 shadow-[2px_2px_0px_0px_#ccc] border-dashed">
           <div className="flex flex-col">
             <span className="text-[10px] font-bold text-gray-400 tracking-wider">TOTAL / DAY {day}</span>
             <div className="flex items-baseline gap-2">
                <span className="text-xs font-bold text-gray-400 line-through">Est. ¥{dailyEst.toLocaleString()}</span>
             </div>
           </div>
           <div className="flex flex-col items-end">
             <span className="text-[10px] font-bold text-gray-500">ACTUAL</span>
             <span className="text-xl font-black font-mono tracking-tighter">¥{dailyAct.toLocaleString()}</span>
           </div>
        </div>

        <div className="relative space-y-6">
          <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-gray-300 z-0"></div>
          
          {activities.map((item, idx) => (
            <div key={idx} className="relative z-10 pl-10 group">
              {/* Timeline Dot with Icon */}
              <div className={`absolute left-0 top-0 w-8 h-8 rounded-full border-2 border-black flex items-center justify-center bg-white z-20 shadow-sm
                ${item.type === 'food' ? 'bg-orange-100' : item.type === 'transport' ? 'bg-blue-100' : item.type === 'hotel' ? 'bg-purple-100' : 'bg-green-100'}`}>
                {getTypeIcon(item.type)}
              </div>
              
              {/* ENHANCED ACTIVITY CARD */}
              <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[4px_4px_0px_0px_#000] transition-shadow relative">
                {isEditMode && (
                  <div className="absolute -top-3 -right-3 flex gap-1 z-30 animate-fade-in">
                    {idx > 0 && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onMoveItem(item.id, 'up'); }}
                        className="w-8 h-8 bg-gray-200 text-black rounded-full flex items-center justify-center hover:bg-gray-300 border-2 border-white shadow-md"
                        title="Move Up"
                      >
                        <ArrowUp size={14} />
                      </button>
                    )}
                    {idx < activities.length - 1 && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onMoveItem(item.id, 'down'); }}
                        className="w-8 h-8 bg-gray-200 text-black rounded-full flex items-center justify-center hover:bg-gray-300 border-2 border-white shadow-md"
                        title="Move Down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    )}
                    <button 
                      onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                      className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center hover:bg-pink-600 border-2 border-white shadow-md"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                )}
                
                <div className="flex justify-between items-baseline mb-2 border-b border-gray-100 pb-2">
                  <span className="font-black text-lg tracking-tight leading-tight mr-2">{item.activity}</span>
                  {item.time && <span className="text-xs font-mono font-bold bg-black text-white px-2 py-0.5 transform rotate-1 shrink-0">{item.time}</span>}
                </div>

                {/* Specific Location with Map Link */}
                {item.location && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onShowMap(item.location); }}
                    className="flex items-center text-xs font-serif italic text-gray-600 mb-2 hover:text-blue-600 transition-colors group/loc"
                  >
                    <MapPin size={12} className="mr-1 group-hover/loc:scale-110 transition-transform" />
                    {item.location}
                    <ArrowRight size={10} className="ml-1 opacity-0 group-hover/loc:opacity-100 -translate-x-2 group-hover/loc:translate-x-0 transition-all"/>
                  </button>
                )}
                
                {/* Cost Comparison */}
                {(item.cost > 0 || item.actualCost > 0) && (
                  <div className="flex items-center gap-3 mb-2 text-xs font-mono">
                    {item.cost > 0 && (
                      <span className="text-gray-400 line-through">Est. ¥{item.cost.toLocaleString()}</span>
                    )}
                    {item.actualCost > 0 && (
                      <span className="font-bold bg-yellow-100 px-1 border border-black rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]">
                        Act. ¥{item.actualCost.toLocaleString()}
                      </span>
                    )}
                  </div>
                )}
                
                {item.description && (
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{item.description}</p>
                )}
                
                {item.imageUrl && (
                  <div className="mt-3 rounded border-2 border-black overflow-hidden h-32 w-full relative">
                    <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
                    <img src={item.imageUrl} alt={item.activity} className="absolute inset-0 w-full h-full object-cover relative z-10" loading="lazy" />
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add Button for Edit Mode */}
          {isEditMode && (
            <div className="pl-10 mt-4">
              <button 
                onClick={() => onAddItem(day)}
                className="w-full py-3 border-2 border-dashed border-gray-400 text-gray-500 font-bold flex items-center justify-center gap-2 hover:bg-white hover:border-black hover:text-black transition-colors"
              >
                <Plus size={16} /> ADD ACTIVITY
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-gray-300">
          {tags.map((tag, i) => (
            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold border border-black rounded-sm shadow-[2px_2px_0px_0px_#000]">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Initial Data ---
const DEFAULT_ITINERARY = [
  { id: 101, day: 1, activity: "中部國際機場 (NGO) 抵達", cost: 82800, actualCost: 0, type: "transport", location: "Chubu Centrair", time: "15:35", description: "搭乘國泰航空 CX530 抵達。開啟冬日旅程。", imageUrl: "https://images.unsplash.com/photo-1569668723429-dc67315e0000?auto=format&fit=crop&w=800&q=80" },
  { id: 102, day: 1, activity: "相鐵名古屋站櫻通口", cost: 11200, actualCost: 0, type: "hotel", location: "Sotetsu Fresa Inn", description: "位置極佳的商務飯店，距離名古屋站步行僅需 4 分鐘。" },
  { id: 103, day: 1, activity: "矢場味噌豬排", cost: 2000, actualCost: 0, type: "food", location: "Yabaton", description: "名古屋必吃靈魂美食，濃郁赤味噌醬汁。", imageUrl: "https://images.unsplash.com/photo-1606509653202-b2da7db7cc74?auto=format&fit=crop&w=800&q=80" },
  { id: 201, day: 2, activity: "前往高山 (名鐵巴士)", cost: 3100, actualCost: 0, type: "transport", location: "Takayama", time: "08:30" },
  { id: 202, day: 2, activity: "高山老街 (三町筋)", cost: 0, actualCost: 0, type: "sight", location: "Sanmachi Suji", description: "飛驒小京都。黑色木造建築在白雪中顯得格格清雅，必吃飛驒牛握壽司。", imageUrl: "https://images.unsplash.com/photo-1627282894982-14022723c346?auto=format&fit=crop&w=800&q=80" },
  { id: 203, day: 2, activity: "高山陣屋", cost: 440, actualCost: 0, type: "sight", location: "Takayama Jinya" },
  { id: 204, day: 2, activity: "味藏天國 飛驒牛燒肉", cost: 6000, actualCost: 0, type: "food", location: "Ajikura Tengoku", description: "高山必吃！JA農協直營的燒肉店，肉質鮮美，就在高山車站旁。", imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80" },
  { id: 205, day: 2, activity: "Hotel Amanek Takayama", cost: 5615, actualCost: 0, type: "hotel", location: "Hotel Amanek", description: "現代和風設計，頂樓設有景觀大浴場。" },
  { id: 301, day: 3, activity: "宮川朝市", cost: 1500, actualCost: 0, type: "food", location: "Miyagawa Morning Market", time: "08:00" },
  { id: 302, day: 3, activity: "白川鄉合掌村", cost: 2600, actualCost: 0, type: "sight", location: "Shirakawa-go", description: "世界文化遺產。冬季豪雪覆蓋的茅草屋頂，宛如童話世界。", imageUrl: "https://images.unsplash.com/photo-1545569384-63454926dc23?auto=format&fit=crop&w=800&q=80" },
  { id: 303, day: 3, activity: "Hotel Amanek Takayama (續)", cost: 5615, actualCost: 0, type: "hotel", location: "Hotel Amanek" },
  { id: 401, day: 4, activity: "新穗高高空纜車", cost: 5500, actualCost: 0, type: "sight", location: "Shinhotaka Ropeway", description: "搭乘雙層纜車直達海拔2156m，360度眺望北阿爾卑斯山脈雪壁。", imageUrl: "https://images.unsplash.com/photo-1490715367332-262744383321?auto=format&fit=crop&w=800&q=80" },
  { id: 402, day: 4, activity: "Hotel Amanek Takayama (續)", cost: 5615, actualCost: 0, type: "hotel", location: "Hotel Amanek" },
  { id: 501, day: 5, activity: "前往松本 (高速巴士)", cost: 3500, actualCost: 0, type: "transport", location: "Matsumoto", time: "07:50" },
  { id: 502, day: 5, activity: "松本城", cost: 700, actualCost: 0, type: "sight", location: "Matsumoto Castle", description: "國寶五城之一。黑色的天守閣在雪地與紅色埋橋的映襯下極具視覺張力。", imageUrl: "https://images.unsplash.com/photo-1622363189903-8c772cb3328e?auto=format&fit=crop&w=800&q=80" },
  { id: 503, day: 5, activity: "松本多美迎 (Dormy Inn)", cost: 6675, actualCost: 0, type: "hotel", location: "Dormy Inn Matsumoto" },
  { id: 601, day: 6, activity: "前往長野 (JR信濃)", cost: 2900, actualCost: 0, type: "transport", location: "Nagano", time: "09:00" },
  { id: 602, day: 6, activity: "善光寺", cost: 600, actualCost: 0, type: "sight", location: "Zenko-ji Temple", description: "長野信仰中心。推薦體驗「戒壇巡禮」，在黑暗中尋找極樂之鑰。", imageUrl: "https://images.unsplash.com/photo-1605626079967-0041d8e9770b?auto=format&fit=crop&w=800&q=80" },
  { id: 603, day: 6, activity: "相鐵長野善光寺口", cost: 7708, actualCost: 0, type: "hotel", location: "Sotetsu Fresa Inn Nagano" },
  { id: 701, day: 7, activity: "地獄谷野猿公苑", cost: 2600, actualCost: 0, type: "sight", location: "Jigokudani Monkey Park", description: "著名的「雪猴泡湯」。看著野生日本獼猴在雪中享受溫泉的模樣非常療癒。", imageUrl: "https://images.unsplash.com/photo-1516965909267-73d8ebc1c73f?auto=format&fit=crop&w=800&q=80" },
  { id: 702, day: 7, activity: "相鐵長野善光寺口 (續)", cost: 7708, actualCost: 0, type: "hotel", location: "Sotetsu Fresa Inn Nagano" },
  { id: 801, day: 8, activity: "戶隱神社 (奧社)", cost: 2500, actualCost: 0, type: "sight", location: "Togakushi Shrine", description: "能量景點。參道兩側巨大的杉並木在雪中更顯莊嚴神聖。", imageUrl: "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=800&q=80" },
  { id: 802, day: 8, activity: "返回名古屋 (JR信濃)", cost: 7300, actualCost: 0, type: "transport", location: "Nagoya Station" },
  { id: 803, day: 8, activity: "世界的山將手羽先", cost: 2500, actualCost: 0, type: "food", location: "Yamachan", description: "名古屋名物夢幻雞翅，胡椒風味十足。" },
  { id: 804, day: 8, activity: "海茵娜飯店名古屋伏見站前", cost: 5697, actualCost: 0, type: "hotel", location: "Henn na Hotel" },
  { id: 901, day: 9, activity: "名古屋城", cost: 500, actualCost: 0, type: "sight", location: "Nagoya Castle", imageUrl: "https://images.unsplash.com/photo-1624253321171-1be53e12f5f4?auto=format&fit=crop&w=800&q=80" },
  { id: 902, day: 9, activity: "大須商店街", cost: 0, actualCost: 0, type: "sight", location: "Osu Shopping District" },
  { id: 903, day: 9, activity: "海茵娜飯店名古屋伏見站前", cost: 5697, actualCost: 0, type: "hotel", location: "Henn na Hotel" },
  { id: 1001, day: 10, activity: "吉卜力公園", cost: 4700, actualCost: 0, type: "sight", location: "Ghibli Park", description: "吉卜力大倉庫與青春之丘，重現動畫經典場景。", imageUrl: "https://images.unsplash.com/photo-1518717202715-9fa9d099f58a?auto=format&fit=crop&w=800&q=80" },
  { id: 1002, day: 10, activity: "綠洲21 (Oasis 21)", cost: 0, actualCost: 0, type: "sight", location: "Oasis 21" },
  { id: 1003, day: 10, activity: "海茵娜飯店名古屋伏見站前", cost: 5697, actualCost: 0, type: "hotel", location: "Henn na Hotel" },
  { id: 1101, day: 11, activity: "名古屋市科學館", cost: 800, actualCost: 0, type: "sight", location: "Science Museum" },
  { id: 1102, day: 11, activity: "名花之里", cost: 3500, actualCost: 0, type: "sight", location: "Nabana no Sato", description: "日本最大級的冬季彩燈，光之隧道令人驚艷。", imageUrl: "https://images.unsplash.com/photo-1576487248805-cf45f6bcc67f?auto=format&fit=crop&w=800&q=80" },
  { id: 1103, day: 11, activity: "海茵娜飯店名古屋伏見站前", cost: 5697, actualCost: 0, type: "hotel", location: "Henn na Hotel" },
  { id: 1201, day: 12, activity: "Flight of Dreams", cost: 0, actualCost: 0, type: "sight", location: "Centrair", description: "波音787展示館。" },
  { id: 1202, day: 12, activity: "國泰航空 CX531 回台", cost: 0, actualCost: 0, type: "transport", location: "Departure", time: "16:35" }
];

const DEFAULT_DAY_TITLES = {
  1: "初抵名古屋",
  2: "飛驒高山懷舊",
  3: "童話白川鄉",
  4: "新穗高雲端漫步",
  5: "國寶松本城",
  6: "長野善光寺巡禮",
  7: "地獄谷雪猴泡湯",
  8: "戶隱神社與雞翅",
  9: "名古屋城與大須",
  10: "吉卜力公園大冒險",
  11: "科學館與名花之里",
  12: "夢想飛行與返程"
};

const DEFAULT_TRIP_SETTINGS = {
  startDate: '2026-02-07',
  totalDays: 12
};

const DEFAULT_COVER_TEXT = {
  titleLine1: "NAGOYA",
  titleLine2: "ALPS",
  verticalText1: "日本アルプス",
  verticalText2: "名古屋・昇龍道",
  bottomTitle: "中部昇龍道 {days}日完全攻略",
  // New key for issue label
  issueTag: "VOL.{days}\nSPECIAL ISSUE",
  seasonText: "冬",
  // Add validDateText key with default value
  validDateText: "" 
};

const checkList = [
  { id: 1, text: "護照 & 機票", checked: true },
  { id: 2, text: "Visit Japan Web 登錄", checked: true },
  { id: 4, text: "行動電源 & 轉接頭", checked: true },
  { id: 5, text: "好走的鞋 (日行萬步!)", checked: false },
  { id: 6, text: "日幣現金 (鄉下需要)", checked: false },
  { id: 7, text: "吉卜力公園門票 (需提前2個月)", checked: false },
  { id: 8, text: "eSIM / 網卡", checked: true },
];

// Note: Pass Component type, not element instance
const features = [
  { title: "SHIRAKAWA-GO", sub: "白川鄉", desc: "冬季豪雪覆蓋的茅草屋頂，宛如童話世界。城山展望台的景色絕對是一生必看！", color: "bg-blue-500", Icon: Mountain },
  { title: "SNOW MONKEY", sub: "野猿公苑", desc: "全世界唯一能看到野生猴子泡溫泉的地方。看著牠們在雪中享受溫泉，超級療癒。", color: "bg-red-500", Icon: Heart },
  { title: "GHIBLI PARK", sub: "吉卜力公園", desc: "愛知縣最新地標！吉卜力大倉庫、青春之丘，帶你重返宮崎駿的動畫場景。", color: "bg-green-500", Icon: Star },
];

// --- Main App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState('itinerary');
  const [openDay, setOpenDay] = useState(0); 
  const [showShareToast, setShowShareToast] = useState(false);
  
  // --- Edit Mode & Firebase State ---
  const [user, setUser] = useState(null);
  const [itineraryItems, setItineraryItems] = useState([]);
  const [dayTitles, setDayTitles] = useState(DEFAULT_DAY_TITLES);
  const [dayCovers, setDayCovers] = useState({});
  const [tripSettings, setTripSettings] = useState(DEFAULT_TRIP_SETTINGS);
  const [coverTexts, setCoverTexts] = useState(DEFAULT_COVER_TEXT);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // Title editing state
  const [editingTitleDay, setEditingTitleDay] = useState(null);
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);

  // Cover Image editing state
  const [editingCoverDay, setEditingCoverDay] = useState(null);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);

  // Trip Settings Modal state
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  
  // Cover Text Edit state
  const [editingCoverTextKey, setEditingCoverTextKey] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // --- Map State ---
  const [mapLocation, setMapLocation] = useState(null);

  // --- Checklist State (Local Persistence) ---
  const [checkedItems, setCheckedItems] = useState(checkList);
  const [isChecklistLoaded, setIsChecklistLoaded] = useState(false);
  const [newItemText, setNewItemText] = useState("");

  // 1. Initialize Auth
  useEffect(() => {
    const initAuth = async () => {
      // 移除 Custom Token 邏輯，直接使用匿名登入
      await signInAnonymously(auth);
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // 2. Load Checklist from LocalStorage (Personal Data)
  useEffect(() => {
    try {
      const savedChecklist = localStorage.getItem('nagoya_packing_list');
      if (savedChecklist) {
        setCheckedItems(JSON.parse(savedChecklist));
      }
    } catch (e) {
      console.error("Failed to load checklist", e);
    }
    setIsChecklistLoaded(true);
  }, []);

  // 3. Save Checklist to LocalStorage on change
  useEffect(() => {
    if (isChecklistLoaded) {
      localStorage.setItem('nagoya_packing_list', JSON.stringify(checkedItems));
    }
  }, [checkedItems, isChecklistLoaded]);

  // 4. Fetch/Listen to Trip Data from Firestore (Shared Data)
  useEffect(() => {
    if (!user) return;

    const tripDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'trips', 'nagoya_shared_trip');

    const unsubscribe = onSnapshot(tripDocRef, (docSnapshot) => {
      setIsLoading(false);
      if (docSnapshot.exists()) {
        const data = docSnapshot.data();
        if (data.items) setItineraryItems(data.items);
        if (data.dayTitles) setDayTitles(data.dayTitles);
        if (data.dayCovers) setDayCovers(data.dayCovers);
        if (data.tripSettings) setTripSettings(data.tripSettings);
        // Merge cover texts to support new keys
        if (data.coverTexts) setCoverTexts({ ...DEFAULT_COVER_TEXT, ...data.coverTexts });
      } else {
        saveToFirestore(DEFAULT_ITINERARY, DEFAULT_DAY_TITLES, {}, DEFAULT_TRIP_SETTINGS, DEFAULT_COVER_TEXT);
      }
    }, (error) => {
      console.error("Error fetching trip data:", error);
      setIsLoading(false);
      setItineraryItems(DEFAULT_ITINERARY);
      setDayTitles(DEFAULT_DAY_TITLES);
      setTripSettings(DEFAULT_TRIP_SETTINGS);
      setCoverTexts(DEFAULT_COVER_TEXT);
    });

    return () => unsubscribe();
  }, [user]);

  const saveToFirestore = async (newItems, newDayTitles, newDayCovers, newTripSettings, newCoverTexts) => {
    if (!user) return;
    try {
      const itemsToSave = newItems || itineraryItems;
      const titlesToSave = newDayTitles || dayTitles;
      const coversToSave = newDayCovers || dayCovers;
      const settingsToSave = newTripSettings || tripSettings;
      const coverTextsToSave = newCoverTexts || coverTexts;
      
      // Optimistic update locally
      if (newItems) setItineraryItems(newItems);
      if (newDayTitles) setDayTitles(newDayTitles);
      if (newDayCovers) setDayCovers(newDayCovers);
      if (newTripSettings) setTripSettings(newTripSettings);
      if (newCoverTexts) setCoverTexts(newCoverTexts);

      const tripDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'trips', 'nagoya_shared_trip');
      await setDoc(tripDocRef, { 
        items: itemsToSave, 
        dayTitles: titlesToSave,
        dayCovers: coversToSave,
        tripSettings: settingsToSave,
        coverTexts: coverTextsToSave,
        lastUpdated: new Date() 
      }, { merge: true });
    } catch (error) {
      console.error("Error saving to cloud:", error);
    }
  };

  // --- Import/Export Logic ---
  const handleExportData = () => {
    const data = {
      items: itineraryItems,
      dayTitles,
      dayCovers,
      tripSettings,
      coverTexts
    };
    const dataStr = JSON.stringify(data);
    
    const copyFallback = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        if (successful) {
          alert("行程資料已複製到剪貼簿！請將代碼貼上到您的筆記軟體中備份。");
        } else {
          alert("複製失敗，請手動選取複製。");
        }
      } catch (err) {
        alert("複製失敗，請重試。");
      }
      document.body.removeChild(textArea);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dataStr)
        .then(() => alert("行程資料已複製到剪貼簿！請將代碼貼上到您的筆記軟體中備份。"))
        .catch((err) => {
            console.warn("Clipboard API failed, using fallback", err);
            copyFallback(dataStr);
        });
    } else {
        copyFallback(dataStr);
    }
  };

  const handleImportData = (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.items && data.tripSettings) {
        saveToFirestore(data.items, data.dayTitles, data.dayCovers, data.tripSettings, data.coverTexts);
        alert("行程資料還原成功！");
      } else {
        alert("無效的資料格式。");
      }
    } catch (e) {
      alert("解析資料失敗，請確認代碼是否完整。");
    }
  };

  const toggleCheck = (id) => {
    setCheckedItems(checkedItems.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const handleAddChecklistItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem = {
      id: Date.now(),
      text: newItemText,
      checked: false
    };
    setCheckedItems([...checkedItems, newItem]);
    setNewItemText("");
  };

  const handleDeleteChecklistItem = (id) => {
    setCheckedItems(checkedItems.filter(item => item.id !== id));
  };

  const handleAddItem = (day) => {
    const newItem = {
      id: Date.now(),
      day: day,
      activity: "",
      type: "sight",
      cost: 0,
      actualCost: 0,
      time: "",
      location: "",
      description: "",
      imageUrl: ""
    };
    setEditingItem(newItem);
    setIsModalOpen(true);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaveItem = (updatedItem) => {
    let newItems;
    const exists = itineraryItems.find(i => i.id === updatedItem.id);
    if (exists) {
      newItems = itineraryItems.map(i => i.id === updatedItem.id ? updatedItem : i);
    } else {
      newItems = [...itineraryItems, updatedItem];
    }
    saveToFirestore(newItems, null, null, null, null);
  };

  const handleDeleteItem = (id) => {
    // Removed confirm() which caused issues
    const newItems = itineraryItems.filter(i => i.id !== id);
    saveToFirestore(newItems, null, null, null, null);
  };

  const handleMoveItem = (id, direction) => {
    const itemToMove = itineraryItems.find(i => i.id === id);
    if (!itemToMove) return;

    const dayItems = itineraryItems.filter(i => i.day === itemToMove.day);
    const indexInDay = dayItems.findIndex(i => i.id === id);

    let itemToSwapWith = null;

    if (direction === 'up' && indexInDay > 0) {
      itemToSwapWith = dayItems[indexInDay - 1];
    } else if (direction === 'down' && indexInDay < dayItems.length - 1) {
      itemToSwapWith = dayItems[indexInDay + 1];
    }

    if (itemToSwapWith) {
      const index1 = itineraryItems.findIndex(i => i.id === id);
      const index2 = itineraryItems.findIndex(i => i.id === itemToSwapWith.id);
      
      const newItems = [...itineraryItems];
      [newItems[index1], newItems[index2]] = [newItems[index2], newItems[index1]];
      saveToFirestore(newItems, null, null, null, null);
    }
  };
  
  const handleEditTitleClick = (day, currentTitle) => {
    setEditingTitleDay(day);
    setIsTitleModalOpen(true);
  };

  const handleUpdateDayTitle = (day, newTitle) => {
    const newTitles = { ...dayTitles, [day]: newTitle };
    saveToFirestore(null, newTitles, null, null, null);
  };

  const handleSaveTitle = (day, newTitle) => {
    if (newTitle && newTitle.trim() !== "") {
      const newTitles = { ...dayTitles, [day]: newTitle.trim() };
      saveToFirestore(null, newTitles, null, null, null);
    }
    setIsTitleModalOpen(false);
    setEditingTitleDay(null);
  };

  // --- Cover Edit Logic ---
  const handleEditCoverClick = (day, currentCover) => {
    setEditingCoverDay(day);
    setIsCoverModalOpen(true);
  };

  const handleSaveCover = (day, newCoverUrl) => {
    const newCovers = { ...dayCovers, [day]: newCoverUrl };
    saveToFirestore(null, null, newCovers, null, null);
    setIsCoverModalOpen(false);
    setEditingCoverDay(null);
  };

  // --- Trip Settings Logic ---
  const handleSaveSettings = (newSettings) => {
    saveToFirestore(null, null, null, newSettings, null);
    setIsSettingsModalOpen(false);
  };

  // --- Cover Text Edit Logic ---
  const handleEditCoverText = (key) => {
    if (isEditMode) {
      setEditingCoverTextKey(key);
    }
  };

  const handleSaveCoverText = (newValue) => {
    const newTexts = { ...coverTexts, [editingCoverTextKey]: newValue };
    saveToFirestore(null, null, null, null, newTexts);
    setEditingCoverTextKey(null);
  };

  // --- Map Handler ---
  const handleShowMap = (location) => {
    setMapLocation(location);
  };

  // --- Share Handler ---
  const handleShare = () => {
    const url = window.location.href;
    const copyFallback = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        if (successful) {
           setShowShareToast(true);
           setTimeout(() => setShowShareToast(false), 3000);
        } else {
          prompt("Copy this link manually:", text);
        }
      } catch (err) {
        prompt("Copy this link manually:", text);
      }
      document.body.removeChild(textArea);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
         setShowShareToast(true);
         setTimeout(() => setShowShareToast(false), 3000);
      }).catch(err => {
         copyFallback(url);
      });
    } else {
       copyFallback(url);
    }
  };

  const completedCount = checkedItems.filter(i => i.checked).length;
  const totalTripCost = itineraryItems.reduce((sum, item) => sum + (item.cost || 0), 0);

  const getDayTitle = (day) => {
    return dayTitles[day] || `Day ${day}`;
  };

  const getDayCover = (day) => {
    return dayCovers[day] || null;
  };

  const getDayLocation = (day) => {
    const locations = {
      1: "Nagoya", 2: "Takayama", 3: "Shirakawa-go", 4: "Oku-Hida", 5: "Matsumoto",
      6: "Nagano", 7: "Yudanaka", 8: "Togakushi", 9: "Nagoya", 10: "Nagakute",
      11: "Nagoya", 12: "Tokoname"
    };
    return locations[day] || "Japan";
  };

  const getDayTags = (activities) => {
    const types = activities.map(a => a.type);
    const tags = [];
    if (types.includes('sight')) tags.push('Sightseeing');
    if (types.includes('food')) tags.push('Food');
    if (types.includes('transport')) tags.push('Travel');
    if (types.includes('hotel')) tags.push('Hotel');
    return [...new Set(tags)].slice(0, 3);
  };

  const getTripDate = (dayOffset) => {
    const startDate = new Date(tripSettings.startDate);
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + (dayOffset - 1));
    
    // Check if date is valid
    if (isNaN(date.getTime())) return { dateStr: "TBD", weekDay: "-" };

    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const weekDay = weekDays[date.getDay()];
    return { dateStr: `${date.getFullYear()}.${month.toString().padStart(2, '0')}.${day.toString().padStart(2, '0')}`, weekDay };
  };

  // Generate range string for header
  const getTripRangeString = () => {
    // Use custom valid date text if available
    if (coverTexts.validDateText) {
      return coverTexts.validDateText;
    }

    const start = new Date(tripSettings.startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + tripSettings.totalDays - 1);
    
    if (isNaN(start.getTime())) return "VALID DATE TBD";

    const startStr = `${start.getFullYear()}.${(start.getMonth()+1).toString().padStart(2,'0')}.${start.getDate().toString().padStart(2,'0')}`;
    const endStr = `${(end.getMonth()+1).toString().padStart(2,'0')}.${end.getDate().toString().padStart(2,'0')}`;
    
    return `VALID ${startStr}-${endStr}`;
  };

  const groupedItinerary = Array.from({ length: tripSettings.totalDays }, (_, i) => {
    const day = i + 1;
    const activities = itineraryItems.filter(item => item.day === day);
    const { dateStr, weekDay } = getTripDate(day);
    return {
      day,
      dateStr,
      weekDay,
      title: getDayTitle(day),
      location: getDayLocation(day),
      activities,
      tags: getDayTags(activities),
      coverImage: getDayCover(day)
    };
  });

  // Format bottom title with days
  const formattedBottomTitle = coverTexts.bottomTitle.replace('{days}', tripSettings.totalDays);

  return (
    <div className="min-h-screen bg-[#f0f0f0] font-sans selection:bg-pink-300 selection:text-black pb-20 max-w-md mx-auto shadow-2xl overflow-hidden relative">
      
      {/* --- Top Header / Nav --- */}
      <header className="sticky top-0 z-50 bg-white border-b-2 border-black px-4 py-3 flex justify-between items-center shadow-md">
        <div className="font-black text-xl tracking-tighter italic">
          TRAVEL<span className="text-pink-600">.MAG</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleShare} className="p-1 hover:bg-gray-100 rounded-full">
             <Share2 size={20} className="text-black" />
          </button>
          {isLoading && <div className="text-xs font-bold text-gray-400 animate-pulse flex items-center gap-1"><Cloud size={10}/> SYNCING</div>}
          <div 
             onClick={() => handleEditCoverText('validDateText')}
             className={`bg-black text-white text-[10px] px-2 py-1 font-mono font-bold tracking-widest transform rotate-3 border border-white shadow-md ${isEditMode ? 'cursor-pointer hover:bg-pink-600 transition-colors' : ''}`}
          >
            {getTripRangeString()}
          </div>
        </div>
      </header>
      
      {/* Share Toast */}
      {showShareToast && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-black text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg z-[100] animate-fade-in">
          <CheckCircle size={16} className="text-green-400" />
          Link Copied to Clipboard!
        </div>
      )}

      {/* --- Content Area --- */}
      <main className="p-4">
        
        {/* VIEW: HOME / COVER */}
        {activeTab === 'home' && (
          <div className="animate-fade-in space-y-8">
            {/* Cover Hero */}
            <div className="relative bg-white border-2 border-black p-2 shadow-[8px_8px_0px_0px_#cc0000]">
              <div className="absolute -top-3 -right-3 z-20">
                <Sticker text="2026 WINTER" color="bg-black text-white" rotate="rotate-0" />
              </div>
              
              <div className="bg-[#fdfbf7] h-80 border border-black relative overflow-hidden group">
                {/* Background Elements */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-red-600 rounded-full opacity-80 mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-20"></div>

                {/* Text Layer */}
                <div className="relative z-10 w-full h-full p-6 flex flex-col justify-between">
                    {/* Top Row */}
                    <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                            <span className="text-xs font-bold tracking-[0.2em]">JOURNEY TO</span>
                            <span className="text-xs font-bold tracking-[0.2em]">CENTRAL JAPAN</span>
                        </div>
                        <div 
                            className={`border border-black px-2 py-1 ${isEditMode ? 'cursor-pointer hover:text-pink-600 hover:border-pink-600 transition-all' : ''}`}
                            onClick={() => handleEditCoverText('seasonText')}
                        >
                            <span className="text-xl font-serif font-black">{coverTexts.seasonText}</span>
                        </div>
                    </div>

                    {/* Center Title */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full text-center">
                        <h1 
                          onClick={() => handleEditCoverText('titleLine1')}
                          className={`text-4xl md:text-6xl font-black italic tracking-tighter leading-[0.8] mix-blend-hard-light text-black ${isEditMode ? 'cursor-pointer hover:text-pink-600 transition-colors' : ''}`}
                        >
                            {coverTexts.titleLine1}
                        </h1>
                        <div className="flex justify-center items-center gap-4 my-2">
                            <div className="h-[2px] w-8 md:w-12 bg-black"></div>
                            <span className="font-serif text-lg font-bold">と</span>
                            <div className="h-[2px] w-8 md:w-12 bg-black"></div>
                        </div>
                        <h1 
                          onClick={() => handleEditCoverText('titleLine2')}
                          className={`text-4xl md:text-6xl font-black italic tracking-tighter leading-[0.8] text-transparent bg-clip-text bg-gradient-to-b from-black to-gray-600 ${isEditMode ? 'cursor-pointer hover:from-pink-600 hover:to-pink-400 transition-all' : ''}`}
                        >
                            {coverTexts.titleLine2}
                        </h1>
                    </div>

                    {/* Vertical Text Overlays */}
                    <div 
                      onClick={() => handleEditCoverText('verticalText1')}
                      className={`absolute top-32 right-2 md:right-8 writing-vertical-rl text-xs md:text-base font-serif font-bold text-black tracking-widest opacity-80 select-none ${isEditMode ? 'cursor-pointer hover:text-pink-600 border-l-2 border-transparent hover:border-pink-600 pl-1 transition-all' : ''}`}
                    >
                        {coverTexts.verticalText1}
                    </div>
                    <div 
                      onClick={() => handleEditCoverText('verticalText2')}
                      className={`absolute bottom-20 left-2 md:left-8 writing-vertical-rl text-xs md:text-base font-serif font-bold text-black tracking-widest opacity-80 select-none ${isEditMode ? 'cursor-pointer hover:text-pink-600 border-r-2 border-transparent hover:border-pink-600 pr-1 transition-all' : ''}`}
                    >
                        {coverTexts.verticalText2}
                    </div>

                    {/* Bottom Row */}
                    <div className="flex justify-between items-end mt-auto">
                         <div 
                           onClick={() => handleEditCoverText('issueTag')}
                           className={`text-[10px] font-mono whitespace-pre-line leading-tight ${isEditMode ? 'cursor-pointer hover:text-pink-600 border border-transparent hover:border-pink-600 rounded p-1 -m-1 transition-all' : ''}`}
                         >
                            {coverTexts.issueTag ? coverTexts.issueTag.replace('{days}', tripSettings.totalDays) : `VOL.${tripSettings.totalDays}\nSPECIAL ISSUE`}
                         </div>
                         <div className="text-right">
                            <div className="bg-black text-white text-xs px-1 font-bold">保存版</div>
                         </div>
                    </div>
                </div>
              </div>
              
              <div className="mt-4 border-t-2 border-black pt-2 flex justify-between items-end">
                <div>
                  <h2 
                    onClick={() => handleEditCoverText('bottomTitle')}
                    className={`font-bold text-lg ${isEditMode ? 'cursor-pointer hover:text-pink-600 hover:underline transition-all' : ''}`}
                  >
                    {formattedBottomTitle}
                  </h2>
                  <p className="text-xs text-gray-500 font-mono">EST. COST: ¥{totalTripCost.toLocaleString()}</p>
                </div>
                
                 {/* Edit Toggle Button for Cover Page */}
                 <button 
                   onClick={() => setIsEditMode(!isEditMode)}
                   className={`flex items-center gap-2 px-3 py-1 text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all
                   ${isEditMode ? 'bg-pink-500 text-white' : 'bg-white text-black'}`}
                 >
                   {isEditMode ? <CheckCircle size={14} /> : <Edit2 size={14} />}
                   {isEditMode ? 'DONE' : 'EDIT'}
                 </button>

                <button 
                  onClick={() => setActiveTab('itinerary')}
                  className="bg-black text-white px-4 py-2 font-bold hover:bg-pink-600 transition-colors flex items-center gap-2 text-sm ml-2"
                >
                  START <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Budget Analysis Block */}
            <BudgetBreakdown items={itineraryItems} />

            {/* Feature Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                 <div className="w-3 h-3 bg-black"></div>
                 <h3 className="font-black text-xl italic">MUST VISIT</h3>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {features.map((feat, idx) => (
                  <div key={idx} className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex gap-4 items-center">
                    <div className={`w-16 h-16 shrink-0 ${feat.color} border-2 border-black flex items-center justify-center text-white`}>
                      <feat.Icon size={32} />
                    </div>
                    <div>
                      <h4 className="font-black text-lg uppercase leading-none">{feat.title}</h4>
                      <span className="bg-black text-white text-[10px] px-1 py-0.5 font-bold">{feat.sub}</span>
                      <p className="text-xs text-gray-600 mt-1 leading-tight">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tip Section */}
            <div className="bg-yellow-100 border-2 border-black border-dashed p-4 relative mt-8">
               <Sticker text="TRAVEL TIP" color="bg-white" rotate="-rotate-2" className="top-[-15px] left-4" />
               <p className="mt-2 text-sm font-medium">
                 <span className="font-bold">冬季裝備是關鍵！</span> 這趟行程會前往白川鄉與戶隱神社等豪雪區，地面極易結冰。強烈建議穿著<span className="bg-yellow-300 px-1">防滑防水雪靴</span>，並準備簡易冰爪以策安全。
               </p>
            </div>
            
            {/* Share Info */}
             <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded text-sm text-blue-800 flex items-start gap-2">
               <Users size={16} className="mt-1 shrink-0"/>
               <div>
                 <span className="font-bold">與旅伴共享行程：</span> 此行程已啟用雲端同步。您與旅伴若開啟此網頁，將會看到相同的即時內容。任何編輯都會立即同步！
               </div>
             </div>
          </div>
        )}

        {/* VIEW: ITINERARY */}
        {activeTab === 'itinerary' && (
          <div className="animate-fade-in pb-8">
            <div className="flex justify-between items-center mb-6">
               <div className="flex items-end gap-2">
                 <h2 className="text-4xl font-black italic tracking-tighter">SCHEDULE</h2>
                 {/* Settings Button */}
                 <button 
                   onClick={() => setIsSettingsModalOpen(true)}
                   className="p-1 mb-1 hover:bg-gray-200 rounded-full transition-colors"
                   title="Trip Settings"
                 >
                   <Settings size={20} className="text-gray-600"/>
                 </button>
               </div>
               
               <button 
                 onClick={() => setIsEditMode(!isEditMode)}
                 className={`flex items-center gap-2 px-3 py-1 text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all
                 ${isEditMode ? 'bg-pink-500 text-white' : 'bg-white text-black'}`}
               >
                 {isEditMode ? <CheckCircle size={14} /> : <Edit2 size={14} />}
                 {isEditMode ? 'DONE' : 'EDIT'}
               </button>
            </div>
            
            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-[31px] top-0 bottom-0 w-[2px] bg-black opacity-20 z-0"></div>
              
              {groupedItinerary.map((data, index) => (
                <DayCard 
                  key={index}
                  {...data}
                  isOpen={openDay === index}
                  onClick={() => setOpenDay(openDay === index ? -1 : index)}
                  isEditMode={isEditMode}
                  onEditItem={handleEditItem}
                  onAddItem={handleAddItem}
                  onMoveItem={handleMoveItem}
                  onShowMap={handleShowMap}
                  onEditTitleClick={handleEditTitleClick}
                  onEditCoverClick={handleEditCoverClick}
                />
              ))}
            </div>

            <div className="text-center mt-8 mb-4">
               <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-2 text-sm font-bold border-b-2 border-black hover:text-pink-600">
                  <ChevronUp size={16}/> BACK TO TOP
               </button>
            </div>
          </div>
        )}

        {/* VIEW: CHECKLIST */}
        {activeTab === 'checklist' && (
          <div className="animate-fade-in">
            <div className="bg-white border-2 border-black p-6 shadow-[8px_8px_0px_0px_#000] relative mb-8">
              <Sticker text="DON'T FORGET!" color="bg-red-500 text-white" rotate="rotate-6" className="-top-4 -right-4" />
              
              <h2 className="text-3xl font-black italic mb-1">PACKING LIST</h2>
              <p className="text-sm text-gray-500 mb-6 font-mono">PREPARATION IS KEY</p>
              
              <div className="mb-4">
                <div className="w-full bg-gray-200 h-4 border border-black rounded-full overflow-hidden">
                  <div 
                    className="bg-pink-500 h-full transition-all duration-500" 
                    style={{ width: `${checkedItems.length > 0 ? (completedCount / checkedItems.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <div className="text-right text-xs font-bold mt-1">{completedCount} / {checkedItems.length} COMPLETED</div>
              </div>

              <div className="space-y-3">
                {checkedItems.map((item) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center p-3 border-2 cursor-pointer transition-all ${item.checked ? 'border-gray-300 bg-gray-50 text-gray-400 decoration-line-through' : 'border-black bg-white hover:bg-blue-50'}`}
                    onClick={() => toggleCheck(item.id)}
                  >
                    <div className={`w-6 h-6 border-2 border-black mr-3 flex items-center justify-center ${item.checked ? 'bg-black' : 'bg-white'}`}>
                      {item.checked && <CheckCircle size={14} className="text-white" />}
                    </div>
                    <span className="font-bold text-sm flex-1">{item.text}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteChecklistItem(item.id); }}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Item Input */}
              <form onSubmit={handleAddChecklistItem} className="mt-4 pt-4 border-t-2 border-dashed border-gray-300">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    placeholder="新增自定義項目 (例如: VJW截圖...)"
                    className="flex-1 border-2 border-black p-2 text-sm focus:outline-none focus:bg-yellow-50"
                  />
                  <button type="submit" className="bg-black text-white px-4 font-bold hover:bg-pink-500 transition-colors border-2 border-black">
                      <Plus size={16} />
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 text-center">點擊項目即可標記完成 (僅存在您個人的手機)</p>
              </form>
            </div>
            
            <div className="bg-blue-600 text-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_#000]">
              <h3 
                className={`font-bold text-lg mb-2 flex items-center gap-2 ${isEditMode ? 'cursor-pointer hover:underline' : ''}`}
                onClick={() => handleEditCoverText('travelTipsTitle')}
              >
                <Train /> {coverTexts.travelTipsTitle}
              </h3>
              <div 
                 className={`text-sm space-y-1 whitespace-pre-line ${isEditMode ? 'cursor-pointer hover:bg-blue-700 p-2 rounded border border-dashed border-white/50' : ''}`}
                 onClick={() => handleEditCoverText('travelTipsContent')}
              >
                <ul className="list-disc list-inside">
                   {coverTexts.travelTipsContent.split('\n').map((tip, i) => (
                     tip.trim() && <li key={i}>{tip}</li>
                   ))}
                </ul>
              </div>
            </div>
            
            {/* Private Storage Info */}
             <div className="mt-4 bg-gray-100 border border-gray-300 p-2 rounded text-xs text-gray-600 flex items-center gap-2">
               <Smartphone size={12} className="shrink-0"/>
               <div>
                 <span className="font-bold">個人隱私說明：</span> 此檢查清單僅儲存在您的手機瀏覽器中，不會上傳雲端，也不會與旅伴同步。
               </div>
             </div>
          </div>
        )}

      </main>

      {/* --- Modals --- */}
      <MapModal 
        isOpen={!!mapLocation} 
        location={mapLocation} 
        onClose={() => setMapLocation(null)} 
      />

      <TitleModal 
        isOpen={isTitleModalOpen}
        day={editingTitleDay}
        currentTitle={editingTitleDay ? dayTitles[editingTitleDay] : ''}
        onClose={() => {
          setIsTitleModalOpen(false);
          setEditingTitleDay(null);
        }}
        onSave={handleSaveTitle}
      />

      <TextEditModal 
        isOpen={!!editingCoverTextKey}
        label={
            editingCoverTextKey === 'bottomTitle' ? 'Bottom Title' : 
            editingCoverTextKey === 'validDateText' ? 'Validity Date' : 
            editingCoverTextKey === 'travelTipsTitle' ? 'Tips Title' :
            editingCoverTextKey === 'travelTipsContent' ? 'Tips Content (One per line)' :
            'Edit Cover Text'
        }
        currentValue={editingCoverTextKey ? (editingCoverTextKey === 'validDateText' ? (coverTexts[editingCoverTextKey] || getTripRangeString()) : coverTexts[editingCoverTextKey]) : ''}
        onClose={() => setEditingCoverTextKey(null)}
        onSave={handleSaveCoverText}
      />

      <CoverModal 
        isOpen={isCoverModalOpen}
        day={editingCoverDay}
        currentCover={editingCoverDay ? dayCovers[editingCoverDay] : ''}
        onClose={() => {
          setIsCoverModalOpen(false);
          setEditingCoverDay(null);
        }}
        onSave={handleSaveCover}
      />

      <TripSettingsModal 
        isOpen={isSettingsModalOpen}
        currentSettings={tripSettings}
        onClose={() => setIsSettingsModalOpen(false)}
        onSave={handleSaveSettings}
        onExport={handleExportData}
        onImport={handleImportData}
      />

      <EditModal 
        isOpen={isModalOpen}
        item={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />

      {/* --- Bottom Tab Bar --- */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black flex justify-around items-end pb-safe shadow-[0_-4px_10px_rgba(0,0,0,0.1)] z-50 max-w-md mx-auto">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all ${activeTab === 'home' ? 'bg-black text-white pb-4 pt-4 -mt-2' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <Star size={20} strokeWidth={activeTab === 'home' ? 3 : 2} />
          <span className="text-[10px] font-bold tracking-widest">COVER</span>
        </button>
        <button 
          onClick={() => setActiveTab('itinerary')}
          className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all ${activeTab === 'itinerary' ? 'bg-pink-500 text-black border-x-2 border-black pb-4 pt-4 -mt-2 shadow-[0_-5px_0px_0px_#000]' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <Calendar size={20} strokeWidth={activeTab === 'itinerary' ? 3 : 2} />
          <span className="text-[10px] font-bold tracking-widest">PLAN</span>
        </button>
        <button 
          onClick={() => setActiveTab('checklist')}
          className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all ${activeTab === 'checklist' ? 'bg-black text-white pb-4 pt-4 -mt-2' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <ShoppingBag size={20} strokeWidth={activeTab === 'checklist' ? 3 : 2} />
          <span className="text-[10px] font-bold tracking-widest">ITEMS</span>
        </button>
      </nav>
      
      {/* Decorative Corners */}
      <div className="fixed top-0 left-0 w-2 h-2 bg-pink-500 z-[60] pointer-events-none"></div>
      <div className="fixed top-0 right-0 w-2 h-2 bg-yellow-400 z-[60] pointer-events-none"></div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom);
        }
        .writing-vertical-rl {
          writing-mode: vertical-rl;
        }
      `}</style>
    </div>
  );
}