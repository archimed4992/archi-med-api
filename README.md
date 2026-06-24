# 📘 Guide de déploiement — Extranet ARCHI-MED Backend

## Stack
- **Next.js 14** — framework + API Routes serverless
- **Neon** — PostgreSQL serverless (plan gratuit)
- **Prisma** — ORM
- **Vercel** — hébergement (plan gratuit via GitHub)
- **bcryptjs + jsonwebtoken** — authentification JWT

---

## 1. Créer la base de données Neon (gratuit)

1. Aller sur [https://console.neon.tech](https://console.neon.tech)
2. Créer un compte → **New Project** → nommer le projet `archi-med`
3. Choisir la région **Europe West** (Frankfurt ou Paris)
4. Dans **Connection Details**, noter :
   - **Pooled connection string** → `DATABASE_URL`
   - **Direct connection string** → `DIRECT_URL`

---

## 2. Configuration locale

```bash
# Cloner / créer le repo
git clone https://github.com/votre-compte/extranet-archi-med.git
cd extranet-archi-med

# Copier le fichier d'environnement
cp .env.example .env.local

# Éditer .env.local et remplir DATABASE_URL, DIRECT_URL, JWT_SECRET
```

Générer un JWT_SECRET fort :
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 3. Installation et initialisation DB

```bash
# Installer les dépendances
npm install

# Générer le client Prisma
npx prisma generate

# Créer les tables en base (pas de migration, push direct)
npx prisma db push

# Peupler avec les données de démo
node prisma/seed.js
```

Ou tout en une commande :
```bash
npm run setup
```

---

## 4. Lancer en local

```bash
npm run dev
# → http://localhost:3000

# Tester la connexion DB
curl http://localhost:3000/api/health

# Tester le login admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@archi-med.fr","password":"admin2024","role":"admin"}'
```

---

## 5. Déploiement sur Vercel

### 5a. Pousser sur GitHub
```bash
git init
git add .
git commit -m "feat: backend extranet archi-med"
git branch -M main
git remote add origin https://github.com/votre-compte/extranet-archi-med.git
git push -u origin main
```

### 5b. Connecter à Vercel
1. Aller sur [https://vercel.com](https://vercel.com) → **Add New Project**
2. Importer le repo GitHub
3. Framework détecté : **Next.js** ✅
4. Ajouter les **Variables d'environnement** :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | votre pooled connection string Neon |
| `DIRECT_URL` | votre direct connection string Neon |
| `JWT_SECRET` | votre clé aléatoire générée |
| `NEXT_PUBLIC_APP_URL` | `https://votre-app.vercel.app` |

5. Cliquer **Deploy** → Vercel build et déploie automatiquement

### 5c. Post-déploiement
```bash
# Vérifier que l'API répond
curl https://votre-app.vercel.app/api/health
```

---

## 6. Routes API disponibles

### Auth
| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/login` | Connexion → retourne un token JWT |
| GET  | `/api/auth/me` | Utilisateur courant (token requis) |

### Entreprises
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/companies` | Liste (admin) ou sa propre fiche (entreprise) |
| POST | `/api/companies` | Créer une entreprise (admin) |
| GET  | `/api/companies/:id` | Détail avec apprenants et docs |
| PATCH | `/api/companies/:id` | Modifier |
| DELETE | `/api/companies/:id` | Supprimer |

### Apprenants
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/students` | Liste filtrée selon le rôle |
| POST | `/api/students` | Créer (admin) |
| GET  | `/api/students/:id` | Détail complet |
| PATCH | `/api/students/:id` | Modifier |
| DELETE | `/api/students/:id` | Supprimer |

### Absences
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/absences` | Liste |
| POST | `/api/absences` | Signaler une absence |
| PATCH | `/api/absences/:id` | Justifier / modifier |
| DELETE | `/api/absences/:id` | Supprimer |

### Planning
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/planning?week=2024-W20` | Planning d'une semaine |
| POST | `/api/planning` | Créer/MAJ (upsert) |

### Présences
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/presences?studentId=x&month=2024-05` | Présences filtrées |
| POST | `/api/presences` | Enregistrer une présence (upsert) |

### Documents
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/documents` | Liste filtrée |
| POST | `/api/documents` | Référencer un doc |
| PATCH | `/api/documents/:id` | Modifier statut / URL |
| DELETE | `/api/documents/:id` | Supprimer |

### Bulletins
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/bulletins?studentId=x` | Liste |
| POST | `/api/bulletins` | Ajouter un bulletin |

### Notifications
| Méthode | Route | Description |
|---|---|---|
| GET  | `/api/notifications` | Notifications de l'utilisateur |
| POST | `/api/notifications` | Créer (admin) |
| PATCH | `/api/notifications/:id/read` | Marquer comme lue |

### Dashboard
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Agrégats pour le tableau de bord |

### Santé
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | Vérifie la connexion DB |

---

## 7. Utilisation depuis le front-end HTML

Dans `extranet-archi-med.html`, remplacer les données statiques :

```javascript
// Remplacer les constantes USERS, COMPANIES, STUDENTS...
// par des appels à l'API :

const API = 'https://votre-app.vercel.app'
let TOKEN = localStorage.getItem('archi_token')

async function apiGet(path) {
  const res = await fetch(API + path, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  })
  return res.json()
}

async function apiPost(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(body)
  })
  return res.json()
}

// Login
async function doLogin() {
  const email = document.getElementById('email-input').value
  const password = document.getElementById('password-input').value
  const data = await apiPost('/api/auth/login', { email, password, role: currentRole })
  if (data.token) {
    TOKEN = data.token
    localStorage.setItem('archi_token', TOKEN)
    currentUser = data.user
    // ... suite du login
  }
}
```

---

## 8. Limites du plan gratuit Vercel

| Ressource | Limite gratuite |
|---|---|
| Bandwidth | 100 GB/mois |
| Serverless function invocations | 100 000/mois |
| Function duration | 10s max |
| Build minutes | 6 000/mois |

✅ Ces limites sont largement suffisantes pour un extranet avec quelques dizaines d'utilisateurs.

**Neon (plan gratuit) :**
- 0.5 GB de stockage
- Compute auto-suspend après 5 min d'inactivité (cold start ~1s)
- 1 projet, 10 branches

---

## 9. Prochaines étapes recommandées

- [ ] **Upload de fichiers** : intégrer Vercel Blob ou Cloudflare R2 (gratuit 10 GB) pour les PDFs
- [ ] **Emails** : connecter Brevo (déjà en place chez ARCHI-MED) pour notifier les absences
- [ ] **Rate limiting** : ajouter `@vercel/kv` pour limiter les tentatives de login
- [ ] **Migrations** : passer de `db push` à `prisma migrate` avant la mise en production
- [ ] **CORS** : configurer `next.config.js` si le front est sur un domaine différent
