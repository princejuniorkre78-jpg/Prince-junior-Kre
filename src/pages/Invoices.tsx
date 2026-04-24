import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Invoice, Repair, Client, InvoiceStatus } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { FileText, Printer, Download, Eye, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const iQuery = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'));
      const iSnap = await getDocs(iQuery);
      setInvoices(iSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice)));

      const rSnap = await getDocs(collection(db, 'repairs'));
      setRepairs(rSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Repair)));

      const cSnap = await getDocs(collection(db, 'clients'));
      setClients(cSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    return client ? `${client.firstName} ${client.lastName}` : 'Client inconnu';
  };

  const getRepairInfo = (id: string) => {
    const repair = repairs.find(r => r.id === id);
    return repair ? repair.deviceModel : 'Inconnu';
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-tight text-text-bright">Factures & Devis</h2>
          <p className="text-text-dim font-medium">Gestion financière et édition de documents PDF.</p>
        </div>

        <Button className="bg-accent hover:bg-accent/90 text-app-bg font-black rounded-2xl py-6 px-8 shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all flex items-center gap-2 group text-sm uppercase tracking-tight">
          <Plus size={18} strokeWidth={3} className="group-hover:scale-110 transition-transform" />
          Créer une facture
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-text-dim uppercase tracking-wider">Total encaissé</p>
            <h3 className="text-2xl font-black text-accent mt-1">0 <span className="text-xs">FCFA</span></h3>
          </div>
          <div className="p-3 bg-accent/10 rounded-xl">
             <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_8px_rgba(0,255,136,0.5)]" />
          </div>
        </div>
        <div className="glass-card flex items-center justify-between opacity-60">
          <div>
            <p className="text-[10px] font-bold text-text-dim uppercase tracking-wider">En attente</p>
            <h3 className="text-2xl font-black text-orange-400 mt-1">0 <span className="text-xs">FCFA</span></h3>
          </div>
        </div>
        <div className="glass-card flex items-center justify-between bg-white/5">
          <div>
            <p className="text-[10px] font-bold text-text-dim uppercase tracking-wider">Factures émises</p>
            <h3 className="text-2xl font-black text-text-bright mt-1">{invoices.length}</h3>
          </div>
        </div>
      </div>

      <div className="glass-card shadow-2xl space-y-6 !p-0 overflow-hidden">
        <div className="p-8 border-b border-glass-border bg-white/2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <h3 className="text-lg font-bold">Registre des transactions</h3>
           <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-dim uppercase tracking-widest mr-2">Filtrer par:</span>
              <Button variant="ghost" className="text-[10px] font-bold uppercase tracking-widest h-8 bg-white/5 border border-glass-border rounded-lg">Tout</Button>
              <Button variant="ghost" className="text-[10px] font-bold uppercase tracking-widest h-8 opacity-40">Mois</Button>
           </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-glass-border hover:bg-transparent">
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest pl-8 py-5">Référence</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Client</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Objet technique</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Date émission</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Statut</TableHead>
                <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest text-right pr-8">Paiement</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length === 0 ? (
                <TableRow className="border-none">
                  <TableCell colSpan={6} className="text-center py-24 text-text-dim font-medium italic">
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <span className="w-2 h-2 bg-accent rounded-full animate-ping" />
                        Chargement de la comptabilité...
                      </span>
                    ) : 'Aucun flux financier détecté'}
                  </TableCell>
                </TableRow>
              ) : (
                invoices.map((inv) => (
                  <TableRow key={inv.id} className="border-white/5 hover:bg-white/3 transition-all cursor-pointer group">
                    <TableCell className="pl-8 py-6">
                      <div className="flex items-center gap-3 font-black text-text-bright">
                         <div className="p-2 bg-white/5 rounded-lg group-hover:border-accent group-hover:text-accent transition-all border border-transparent">
                           <FileText size={16} />
                         </div>
                         #{inv.invoiceNumber?.toUpperCase() || inv.id.slice(0, 8).toUpperCase()}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-bold text-text-bright">{getClientName(inv.clientId)}</TableCell>
                    <TableCell className="text-sm text-text-dim font-medium italic">{getRepairInfo(inv.repairId)}</TableCell>
                    <TableCell className="text-text-dim text-[11px] font-bold uppercase tracking-tighter">
                      {inv.createdAt?.toDate ? format(inv.createdAt.toDate(), 'dd/MM/yyyy') : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded inline-block ${inv.status === InvoiceStatus.PAID ? 'bg-accent/20 text-accent ring-1 ring-accent/30' : 'bg-orange-500/20 text-orange-400 ring-1 ring-orange-500/30'}`}>
                        {inv.status}
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-8 flex items-center justify-end gap-3 h-full">
                       <div className="text-right mr-2">
                          <p className="text-base font-black text-text-bright">{(inv.amount || 0).toLocaleString('fr-FR')} <span className="text-[10px] text-accent">FCFA</span></p>
                       </div>
                       <Button variant="ghost" size="icon" className="h-10 w-10 bg-white/5 hover:bg-white/10 text-accent transition-all border border-glass-border rounded-xl">
                          <Download size={18} />
                       </Button>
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
