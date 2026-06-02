import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, Heart, Share2, CalendarClock, Download, Info, Tv, Radio, Play, Video, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';

function parsePreacher(title: string): string {
  const t = title.toUpperCase();
  if (t.includes("MARIE CHARLOTTE") || t.includes("MAMAN MARIE") || t.includes("MAMAN CHARLOTTE") || t.includes("M.C. ESSOMBA")) {
    return "Maman Marie Charlotte ESSOMBA";
  }
  if (t.includes("ALPHONSE") || t.includes("BOUNOUNGOU") || t.includes("ALPHONSE ESSOMBA") || t.includes("REV") || t.includes("REVEREND")) {
    return "Rev. Dr. Alphonse ESSOMBA";
  }
  return "Rev. Dr. Alphonse ESSOMBA";
}

export function Live() {
  const [liveData, setLiveData] = useState<any>({
    isLive: false,
    videoId: null,
    title: "",
    description: "",
    publishedAt: ""
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkLiveStatus() {
      setIsLoading(true);
      try {
        const res = await fetch('/api/youtube/live');
        if (res.ok) {
          const data = await res.json();
          setLiveData(data);
        }
      } catch (err) {
        console.error("Error loaded live stream status:", err);
      } finally {
        setIsLoading(false);
      }
    }
    checkLiveStatus();
  }, []);

  return (
    <div className="min-h-screen bg-soft-black text-white pt-24 pb-20">
      
      {/* Grâce TV Live Banner Header */}
      <div className="border-b border-gold/15 bg-[#12100f] py-12 relative overflow-hidden mb-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-950/40 via-transparent to-transparent opacity-80 pointer-events-none" />
        <div className="absolute -top-[20%] left-1/4 w-[50%] h-[50%] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

        <div className="max-w-screen-2xl mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-red-600/10 border border-red-500/25 rounded-xl mb-4">
              <span className="relative flex h-2.5 w-2.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 ${liveData.isLive ? 'bg-red-400' : 'bg-gray-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${liveData.isLive ? 'bg-red-500' : 'bg-gray-500'}`}></span>
              </span>
              <span className="font-sans font-black tracking-widest text-red-500 text-[10px] uppercase">
                {liveData.isLive ? 'EN DIRECT • GRÂCE TV' : 'DIFFUSION REPLAY • GRÂCE TV'}
              </span>
            </div>
            <h1 className="font-serif text-3xl md:text-5xl font-black leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
              <span className="text-white">La Bonne Nouvelle</span> <span className="text-gold font-serif block sm:inline mt-1 sm:mt-0">partout-partout</span>
            </h1>
            <p className="text-white max-w-xl text-xs md:text-sm font-normal mt-3 leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
              Votre canal céleste en temps réel. Rejoignez notre communauté mondiale pour des cultes d'adoration, des ministères de délivrance profonde et des enseignements doctrinaux d'excellence.
            </p>
          </div>
          <div className="flex items-center gap-4 py-3.5 px-5 rounded-2xl bg-[#1c1917]/95 border border-white/10 backdrop-blur-md shrink-0 shadow-2xl relative z-20">
            <div className="text-right">
              <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">COMMUNION SACRÉE</p>
              <p className="text-sm font-bold text-gold">Chaque Dimanche à 10H00</p>
            </div>
            <div className="p-2.5 bg-gold/10 rounded-xl border border-gold/20 flex items-center justify-center">
              <Radio className="w-5 h-5 text-gold animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-8 lg:px-12 border-t border-white/5 pt-4">
        
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Main Video Area */}
          <div className="lg:w-[74%] flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <div className="flex items-center space-x-3">
                <div className={`flex items-center justify-center w-3 h-3 rounded-full ${liveData.isLive ? 'bg-red-600 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.8)]' : 'bg-gray-500'}`} />
                <h2 className="font-serif text-lg sm:text-xl font-bold uppercase tracking-wider text-white/90">
                  {liveData.isLive ? 'Signal Direct Actif' : 'Dernières Diffusions Directes'}
                </h2>
              </div>
              <span className={`text-soft-black text-center text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg inline-block w-max ${liveData.isLive ? 'bg-red-600 text-white animate-pulse' : 'bg-gold'}`}>
                {liveData.isLive ? 'Direct en Cours' : 'Diffusé Récemment'}
              </span>
            </div>
            
            <div className="relative w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group">
              {isLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950">
                  <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-sm text-gray-400">Recherche du flux de diffusion en direct...</p>
                </div>
              ) : liveData.videoId ? (
                <iframe 
                  className="w-full h-full border-0 absolute inset-0"
                  src={`https://www.youtube.com/embed/${liveData.videoId}?autoplay=1&rel=0`}
                  title="Grâce TV Direct Live Stream"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1549488344-c1899121a973?auto=format&fit=crop&q=80&w=1200" alt="Stream Preview" className="w-full h-full object-cover opacity-65 group-hover:scale-102 transition-transform duration-700"/>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="text-center z-10 px-4 flex flex-col items-center">
                    <WifiOff className="w-10 h-10 text-gold mb-3 animate-bounce" />
                    <p className="text-2xl font-serif mb-3 font-bold">La diffusion est actuellement hors ligne</p>
                    <p className="text-white/60 text-sm max-w-md">Aucun direct n'a été détecté pour le moment. Suivez-nous sur YouTube pour ne manquer aucune notification !</p>
                  </div>
                </div>
              )}

              {/* Live Badge Overlay */}
              {liveData.isLive && (
                <div className="absolute top-4 left-4 bg-red-650 backdrop-blur-md px-3 py-1.5 rounded-lg border border-red-500 flex items-center space-x-2 text-xs z-20 animate-pulse">
                  <Heart className="w-4 h-4 text-white fill-white" />
                  <span className="font-bold uppercase tracking-wider text-white">RETRANSMISSION EN DIRECT</span>
                </div>
              )}
            </div>
            
            <div className="mt-8 bg-white/5 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-sm animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold mb-3 leading-tight">
                    {liveData.title || 'Service de Célébration Prophétique'}
                  </h2>
                  <p className="text-white/70 text-base mb-4">
                    Par {liveData.title ? parsePreacher(liveData.title) : 'Rev. Dr. Alphonse ESSOMBA'}
                  </p>
                  <span className="inline-block bg-white/10 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-md">
                    Grâce TV • Canal Divin
                  </span>
                  
                  {liveData.description && (
                    <p className="text-white/50 text-xs font-light mt-4 leading-relaxed max-w-2xl line-clamp-3">
                      {liveData.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-col space-y-3 shrink-0 w-full md:w-auto">
                  <Link to="/give" className="bg-burgundy hover:bg-red-800 text-white px-6 py-3 md:py-2.5 rounded-xl text-center text-sm font-bold uppercase tracking-wider transition-colors shadow-lg">
                    Faire une offrande
                  </Link>
                  <Link to="/prayer" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3 md:py-2.5 rounded-xl text-center text-sm font-bold uppercase tracking-wider transition-colors">
                    Demander la prière
                  </Link>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-6 pt-6 mt-6 border-t border-white/10 text-sm font-semibold uppercase tracking-wider text-white/80">
                <button className="flex items-center space-x-2 hover:text-gold transition-colors">
                  <Heart className="w-5 h-5" /> <span>J'aime ({liveData.isLive ? 'Direct' : 'Replay'})</span>
                </button>
                <button className="flex items-center space-x-2 hover:text-gold transition-colors">
                  <Share2 className="w-5 h-5" /> <span>Partager le lien</span>
                </button>
                <Link to="/sermons" className="flex items-center space-x-2 hover:text-gold transition-colors text-white/80">
                  <Play className="w-4 h-4 text-gold" /> <span>Voir tous les replays</span>
                </Link>
              </div>
            </div>

            {/* Upcoming Streams */}
            <div className="mt-12">
              <h3 className="font-serif text-2xl font-bold mb-6 flex items-center gap-3">
                <CalendarClock className="w-6 h-6 text-gold" />
                Prochains Directs
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-start gap-4 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="bg-burgundy text-white p-3 rounded-xl text-center min-w-[70px]">
                    <span className="block text-sm font-bold uppercase">Ven</span>
                    <span className="block text-2xl font-serif">14</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Soirée de Prière</h4>
                    <p className="text-white/60 text-sm leading-relaxed">19:00 - Intercession et délivrance prophétique</p>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-start gap-4 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="bg-soft-black border border-white/20 text-white p-3 rounded-xl text-center min-w-[70px]">
                    <span className="block text-sm font-bold uppercase">Dim</span>
                    <span className="block text-2xl font-serif">16</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Culte Dominical</h4>
                    <p className="text-white/60 text-sm leading-relaxed">10:00 - Célébration, louange et enseignement</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Sidebar / Chat & Interactions */}
          <div className="lg:w-[26%] flex flex-col h-[700px] border border-white/10 bg-white/5 rounded-3xl overflow-hidden shadow-xl mt-8 lg:mt-0">
            {/* Tabs for Sidebar */}
            <div className="flex border-b border-white/10 bg-black/20">
              <button className="flex-1 py-4 text-sm font-bold uppercase tracking-wider text-gold border-b-2 border-gold bg-white/5">
                Chat Live
              </button>
              <button className="flex-1 py-4 text-sm font-bold uppercase tracking-wider text-white/50 hover:text-white/80 transition-colors">
                Bible
              </button>
            </div>
            
            <div className="p-4 bg-black/20 text-center border-b border-white/5">
              <span className="inline-block bg-green-500/20 text-green-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                Chat Ouvert
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div className="text-sm">
                <span className="font-bold text-gold">Modérateur:</span> Bienvenue à tous dans la présence de Dieu ! N'hésitez pas à partager d'où vous nous suivez ce matin.
              </div>
              <div className="text-sm">
                 <span className="font-bold text-gray-300">Marie T.:</span> Bonjour depuis Paris ! Je suis bénie par ce moment d'adoration.
              </div>
              <div className="text-sm">
                 <span className="font-bold text-gray-300">Marc S.:</span> Amen ! Alléluia !
              </div>
              <div className="text-sm bg-white/10 p-3 rounded-lg border border-white/20 shadow-inner">
                 <span className="font-bold text-burgundy">Rev. Dr. Alphonse ESSOMBA:</span> La foi vient de ce qu'on entend, et ce qu'on entend vient de la parole de Christ. (Romains 10:17)
              </div>
              <div className="text-sm">
                 <span className="font-bold text-gray-300">Lucile B.:</span> Seigneur, parle à mon cœur aujourd'hui. 🙏
              </div>
              <div className="text-sm">
                 <span className="font-bold text-gray-300">Famille K.:</span> Salutations depuis le Canada !
              </div>
            </div>
            
            <div className="p-4 bg-white/5 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gold rounded-full flex items-center justify-center text-soft-black font-bold text-xs shrink-0">
                  MOI
                </div>
                <input 
                  type="text" 
                  placeholder="Dites Amen..." 
                  className="w-full bg-black/40 border border-white/20 rounded-full px-4 py-3 text-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" 
                />
              </div>
              <p className="text-center text-[10px] text-white/40 uppercase tracking-widest mt-3">
                Soyez respectueux dans le chat
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
