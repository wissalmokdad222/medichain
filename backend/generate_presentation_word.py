# -*- coding: utf-8 -*-
import os
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def generate():
    doc = Document()
    
    # Titre Principal
    title = doc.add_heading('Présentation du Projet : MediChain AI', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph('Par Yassine et l\'équipe\nPlateforme Web3 & Intelligence Artificielle\n').alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_heading('1. Objectif du Projet', level=1)
    doc.add_paragraph("Créer une plateforme de santé moderne qui résout les problèmes de sécurité des données médicales et assiste les médecins dans leurs diagnostics grâce à l'IA.")

    doc.add_heading('2. Réalisation Étape par Étape (Preuves & Fichiers)', level=1)
    
    # Etape 1
    doc.add_heading('Étape 1 : Conception du Backend et de l\'API', level=2)
    doc.add_paragraph("Mise en place du serveur Python FastAPI, de la base de données et de l'authentification sécurisée (JWT).")
    p1 = doc.add_paragraph()
    p1.add_run("Fichiers de preuve : ").bold = True
    p1.add_run("\n- backend/models.py (Définition des tables utilisateurs, documents, consultations)\n- backend/schemas.py (Validation des données)\n- backend/main.py (Création des routes API /login, /register, etc.)")

    # Etape 2
    doc.add_heading('Étape 2 : Espace Patient & Partage Web3', level=2)
    doc.add_paragraph("Développement de l'interface permettant au patient de consulter son historique et d'autoriser ou révoquer l'accès aux médecins (concept de Smart Contract).")
    p2 = doc.add_paragraph()
    p2.add_run("Fichiers de preuve : ").bold = True
    p2.add_run("\n- frontend/src/app/dashboard/patient/page.tsx (Tableau de bord patient complet)\n- frontend/src/components/patient/HistoryTimeline.tsx (Historique chronologique)\n- frontend/src/components/patient/ShareAccessModal.tsx (Gestion des accès par le patient)")

    # Etape 3
    doc.add_heading('Étape 3 : Espace Hôpital & Laboratoire', level=2)
    doc.add_paragraph("Création de l'interface de transmission pour le SIH (Système d'Information Hospitalier). L'hôpital peut envoyer des analyses de sang ou radiologiques cryptées sur IPFS directement dans le dossier du patient.")
    p3 = doc.add_paragraph()
    p3.add_run("Fichiers de preuve : ").bold = True
    p3.add_run("\n- frontend/src/app/dashboard/hospital/page.tsx (Tableau de bord exclusif à l'hôpital)\n- backend/main.py (Route API 'POST /hospital/transmit' pour l'envoi sécurisé)")

    # Etape 4
    doc.add_heading('Étape 4 : Espace Médecin & Intégration de L\'Intelligence Artificielle', level=2)
    doc.add_paragraph("Interface permettant au médecin de chercher un patient, visualiser le dossier (y compris les analyses de l'hôpital) et rédiger un compte rendu de consultation. Intégration de l'IA qui détecte des mots-clés graves en temps réel.")
    p4 = doc.add_paragraph()
    p4.add_run("Fichiers de preuve : ").bold = True
    p4.add_run("\n- frontend/src/components/doctor/SearchRecord.tsx (Dossier complet du patient fusionnant IPFS et Analyses Labo)\n- frontend/src/components/doctor/CreateConsultationModal.tsx (Formulaire qui affiche en temps réel les Alertes Rouge de l'IA)\n- backend/main.py (Fonction 'analyze_consultation_text' avec l'algorithme des mots critiques comme : fièvre élevée, infection sévère)")

    # Etape 5
    doc.add_heading('Étape 5 : Espace Administrateur', level=2)
    doc.add_paragraph("Tableau de bord de gestion pour visualiser les statistiques de la plateforme sous forme de graphiques, et modérer le système.")
    p5 = doc.add_paragraph()
    p5.add_run("Fichiers de preuve : ").bold = True
    p5.add_run("\n- frontend/src/app/dashboard/admin/page.tsx (Affichage des diagrammes à barres, filtrage par rôle, système de suppression d'utilisateurs)\n- backend/main.py (Route sécurité 'DELETE /admin/users')")
    
    # Etape 6
    doc.add_heading('Étape 6 : UX/UI Design Premium et Splash Screen', level=2)
    doc.add_paragraph("Refonte totale du design de l'application pour offrir une expérience bluffante pour une présentation (Glassmorphism, ombres modernes, animations).")
    p6 = doc.add_paragraph()
    p6.add_run("Fichiers de preuve : ").bold = True
    p6.add_run("\n- frontend/src/app/page.tsx (Landing Page avec Splash Screen 'MEDICHAIN' au lancement, et cartes animées présentants les 4 espaces).")

    doc.add_page_break()

    # Scenario
    doc.add_heading('3. Plan de la Présentation (Démonstration en direct)', level=1)
    doc.add_paragraph("Pour la démonstration devant la classe, veuillez suivre ces étapes précises :")
    doc.add_paragraph("1. Montrer le chargement de l'application depuis la page d'accueil (Le Splash screen impressionnera l'auditoire).")
    doc.add_paragraph("2. Connectez le rôle 'Hôpital' pour transférer un résultat d'analyse vers le patient Yassine.")
    doc.add_paragraph("3. Connectez le rôle 'Patient', montrez la visualisation du portefeuille Web3 et autorisez l'accès au Médecin.")
    doc.add_paragraph("4. Connectez le rôle 'Médecin', ouvrez le dossier patient contenant l'analyse de l'Hôpital.")
    doc.add_paragraph("5. Créez une nouvelle consultation, tapez 'Patient a une confusion mentale et une inflammation sévère'.")
    doc.add_paragraph("6. Envoyez la consultation et montrez l'Alerte IA Critique rouge s'afficher en grand à l'écran, justifiant l'utilité clinique du code backend.")
    doc.add_paragraph("7. Terminez sur l'interface Administrateur pour montrer les statistiques globales avec les graphiques de la plateforme.")

    file_path = os.path.join(os.getcwd(), 'Presentation_Classe_MediChain.docx')

    doc.save(file_path)
    print(f"FICHIER_CREE:{file_path}")

if __name__ == '__main__':
    generate()
