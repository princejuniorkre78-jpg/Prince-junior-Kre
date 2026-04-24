import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Client } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Plus, Search, UserPlus, Phone, Mail, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // New client form state
  const [newClient, setNewClient] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    setLoading(true);
    try {
      const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setClients(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
    } catch (error) {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddClient(e: React.FormEvent) {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'clients'), {
        ...newClient,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      toast.success('Client ajouté avec succès');
      setIsAddDialogOpen(false);
      setNewClient({ firstName: '', lastName: '', email: '', phone: '', address: '' });
      fetchClients();
    } catch (error) {
      toast.error('Erreur lors de l\'ajout du client');
    }
  }

  const filteredClients = clients.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-tight text-text-bright">Gestion Clients</h2>
          <p className="text-text-dim font-medium">Répertoire complet des clients de Docteur PC Côte d'Ivoire.</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90 text-app-bg font-black rounded-2xl py-6 px-8 shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all flex items-center gap-2 group text-sm uppercase tracking-tight">
              <UserPlus size={18} strokeWidth={3} className="group-hover:scale-110 transition-transform" />
              Ajouter Client
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] glass bg-app-bg border-glass-border p-0 overflow-hidden !rounded-[32px]">
            <div className="h-2 bg-accent w-full" />
            <div className="p-8 space-y-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-text-bright text-left">Nouveau Client</DialogTitle>
                <DialogDescription className="text-text-dim text-left">
                  Enregistrez un nouveau client dans la base de données.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddClient} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Prénom</Label>
                    <Input 
                      value={newClient.firstName}
                      onChange={e => setNewClient({...newClient, firstName: e.target.value})}
                      className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Nom</Label>
                    <Input 
                      value={newClient.lastName}
                      onChange={e => setNewClient({...newClient, lastName: e.target.value})}
                      className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Téléphone</Label>
                  <Input 
                    value={newClient.phone}
                    onChange={e => setNewClient({...newClient, phone: e.target.value})}
                    className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                    placeholder="+225 ..."
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Email</Label>
                  <Input 
                    type="email" 
                    value={newClient.email}
                    onChange={e => setNewClient({...newClient, email: e.target.value})}
                    className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">Adresse</Label>
                  <Input 
                    value={newClient.address}
                    onChange={e => setNewClient({...newClient, address: e.target.value})}
                    className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent placeholder:text-text-dim/30"
                  />
                </div>
                <Button type="submit" className="w-full h-14 bg-accent hover:bg-accent/90 text-app-bg font-black rounded-xl text-md uppercase tracking-tight shadow-lg transition-all mt-4">
                  Finaliser l'enregistrement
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
              placeholder="Rechercher par nom, téléphone, email..." 
              className="pl-12 bg-white/5 border-glass-border h-12 rounded-2xl focus:ring-accent text-text-bright placeholder:text-text-dim/50"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
             <div className="bg-accent/10 px-4 py-2 rounded-xl border border-accent/20">
                <span className="text-accent font-bold text-sm tracking-tight">{filteredClients.length} Contacts trouvés</span>
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-glass-border hover:bg-transparent">
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest pl-8 py-5">Client</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Coordonnées</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Adresse</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Date d'inscription</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest text-right pr-8">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.length === 0 ? (
                <TableRow className="border-none">
                  <TableCell colSpan={5} className="text-center py-24 text-text-dim">
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <span className="w-2 h-2 bg-accent rounded-full animate-ping" />
                        Chargement du répertoire...
                      </span>
                    ) : 'Aucun client trouvé'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client) => (
                  <TableRow key={client.id} className="border-white/5 hover:bg-white/3 transition-all cursor-pointer group">
                    <TableCell className="pl-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-text-bright font-bold border border-glass-border group-hover:border-accent/40 transition-colors">
                          {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                        </div>
                        <div className="font-bold text-text-bright text-base capitalize">
                           {client.firstName} {client.lastName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="flex items-center gap-1.5 text-sm text-text-bright font-medium hover:text-accent transition-colors">
                          <Phone size={14} className="text-text-dim" />
                          {client.phone}
                        </span>
                        {client.email && (
                          <span className="flex items-center gap-1.5 text-xs text-text-dim">
                            <Mail size={14} />
                            {client.email}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5 text-sm text-text-dim font-medium italic">
                        {client.address ? (
                          <><MapPin size={14} className="text-accent/50" /> {client.address}</>
                        ) : (
                          'Non renseignée'
                        )}
                      </span>
                    </TableCell>
                    <TableCell className="text-text-dim text-sm font-medium">
                      {client.createdAt?.toDate ? format(client.createdAt.toDate(), 'dd/MM/yyyy', { locale: fr }) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button variant="ghost" className="h-10 text-xs text-accent font-black uppercase tracking-tight bg-accent/5 hover:bg-accent hover:text-app-bg border border-accent/20 transition-all rounded-xl">Modifier</Button>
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
