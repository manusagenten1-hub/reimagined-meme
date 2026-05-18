/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { 
  Instagram, MessageCircle, Globe, Zap, BarChart3, 
  Phone, Lock, Link as LinkIcon, Edit, Trash2, Plus 
} from "lucide-react";
import React, { useState, useEffect } from "react";

const ADMIN_PASSWORD = "dhgn812irgb489rtc8rg743gt3gt76t76t762tbf75872gu4yighbfdohnfdçajçjVGFCRDFred5er568y8--)(*&";

const ICON_MAP: Record<string, React.ElementType> = {
  Globe, MessageCircle, BarChart3, Zap, Instagram, Phone, LinkIcon
};

type LinkItem = {
  id: string;
  label: string;
  url: string;
  icon: string;
  clicks: number;
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [whatsappClicks, setWhatsappClicks] = useState(0);

  // Admin form state
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newIcon, setNewIcon] = useState("Globe");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const res = await fetch("/api/links");
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      console.error("Failed to fetch links", err);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-password": passwordInput }
      });
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links);
        setWhatsappClicks(data.whatsappClicks);
      }
    } catch (err) {
      console.error("Failed to load stats", err);
    }
  };

  const trackClick = async (id: string) => {
    fetch(`/api/links/${id}/click`, { method: "POST" }).catch(console.error);
  };

  const handleAdminLogin = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowPasswordModal(false);
      fetchAdminStats(); // load clicks
    } else {
      alert("Senha incorreta!");
      setPasswordInput("");
    }
  };

  const handleSave = async () => {
    if (!newLabel || !newUrl) return alert("Preencha todos os campos!");
    
    const method = editingLink ? "PUT" : "POST";
    const endpoint = editingLink ? `/api/links/${editingLink.id}` : "/api/links";
    
    await fetch(endpoint, {
      method,
      headers: { 
        "Content-Type": "application/json",
        "x-admin-password": passwordInput 
      },
      body: JSON.stringify({ label: newLabel, url: newUrl, icon: newIcon })
    });
    
    setEditingLink(null);
    setIsAdding(false);
    setNewUrl("");
    setNewLabel("");
    setNewIcon("Globe");
    fetchAdminStats();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este link?")) return;
    await fetch(`/api/links/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": passwordInput }
    });
    fetchAdminStats();
  };

  const startEdit = (link: LinkItem) => {
    setEditingLink(link);
    setNewLabel(link.label);
    setNewUrl(link.url);
    setNewIcon(link.icon);
    setIsAdding(true);
  };

  const startAdd = () => {
    setEditingLink(null);
    setNewLabel("");
    setNewUrl("");
    setNewIcon("Globe");
    setIsAdding(true);
  };

  if (showPasswordModal) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <div className="bg-slate-900 p-6 rounded-xl shadow-lg border border-slate-800 w-full max-w-sm">
          <h2 className="text-xl font-bold mb-4">Senha de Administrador</h2>
          <input 
            type="password" 
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full p-2 mb-4 bg-slate-800 border border-slate-700 rounded text-white outline-none focus:border-[#00D3F3]"
            placeholder="Digite a senha..."
          />
          <div className="flex gap-2">
            <button onClick={handleAdminLogin} className="flex-grow bg-[#00D3F3] hover:bg-[#00b0cc] text-slate-950 font-bold p-2 rounded transition-colors">Entrar</button>
            <button onClick={() => setShowPasswordModal(false)} className="flex-grow bg-slate-700 hover:bg-slate-600 p-2 rounded transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
            <h1 className="text-3xl font-bold">Painel Administrativo</h1>
            <button onClick={() => {setIsAdmin(false); setPasswordInput("");}} className="bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors px-4 py-2 rounded-lg font-medium">Sair</button>
          </div>
          
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 mb-8 flex justify-between items-center">
             <div>
               <h2 className="text-xl font-semibold mb-1">WhatsApp</h2>
               <p className="text-slate-400">Cliques totais no botão flutuante</p>
             </div>
             <div className="text-3xl font-bold text-[#00D3F3]">{whatsappClicks}</div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Links Gerenciados</h2>
            {!isAdding && (
              <button onClick={startAdd} className="flex items-center gap-2 bg-[#00D3F3] text-slate-950 px-4 py-2 rounded-lg font-medium hover:bg-[#00b0cc] transition-colors">
                <Plus className="w-4 h-4" /> Novo Link
              </button>
            )}
          </div>

          {isAdding && (
            <div className="bg-slate-900/50 p-6 rounded-xl border border-[#00D3F3]/30 mb-6">
              <h3 className="font-semibold mb-4 text-[#00D3F3]">{editingLink ? "Editar Link" : "Adicionar Novo Link"}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Título do Link</label>
                  <input type="text" value={newLabel} onChange={e => setNewLabel(e.target.value)} className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700 outline-none focus:border-[#00D3F3]" placeholder="Ex: Meu Site" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">URL / Link</label>
                  <input type="url" value={newUrl} onChange={e => setNewUrl(e.target.value)} className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700 outline-none focus:border-[#00D3F3]" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Ícone</label>
                  <select value={newIcon} onChange={e => setNewIcon(e.target.value)} className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700 outline-none focus:border-[#00D3F3]">
                    {Object.keys(ICON_MAP).map(key => (
                      <option key={key} value={key}>{key}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={handleSave} className="bg-[#00D3F3] text-slate-950 font-semibold py-2 px-6 rounded-lg hover:bg-[#00b0cc] transition-colors">Salvar</button>
                  <button onClick={() => setIsAdding(false)} className="bg-slate-800 text-white py-2 px-6 rounded-lg hover:bg-slate-700 transition-colors">Cancelar</button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {links.map((link) => {
              const Icon = ICON_MAP[link.icon] || Globe;
              return (
                <div key={link.id} className="bg-slate-900 p-4 rounded-xl flex items-center justify-between border border-slate-800 hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-[#00D3F3]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{link.label}</h3>
                      <p className="text-sm text-slate-400 truncate max-w-xs">{link.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-2xl font-bold">{link.clicks || 0}</div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider">Cliques</div>
                    </div>
                    <div className="flex gap-2 border-l border-slate-700 pl-4">
                      <button onClick={() => startEdit(link)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(link.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {links.length === 0 && !isAdding && (
              <div className="text-center py-12 text-slate-500">
                Nenhum link cadastrado.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(30,58,138,0.3),_transparent_70%)]" />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 animate-gradient-slow opacity-80" />
      
      {/* Admin Lock */}
      <button onClick={() => setShowPasswordModal(true)} className="absolute top-6 right-6 z-20 text-slate-500 hover:text-white transition-colors">
        <Lock className="w-6 h-6" />
      </button>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="z-10 text-center space-y-2 mb-10"
      >
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: 1, 
            y: 0,
            x: [0, -1, 1, -1, 0]
          }}
          transition={{ 
            duration: 0.8,
            x: { duration: 0.5, delay: 0.5 }
          }}
          className="text-4xl md:text-5xl font-bold tracking-tight text-white"
        >
          Link Hub - <span className="text-[#00D3F3]">Nexora</span>
        </motion.h1>
        <p className="text-slate-400 text-lg">Escolha o que você precisa</p>
      </motion.div>

      <div className="z-10 w-full max-w-md space-y-4">
        {links.map((link) => {
          const Icon = ICON_MAP[link.icon] || Globe;
          return (
            <motion.a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick(link.id)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="block w-full p-4 bg-[#0a0a0a] border border-[#00D3F3] rounded-xl hover:bg-[#1a1a1a] transition-colors font-medium shadow-lg hover:shadow-[#00D3F3]/20 flex items-center gap-3 group"
            >
              <div className="w-6 flex justify-center">
                <Icon className="w-5 h-5 text-[#00D3F3] group-hover:scale-110 transition-transform" />
              </div>
              <span className="flex-grow text-center">{link.label}</span>
            </motion.a>
          );
        })}
        {links.length === 0 && (
          <div className="text-center text-slate-500 py-10">Carregando links...</div>
        )}
      </div>

      {/* Floating WhatsApp Button */}
      <motion.a
        href="https://wa.me/5551981794338"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackClick("whatsapp")}
        className="fixed bottom-6 right-6 p-4 bg-[#25D366] rounded-full shadow-lg hover:scale-110 transition-transform z-50 flex items-center justify-center cursor-pointer"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <Phone className="w-8 h-8 text-white" />
      </motion.a>
    </div>
  );
}
