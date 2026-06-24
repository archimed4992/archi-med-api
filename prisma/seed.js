// prisma/seed.js
// Données initiales — lancé via: npx prisma db seed

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ─── Nettoyage ────────────────────────────────────────────────
  await prisma.notification.deleteMany()
  await prisma.bulletin.deleteMany()
  await prisma.presence.deleteMany()
  await prisma.planning.deleteMany()
  await prisma.absence.deleteMany()
  await prisma.document.deleteMany()
  await prisma.session.deleteMany()
  await prisma.student.deleteMany()
  await prisma.user.deleteMany()
  await prisma.company.deleteMany()

  // ─── Entreprises ─────────────────────────────────────────────
  const techlab = await prisma.company.create({
    data: {
      name: 'TechLab SAS',
      contact: 'Marie Dupont',
      email: 'techlab@partenaire.fr',
      tel: '06 12 34 56 78',
      secteur: 'Informatique',
      ville: 'Angers',
    },
  })

  const innovco = await prisma.company.create({
    data: {
      name: 'Innov&Co',
      contact: 'Pierre Martin',
      email: 'innovco@partenaire.fr',
      tel: '06 98 76 54 32',
      secteur: 'Marketing',
      ville: 'Nantes',
    },
  })

  console.log('✅ Entreprises créées')

  // ─── Utilisateurs ────────────────────────────────────────────
  const adminHash    = await bcrypt.hash('admin2024', 12)
  const techlabHash  = await bcrypt.hash('techlab2024', 12)
  const innovcoHash  = await bcrypt.hash('innovco2024', 12)

  await prisma.user.create({
    data: {
      email: 'admin@archi-med.fr',
      password: adminHash,
      role: 'ADMIN',
      name: 'Maëlle Aguenier',
      initials: 'MA',
    },
  })

  await prisma.user.create({
    data: {
      email: 'techlab@partenaire.fr',
      password: techlabHash,
      role: 'COMPANY',
      name: 'TechLab SAS',
      initials: 'TL',
      companyId: techlab.id,
    },
  })

  await prisma.user.create({
    data: {
      email: 'innovco@partenaire.fr',
      password: innovcoHash,
      role: 'COMPANY',
      name: 'Innov&Co',
      initials: 'IC',
      companyId: innovco.id,
    },
  })

  console.log('✅ Utilisateurs créés')

  // ─── Apprenants ───────────────────────────────────────────────
  const camille = await prisma.student.create({
    data: { nom: 'Camille Durand', email: 'camille@ecole.fr', formation: 'SAMA', statut: 'ENTREPRISE', moyenne: 14.2, tuteur: 'M. Lefebvre',  companyId: techlab.id, dossier: 'COMPLET' },
  })
  const noah = await prisma.student.create({
    data: { nom: 'Noah Martin',    email: 'noah@ecole.fr',    formation: 'SAMA', statut: 'ECOLE',      moyenne: 12.8, tuteur: 'Mme Rousseau', companyId: techlab.id, dossier: 'COMPLET' },
  })
  const lea = await prisma.student.create({
    data: { nom: 'Léa Bernard',    email: 'lea@ecole.fr',     formation: 'SAMA', statut: 'ENTREPRISE', moyenne: 15.0, tuteur: 'M. Girard',    companyId: techlab.id, dossier: 'INCOMPLET' },
  })
  const yassine = await prisma.student.create({
    data: { nom: 'Yassine Amara',  email: 'yassine@ecole.fr', formation: 'SAMA', statut: 'ABSENT',     moyenne: 11.5, tuteur: 'M. Lefebvre',  companyId: techlab.id, dossier: 'COMPLET' },
  })
  const sara = await prisma.student.create({
    data: { nom: 'Sara Ndiaye',    email: 'sara@ecole.fr',    formation: 'SAMA', statut: 'ENTREPRISE', moyenne: 16.1, tuteur: 'Mme Petit',    companyId: innovco.id, dossier: 'COMPLET' },
  })
  const ilyes = await prisma.student.create({
    data: { nom: 'Ilyes Kaci',     email: 'ilyes@ecole.fr',   formation: 'SAMA', statut: 'ECOLE',      moyenne: 13.0, tuteur: 'M. Dumont',    companyId: innovco.id, dossier: 'INCOMPLET' },
  })

  console.log('✅ Apprenants créés')

  // ─── Planning ─────────────────────────────────────────────────
  const week = '2024-W20'
  await prisma.planning.createMany({
    data: [
      { studentId: camille.id, weekLabel: week, lundi: 'ENT',   mardi: 'ENT',   mercredi: 'ENT',   jeudi: 'ENT',   vendredi: 'ENT' },
      { studentId: noah.id,    weekLabel: week, lundi: 'ENT',   mardi: 'ECOLE', mercredi: 'ENT',   jeudi: 'ECOLE', vendredi: 'ENT' },
      { studentId: lea.id,     weekLabel: week, lundi: 'ENT',   mardi: 'ENT',   mercredi: 'ENT',   jeudi: 'ENT',   vendredi: 'ENT' },
      { studentId: yassine.id, weekLabel: week, lundi: 'ABS',   mardi: 'ABS',   mercredi: 'ABS',   jeudi: 'ABS',   vendredi: 'ABS' },
      { studentId: sara.id,    weekLabel: week, lundi: 'ENT',   mardi: 'ENT',   mercredi: 'ECOLE', jeudi: 'ENT',   vendredi: 'ENT' },
      { studentId: ilyes.id,   weekLabel: week, lundi: 'ECOLE', mardi: 'ECOLE', mercredi: 'ENT',   jeudi: 'ENT',   vendredi: 'ENT' },
    ],
  })

  console.log('✅ Plannings créés')

  // ─── Absences ────────────────────────────────────────────────
  await prisma.absence.createMany({
    data: [
      { studentId: yassine.id, companyId: techlab.id, date: new Date('2024-05-20'), motif: 'NON_JUSTIFIEE', statut: 'NON_JUSTIFIEE' },
      { studentId: yassine.id, companyId: techlab.id, date: new Date('2024-05-21'), motif: 'NON_JUSTIFIEE', statut: 'NON_JUSTIFIEE' },
    ],
  })

  console.log('✅ Absences créées')

  // ─── Présences (mai 2024) ────────────────────────────────────
  const presenceDays = [1,2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24].map(d => ({
    studentId: camille.id,
    date: new Date(`2024-05-${String(d).padStart(2,'0')}`),
    statut: 'PRESENT',
  }))
  await prisma.presence.createMany({ data: presenceDays })

  console.log('✅ Présences créées')

  // ─── Documents ───────────────────────────────────────────────
  await prisma.document.createMany({
    data: [
      { nom: 'Convention de formation — Camille Durand', type: 'CONVENTION', statut: 'SIGNE',    companyId: techlab.id, studentId: camille.id },
      { nom: 'Livret de suivi S1 — Noah Martin',         type: 'LIVRET',     statut: 'A_SIGNER', companyId: techlab.id, studentId: noah.id    },
      { nom: 'Feuille de présence Mai 2024 — TechLab',   type: 'PRESENCE',   statut: 'ENVOYE',   companyId: techlab.id                        },
      { nom: 'Convention de formation — Sara Ndiaye',    type: 'CONVENTION', statut: 'SIGNE',    companyId: innovco.id, studentId: sara.id    },
    ],
  })

  console.log('✅ Documents créés')

  // ─── Notifications ───────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      { titre: 'Nouveau planning semaine 20',           corps: 'Le planning de la semaine 20–24 mai est disponible.',        companyId: null,        unread: true },
      { titre: 'Absence signalée — Yassine Amara',      corps: 'Une absence non justifiée a été signalée le 20/05/2024.',    companyId: techlab.id,  unread: true },
      { titre: 'Document à signer',                     corps: 'Le livret de suivi S1 de Noah Martin nécessite votre signature.', companyId: techlab.id, unread: true },
      { titre: 'Bienvenue sur l\'Extranet ARCHI-MED',   corps: 'Votre espace partenaire est désormais actif.',               companyId: innovco.id,  unread: false },
    ],
  })

  console.log('✅ Notifications créées')
  console.log('\n🎉 Seed terminé avec succès !')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
