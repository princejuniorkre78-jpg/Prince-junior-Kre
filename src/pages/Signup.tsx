import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { UserRole } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Signup() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      const displayName = `${firstName} ${lastName}`;
      await updateProfile(user, { displayName });

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: UserRole.TECHNICIAN,
        createdAt: new Date(),
      });

      toast.success('Compte créé avec succès');
      navigate('/');
    } catch (error: any) {
      toast.error('Erreur lors de la création du compte: ' + (error.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-app-bg relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-lg space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center font-bold text-app-bg shadow-[0_0_40px_rgba(0,255,136,0.3)] mx-auto mb-6 text-2xl">
            PC
          </div>
          <h1 className="text-4xl font-bold tracking-tighter text-text-bright">REJOINDRE DOCTEUR PC</h1>
          <p className="text-text-dim font-medium">Créez votre compte technicien ou administrateur.</p>
        </div>

        <div className="glass-card shadow-2xl relative z-10">
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Prénom</Label>
                <Input 
                  id="firstName" 
                  placeholder="Jean" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent"
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Nom</Label>
                <Input 
                  id="lastName" 
                  placeholder="Koffi" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent"
                  required 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="jean.koffi@docteur-pc.ci" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent"
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold text-text-dim uppercase tracking-wider ml-1">Mot de passe</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/5 border-glass-border h-12 rounded-xl text-text-bright focus:ring-accent"
                required 
              />
            </div>
            
            <Button type="submit" className="w-full h-14 bg-accent hover:bg-accent/90 text-app-bg font-bold rounded-xl shadow-lg transition-all mt-2" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" /> : null}
              Finaliser l'inscription
            </Button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-text-dim">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-accent hover:underline font-bold">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
