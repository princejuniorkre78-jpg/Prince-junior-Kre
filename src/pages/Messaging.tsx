import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Client, Repair, RepairStatus } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Send, History, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Messaging() {
  const [clients, setClients] = useState<Client[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [targetClientId, setTargetClientId] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const cSnap = await getDocs(collection(db, 'clients'));
        setClients(cSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
        
        const rSnap = await getDocs(collection(db, 'repairs'));
        setRepairs(rSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Repair)));
      } catch (error) {
        toast.error('Erreur de chargement');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSendSMS = async () => {
    if (!targetClientId || !message) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    
    setIsSending(true);
    // Simulation logic
    setTimeout(() => {
      setIsSending(false);
      toast.success('SMS envoyé au client avec succès ! (Simulation)');
      setMessage('');
      setTargetClientId('');
    }, 2000);
  };

  const autofillTemplate = (repairId: string) => {
    const repair = repairs.find(r => r.id === repairId);
    if (!repair) return;
    
    const client = clients.find(c => c.id === repair.clientId);
    const clientName = client ? client.firstName : 'Client';
    
    if (repair.status === RepairStatus.FIXED) {
      setMessage(`Bonjour ${clientName}, Docteur PC vous informe que votre ordinateur (${repair.deviceModel}) est réparé et prêt à être récupéré. Prix: ${repair.actualPrice || repair.estimatedPrice} FCFA. Merci de nous faire confiance.`);
      setTargetClientId(repair.clientId);
    }
  };

  const fixedRepairs = repairs.filter(r => r.status === RepairStatus.FIXED);

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-bold tracking-tight text-text-bright">Messagerie SMS</h2>
        <p className="text-text-dim font-medium">Notifications automatiques & notifications de fin de réparation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Templates from Repairs */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card !rounded-3xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
               <div className="p-2 bg-accent/20 rounded-lg">
                 <CheckCircle2 size={24} className="text-accent" />
               </div>
               <div>
                 <h3 className="text-lg font-bold">Prêts à envoyer</h3>
                 <p className="text-xs text-text-dim">Sélectionnez une réparation terminée.</p>
               </div>
            </div>
            
            <div className="space-y-3">
              {fixedRepairs.length === 0 ? (
                <div className="text-center py-16 bg-white/2 rounded-2xl border border-dashed border-glass-border">
                  <p className="text-[10px] text-text-dim font-bold uppercase tracking-widest leading-loose mx-auto max-w-[120px]">Aucune réparation prête pour notification</p>
                </div>
              ) : (
                fixedRepairs.map((repair) => (
                  <button 
                    key={repair.id}
                    onClick={() => autofillTemplate(repair.id)}
                    className="w-full p-4 text-left glass bg-white/2 border-white/5 rounded-2xl hover:bg-white/10 hover:border-accent/40 transition-all group flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-sm text-text-bright">{repair.deviceModel}</p>
                      <p className="text-[10px] text-text-dim mt-1 uppercase tracking-tighter">Client: {clients.find(c => c.id === repair.clientId)?.firstName}</p>
                    </div>
                    <span className="text-[10px] bg-accent/20 text-accent px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase">Charger</span>
                  </button>
                ))
              )}
            </div>
          </div>
          
          <div className="glass-card bg-white/5 border-dashed border-glass-border flex flex-col items-center justify-center py-10 gap-3 text-center">
             <div className="p-3 bg-white/5 rounded-full border border-glass-border">
                <History size={24} className="text-text-dim" />
             </div>
             <p className="text-xs font-bold text-text-dim uppercase tracking-widest">Historique bientôt disponible</p>
          </div>
        </div>

        {/* SMS Form */}
        <div className="md:col-span-3">
          <div className="glass-card !p-0 overflow-hidden !rounded-[32px] border-white/20 shadow-2xl bg-white/2">
            <div className="h-2 bg-accent w-full" />
            <div className="p-8 lg:p-10 space-y-8">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center">
                   <Send size={24} className="text-accent" />
                 </div>
                 <h3 className="text-2xl font-bold">Rédiger un SMS</h3>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Destinataire</Label>
                <Select onValueChange={setTargetClientId} value={targetClientId}>
                  <SelectTrigger className="w-full h-14 bg-white/5 border-glass-border rounded-2xl text-text-bright focus:ring-accent">
                    <SelectValue placeholder="Choisir un client..." />
                  </SelectTrigger>
                  <SelectContent className="bg-app-bg border-glass-border text-text-bright">
                    {clients.map(c => (
                      <SelectItem key={c.id} value={c.id} className="focus:bg-accent focus:text-app-bg">
                        {c.firstName} {c.lastName} ({c.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Message</Label>
                <div className="relative">
                  <textarea 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full min-h-[220px] p-6 text-base bg-white/5 border border-glass-border rounded-[24px] focus:ring-2 focus:ring-accent focus:bg-white/10 transition-all outline-none text-text-bright placeholder:text-text-dim/30 resize-none leading-relaxed"
                    placeholder="Saisissez votre message ici..."
                  />
                  <div className="absolute bottom-4 right-6 text-[10px] text-text-dim font-bold uppercase tracking-widest flex items-center gap-2">
                    <span className={message.length > 160 ? 'text-orange-400' : ''}>{message.length} Caractères</span>
                    <span className="w-1 h-1 bg-text-dim rounded-full" />
                    <span>{Math.ceil(message.length / 160)} Segment</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-6">
                <Button 
                  onClick={handleSendSMS}
                  disabled={isSending || !targetClientId || !message}
                  className="w-full h-16 bg-accent hover:bg-accent/90 text-app-bg rounded-2xl shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all font-black text-lg uppercase tracking-tight"
                >
                  {isSending ? (
                    <span className="flex items-center gap-3">
                      Envoi en cours <span className="w-2 h-2 bg-app-bg rounded-full animate-bounce" />
                    </span>
                  ) : (
                    <span className="flex items-center gap-3">
                      Lancer l'expédition <Send size={20} strokeWidth={3} />
                    </span>
                  )}
                </Button>

                <div className="flex gap-4 p-5 bg-white/5 rounded-2xl border border-glass-border">
                  <AlertCircle size={20} className="text-accent shrink-0" />
                  <p className="text-[11px] text-text-dim leading-relaxed font-medium">
                    <span className="text-accent font-bold">INFO SYSTÈME:</span> Ce module fonctionne actuellement en mode simulation. Pour interfacer avec <span className="text-text-bright underline underline-offset-4 decoration-accent/30">Afric's Talking</span> ou <span className="text-text-bright underline underline-offset-4 decoration-accent/30">Twilio</span>, configurez vos clés API dans les réglages Atlas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
