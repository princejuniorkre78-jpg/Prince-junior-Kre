import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Repair, Client, RepairStatus } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Wrench, Plus, Search, Filter, Monitor, PenLine } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Repairs() {
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // New repair form state
  const [newRepair, setNewRepair] = useState({
    clientId: '',
    deviceModel: '',
    problemDescription: '',
    status: RepairStatus.PENDING,
    estimatedPrice: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const rQuery = query(collection(db, 'repairs'), orderBy('createdAt', 'desc'));
      const rSnap = await getDocs(rQuery);
      setRepairs(rSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Repair)));

      const cSnap = await getDocs(collection(db, 'clients'));
      setClients(cSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddRepair(e: React.FormEvent) {
    e.preventDefault();
    if (!newRepair.clientId) {
      toast.error('Veuillez sélectionner un client');
      return;
    }
    try {
      await addDoc(collection(db, 'repairs'), {
        ...newRepair,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      toast.success('Réparation enregistrée');
      setIsAddDialogOpen(false);
      setNewRepair({ clientId: '', deviceModel: '', problemDescription: '', status: RepairStatus.PENDING, estimatedPrice: 0 });
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  }

  async function updateStatus(repairId: string, newStatus: RepairStatus) {
    try {
      await updateDoc(doc(db, 'repairs', repairId), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
      toast.success('Statut mis à jour');
      fetchData();
    } catch (error) {
      toast.error('Erreur de mise à jour');
    }
  }

  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    return client ? `${client.firstName} ${client.lastName}` : 'Client inconnu';
  };

  const getStatusDisplay = (status: RepairStatus) => {
    switch (status) {
      case RepairStatus.PENDING: return <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-400" /> <span className="opacity-80">En attente</span></span>;
      case RepairStatus.IN_PROGRESS: return <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400" /> <span className="opacity-80">En cours</span></span>;
      case RepairStatus.FIXED: return <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_rgba(0,255,136,0.5)]" /> <span className="opacity-80 font-bold text-accent">Prêt</span></span>;
      case RepairStatus.DELIVERED: return <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-400" /> <span className="opacity-80">Livré</span></span>;
      case RepairStatus.CANCELLED: return <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-400" /> <span className="opacity-80">Annulé</span></span>;
      default: return status;
    }
  };

  const filteredRepairs = repairs.filter(r => 
    r.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getClientName(r.clientId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-tight text-text-bright">Gestion Pannes</h2>
          <p className="text-text-dim font-medium">Suivi technique et état d'avancement des réparations.</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90 text-app-bg font-black rounded-2xl py-6 px-8 shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all flex items-center gap-2 group text-sm uppercase tracking-tight">
              <Plus size={18} strokeWidth={3} className="group-hover:rotate-90 transition-transform duration-300" />
              Nouvelle Intervention
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] glass bg-app-bg border-glass-border p-0 overflow-hidden !rounded-[32px]">
            <div className="h-2 bg-accent w-full" />
            <div className="p-8 space-y-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-text-bright text-left">Fiche Technique</DialogTitle>
                <DialogDescription className="text-text-dim text-left">
                  Renseignez les détails de la panne et le client associé.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddRepair} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Client Associé</Label>
                  <Select onValueChange={v => setNewRepair({...newRepair, clientId: v})} value={newRepair.clientId}>
                    <SelectTrigger className="w-full h-12 bg-white/5 border-glass-border rounded-xl text-text-bright focus:ring-accent">
                      <SelectValue placeholder="Choisir un client..." />
                    </SelectTrigger>
                    <SelectContent className="bg-app-bg border-glass-border text-text-bright">
                      {clients.map(c => (
                        <SelectItem key={c.id} value={c.id} className="focus:bg-accent focus:text-app-bg">{c.firstName} {c.lastName} ({c.phone})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Appareil (Marque / Modèle / S/N)</Label>
                  <Input 
                    placeholder="ex: MacBook Pro 16 M2 Silver" 
                    value={newRepair.deviceModel}
                    onChange={e => setNewRepair({...newRepair, deviceModel: e.target.value})}
                    className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Symptômes Déclarés</Label>
                  <textarea 
                    className="w-full min-h-[120px] bg-white/5 border border-glass-border rounded-xl p-4 text-sm text-text-bright focus:ring-accent outline-none placeholder:text-text-dim/30"
                    placeholder="Décrivez précisément la panne..."
                    value={newRepair.problemDescription}
                    onChange={e => setNewRepair({...newRepair, problemDescription: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Devis Estimé (FCFA)</Label>
                  <Input 
                    type="number"
                    value={newRepair.estimatedPrice}
                    onChange={e => setNewRepair({...newRepair, estimatedPrice: parseInt(e.target.value) || 0})}
                    className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                  />
                </div>
                <Button type="submit" className="w-full h-14 bg-accent hover:bg-accent/90 text-app-bg font-black rounded-xl text-md uppercase tracking-tight shadow-xl transition-all mt-4">
                  Enregistrer l'intervention
                </Button>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card shadow-2xl space-y-6 !p-0 overflow-hidden">
        <div className="p-8 border-b border-glass-border bg-white/2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" size={18} />
            <Input 
              placeholder="Rechercher par modèle ou client..." 
              className="pl-12 bg-white/5 border-glass-border h-12 rounded-2xl focus:ring-accent text-text-bright placeholder:text-text-dim/50"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
             <div className="px-4 py-2 bg-white/5 border border-glass-border rounded-xl flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-400 rounded-full" />
                <span className="text-[10px] font-bold text-text-dim uppercase">En attente</span>
             </div>
             <div className="px-4 py-2 bg-white/5 border border-glass-border rounded-xl flex items-center gap-2">
                <span className="w-2 h-2 bg-accent rounded-full shadow-[0_0_8px_rgba(0,255,136,0.5)]" />
                <span className="text-[10px] font-bold text-accent uppercase">Prêt</span>
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-glass-border hover:bg-transparent">
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest pl-8 py-5">Intervention</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Client</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">État Actuel</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Devis</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Dernier Check</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest text-right pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRepairs.length === 0 ? (
                <TableRow className="border-none">
                  <TableCell colSpan={6} className="text-center py-24 text-text-dim font-medium italic">
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <span className="w-2 h-2 bg-accent rounded-full animate-ping" />
                        Chargement du atelier...
                      </span>
                    ) : 'Aucune réparation en cours'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredRepairs.map((repair) => (
                  <TableRow key={repair.id} className="border-white/5 hover:bg-white/3 transition-all group">
                    <TableCell className="pl-8 py-6">
                      <div className="flex items-center gap-3">
                        <Monitor size={18} className="text-text-dim group-hover:text-accent transition-colors" />
                        <span className="font-bold text-text-bright text-base">{repair.deviceModel}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-text-dim font-medium hover:text-text-bright transition-colors">{getClientName(repair.clientId)}</TableCell>
                    <TableCell>
                      <Select 
                        defaultValue={repair.status} 
                        onValueChange={(val) => updateStatus(repair.id, val as RepairStatus)}
                      >
                        <SelectTrigger className="h-9 w-[150px] bg-white/5 border-glass-border text-[10px] font-bold uppercase tracking-tight rounded-lg">
                          <SelectValue>{getStatusDisplay(repair.status)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-app-bg border-glass-border text-text-bright">
                          {Object.values(RepairStatus).map(s => (
                            <SelectItem key={s} value={s} className="capitalize text-xs focus:bg-accent focus:text-app-bg">{s.replace('_', ' ')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold text-text-bright">
                      {repair.estimatedPrice?.toLocaleString('fr-FR')} <span className="text-[10px] text-accent">FCFA</span>
                    </TableCell>
                    <TableCell className="text-text-dim text-[11px] font-medium uppercase tracking-tighter">
                      {repair.updatedAt?.toDate ? format(repair.updatedAt.toDate(), 'dd MMM HH:mm', { locale: fr }) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right pr-8">
                       <Button variant="ghost" className="h-10 text-xs text-text-bright font-black uppercase tracking-tight bg-white/5 hover:bg-white/10 border border-glass-border transition-all rounded-xl">Détails</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
