import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Connexion réussie');
      navigate('/');
    } catch (error: any) {
      toast.error('Échec de la connexion: ' + (error.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-app-bg relative overflow-hidden">
      {/* Background blobs for aesthetic */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center font-bold text-app-bg shadow-[0_0_40px_rgba(0,255,136,0.4)] mx-auto mb-6 text-2xl">
            PC
          </div>
          <h1 className="text-4xl font-bold tracking-tighter text-text-bright">DOCTEUR PC</h1>
          <p className="text-text-dim font-medium">Bienvenue ! Connectez-vous à votre compte.</p>
        </div>

        <div className="glass-card !rounded-3xl shadow-2xl relative z-10 border border-t-white/20">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Email professionnel</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nom@docteur-pc.ci" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright placeholder:text-text-dim/50 focus:ring-accent focus:border-accent"
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Mot de passe</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright placeholder:text-text-dim/50 focus:ring-accent focus:border-accent"
                required 
              />
            </div>
            
            <Button type="submit" className="w-full h-14 bg-accent hover:bg-accent/90 text-app-bg font-bold rounded-xl shadow-[0_0_20px_rgba(0,255,136,0.2)] transition-all text-base mt-2" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" /> : null}
              Accéder au portail
            </Button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-text-dim">
              Pas encore de compte ?{' '}
              <Link to="/signup" className="text-accent hover:underline font-bold">
                Créer un compte
              </Link>
            </p>
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-[10px] text-text-dim uppercase tracking-[3px] font-bold">docteur-pc.ci © 2026</p>
        </div>
      </div>
    </div>
  );
}
