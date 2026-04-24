import { useState, useEffect } from 'react';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Repair, Client, RepairStatus } from '../types';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Users, Wrench, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalClients: 0,
    activeRepairs: 0,
    revenue: "4,5M CFA", // Mocking based on theme
    pendingInvoices: 0
  });
  const [recentRepairs, setRecentRepairs] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const clientsSnap = await getDocs(collection(db, 'clients'));
        const repairsSnap = await getDocs(collection(db, 'repairs'));
        
        const repairs = repairsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Repair));
        
        setStats({
          totalClients: clientsSnap.size,
          activeRepairs: repairs.filter(r => r.status !== RepairStatus.FIXED && r.status !== RepairStatus.DELIVERED && r.status !== RepairStatus.CANCELLED).length,
          revenue: (repairs.reduce((acc, r) => acc + (r.actualPrice || 0), 0) / 1000000).toFixed(1) + "M CFA",
          pendingInvoices: 0
        });

        const recentQuery = query(collection(db, 'repairs'), orderBy('createdAt', 'desc'), limit(5));
        const recentSnap = await getDocs(recentQuery);
        setRecentRepairs(recentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Repair)));

      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const statCards = [
    { title: 'Clients Totaux', value: stats.totalClients, icon: Users, color: 'text-accent bg-accent/10' },
    { title: 'Réparations en cours', value: stats.activeRepairs, icon: Wrench, color: 'text-orange-400 bg-orange-400/10' },
    { title: 'Chiffre d\'Affaires', value: stats.revenue, icon: CheckCircle, color: 'text-green-400 bg-green-400/10' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-bold tracking-tight text-text-bright">Bienvenue, Administrateur</h2>
        <p className="text-text-dim font-medium">Docteur PC Côte d'Ivoire - Portail de gestion</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="glass-card flex items-center justify-between group hover:border-accent/40 transition-all duration-300">
            <div>
              <p className="text-xs font-bold text-text-dim uppercase tracking-wider">{stat.title}</p>
              <h3 className="text-3xl font-bold mt-2 text-text-bright">{stat.value}</h3>
            </div>
            <div className={`p-4 rounded-2xl ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
              <stat.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      {/* Content Area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 glass-card overflow-hidden !p-0">
          <div className="p-8 border-b border-glass-border flex justify-between items-center bg-white/2">
            <h3 className="text-xl font-bold">Dernières Réparations</h3>
            <Button variant="outline" className="border-accent text-accent hover:bg-accent hover:text-app-bg text-xs font-bold rounded-xl transition-all">
              Exporter PDF
            </Button>
          </div>
          <div className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-glass-border hover:bg-transparent">
                  <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest pl-8">Client</TableHead>
                  <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest">Appareil</TableHead>
                  <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest text-center">Statut</TableHead>
                  <TableHead className="text-[10px] text-text-dim uppercase font-bold tracking-widest text-right pr-8">SMS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRepairs.length === 0 ? (
                  <TableRow className="border-none">
                    <TableCell colSpan={4} className="text-center py-20 text-text-dim font-medium italic">
                      Aucune réparation récente
                    </TableCell>
                  </TableRow>
                ) : (
                  recentRepairs.map((repair) => (
                    <TableRow key={repair.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="pl-8 font-medium">Kiffou Koffi</TableCell>
                      <TableCell className="text-text-bright">{repair.deviceModel}</TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${repair.status === RepairStatus.FIXED ? 'bg-accent shadow-[0_0_8px_rgba(0,255,136,0.5)]' : 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.5)]'}`} />
                          <span className="text-xs font-semibold capitalize opacity-80">{repair.status.replace('_', ' ')}</span>
                        </span>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        {repair.status === RepairStatus.FIXED ? (
                          <span className="bg-accent/10 text-accent px-3 py-1.5 rounded-lg text-[10px] font-bold ring-1 ring-accent/30">Envoyé</span>
                        ) : (
                          <Button variant="ghost" className="h-7 text-[10px] border border-accent/30 text-accent hover:bg-accent hover:text-app-bg px-3 rounded-lg font-bold">Notifier</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="space-y-6">
          <div className="glass-card bg-accent text-app-bg !border-none flex flex-col gap-4">
            <h3 className="text-xl font-bold">Nouveau Client</h3>
            <p className="text-app-bg/70 text-sm font-medium">
              Enregistrer une nouvelle réparation pour un suivi optimal dans notre système.
            </p>
            <div className="space-y-3 mt-4">
              <Link to="/clients" className="w-full block">
                <Button className="w-full bg-app-bg text-accent hover:bg-app-bg/90 rounded-xl py-6 font-bold shadow-xl">
                  Ajouter Client
                </Button>
              </Link>
              <Link to="/repairs" className="w-full block">
                <Button className="w-full bg-accent/20 border border-app-bg/20 text-app-bg hover:bg-accent/30 rounded-xl py-6 font-bold">
                  Nouvelle Panne
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="glass-card space-y-4">
            <h3 className="text-sm font-bold text-text-dim uppercase tracking-widest">Guide Diagnostic</h3>
            <div className="space-y-2">
              <div className="p-3 bg-white/5 rounded-xl border border-glass-border flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors">
                <span className="text-sm font-medium">Écran cassé</span>
                <span className="text-text-dim">→</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-glass-border flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors">
                <span className="text-sm font-medium">Batterie / Charge</span>
                <span className="text-text-dim">→</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-glass-border flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors">
                <span className="text-sm font-medium">Logiciel / OS</span>
                <span className="text-text-dim">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
