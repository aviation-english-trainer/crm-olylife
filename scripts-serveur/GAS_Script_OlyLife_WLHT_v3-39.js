// ═══════════════════════════════════════════════════════════════════
// SCRIPT GOOGLE APPS — CRM OLYLIFE WLHT v2
// v3.15 — CAMPAGNES E-MAIL (Systeme.io) & CONSENTEMENT
//         · le CRM pilote les campagnes par TAGS Systeme.io (API publique) : oly_decouverte / oly_reseau / oly_stop + ref_<équipe>
//         · inscription seulement si e-mail + consentement tracé (emailConsent, emailConsentLe, emailConsentSrc)
//         · passage « Dans le réseau » / « Abandon » → bascule automatique de parcours côté serveur
//         · webhook Systeme.io « Tag ajouté » : oly_desinscrit (règle « désabonné ») → consentement retiré ; oly_fin_* → campagne terminée
// v3.27 · POINTS D'ESSAI HORS RÉSEAU (crossline / upline) : op saveEssaisExt (admin + gestionnaire) → config.params.essaisExt,
//         visibles par toute l'équipe sur la carte, sans fiche contact.
// v3.26 · CARTE DES ESSAIS : config.essais = tous les contacts « accepte de faire essayer » (données réduites : nom, ville,
//         position, appareils, mode d'essai, gestionnaire), visibles par tous les membres quel que soit leur périmètre.
// v3.25 · Connexion : code d'accès accepté quelle que soit la casse, espaces ignorés.
// v3.24 · ZOOM : op zoomAgenda — événement Google Agenda « 🎥 Visio Zoom » (lien en lieu, invitation au contact et au gestionnaire, rappel 30 min).
// v3.23 · ZOOM : lien Zoom personnel par membre (zoomUrl — Mon profil / formulaire d'accès), repli config.params.liens.zoom.
// v3.22 · ADRESSES : une seule adresse (facturation = livraison par défaut) ; livraison à une autre adresse / autre
//         personne (livNom, livPrenom, livTel, livEmail, livAdresse, livCp, livVille, livPays) reçue du formulaire d'inscription
//         et reportée dans la fiche à l'intégration. Les anciens champs fact* restent acceptés (compatibilité).
// v3.21 · DEMANDES (formulaires publics) : e-mail de la personne « par qui avez-vous entendu parler » (viaEmail) et e-mail
//         de remerciement à cette personne (nom, prénom, e-mail, téléphone seulement) · récapitulatif e-mail au demandeur
//         (tout ce qu'il a saisi, mot de passe jamais repris, pièce masquée) · alerte aussi à l'e-mail du profil du super-admin
//         · la demande garde la liste des destinataires (alerteA) · pièce d'identité recopiée dans la fiche à l'intégration.
// v3.20 · CONSENTEMENT PAR LIEN : page publique consentement.html?r=<lien du membre>&c=<id fiche> → op consentInfo / consent
//         (consentement e-mail tracé emailConsentSrc = 'lien', inscription Découverte automatique) ; limite 30 / h par lien.
//         · NOTIFICATIONS PUSH (OneSignal) : propriété de script ONESIGNAL_KEY (clé REST) + App ID dans Administration → Liens.
//           pushSend_() : nouvelle demande, RDV Calendly, avance / don enregistré, rappel d'avance → téléphones des membres concernés.
// v3.19 · SUPER-ADMIN & DROITS : le compte « root » (ADMIN_CODE) est le super-admin — lui seul crée / modifie / retire
//         des administrateurs (op saveUsers) et enregistre la matrice des droits (config.params.droits, op saveConfig).
//         Droits « clients / prospects » appliqués côté serveur : formulaires publics, campagnes automatiques,
//         e-mails d'annonce et rappels courtois d'avances. · saveMyProfile enregistre aussi le lien Calendly personnel.
// v3.18 · AVANCES & DONS — e-mails d'annonce automatiques dès l'enregistrement (op upsert) : au bénéficiaire, à la personne
//         qui avance / donne (gestionnaire, référent ou client), aux gestionnaires de la fiche et à l'admin, avec le message
//         WhatsApp prêt pour chacun ; marquage a.notifLe / a.notifA renvoyé à l'app (clé « notif »)
//         · rappels d'avances J-3 · veille · J : le bénéficiaire reçoit aussi un rappel courtois par e-mail (jamais en retard)
//         · les dons : annonce + remerciement, aucun rappel
// v3.17 · correctif pull : saveDB_ après payload_ pour persister les pubTokens (bug « Lien invalide »)
// v3.16 · formulaires publics (lien de l'admin) : « Par qui en avez-vous entendu parler ? » → téléphone reconnu → demande
//         rattachée au bon référent / gestionnaire, journal dans la fiche de la personne qui a recommandé, e-mail d'alerte adapté
//         · inscription automatique à la campagne « Découverte » de tout contact À contacter / En cours / Prêt ayant e-mail + consentement
//         · tag oly_encours posé/retiré selon le statut « En cours » (newsletter hebdomadaire Zoom du comité) · op sioBulk (rattrapage)
//         ▶ Réglages : Projet → Paramètres → Propriétés du script → SIO_API_KEY (clé « Public API » Systeme.io)
//           et SIO_HOOK_SECRET (mot de passe libre, repris dans l'URL du webhook : …/exec?hook=sio&k=<secret>)
// v3.14 — CLOISONNEMENT DES GESTIONNAIRES & COMITÉ
//         · un gestionnaire ne voit que ses contacts, ses référents (rattachés ou partageant ses tags) et leurs contacts / demandes
//           — il ne voit plus les autres gestionnaires ; « voit tout » devient une exception explicite (périmètre « tout »)
//         · alerte « nouvelle demande » : à la personne dont c'est le lien + à son/ses gestionnaire(s) + à l'admin
//         · un gestionnaire ou un référent peut AUSSI être membre du comité scientifique (u.comite)
//         · option « voit le comité scientifique » (u.voitComite) : ses membres apparaissent dans les Contacts utiles
// v3.13 — FACTURES & MOT DE PASSE OLYLIFE (temporaire)
//         · factures PDF déposées dans Drive « CRM OlyLife — Factures » (lien en lecture seule pour l'envoi au client)
//         · mot de passe du compte OlyLife du client : coffre séparé (db.secrets), JAMAIS renvoyé avec les fiches,
//           consultable à la demande (admin / gestionnaire de la fiche, tracé dans le journal d'administration),
//           effacé définitivement après l'envoi de la facture
//         · le mot de passe d'une demande QR est transféré sur la fiche au moment de l'intégration
//         · e-mail « nouvelle demande » : envoyé à l'e-mail du profil ET à celui du résumé quotidien ; invitations d'agenda → e-mail du profil
// v3.12 — DEMANDES : lien profond du courriel (?go=demandes) · visibilité par personne (admin = tout, gestionnaire = selon périmètre, référent = les siennes) · suppression réservée à l'admin · fiche et suivi mémorisés à l'intégration
// v3.11 — PARCOURS DÉCOUVERTE : formulaire public decouverte.html (prénom, WhatsApp, centres d'intérêt)
//         → « Demandes reçues » type « decouverte » (nom facultatif, e-mail de notification adapté)
// v3.10 — E-MAILS HTML envoyés par le CRM (kit de bienvenue, messages) via MailApp, au nom du membre, réponse vers son adresse
// v3.9 — QR CODE D'INSCRIPTION (formulaire public → « Demandes reçues ») · OCR des captures d'écran (Drive API)
//        ▶ Pour l'OCR : éditeur Apps Script → Services (+) → « Drive API » (v3) → Ajouter, puis Nouvelle version
// v3.8 — ADMINISTRATION : paramètres (relances, catalogue, seuils de rang, liens, signature) dans config.params
// v3.32 — offres : mode de règlement souhaité choisi par la personne (action « paiement »), repris dans les e-mails et la fiche
// v3.31 — offres : envoi e-mail au destinataire + copie à l'émetteur (op offreMail)
// v3.30 — offres : signature électronique en ligne (action « signer », PNG + nom + horodatage), image produit, adresses client
// v3.29 — OFFRES DE COMMANDE : page publique offre.html (ops offreInfo / offreAct), notification à l'émetteur ; Member ID + rang dans le profil (saveMyProfile)
// v3.28 — référents : choix du gestionnaire parmi tous les gestionnaires (suiveursFor_)
// v3.7 — SÉCURITÉ : sessions par appareil (jeton, expiration, révocation), frein anti-force brute,
//        journal d'administration, restauration de sauvegarde, masquage des pièces d'identité,
//        périmètre des gestionnaires (tout / ses équipes)
// v3.6 — Ressources (protocoles, précautions, témoignages audio sur Drive) · rôle « comité »
// v3.5 — Photos de profil (utilisateurs + contacts) · « Mon profil » · Multi-utilisateurs · Rôles · Codes d'accès · Filtrage serveur
// + rappels automatiques des AVANCES D'ARGENT (J-3, J-1, jour J, retard)
// + digest email par utilisateur (heure choisie) · sauvegarde Drive journalière
// ▶ Après collage : Exécuter → installerDeclencheurs (une seule fois)
// + Email matinal automatique (conservé de la v1)
// ═══════════════════════════════════════════════════════════════════
//
// NOUVEAUTÉS v2 :
// • Connexion par code d'accès — chaque personne a le sien
// • 3 rôles : admin (tout voir/tout gérer), gestionnaire (contacts
//   attribués), referent (uniquement les contacts qu'il a référés)
// • Le serveur ne renvoie QUE les contacts autorisés — le filtrage
//   n'est pas fait dans le navigateur
// • Sauvegarde fiche par fiche (upsert) : deux personnes peuvent
//   travailler en même temps sans écraser le travail de l'autre
// • Stockage dans un fichier JSON sur votre Google Drive
//   (plus de limite de taille, et vous pouvez le consulter)
// • Migration automatique : au premier lancement, les contacts de
//   la v1 (PropertiesService) sont repris tels quels
//
// ── INSTALLATION / MISE À JOUR ──────────────────────────────────────
// 1. script.google.com → ouvrir le projet existant du CRM
// 2. Remplacer TOUT le code par ce fichier → personnaliser les
//    3 constantes ci-dessous → Enregistrer
// 3. Déployer → GÉRER LES DÉPLOIEMENTS → ✏️ Modifier →
//    Version : « Nouvelle version » → Déployer
//    ⚠️ Surtout PAS « Nouveau déploiement » : cela changerait l'URL.
//    En passant par « Gérer les déploiements », l'URL /exec reste
//    IDENTIQUE et rien n'est à reconfigurer côté application.
// 4. Recharger l'application → se connecter avec le CODE ADMIN
//    ci-dessous → créer les utilisateurs dans l'onglet Équipe.
//
// EMAIL MATINAL : inchangé. Si le déclencheur était déjà installé
// en v1, il continue de fonctionner. Sinon : ▶ Exécuter →
// installerDeclencheur → Autoriser.
// ═══════════════════════════════════════════════════════════════════

// ╔═══════════════════════════════════════════════════════════════╗
// ║  À PERSONNALISER AVANT DÉPLOIEMENT                            ║
// ╚═══════════════════════════════════════════════════════════════╝
// v3.39 — DEUX codes admin fonctionnent : celui écrit ci-dessous et celui rangé dans les Propriétés du script (clé ADMIN_CODE).
//         Plus de piège : modifier l'un n'annule jamais l'autre. ▶ Exécutez « verifierCodeAdmin » pour voir ce que le serveur accepte.
var ADMIN_CODE_FICHIER = 'WLHT-OLYLIFE-2026';   // ← code d'accès admin écrit dans ce fichier
var ADMIN_CODE = (function () { try { var p = PropertiesService.getScriptProperties().getProperty('ADMIN_CODE'); if (p && String(p).trim()) return String(p).trim(); } catch (e) {} return ADMIN_CODE_FICHIER; })();
var ADMIN_NOM  = 'Jean-Charles';              // ← nom affiché du 1er admin
var MON_EMAIL  = 'teamwaterlifehightech@gmail.com'; // ← email pour les rappels du matin
var SESSION_JOURS = 30;        // durée d'une session (jours) avant nouvelle saisie du code
var LOGIN_CODE_GET = true;
var LEADS_MAX_JOURS = 60;      // demandes reçues (QR) conservées au plus 60 jours
var LEAD_RATE_HEURE = 30;      // demandes max par heure et par QR (anti-spam)
var APP_PUBLIC_URL = 'https://crm.team-waterlifehightech.com/';     // false = interdire l'ancienne connexion par code dans l'URL (une fois toute l'équipe passée en v3.12+)

// Constantes métier (garder identiques à l'application)
var SEUIL_LOGISTIQUE = 5;
var DELAI_INSTALL    = 7;
var DELAI_TEMOIGNAGE = 30;

// Techniques
var CRM_KEY_V1  = 'olylife_wlht_crm_data';        // ancienne clé v1 (migration)
var DB_FILE_KEY = 'owlht_db_file_id';
var DB_FILENAME = 'CRM_OlyLife_WLHT_DB.json';

// ── BASE DE DONNÉES (fichier JSON sur Drive) ────────────────────────
// v3.63 — PROTECTION INTÉGRÉE (après les incidents du 18/11 et du 27/11) :
//   1. ARRÊT  — fichier absent ou illisible → le script s'arrête net. Il ne crée plus JAMAIS de base vide à la place
//               (c'est ce mécanisme qui avait remplacé la vraie base par une base neuve). Première installation : initialiserBase().
//   2. VERROU — deux enregistrements ne peuvent plus se croiser (LockService).
//   3. REFUS  — une base sans contact ne peut pas écraser une base qui en contient.
function getDB_() {
  var fileId = PropertiesService.getScriptProperties().getProperty(DB_FILE_KEY);
  if (!fileId) throw new Error('BASE : identifiant du fichier absent. Arrêt — aucune base vide ne sera créée. Lancez diagnostic() (ou initialiserBase() pour une toute première installation).');
  var file;
  try { file = DriveApp.getFileById(fileId); } catch (e) { throw new Error('BASE : fichier inaccessible (' + e.message + '). Arrêt, rien n\'a été écrit. Lancez diagnostic().'); }
  if (file.isTrashed()) throw new Error('BASE : le fichier est dans la corbeille. Arrêt. Lancez diagnostic() puis reparerBase("…").');
  var txt = file.getBlob().getDataAsString(), db = null;
  try { db = JSON.parse(txt); } catch (e) { db = null; }
  if (!db || !db.contacts) {
    throw new Error('BASE ILLISIBLE (' + txt.length + ' caractères lus). Rien n\'a été écrit, vos données sont intactes. Lancez versionsBase() puis restaurerVersion("…").');
  }
  if (!db.users) db.users = [];
  if (!db.config) db.config = { referents: [] };
  if (!db.config.referents) db.config.referents = [];
  return db;
}
function saveDB_(db) {
  if (!db || !db.contacts) throw new Error('BASE : enregistrement refusé — données absentes.');
  var fileId = PropertiesService.getScriptProperties().getProperty(DB_FILE_KEY);
  if (!fileId) throw new Error('BASE : identifiant du fichier absent — enregistrement refusé.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw new Error('BASE : un autre enregistrement est en cours. Réessayez dans un instant.');
  try {
    var file = DriveApp.getFileById(fileId);
    if (!db.contacts.length) {
      var cur = null;
      try { cur = JSON.parse(file.getBlob().getDataAsString()); } catch (e) {}
      if (cur && cur.contacts && cur.contacts.length) {
        throw new Error('BASE : écriture refusée — ' + cur.contacts.length + ' contacts en place, 0 à écrire. Le fichier n\'a pas été touché.');
      }
    }
    file.setContent(JSON.stringify(db));
  } finally {
    lock.releaseLock();
  }
}
// ▶ Toute première installation uniquement (jamais sur un CRM en service) : crée le fichier de base et enregistre son identifiant
function initialiserBase() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty(DB_FILE_KEY)) { Logger.log('Une base est déjà configurée (' + props.getProperty(DB_FILE_KEY) + '). Rien fait. Utilisez diagnostic().'); return; }
  var file = DriveApp.createFile(DB_FILENAME, JSON.stringify({ contacts: [], users: [], config: { referents: [] } }), 'application/json');
  props.setProperty(DB_FILE_KEY, file.getId());
  Logger.log('✅ Base créée : ' + file.getId());
}

// ── UTILISATEURS & DROITS ───────────────────────────────────────────
// ═══ v3.35 — FUSION « COLLABORATIVE » d'une fiche reçue avec celle du serveur ═══
// Une copie de fiche envoyée par un appareil en retard (ou des envois arrivés dans le désordre) n'efface plus ce qu'un autre appareil a fait :
// journal = union par id (moins les suppressions connues) · actions = la plus récente par clé · précautions / témoignages envoyés = union ·
// comptes supplémentaires = mêmes règles pour leurs actions · factures = la marque « envoyée » n'est jamais perdue.
function actMerge_(a, b) {
  var out = {}, k; a = a || {}; b = b || {};
  for (k in a) out[k] = a[k];
  for (k in b) { if (!out[k]) { out[k] = b[k]; continue; } var ta = String((out[k] && out[k].doneAt) || ''), tb = String((b[k] && b[k].doneAt) || ''); if (tb >= ta) out[k] = b[k]; }
  return out;
}
function collabMerge_(old, nc) {
  try {
    if (!old || !nc) return;
    var del = {}; (old.jrnDel || []).concat(nc.jrnDel || []).forEach(function (id) { if (id) del[id] = 1; });
    var byId = {}, order = [], kid = function (e) { return e.id || ('t_' + (e.ts || '') + '_' + String(e.texte || '').slice(0, 40)); };
    (old.journal || []).forEach(function (e) { if (!e) return; var id = kid(e); if (del[id]) return; if (!byId[id]) order.push(id); byId[id] = e; });
    (nc.journal || []).forEach(function (e) {
      if (!e) return; var id = kid(e); if (del[id]) return; if (!byId[id]) order.push(id);
      var o = byId[id];   // v3.91 — réponses aux actions : on additionne celles des deux côtés (une copie périmée n'efface jamais une réponse)
      if (o && (o.reps || e.reps)) { var rs = {}, rl = []; (o.reps || []).concat(e.reps || []).forEach(function (r) { if (r && r.id && !rs[r.id]) { rs[r.id] = 1; rl.push(r); } }); e.reps = rl.sort(function (x, y) { return String(x.ts || '').localeCompare(String(y.ts || '')); }).slice(-50); }
      if (o && o.traite && !e.traite && !e.traiteRetire) e.traite = o.traite;
      byId[id] = e;
    });
    if (order.length || nc.journal) nc.journal = order.map(function (id) { return byId[id]; }).sort(function (x, y) { return String(x.ts || '').localeCompare(String(y.ts || '')); });
    var dk = Object.keys(del); if (dk.length) nc.jrnDel = dk.slice(-200);
    if (old.actions || nc.actions) nc.actions = actMerge_(old.actions, nc.actions);
    if (old.precTransmis || nc.precTransmis) { var pt = {}, p; for (p in (old.precTransmis || {})) pt[p] = old.precTransmis[p]; for (p in (nc.precTransmis || {})) pt[p] = nc.precTransmis[p]; nc.precTransmis = pt; }
    if (nc.comptes && old.comptes) nc.comptes.forEach(function (kc) { if (!kc || !kc.id) return; for (var i = 0; i < old.comptes.length; i++) if (old.comptes[i] && old.comptes[i].id === kc.id) { kc.actions = actMerge_(old.comptes[i].actions, kc.actions); break; } });
    if (nc.factures && old.factures) nc.factures.forEach(function (f) { if (!f || !f.id || f.envoyeLe) return; for (var i = 0; i < old.factures.length; i++) if (old.factures[i] && old.factures[i].id === f.id && old.factures[i].envoyeLe) { f.envoyeLe = old.factures[i].envoyeLe; f.envoyePar = old.factures[i].envoyePar; f.canal = old.factures[i].canal || f.canal; break; } });
    if (old.temRecus || nc.temRecus) { var seen = {}, tr = []; (old.temRecus || []).concat(nc.temRecus || []).forEach(function (r) { if (!r) return; var key = r.tid + '|' + r.le; if (seen[key]) return; seen[key] = 1; tr.push(r); }); nc.temRecus = tr; }
    // v3.88 — questionnaires d'essai : la réponse et les reconfirmations enregistrées par le serveur ne sont jamais effacées par une copie plus ancienne
    if (old.essaisCI || nc.essaisCI) {
      var eo = {}; (old.essaisCI || []).forEach(function (x) { if (x && x.tok) eo[x.tok] = x; });
      var en = (nc.essaisCI || []).filter(function (x) { return x && x.tok; }), vus = {};
      en.forEach(function (x) { vus[x.tok] = 1; var o = eo[x.tok]; if (!o) return; if (o.signe && (!x.signe || String(o.signe.le || '') > String(x.signe.le || ''))) x.signe = o.signe; if (o.hist && (!x.hist || o.hist.length > x.hist.length)) x.hist = o.hist; if (o.reconf && (!x.reconf || o.reconf.length > x.reconf.length)) x.reconf = o.reconf; if (o.ouvertLe && !x.ouvertLe) x.ouvertLe = o.ouvertLe; });
      Object.keys(eo).forEach(function (k) { if (!vus[k] && eo[k].signe && !(nc.essaisDel || []).some(function (d) { return d === k; })) en.push(eo[k]); });
      nc.essaisCI = en;
    }
    // v3.89 — vœux de fêtes : la décision la plus récente (membre ou contact) l'emporte ; les envois déjà faits s'additionnent (jamais deux fois les mêmes vœux)
    if (old.voeux || nc.voeux) {
      var vo = old.voeux || {}, vn = nc.voeux || {}, env = {}, kk;
      for (kk in (vo.envoyes || {})) env[kk] = vo.envoyes[kk]; for (kk in (vn.envoyes || {})) if (!env[kk]) env[kk] = vn.envoyes[kk];
      var vb = String(vo.majLe || '') > String(vn.majLe || '') ? vo : vn;
      nc.voeux = { fetes: vb.fetes || [], accord: vb.accord || null, stop: !!vb.stop, majLe: vb.majLe || '', tok: vn.tok || vo.tok || '', demandePar: vn.demandePar || vo.demandePar || '', demandeLe: vn.demandeLe || vo.demandeLe || '', envoyes: env };
    }
    if (old.lastActivity && String(old.lastActivity) > String(nc.lastActivity || '')) nc.lastActivity = old.lastActivity;
  } catch (e) { Logger.log('collabMerge : ' + e); }
}
// v3.39 — les DEUX codes admin sont acceptés : celui des Propriétés du script (clé ADMIN_CODE) et celui écrit dans ce fichier.
// Plus de piège quand on recolle le script en oubliant la propriété, ou l'inverse. Comparaison sans espaces ni casse, des deux côtés.
function codeNorm_(v) { return String(v || '').replace(/\s+/g, '').toUpperCase(); }
function codeSimple_(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }   // sans espaces ni tirets : « WLHT-Oly 2026 » = « wlhtoly2026 »
function adminCodes_() {
  var l = [], add = function (v) { v = codeNorm_(v); if (v && l.indexOf(v) < 0) l.push(v); };
  try { add(PropertiesService.getScriptProperties().getProperty('ADMIN_CODE')); } catch (e) {}
  add(ADMIN_CODE); add(ADMIN_CODE_FICHIER);
  return l;
}
function estCodeAdmin_(code) {
  var l = adminCodes_(); if (l.indexOf(codeNorm_(code)) >= 0) return true;
  var s = codeSimple_(code); if (!s) return false;
  for (var i = 0; i < l.length; i++) if (codeSimple_(l[i]) === s) return true;
  return false;
}
// ▶ À exécuter depuis l'éditeur Apps Script pour savoir quel(s) code(s) admin le serveur accepte réellement
function verifierCodeAdmin() {
  var l = adminCodes_(), m = l.map(function (c) { return c.length <= 4 ? c : c.slice(0, 2) + '…' + c.slice(-2) + ' (' + c.length + ' caractères)'; });
  var p = ''; try { p = PropertiesService.getScriptProperties().getProperty('ADMIN_CODE') || ''; } catch (e) {}
  Logger.log('Version du script : ' + SRV_VERSION);
  Logger.log('Propriété ADMIN_CODE : ' + (p ? 'présente' : 'absente'));
  Logger.log('Codes admin acceptés (' + l.length + ') : ' + m.join('  |  '));
  Logger.log('La casse, les espaces et les tirets n\'ont pas d\'importance.');
  return m;
}
function rootUser_(db) { var l = adminCodes_(); return l.length ? findUser_(db, l[0]) : null; }   // v3.39 — compte super-admin, quel que soit l'endroit où le code est rangé
function findUser_(db, code) {
  if (!code) return null;
  code = String(code).replace(/\s+/g, '').toUpperCase();   // v3.25 — code d'accès insensible à la casse et aux espaces
  if (estCodeAdmin_(code)) {
    var rd = {};
    try { rd = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {}
    var rp = (db.config && db.config.rootProfile) || {};   // v3.5 — photo / tél / email de l'admin principal
    return { id: 'root', nom: ADMIN_NOM, role: 'admin', superAdmin: true, tags: [], digestEmail: rd.email || MON_EMAIL, digestHeure: rd.heure || '07:00', calendlyUrl: rd.cal || '', zoomUrl: rp.zoomUrl || '', meetUrl: rp.meetUrl || '', sig: rp.sig || null, sigs: rp.sigs || [], sigQr: rp.sigQr || '', voeux: rp.voeux || null, photo: rp.photo || '', tel: rp.tel || '', email: rp.email || '', memberId: rp.memberId || '', rang: rp.rang || '' };
  }
  var users = db.users || [];
  for (var i = 0; i < users.length; i++) {
    if (users[i] && users[i].code && String(users[i].code).replace(/\s+/g, '').toUpperCase() === code && users[i].actif !== false) {
      return users[i];
    }
  }
  return null;
}
function isVisible_(c, user) {
  if (!c) return false;
  if (user.role === 'admin') return true;
  var tags = user.tags || [];
  // gestionnaire : voit tout le pipeline — sauf si son périmètre est limité à ses équipes (v3.7)
  if (user.role === 'gestionnaire') {
    if (user.scope === 'tout') return true;                                   // exception explicite
    if (suivis_(c).indexOf(user.nom) >= 0 || c.createdBy === user.nom) return true;
    var sc = scope_(user);
    if (sc.names.indexOf(c.refere || '') >= 0 || sc.names.indexOf(c.createdBy || '') >= 0 || sc.names.indexOf(c.referentNom || '') >= 0) return true;
    if (sc.tags.indexOf(c.refere || '') >= 0) return true;
    var cts = c.ctags || [];
    for (var gi = 0; gi < cts.length; gi++) if (sc.tags.indexOf(cts[gi]) >= 0) return true;
    return false;
  }
  // référent : les contacts qui portent son tag (ctags) ou qu'il a référés
  if (tags.indexOf(c.refere || '') >= 0 || (c.refere || '') === user.nom) return true;
  var ct = c.ctags || [];
  for (var i = 0; i < tags.length; i++) if (ct.indexOf(tags[i]) >= 0) return true;
  return c.createdBy === user.nom || c.referentNom === user.nom;
}
function visibleContacts_(db, user) {
  var out = [];
  (db.contacts || []).forEach(function (c) { if (isVisible_(c, user)) out.push(c); });
  return out;
}
function suiveursFor_(db, user) {
  var all = suiveurs_(db);
  // v3.28 — un référent (ou membre du comité) choisit son gestionnaire parmi TOUS les gestionnaires enregistrés ; seul un gestionnaire au périmètre limité reste restreint
  if (!user || user.role !== 'gestionnaire' || user.scope === 'tout') return all;
  var ok = [ADMIN_NOM];
  (db.users || []).forEach(function (u) { if (u.role === 'admin' && u.actif !== false && ok.indexOf(u.nom) < 0) ok.push(u.nom); });
  if (user.role === 'gestionnaire') ok.push(user.nom);
  else gestsOfUser_(db, user).forEach(function (g) { if (ok.indexOf(g.nom) < 0) ok.push(g.nom); });
  return all.filter(function (n) { return ok.indexOf(n) >= 0; });
}
function suiveurs_(db) {
  var names = [ADMIN_NOM];
  (db.users || []).forEach(function (u) {
    if (u && u.actif !== false && (u.role === 'admin' || u.role === 'gestionnaire') && names.indexOf(u.nom) < 0) {
      names.push(u.nom);
    }
  });
  return names;
}
// v3.6.1 — « Contacts utiles » : admin + gestionnaires (nom, rôle, tél, e-mail, photo) visibles par tous les rôles
function equipe_(db, user) {
  var rp = (db.config && db.config.rootProfile) || {};
  var out = [{ nom: ADMIN_NOM, role: 'admin', tel: rp.tel || '', email: rp.email || '', photo: rp.photo || '' }];
  var isAdm = !user || user.role === 'admin';
  var refIds = (user && user.role === 'gestionnaire') ? scope_(user).ids : [];
  var mesGests = (user && user.role !== 'admin' && user.role !== 'gestionnaire') ? gestsOfUser_(db, user).map(function (g) { return g.id; }) : [];
  (db.users || []).forEach(function (u) {
    if (!u || u.actif === false || u.pending) return;
    var ok = false;
    if (u.role === 'admin') ok = true;
    else if (isAdm) ok = u.role === 'gestionnaire' || estComite_(u);
    else if (u.id === user.id) ok = true;
    else if (user.role === 'gestionnaire' && refIds.indexOf(u.id) >= 0) ok = true;              // ses référents
    else if (mesGests.indexOf(u.id) >= 0) ok = true;                                          // le(s) gestionnaire(s) du référent
    else if (estComite_(u) && voitComite_(user)) ok = true;                                   // comité, si autorisé
    else if (estComite_(user) && u.voitComite) ok = true;                                     // le comité voit qui peut échanger avec lui
    if (ok) out.push({ nom: u.nom, role: u.role, comite: !!u.comite, tel: u.tel || '', email: u.email || '', photo: u.photo || '' });
  });
  return out;
}
// v3.19 — matrice des droits (config.params.droits[role][cle]) ; valeur par défaut si non réglée
function droit_(db, role, key, def) { try { var d = db.config && db.config.params && db.config.params.droits; if (d && d[role] && d[role][key] !== undefined) return !!d[role][key]; } catch (e) {} return def !== false; }
function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.TEXT);
}

// ── GET : connexion + lecture filtrée ───────────────────────────────
function doGet(e) {
  // Ancienne connexion (code dans l'URL) — conservée pour les anciennes versions de l'app ; passez LOGIN_CODE_GET à false pour la couper
  if (!LOGIN_CODE_GET) return out_({ ok: false, error: 'auth' });
  var code = (e && e.parameter && e.parameter.code) ? e.parameter.code : '';
  var db = getDB_();
  if (secu_(db).verif) return out_({ ok: false, error: 'auth' });   // v3.66 — vérification des appareils active : plus de lecture par simple code dans l'URL
  var user = findUser_(db, code);
  if (!user) { loginFail_(); return out_({ ok: false, error: 'auth' }); }
  return out_(payload_(db, user));
}
// Masque une pièce d'identité pour les rôles non admin (seuls les 4 derniers caractères restent lisibles)
function maskId_(v) { v = String(v || ''); if (!v) return ''; return '••••' + v.slice(-4); }
// ── v3.13 — coffre des mots de passe OlyLife (séparé des fiches, jamais renvoyé en liste) ──
var SRV_VERSION = '3.90';   // v3.93 — signature e-mail (photo de profil, liens, QR) et WhatsApp ; nom du super-admin transmis
// (3.84)   // v3.91 — réponses aux actions du journal (fusion sans perte)
// (3.83)   // v3.90 — Google Meet : lien personnel (profil, accès), à côté de Zoom ; liens Zoom/Meet conservés lors de l'enregistrement de l'équipe
// (3.82)   // v3.89 — co-organisation des événements (organisateurs, espaces personnels : vidéo, carte, QR)
// (3.81)   // v3.87 — lettre d'accompagnement + certificats produits (PDF, e-mail au nom du signataire)
// (3.80)   // v3.76 — recueil de témoignages par lien personnel (écrit, vocal, vidéo)
var SRV_VERSION_375 = '3.75';   // v3.75 — devis Côte d'Ivoire (FCFA, transitaire, espèces) transmis à la page de l'offre
var SRV_VERSION_373 = '3.73';   // v3.73 — invitation d'un(e) ami(e) depuis le billet (fiche + billet + e-mail tout de suite), billet ouvert, carte : fond généré, palette, photo déplaçable, vidéo ronde
var SRV_VERSION_372 = '3.72';   // v3.72 — carte d'invitation personnelle (logo, nom, QR), demandes d'accompagnant depuis le billet
var SRV_VERSION_371 = '3.71';   // v3.71 — billets QR, scan à l'accueil, remerciement automatique avec lien découverte personnel
var SRV_VERSION_370 = '3.70';   // v3.70 — invitations : ton, accroche, titre public, carte d'invitation, e-mail encadré aux couleurs choisies
var SRV_VERSION_PREC = '3.69';   // v3.69 — vidéo envoyée par morceaux, invitation e-mail avec affiche intégrée, événement annulé / terminé   // v3.68 — invitations aux présentations (format, thème, vidéo, rappels J-3 / veille / jour J / lendemain)   // v3.66 — sécurité : vérification des nouveaux appareils par e-mail, appareils reconnus, départs, pièce d'identité toujours masquée, alertes au super-admin   // v3.64 — événements (op saveEvenements, config.evenements, inscription via lien d'événement)   // v3.63 — protection de la base intégrée (plus de base vide créée à la volée) + outils de diagnostic / récupération   // v3.59 — échéanciers de financement + contrat signé en ligne (contrat.html) · sessions multiples par accès
function secrets_(db) { if (!db.secrets || typeof db.secrets !== 'object') db.secrets = {}; return db.secrets; }
function secKey_(cid, key) { return String(cid || '') + '|' + String(key || 'main'); }
function mdpFlags_(db, cid) {
  var out = {}, sec = secrets_(db), pre = String(cid) + '|';
  Object.keys(sec).forEach(function (k) { if (k.indexOf(pre) === 0) out[k.slice(pre.length)] = (sec[k].le || '').slice(0, 10) || '1'; });
  return out;
}
// Qui peut voir / modifier le mot de passe : l'admin, ou le gestionnaire à qui la fiche est attribuée (ou qui l'a créée)
// v3.80 — un référent peut créer le compte OlyLife de SES filleuls (demande reçue par son lien, ou fiche rattachée à son équipe) : droit « inscrireOly », réglable par rôle
function peutInscrire_(db, user, c, lead) {
  if (user.role === 'admin') return true;
  if (user.role === 'gestionnaire') return !c || canSecret_(c, user) || (lead && droit_(db, 'gestionnaire', 'inscrireOly', true));
  if (user.role !== 'referent' || !droit_(db, 'referent', 'inscrireOly', true)) return false;
  if (lead && lead.userId === user.id) return true;
  if (!c) return false;
  var tg = user.tags || [];
  return c.createdBy === user.nom || suivis_(c).indexOf(user.nom) >= 0 || [c.refere].concat(c.ctags || []).some(function (t) { return t && tg.indexOf(t) >= 0; })
    || (db.leads || []).some(function (l) { return l.ficheId === c.id && l.userId === user.id; });
}
function canSecret_(c, user) {
  if (user.role === 'admin') return true;
  if (user.role !== 'gestionnaire') return false;
  if (!c) return true; // fiche pas encore synchronisée
  return suivis_(c).indexOf(user.nom) >= 0 || c.createdBy === user.nom;
}
// ── v3.14 — périmètre des gestionnaires ──
var CUR_DB_ = null, SCOPE_CACHE_ = {};
function estComite_(u) { return !!u && (u.role === 'comite' || !!u.comite); }
function voitComite_(u) { return !!u && (u.role === 'admin' || estComite_(u) || !!u.voitComite); }
// Référents (et membres du comité) rattachés à un gestionnaire : choix explicite (gests), sinon proposés par lui, sinon tag commun
function refsOfGest_(db, g) {
  var gt = g.tags || [];
  return (db.users || []).filter(function (u) {
    if (!u || u.id === g.id || u.role === 'admin' || u.role === 'gestionnaire' || u.pending) return false;
    if (u.gests && u.gests.length) return u.gests.some(function (x) { return gestEst_(g, x); });   // v3.79 — tolère majuscules, accents, identifiant et anciens noms (ex. nom de jeune fille / d'épouse)
    if (u.proposePar && gestEst_(g, u.proposePar)) return true;
    return (u.tags || []).some(function (t) { return gt.indexOf(t) >= 0; });
  });
}
function gestEst_(g, x) {
  x = String(x || ''); if (!x || !g) return false;
  if (x === g.id || x === g.nom) return true;
  var n = norm_(x); if (!n) return false;
  return n === norm_(g.nom) || (g.alias || []).some(function (a) { return norm_(a) === n; });
}
function gestsOfUser_(db, u) {
  return (db.users || []).filter(function (g) { return g && g.role === 'gestionnaire' && g.actif !== false && !g.pending && refsOfGest_(db, g).some(function (r) { return r.id === u.id; }); });
}
function scope_(user) {
  if (SCOPE_CACHE_[user.id]) return SCOPE_CACHE_[user.id];
  var db = CUR_DB_ || getDB_(), refs = refsOfGest_(db, user), tags = (user.tags || []).slice(), names = [user.nom], ids = [];
  refs.forEach(function (r) { ids.push(r.id); if (names.indexOf(r.nom) < 0) names.push(r.nom); (r.tags || []).forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
  return (SCOPE_CACHE_[user.id] = { tags: tags, names: names, ids: ids });
}
function contactById_(db, id) { for (var i = 0; i < db.contacts.length; i++) if (db.contacts[i].id === id) return db.contacts[i]; return null; }
function referentsFor_(db, user) {
  var all = db.config.referents || [];
  if (user.role === 'admin' || (user.role === 'gestionnaire' && user.scope === 'tout')) return all;
  var tg = user.role === 'gestionnaire' ? scope_(user).tags : (user.tags || []);
  return all.filter(function (t) { return tg.indexOf(t) >= 0; });
}
function payload_(db, user) {
  var contacts = visibleContacts_(db, user);
  // v3.66 — la pièce d'identité part toujours masquée, y compris pour les admins : la valeur complète se demande à l'unité (op pieceGet, tracée)
  contacts = contacts.map(function (c) { if (!c.pieceId) return c; var cc = {}; for (var k in c) cc[k] = c[k]; cc.pieceId = maskId_(c.pieceId); return cc; });
  var res = {
    ok: true,
    user: { id: user.id, nom: user.nom, role: user.role, tags: user.tags || [], tel: user.tel || '', email: user.email || '', photo: user.photo || '', digestEmail: user.digestEmail || '', digestHeure: user.digestHeure || '', calendlyUrl: user.calendlyUrl || '', scope: user.scope === 'tout' ? 'tout' : 'equipes', comite: !!user.comite, voitComite: !!user.voitComite, pubToken: pubTokenOf_(db, user), superAdmin: !!user.superAdmin, push: user.push !== false, zoomUrl: user.zoomUrl || '', meetUrl: user.meetUrl || '', sig: user.sig || null, sigs: user.sigs || [], voeux: user.voeux || null, sigQr: user.sigQr || '', memberId: user.memberId || '', rang: user.rang || '', nomPublic: nomPublicDe_(user), gestDefaut: user.gestDefaut || (user.gests || [])[0] || '', gests: user.gests || [] },
    contacts: contacts,
    config: { srv: SRV_VERSION, referents: referentsFor_(db, user), suiveurs: suiveursFor_(db, user), stocks: db.config.stocks || [], evenements: db.config.evenements || [], ressources: db.config.ressources || {}, equipe: equipe_(db, user), sessionJours: SESSION_JOURS, secu: secu_(db), params: db.config.params || {}, essais: essaisPublics_(db), annonce: annonceActive_(db), superNom: ADMIN_NOM, certificats: certPublic_(db, user), leadsNew: leadsFor_(db, user).filter(function (l) { return l.statut !== 'traite'; }).length }
  };
  if (user.role === 'admin') {
    res.users = (db.users || []).map(function (u) {
      return { id: u.id, nom: u.nom, role: u.role, tags: u.tags || [], code: u.code, actif: u.actif !== false, tel: u.tel || '', email: u.email || '', photo: u.photo || '', digestEmail: u.digestEmail || '', digestHeure: u.digestHeure || '', calendlyUrl: u.calendlyUrl || '', zoomUrl: u.zoomUrl || '', meetUrl: u.meetUrl || '', pending: !!u.pending, proposePar: u.proposePar || '', scope: u.scope === 'tout' ? 'tout' : 'equipes', comite: !!u.comite, voitComite: !!u.voitComite, gests: u.gests || [], alias: u.alias || [], nomPublic: nomPublicDe_(u), gestDefaut: u.gestDefaut || '', sessions: (db.sessions || []).filter(function (s) { return s.userId === u.id; }).length };
    });
  } else if (user.role === 'gestionnaire') {
    // Vue équipe en lecture : pas de codes d'accès, pas d'emails — v3.14 : lui-même et ses référents seulement (sauf périmètre « tout »)
    var scU = user.scope === 'tout' ? null : scope_(user);
    res.users = (db.users || []).filter(function (u) { return !scU || u.id === user.id || scU.ids.indexOf(u.id) >= 0; }).map(function (u) {
      return { id: u.id, nom: u.nom, role: u.role, tags: u.tags || [], actif: u.actif !== false, tel: u.tel || '', photo: u.photo || '', calendlyUrl: u.calendlyUrl || '', pending: !!u.pending, proposePar: u.proposePar || '' };
    });
  }
  return res;
}

// ── QR CODE D'INSCRIPTION & DEMANDES REÇUES (v3.9) ─────────────────
// v3.26 — annuaire des essais (toute l'équipe) : pas de téléphone ni d'e-mail, le gestionnaire sert d'intermédiaire
function essaisPublics_(db) {
  var out = [];
  (db.contacts || []).forEach(function (c) {
    if (!c || !c.essaiOk) return;
    out.push({ id: c.id, nom: c.nom || '', prenom: c.prenom || '', ville: c.ville || '', cp: c.cp || '', pays: c.pays || '', geo: c.geo || null, produits: c.produits || [], essaiMode: c.essaiMode || '', essaiMontant: c.essaiMontant || 0, essaiDevise: c.essaiDevise || '', suivis: suivis_(c) });
  });
  return out;
}
function pubTokenOf_(db, user) {
  if (user.id === 'root') {
    db.config.rootProfile = db.config.rootProfile || {};
    if (!db.config.rootProfile.pubToken) db.config.rootProfile.pubToken = pubTokenStable_('root');   // v3.77 — stable : jamais perdu
    return db.config.rootProfile.pubToken;
  }
  var u = (db.users || []).find(function (x) { return x.id === user.id; });
  if (!u) return '';
  if (!u.pubToken) u.pubToken = pubTokenStable_(u.id);
  return u.pubToken;
}
function userByPubToken_(db, r) {
  r = String(r || '').trim(); if (!r || r.length < 8) return null;
  var rp = (db.config && db.config.rootProfile) || {};
  if (rp.pubToken && rp.pubToken === r) return rootUser_(db);
  var u = (db.users || []).find(function (u) { return u.pubToken === r && u.actif !== false && !u.pending; }) || null;
  if (u) return u;
  // v3.77 — jeton « stable » (calculé à partir de l'identifiant) : un lien reste valable même si le jeton enregistré a été perdu
  if (r === pubTokenStable_('root')) return rootUser_(db);
  return (db.users || []).find(function (x) { return x.actif !== false && !x.pending && r === pubTokenStable_(x.id); }) || null;
}
function pubTokenStable_(id) {
  var p = PropertiesService.getScriptProperties(), s = p.getProperty('PUB_SECRET');
  if (!s) { s = token_(); p.setProperty('PUB_SECRET', s); }
  return 'q' + Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(String(id), s)).replace(/[^A-Za-z0-9]/g, '').slice(0, 15);
}
// v3.77 — lien public dont le jeton n'est plus reconnu (jeton perdu, membre désactivé) : on retrouve la bonne personne
//   grâce au code du billet (?t=) — celle qui a invité — sinon on rattache à l'administrateur, plutôt que « Lien invalide »
function ownerFromReq_(db, req) {
  var u = userByPubToken_(db, req.r); if (u) return u;
  var tk = req.t ? evtTok_(db, req.t) : null;
  if (tk) {
    var noms = [(tk.p.env && tk.p.env.invitation && tk.p.env.invitation.par), tk.p.par, tk.e && tk.e.creePar];
    for (var i = 0; i < noms.length; i++) {
      var n = noms[i]; if (!n || /^billet de /.test(n)) continue;
      if (n === ADMIN_NOM) return rootUser_(db);
      var x = (db.users || []).filter(function (y) { return y.nom === n && y.actif !== false && !y.pending; })[0]; if (x) return x;
    }
  }
  if (String(req.r || '').length >= 8) { Logger.log('lien public : jeton inconnu ' + String(req.r).slice(0, 4) + '… → administrateur'); return rootUser_(db); }
  return null;
}
function leadsFor_(db, user) {
  var all = db.leads || [];
  // v3.12 : admin = tout · gestionnaire (périmètre « tout ») = tout, comme ses contacts · sinon : ses propres demandes + celles portant l'un de ses tags
  var tags = user.tags || [];
  // v3.14 : gestionnaire = ses demandes + celles de ses référents (+ tags de son équipe) ; « tout » seulement en exception
  var sc = user.role === 'gestionnaire' && user.scope !== 'tout' ? scope_(user) : null;
  if (sc) tags = sc.tags;
  var mine = (user.role === 'admin' || (user.role === 'gestionnaire' && user.scope === 'tout')) ? all
    : all.filter(function (l) { return l.userId === user.id || (sc && sc.ids.indexOf(l.userId) >= 0) || (l.tag && tags.indexOf(l.tag) >= 0); });
  return mine.map(function (l) {
    var o = {}; for (var k in l) o[k] = l[k];
    delete o.mdp;                                          // jamais renvoyé en liste
    if (user.role !== 'admin' && o.pieceId) o.pieceId = maskId_(o.pieceId);
    return o;
  }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
}
function purgeLeads_(db) {
  var lim = Date.now() - LEADS_MAX_JOURS * 86400000;
  db.leads = (db.leads || []).filter(function (l) { return new Date(l.ts).getTime() > lim; });
}
function handleLead_(db, req) {
  if (req.website) return out_({ ok: true });                       // pot de miel : robots ignorés silencieusement
  var owner = ownerFromReq_(db, req);   // v3.77 — jeton perdu : rattaché via le billet ou à l'administrateur
  if (!owner) return out_({ ok: false, error: 'lien' });
  var lienDe = owner.nom;                                            // v3.16 — qui a transmis le lien (avant rattachement éventuel)
  var cache = CacheService.getScriptCache(), ck = 'lead_' + req.r, n = parseInt(cache.get(ck) || '0', 10) + 1;
  cache.put(ck, String(n), 3600);
  if (n > LEAD_RATE_HEURE) return out_({ ok: false, error: 'trop' });
  var S = function (v, max) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 120); };
  var nom = S(req.nom, 80), prenom = S(req.prenom, 80), tel = S(req.tel, 30);
  var type = req.type === 'decouverte' ? 'decouverte' : 'inscription';
  if (!droit_(db, 'client', type === 'decouverte' ? 'formDecouverte' : 'formInscription', true)) return out_({ ok: false, error: 'ferme' });   // v3.19 — formulaire désactivé par le super-admin
  if (type === 'decouverte') { if (!prenom || !tel) return out_({ ok: false, error: 'champs' }); }
  else if (!nom || !tel) return out_({ ok: false, error: 'champs' });
  var interets = []; try { (Array.isArray(req.interets) ? req.interets : String(req.interets || '').split(',')).forEach(function (x) { x = S(x, 40); if (x && interets.length < 8 && interets.indexOf(x) < 0) interets.push(x); }); } catch (ie) {}
  // v3.16 — « Par qui en avez-vous entendu parler ? » (formulaire ouvert avec le lien de l'admin)
  var via = null, viaContact = null;
  if (S(req.viaTel, 30) || S(req.viaPrenom, 60)) {
    via = { prenom: S(req.viaPrenom, 60), nom: S(req.viaNom, 60), tel: S(req.viaTel, 30), email: S(req.viaEmail, 120).toLowerCase(), match: '', matchNom: '', matchRole: '', matchTag: '', matchUserId: '', matchContactId: '', prenomOk: false };
    var vd = telDigits_(via.tel), vp = norm_(via.prenom).split(' ')[0];
    if (vd.length >= 8) {
      var mu = null, root = rootUser_(db);
      if (root && telDigits_(root.tel) === vd) mu = root;
      if (!mu) mu = (db.users || []).find(function (u) { return u.actif !== false && !u.pending && telDigits_(u.tel) === vd; }) || null;
      if (mu) {
        via.match = 'user'; via.matchNom = mu.nom; via.matchRole = mu.role; via.matchTag = (mu.tags || [])[0] || ''; via.matchUserId = mu.id;
        via.prenomOk = !vp || norm_(mu.nom).indexOf(vp) >= 0;
        if (mu.id !== owner.id && (mu.role === 'referent' || mu.role === 'gestionnaire')) owner = mu;   // la demande part chez la bonne personne
      } else {
        var mcs = db.contacts.filter(function (c) { return telDigits_(c.tel) === vd; });
        if (mcs.length === 1 || (mcs.length > 1 && vp)) {
          var mc = mcs.length === 1 ? mcs[0] : (mcs.filter(function (c) { return norm_(c.prenom).split(' ')[0] === vp; })[0] || null);
          if (mc) {
            via.match = 'contact'; via.matchNom = ((mc.prenom || '') + ' ' + (mc.nom || '')).trim(); via.matchRole = statutDe_(mc) === 'reseau' ? 'client' : 'contact';
            via.matchTag = (mc.ctags || [])[0] || mc.refere || ''; via.matchContactId = mc.id; via.matchSuivi = (suivis_(mc) || [])[0] || '';
            via.prenomOk = !vp || norm_(mc.prenom).split(' ')[0] === vp;
            viaContact = mc;
            var ru = via.matchTag ? (db.users || []).find(function (u) { return u.actif !== false && !u.pending && (u.tags || []).indexOf(via.matchTag) >= 0; }) : null;
            if (ru && ru.id !== owner.id) owner = ru;                                                   // vers le référent de cette personne
          }
        }
      }
    }
  }
  purgeLeads_(db);
  var lead = {
    id: 'ld_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: now_(), statut: 'nouveau',
    userId: owner.id, userNom: owner.nom, tag: (owner.tags && owner.tags[0]) || owner.nom,
    nom: nom.toUpperCase(), prenom: prenom, tel: tel, email: S(req.email, 120), pays: S(req.pays, 60),
    adresse: S(req.adresse, 200), cp: S(req.cp, 12), ville: S(req.ville, 80),
    livNom: S(req.livNom, 80), livPrenom: S(req.livPrenom, 80), livTel: S(req.livTel, 30), livEmail: S(req.livEmail, 120),
    livAdresse: S(req.livAdresse || (req.livFlag ? req.factAdresse : ''), 200), livCp: S(req.livCp || (req.livFlag ? req.factCp : ''), 12), livVille: S(req.livVille || (req.livFlag ? req.factVille : ''), 80), livPays: S(req.livPays || (req.livFlag ? req.factPays : ''), 60),
    factAdresse: req.livFlag ? '' : S(req.factAdresse, 200), factCp: req.livFlag ? '' : S(req.factCp, 12), factVille: req.livFlag ? '' : S(req.factVille, 80), factPays: req.livFlag ? '' : S(req.factPays, 60),
    pieceType: S(req.pieceType, 30), pieceId: S(req.pieceId, 30), mdp: S(req.mdp, 60),
    message: S(req.message, 500), consent: !!req.consent, consentEmail: !!req.consentEmail, lang: S(req.lang, 5) || 'fr', source: 'qr',
    type: type, interets: interets,
    via: via, lienDe: lienDe,
    cid: S(req.cid, 40),
    evt: S(req.evt, 40), evtNom: (function () { var ev = (db.config.evenements || []).filter(function (x) { return x.id === S(req.evt, 40); })[0]; return ev ? ev.nom : ''; })()   // v3.64 — inscrit via le lien d'un événement
  };
  db.leads = db.leads || []; db.leads.push(lead);
  if (viaContact) {                                                   // v3.16 — trace chez la personne qui a recommandé
    viaContact.journal = viaContact.journal || [];
    viaContact.journal.push({ id: 'j_' + Date.now() + '_v', ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '🤝 A recommandé ' + (lead.prenom + ' ' + lead.nom).trim() + ' — demande ' + (type === 'decouverte' ? 'de découverte' : 'd\'inscription') + ' reçue' + (lead.tel ? ' (' + lead.tel + ')' : '') });
    viaContact.lastActivity = now_();
  }
  adminLog_(db, 'QR ' + owner.nom, type === 'decouverte' ? 'demande de découverte reçue' : 'demande d\'inscription reçue', lead.prenom + ' ' + lead.nom);
  saveDB_(db);
  // e-mail au référent (et à l'admin principal)
  try {
    var dest = [];
    // v3.13 — e-mail du profil ET e-mail du résumé quotidien (s'ils diffèrent, les deux reçoivent)
    [owner.email, owner.digestEmail].forEach(function (em) { em = String(em || '').trim().toLowerCase(); if (em && dest.indexOf(em) < 0) dest.push(em); });
    // v3.14 — le(s) gestionnaire(s) de ce référent sont prévenus aussi (et eux seuls)
    if (owner.role !== 'admin' && owner.role !== 'gestionnaire') gestsOfUser_(db, owner).forEach(function (g) { [g.email, g.digestEmail].forEach(function (em) { em = String(em || '').trim().toLowerCase(); if (em && dest.indexOf(em) < 0) dest.push(em); }); });
    if (dest.indexOf(MON_EMAIL) < 0) dest.push(MON_EMAIL);
    try { var rpA = (db.config && db.config.rootProfile) || {}, rdA = {}; try { rdA = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e0) {}
      [rpA.email, rdA.email].forEach(function (em) { em = String(em || '').trim().toLowerCase(); if (em && dest.indexOf(em) < 0) dest.push(em); }); } catch (e1) {}   // v3.21 — e-mail du profil du super-admin
    lead.alerteA = dest.slice();
    var isDec = type === 'decouverte';
    var viaTxt = '';
    if (via) viaTxt = '<p>🤝 <b>De la part de :</b> ' + [via.prenom, via.nom].filter(Boolean).join(' ') + (via.tel ? ' · ' + via.tel : '') + '<br>' + (via.match ? '✅ Téléphone reconnu : <b>' + via.matchNom + '</b> (' + { admin: 'administrateur', gestionnaire: 'gestionnaire', referent: 'référent', client: 'client du réseau', contact: 'contact du CRM' }[via.matchRole] + (via.matchTag ? ' · équipe ' + via.matchTag : '') + ')' + (via.prenomOk ? '' : ' — <span style="color:#C0392B">le prénom indiqué ne correspond pas, à vérifier</span>') + (owner.nom !== lienDe ? '<br>La demande a été rattachée à <b>' + owner.nom + '</b> (formulaire ouvert avec le lien de ' + lienDe + ').' : '') : '❔ Téléphone non reconnu dans le CRM — à rattacher à la main depuis « Demandes reçues ».') + '</p>';
    MailApp.sendEmail({ to: dest.join(','), subject: (isDec ? '🌱 CRM OlyLife — nouvelle demande de découverte (' : '📥 CRM OlyLife — nouvelle demande d\'inscription (') + (lead.prenom + ' ' + lead.nom).trim() + (via && via.match ? ' · de la part de ' + via.matchNom : '') + ')',
      htmlBody: '<p>Une personne vient de remplir le formulaire ' + (isDec ? 'de découverte' : 'd\'inscription') + ' transmis par <b>' + lienDe + '</b>.</p><p><b>' + lead.prenom + ' ' + lead.nom + '</b><br>' + lead.tel + (lead.email ? '<br>' + lead.email : '') + (lead.ville ? '<br>' + lead.ville : '') + (interets.length ? '<br>Intérêts : ' + interets.join(', ') : '') + (lead.message ? '<br><i>' + lead.message + '</i>' : '') + '</p>' + viaTxt + '<p>' + (isDec ? 'Envoyez-lui les informations de découverte depuis le CRM → ' : 'Retrouvez-la dans le CRM → ') + '<a href="' + APP_PUBLIC_URL + '?go=demandes">Demandes reçues</a>.</p>' });
    try { adminLog_(db, 'système', 'alerte « nouvelle demande » envoyée', lead.prenom + ' ' + lead.nom + ' → ' + dest.join(', ')); } catch (le3) {}
    // v3.21 — récapitulatif au demandeur (ce qu'il a saisi ; mot de passe jamais repris, pièce masquée)
    try {
      if (lead.email) {
        var L = function (k, v) { return v ? '<tr><td style="padding:4px 10px 4px 0;color:#5A6E61;white-space:nowrap">' + k + '</td><td style="padding:4px 0"><b>' + v + '</b></td></tr>' : ''; };
        var tab = '<table style="border-collapse:collapse;font-size:14px">' + L('Nom', lead.nom) + L('Prénom', lead.prenom) + L('Téléphone', lead.tel) + L('E-mail', lead.email)
          + (isDec ? L('Centres d\'intérêt', (lead.interets || []).join(', ')) : L('Adresse (facturation)', [lead.adresse, lead.cp, lead.ville, lead.pays].filter(Boolean).join(', ')) + L('Livraison', [[lead.livNom, lead.livPrenom].filter(Boolean).join(' '), lead.livTel, lead.livAdresse, lead.livCp, lead.livVille, lead.livPays].filter(Boolean).join(', ')) + L('Pièce d\'identité', lead.pieceId ? (lead.pieceType || 'Pièce') + ' ' + maskId_(lead.pieceId) : '') + L('Mot de passe choisi', lead.mdp ? '•••••••• (conservé de façon sécurisée, jamais envoyé par e-mail)' : ''))
          + L('Message', lead.message) + (via ? L('De la part de', [via.prenom, via.nom].filter(Boolean).join(' ') + (via.tel ? ' · ' + via.tel : '')) : '') + L('Consentement e-mail', lead.consentEmail ? 'oui' : 'non') + '</table>';
        var who = owner.nom + (owner.tel ? ' · ' + owner.tel : '') + (owner.email ? ' · ' + owner.email : '');
        var corpsR = 'Bonjour ' + lead.prenom + ',<br><br>Nous avons bien reçu votre ' + (isDec ? 'demande de découverte' : 'demande d\'inscription OlyLife') + '. Voici le récapitulatif de ce que vous avez saisi :<br><br>' + tab
          + '<br>' + (isDec ? '<b>' + owner.nom + '</b> vous envoie très vite les informations sur WhatsApp.' : '<b>' + owner.nom + '</b> prend le relais : création de votre compte OlyLife, enregistrement de la commande, puis envoi de la facture. Vous serez tenu(e) informé(e) à chaque étape.')
          + '<br><br>Votre interlocuteur : ' + who + '<br><br>Bien à vous,<br>Association Water Life High Tech';
        MailApp.sendEmail({ to: lead.email, subject: (isDec ? '🌱 Votre demande de découverte OlyLife est bien reçue' : '📥 Votre demande d\'inscription OlyLife est bien reçue — récapitulatif'), htmlBody: avMailShell_(isDec ? '🌱 Demande bien reçue' : '📥 Demande d\'inscription bien reçue', 'Water Life High Tech', '#126A3C', corpsR), name: 'Water Life High Tech', replyTo: owner.email || MON_EMAIL });
        lead.recapEnvoye = now_();
      }
    } catch (re) { Logger.log('recap demandeur : ' + re); }
    // v3.21 — merci à la personne qui a recommandé (nom, prénom, e-mail, téléphone du demandeur seulement — rien de confidentiel)
    try {
      var viaEm = via ? (via.email || (viaContact && viaContact.email) || (via.match === 'user' ? emailDe_(db, via.matchNom) : '')) : '';
      if (viaEm) {
        var corpsV = 'Bonjour ' + (via.prenom || '') + ',<br><br>Merci ! <b>' + (lead.prenom + ' ' + lead.nom).trim() + '</b> vient de remplir le formulaire ' + (isDec ? 'de découverte' : 'd\'inscription OlyLife') + ' <b>de votre part</b>.<br><br>'
          + '<table style="border-collapse:collapse;font-size:14px">' + L('Nom', lead.nom) + L('Prénom', lead.prenom) + L('E-mail', lead.email) + L('Téléphone', lead.tel) + '</table><br>'
          + 'La suite (compte, commande, facture) est prise en charge par <b>' + owner.nom + '</b>' + (owner.tel ? ' · ' + owner.tel : '') + '. Les autres informations restent confidentielles entre ' + lead.prenom + ' et son gestionnaire.<br><br>Encore merci pour votre confiance 🙏<br>Association Water Life High Tech';
        MailApp.sendEmail({ to: viaEm, subject: '🤝 ' + (lead.prenom + ' ' + lead.nom).trim() + ' s\'est inscrit(e) de votre part — merci !', htmlBody: avMailShell_('🤝 Merci pour cette recommandation', 'Water Life High Tech', '#126A3C', corpsV), name: 'Water Life High Tech', replyTo: owner.email || MON_EMAIL });
        lead.viaMerciEnvoye = viaEm;
        if (viaContact) { viaContact.journal.push({ id: 'j_' + Date.now() + '_vm', ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '✉️ E-mail de remerciement envoyé (' + viaEm + ') pour la recommandation de ' + (lead.prenom + ' ' + lead.nom).trim() }); }
      }
    } catch (ve) { Logger.log('merci recommandeur : ' + ve); }
    saveDB_(db);
    try { var pu = [owner]; if (owner.role !== 'admin' && owner.role !== 'gestionnaire') pu = pu.concat(gestsOfUser_(db, owner)); pu.push({ id: 'root' }); pushSend_(db, pu, (isDec ? '🌱 Nouvelle demande de découverte' : '📥 Nouvelle demande d\'inscription'), (lead.prenom + ' ' + lead.nom).trim() + (lead.tel ? ' · ' + lead.tel : '') + ' — lien de ' + lienDe, ''); } catch (pe) {}   // v3.20
  } catch (me) { try { adminLog_(db, 'système', 'échec alerte « nouvelle demande »', String(me && me.message ? me.message : me)); saveDB_(db); } catch (le4) {} }
  return out_({ ok: true, referent: owner.nom });
}

// ── OCR (v3.9) : image → texte via la conversion Google Docs (Drive API avancée) ──
// ═══ v3.20 — Consentement e-mail par lien public ═══════════════════
function handleConsent_(db, req, op) {
  var owner = userByPubToken_(db, req.r);
  if (!owner) return out_({ ok: false, error: 'lien' });
  var c = contactById_(db, String(req.c || ''));
  if (!c) return out_({ ok: false, error: 'lien' });
  if (owner.role !== 'admin' && !isVisible_(c, owner)) return out_({ ok: false, error: 'lien' });
  var masque = function (em) { em = String(em || ''); var i = em.indexOf('@'); return i > 1 ? em.charAt(0) + '•••' + em.slice(i - 1) : (em ? '•••' : ''); };
  if (op === 'consentInfo') return out_({ ok: true, prenom: c.prenom || '', nom: (c.nom || '').charAt(0) + '.', ref: owner.nom, deja: !!c.emailConsent, emailMasque: masque(c.email), aEmail: !!c.email });
  var cache = CacheService.getScriptCache(), ck = 'cons_' + req.r, n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 30) return out_({ ok: false, error: 'trop' });
  var email = String(req.email || '').trim().toLowerCase().slice(0, 120);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_({ ok: false, error: 'email' });
  if (!email && !c.email) return out_({ ok: false, error: 'email' });
  if (!req.ok) return out_({ ok: false, error: 'case' });
  if (email && email !== (c.email || '').toLowerCase()) { c.email = email; }
  c.emailConsent = true; c.emailConsentLe = now_(); c.emailConsentSrc = 'lien' + (req.canal ? '-' + String(req.canal).slice(0, 12) : '');
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_cs', ts: now_(), auteur: (c.prenom || '') + ' ' + (c.nom || ''), role: '', type: 'systeme', texte: '✅ Consentement e-mail donné par la personne elle-même (lien envoyé par ' + owner.nom + ')' + (email ? ' — adresse : ' + email : '') });
  c.lastActivity = now_();
  try { sioAuto_(db, c, owner.nom, 'consentement donné par lien'); } catch (e) {}
  saveDB_(db);
  try { pushSend_(db, [owner], '✅ Consentement reçu', (c.prenom || '') + ' ' + (c.nom || '') + ' a accepté les e-mails WLHT', ''); } catch (e) {}
  return out_({ ok: true, prenom: c.prenom || '' });
}
// ═══ v3.29 — Offres de commande OlyLife : page publique offre.html ═══
// L'offre est stockée sur la fiche (c.offres[], jeton tok). La page ne reçoit que ce qui lui est destiné :
// lignes, totaux, émetteur (nom, photo, contacts, Member ID, rang), mot personnel, pied de responsabilité.
function offreByTok_(db, tok) {
  tok = String(tok || '').trim(); if (!tok || tok.length < 12) return null;
  for (var i = 0; i < db.contacts.length; i++) { var L = db.contacts[i].offres || []; for (var j = 0; j < L.length; j++) if (L[j].tok === tok) return { c: db.contacts[i], o: L[j] }; }
  return null;
}
// ── v3.33 — page publique temoignage.html?t=<id>&r=<pubToken> : ne renvoie que ce qui est publiable ──
function handleTemInfo_(db, req) {
  var id = String(req.t || ''), ru = userByPubToken_(db, req.r);
  var cache = CacheService.getScriptCache(), ck = 'tem_' + id.slice(0, 24), n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 60) return out_({ ok: false, error: 'trop' });
  var refOut = ru ? { nom: ru.nom || '', photo: ru.photo || '', tel: ru.tel || '', email: ru.email || '', rdv: ru.calendlyUrl || ((db.config.params || {}).liens || {}).rdvDecouverte || '' } : null;
  var photos_ = function (l) { return (l || []).map(function (p) { return { id: p.id || '', url: p.url || '' }; }); };
  if (/^tx_/.test(id)) {
    var x = ((db.config.ressources || {}).temExt || []).filter(function (t) { return t.id === id; })[0];
    if (!x) return out_({ ok: false, error: 'lien' });
    var ok = {}; (x.avis || []).forEach(function (a) { if (a.avis === 'ok') ok[a.userId || a.par] = 1; });
    if (x.statut !== 'diffusable' || Object.keys(ok).length < 2) return out_({ ok: false, error: 'nonpublie' });
    return out_({ ok: true, orig: 'externe', titre: x.titre || '', appareil: x.appareil || '', theme: x.theme || '', besoins: x.besoins || [], texte: x.texte || '', photos: photos_(x.photos), video: x.video || '', audio: x.audio || '', date: x.date || '', source: x.source || '', pays: x.pays || '', langue: x.langue || 'fr', ref: refOut });
  }
  for (var i = 0; i < db.contacts.length; i++) {
    var c = db.contacts[i], t = (c.temoignages || []).filter(function (q) { return q.id === id; })[0];
    if (!t) continue;
    if (!(t.statut === 'publie' && t.consent && !(t.type === 'video' && !t.visage)) || t.diffusion === 'interne' || t.essai) return out_({ ok: false, error: 'nonpublie' });   // v3.77 — interne Team / essai : jamais en page publique
    var m = t.affich || 'prenom', nom = m === 'anonyme' ? 'Membre OlyLife' : m === 'initiales' ? ((c.prenom || '').charAt(0) + '. ' + (c.nom || '').charAt(0) + '.').toUpperCase() : ((c.prenom || c.nom || '') + (c.ville ? ' (' + c.ville + ')' : ''));
    var o = { ok: true, orig: 'reseau', nom: nom, titre: (t.appareil ? t.appareil.split('(')[0].trim() + ' — ' : '') + nom, appareil: t.appareil || '', theme: t.theme || '', besoins: t.besoins || [], type: t.type || 'ecrit', texte: t.texte || '', url: t.url || '', photos: t.visage || !(t.photos || []).length ? photos_(t.photos) : photos_(t.photos), date: t.date || '', verif: !!t.verif, contactDirect: !!(t.verif && t.contactDirect), ref: refOut };
    if (o.contactDirect) o.contact = { prenom: c.prenom || '', tel: c.tel || '', email: c.email || '' };
    if (!t.vuLe) { t.vuLe = now_(); } t.vues = (t.vues || 0) + 1; saveDB_(db);
    return out_(o);
  }
  return out_({ ok: false, error: 'lien' });
}
function offreUser_(db, o) {
  if (o.parId === 'root' || !o.parId) { var r = rootUser_(db) || {}; if (!o.parId || r.nom === o.par) return r; }
  for (var i = 0; i < db.users.length; i++) if (db.users[i].id === o.parId) return db.users[i];
  for (var k = 0; k < db.users.length; k++) if (db.users[k].nom === o.par) return db.users[k];
  return rootUser_(db) || {};
}
// v3.37 — ÉMETTEUR AFFICHÉ : un membre du comité scientifique peut préparer une proposition, mais il n'apparaît jamais comme émetteur.
// À sa place : son référent (le gestionnaire auquel il est rattaché), sinon le gestionnaire qui suit la fiche, sinon l'administrateur.
// v3.38 — l'administrateur décide, personne par personne, si le nom du membre du comité peut apparaître (Administration → Utilisateurs).
// Par défaut : visible pour un gestionnaire ou un admin qui y siège aussi, masqué pour un membre du comité seul (médecin, vétérinaire…).
function nomPublicDe_(u) { if (!u) return true; if (u.nomPublic === true) return true; if (u.nomPublic === false) return false; return u.role !== 'comite'; }
function offreAff_(db, u, c) {
  if (!estComite_(u) || u.role === 'admin' || u.id === 'root' || nomPublicDe_(u)) return u;
  var gs = []; try { gs = gestsOfUser_(db, u); } catch (e) {}
  if (u.gestDefaut) { for (var d = 0; d < gs.length; d++) if (gs[d].nom === u.gestDefaut) return gs[d]; }   // gestionnaire désigné par défaut
  if (gs.length) return gs[0];
  try { var sv = suivis_(c || {}); for (var i = 0; i < sv.length; i++) for (var k = 0; k < db.users.length; k++) { var x = db.users[k]; if (x.nom === sv[i] && !estComite_(x) && x.actif !== false && (x.role === 'gestionnaire' || x.role === 'admin')) return x; } } catch (e2) {}
  return rootUser_(db) || { nom: ADMIN_NOM };
}
function payTxt_(p, T) {
  if (!p || !p.mode) return '';
  var n2 = function (x) { return (Math.round((+x || 0) * 100) / 100).toFixed(2).replace('.', ','); };
  if (p.mode === 'mensuel') return p.mois + ' mensualités de ' + n2(p.mensualite) + ' USD (Klarna, ' + n2(p.apr || 13.99) + ' % APR estimé, total ' + n2(p.total) + ' USD)';
  if (p.mode === 'x4') return '4 × ' + n2(T / 4) + ' USD toutes les deux semaines, sans frais (Klarna)';
  // v3.38 — PayPal peut aussi être choisi en plusieurs fois (formule proposée par PayPal selon le pays)
  if (p.mode === 'paypal') { var n = parseInt(p.mois, 10) || 1; return n > 1 ? 'PayPal · ' + n + ' fois (≈ ' + n2(T / n) + ' USD par versement' + (n <= 4 ? ', sans frais selon le pays' : ', hors intérêts PayPal') + ')' : 'PayPal (en une fois)'; }
  return 'Paiement en une fois (carte)';
}
function payClean_(p, total) {
  if (!p || typeof p !== 'object') return null;
  var mode = String(p.mode || ''); if (['une_fois', 'paypal', 'x4', 'mensuel'].indexOf(mode) < 0) return null;
  var mois = parseInt(p.mois, 10) || 0;
  if (mode === 'mensuel' && [3, 6, 12, 18, 24].indexOf(mois) < 0) return null;
  if (mode === 'paypal') { if (!mois) mois = 1; if ([1, 3, 4, 6, 12, 24].indexOf(mois) < 0) return null; }
  var apr = Math.max(0, Math.min(35.99, +p.apr || 0)), r = apr / 100 / 12, m = mode === 'mensuel' ? (r ? total * r / (1 - Math.pow(1 + r, -mois)) : total / mois) : 0;
  return { mode: mode, mois: mode === 'mensuel' || mode === 'paypal' ? mois : 0, mensualite: Math.round(m * 100) / 100, total: mode === 'mensuel' ? Math.round(m * mois * 100) / 100 : total, apr: mode === 'mensuel' ? apr : 0, le: now_() };
}
function handleOffre_(db, req, op) {
  var f = offreByTok_(db, req.t); if (!f) return out_({ ok: false, error: 'lien' });
  var c = f.c, o = f.o, u = offreUser_(db, o);
  var prod = 0; (o.lignes || []).forEach(function (l) { prod += (+l.usd || 0) * (+l.qte || 1); });
  var frais = Math.round(prod * (+o.frais || 0)) / 100, total = prod + frais;
  var fin = new Date(o.le); fin.setDate(fin.getDate() + (+o.validite || 15));
  var statut = o.statut === 'commandee' || o.statut === 'refusee' || o.statut === 'acceptee' ? o.statut : (new Date() > fin ? 'expiree' : 'ouverte');
  if (c.numCommande && c.dateCommande && o.le && String(c.dateCommande) >= String(o.le).slice(0, 10) && statut !== 'refusee') statut = 'commandee';
  if (op === 'offreInfo') {
    if (!o.vueLe) { o.vueLe = now_(); c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_ov', ts: now_(), auteur: (c.prenom || '') + ' ' + (c.nom || ''), role: '', type: 'systeme', texte: '👀 Offre de commande ouverte par la personne (' + Math.round(total) + ' USD)' }); c.lastActivity = now_(); saveDB_(db); try { pushSend_(db, [u], '👀 Offre ouverte', (c.prenom || '') + ' ' + (c.nom || '') + ' vient d\'ouvrir votre proposition (' + Math.round(total) + ' USD)', ''); } catch (e) {} }
    var aff = offreAff_(db, u, c), masque = aff !== u;
    var rdv = aff.calendlyUrl || ((db.config.params || {}).liens || {}).rdvDecouverte || '';
    if (masque) u = { nom: aff.nom, photo: aff.photo, tel: aff.tel, email: aff.email, memberId: aff.memberId || '', rang: aff.rang || '' };
    if (masque) o = (function (src) { var cp = {}; for (var kk in src) cp[kk] = src[kk]; cp.par = aff.nom; cp.memberId = ''; cp.rang = ''; return cp; })(o);
    return out_({ ok: true, statut: statut,
      client: { prenom: c.prenom || '', nom: c.nom || '', adresse: c.adresse || '', cp: c.cp || '', ville: c.ville || '', pays: c.pays || '', liv: { nom: ((c.livPrenom || '') + ' ' + (c.livNom || '')).trim(), adresse: c.livAdresse || '', cp: c.livCp || '', ville: c.livVille || '', pays: c.livPays || '' } },
      ref: { nom: u.nom || o.par || '', photo: u.photo || '', tel: u.tel || '', email: u.email || '', rdv: rdv, memberId: u.memberId || o.memberId || '', rang: u.rang || o.rang || '' },
      lienAdhesion: o.lienAdhesion || '',
      offre: { num: o.num || ('OF-' + String(o.id || '').slice(-6).toUpperCase()), le: o.le, fin: fin.toISOString(), lignes: (o.lignes || []).map(function (l) { return { nom: l.nom, usd: +l.usd || 0, qte: +l.qte || 1, ic: l.ic || '', pitch: l.pitch || '', tunnel: l.tunnel || '', img: l.img || '' }; }), signature: o.signature ? { png: o.signature.png || '', nom: o.signature.nom || '', le: o.signature.le || '' } : null, produits: prod, frais: frais, fraisPct: +o.frais || 0, total: total, eur: +o.eur || 0, eurTotal: Math.round(total * (+o.eur || 0) * 100) / 100, note: o.note || '', pied: o.pied || '', cot: !!o.cot, acceptLe: o.acceptLe || '', paiement: o.paiement || null,
        participation: o.participation ? { usd: +o.participation.usd || 0, type: o.participation.type === 'don' ? 'don' : 'avance' } : null,   // v3.62 — prise en charge par le proposant
        rib: (o.rib && o.rib.on) ? { usd: +o.rib.usd || 0, titulaire: o.rib.titulaire || '', iban: o.rib.iban || '', bic: o.rib.bic || '', banque: o.rib.banque || '', adresse: o.rib.adresse || '' } : null,   // v3.62 — virement à l'association
        ci: (o.ci && o.ci.on) ? { taux: +o.ci.taux || 0, kg: +o.ci.kg || 0, kgBrut: +o.ci.kgBrut || 0, tarifKg: +o.ci.tarifKg || 0, transportXof: +o.ci.transportXof || 0, produitsXof: +o.ci.produitsXof || 0, totalXof: +o.ci.totalXof || 0, acomptePct: +o.ci.acomptePct || 0, acompteXof: +o.ci.acompteXof || 0, soldeXof: +o.ci.soldeXof || 0, acompteLe: o.ci.acompteLe || '', soldeLe: o.ci.soldeLe || '' } : null } });   // v3.75 — Côte d'Ivoire : transitaire, FCFA, espèces
  }
  // offreAct : accepter
  var cache = CacheService.getScriptCache(), ck = 'off_' + String(req.t).slice(0, 20), n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 20) return out_({ ok: false, error: 'trop' });
  if (req.action === 'paiement') {
    if (statut === 'expiree' || statut === 'commandee') return out_({ ok: false, error: statut });
    var pc = payClean_(req.paiement, total); if (!pc) return out_({ ok: false, error: 'paiement' });
    o.paiement = pc; c.journal = c.journal || [];
    c.journal.push({ id: 'j_' + Date.now() + '_op', ts: now_(), auteur: (c.prenom || '') + ' ' + (c.nom || ''), role: '', type: 'systeme', texte: '💳 Mode de règlement souhaité choisi par la personne : ' + payTxt_(pc, total) });
    c.lastActivity = now_(); saveDB_(db);
    try { pushSend_(db, [u], '💳 Règlement choisi', ((c.prenom || '') + ' ' + (c.nom || '')).trim() + ' : ' + payTxt_(pc, total), ''); } catch (e) {}
    return out_({ ok: true, paiement: pc });
  }
  if (req.action !== 'accepter' && req.action !== 'signer') return out_({ ok: false, error: 'action' });
  if (req.paiement) { var pc2 = payClean_(req.paiement, total); if (pc2) { pc2.le = (o.paiement && o.paiement.le) || pc2.le; o.paiement = pc2; } }
  if (statut === 'expiree') return out_({ ok: false, error: 'expiree' });
  var msg = String(req.msg || '').slice(0, 400);
  o.statut = 'acceptee'; o.acceptLe = now_(); if (msg) o.acceptMsg = msg;
  var signed = false;
  if (req.action === 'signer') {
    var png = String(req.png || ''); if (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(png) || png.length > 120000) return out_({ ok: false, error: 'signature' });
    o.signature = { png: png, nom: String(req.nom || '').slice(0, 80), le: o.acceptLe, ua: String((req.ua || '')).slice(0, 160) }; signed = true;
  }
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_oa', ts: now_(), auteur: (c.prenom || '') + ' ' + (c.nom || ''), role: '', type: 'systeme', texte: (signed ? '✍️ Offre de commande signée électroniquement par ' + (o.signature.nom || 'la personne') : '✅ Offre de commande acceptée par la personne') + ' (' + Math.round(total) + ' USD)' + (msg ? ' — « ' + msg + ' »' : '') });
  c.lastActivity = now_();
  if (c.statut !== 'reseau' && c.etape !== 'Client') { c.statut = 'pret'; }
  saveDB_(db);
  var qui = (c.prenom || '') + ' ' + (c.nom || '');
  var affA = offreAff_(db, u, c);
  var creeU = null; if (o.creeParId) for (var cq = 0; cq < db.users.length; cq++) if (db.users[cq].id === o.creeParId) creeU = db.users[cq];   // membre du comité qui a préparé la proposition : prévenu lui aussi
  try { pushSend_(db, (affA !== u ? [u, affA, { id: 'root' }] : [u, { id: 'root' }]).concat(creeU ? [creeU] : []), (signed ? '✍️ Offre signée' : '✅ Offre acceptée'), qui.trim() + (signed ? ' a signé le bon pour accord (' : ' souhaite commander (') + Math.round(total) + ' USD)', ''); } catch (e) {}
  try {
    var em = u.email || u.digestEmail || emailDe_(db, u.nom || o.par);
    if (em) {
      var corps = '<p>Bonne nouvelle : <b>' + qui + '</b> vient ' + (signed ? 'de <b>signer électroniquement</b>' : 'd\'accepter') + ' votre proposition OlyLife de <b>' + Math.round(total) + ' USD</b>' + (msg ? ' avec ce message :</p><blockquote style="border-left:3px solid #C9A84C;margin:8px 0;padding:6px 12px;color:#5A4E2A">' + msg.replace(/</g, '&lt;') + '</blockquote><p>' : '.</p><p>') + (o.paiement && o.paiement.mode ? 'Mode de règlement souhaité : <b>' + payTxt_(o.paiement, total) + '</b> (estimation ; Klarna ou PayPal décide au paiement).</p><p>' : '') + 'Prochaine étape : convenir ensemble du moment pour passer la commande sur le back-office OlyLife' + (c.tel ? ' — WhatsApp : <a href="https://wa.me/' + String(c.tel).replace(/\D/g, '') + '">+' + String(c.tel).replace(/\D/g, '') + '</a>' : '') + '.</p><p>Fiche dans le CRM : <a href="https://crm.team-waterlifehightech.com/">crm.team-waterlifehightech.com</a></p>';
      MailApp.sendEmail({ to: em, subject: '✅ ' + qui.trim() + ' accepte votre proposition OlyLife (' + Math.round(total) + ' USD)', htmlBody: avMailShell_('✅ Offre acceptée', 'CRM OlyLife — Water Life High Tech', '#126A3C', corps), name: 'CRM OlyLife WLHT' });
    }
  } catch (me) { try { adminLog_(db, 'système', 'échec e-mail « offre acceptée »', String(me && me.message ? me.message : me)); saveDB_(db); } catch (le) {} }
  return out_({ ok: true, prenom: c.prenom || '', le: o.acceptLe });
}
// ═══ v3.20 — Notifications push (OneSignal) ═══════════════════════
// Script Properties : ONESIGNAL_KEY (clé REST). App ID : db.config.params.liens.onesignalAppId (Administration → Liens).
// Les appareils sont identifiés par external_id = id utilisateur CRM ('root' pour le super-admin).
function pushKey_() { return PropertiesService.getScriptProperties().getProperty('ONESIGNAL_KEY') || ''; }
function pushAppId_(db) { try { return (db.config.params.liens || {}).onesignalAppId || ''; } catch (e) { return ''; } }
function pushSend_(db, users, titre, corps, url) {
  var key = pushKey_(), app = pushAppId_(db); if (!key || !app) return false;
  var ids = {}; (users || []).forEach(function (u) { if (!u) return; var id = typeof u === 'string' ? u : u.id; if (id && (typeof u === 'string' || u.push !== false)) ids[id] = 1; });
  ids = Object.keys(ids); if (!ids.length) return false;
  var body = { app_id: app, target_channel: 'push', include_aliases: { external_id: ids }, headings: { en: titre, fr: titre }, contents: { en: corps, fr: corps }, url: url || 'https://crm.team-waterlifehightech.com/', chrome_web_icon: 'https://crm.team-waterlifehightech.com/icon-192.png' };
  try {
    var r = UrlFetchApp.fetch('https://api.onesignal.com/notifications?c=push', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Key ' + key }, payload: JSON.stringify(body), muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) { Logger.log('push ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 300)); return false; }
    return true;
  } catch (e) { Logger.log('push : ' + e); return false; }
}
function usersByNoms_(db, noms) { var out = []; (noms || []).forEach(function (n) { if (!n) return; if (n === ADMIN_NOM) { out.push({ id: 'root' }); return; } for (var i = 0; i < db.users.length; i++) if (db.users[i].nom === n) { out.push(db.users[i]); break; } }); return out; }
// ▶ Test : envoie une notification push au super-admin
function testerPush() { var db = getDB_(); Logger.log(pushSend_(db, [{ id: 'root' }], '🔔 Test CRM OlyLife', 'Les notifications push fonctionnent.', '')); }
function ocrImage_(req) {
  if (typeof Drive === 'undefined' || !Drive.Files) return { ok: false, error: 'ocr_service' };
  try {
    var bytes = Utilities.base64Decode(req.data || '');
    if (!bytes.length) return { ok: false, error: 'vide' };
    if (bytes.length > 8 * 1024 * 1024) return { ok: false, error: 'trop_lourd' };
    var blob = Utilities.newBlob(bytes, req.mime || 'image/jpeg', req.name || ('capture_' + Date.now() + '.jpg'));
    var id = '';
    if (Drive.Files.create) {          // Drive API v3
      var f3 = Drive.Files.create({ name: 'ocr_tmp_' + Date.now(), mimeType: 'application/vnd.google-apps.document' }, blob, { ocrLanguage: 'fr' });
      id = f3.id;
    } else {                            // Drive API v2
      var f2 = Drive.Files.insert({ title: 'ocr_tmp_' + Date.now(), mimeType: 'application/vnd.google-apps.document' }, blob, { ocr: true, ocrLanguage: 'fr' });
      id = f2.id;
    }
    var text = '';
    try { text = DocumentApp.openById(id).getBody().getText(); } catch (de) { text = ''; }
    try { DriveApp.getFileById(id).setTrashed(true); } catch (te) {}
    try { if (Drive.Files.remove) Drive.Files.remove(id); else if (Drive.Files['delete']) Drive.Files['delete'](id); } catch (re) {}
    return { ok: true, text: text };
  } catch (err) { return { ok: false, error: 'ocr: ' + String(err && err.message ? err.message : err) }; }
}

// ── SESSIONS (v3.7) ────────────────────────────────────────────────
function token_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }   // v3.66 — jeton de session tiré d'un générateur sûr (64 caractères)

// ═══════════════════════════════════════════════════════════════════
// v3.66 — SÉCURITÉ : appareils reconnus, vérification par e-mail, alertes
//   • db.config.secu   = { verif, pin, alertes }  (réglé par le super-admin, op secuSet)
//   • db.appareils     = [{ userId, id, label, depuis, vu }]  appareils déjà vérifiés, par accès
//   • nouvel appareil  → code à 6 chiffres envoyé à l'e-mail de la personne (10 min, 5 essais)
//   • alertes e-mail au super-admin : nouvel appareil, suppressions / exports en masse, chute du nombre de contacts,
//     adresse de wallet modifiée, restauration, codes de vérification refusés
// ═══════════════════════════════════════════════════════════════════
var APPAREIL_JOURS = 90;        // un appareil reconnu qui ne s'est pas connecté depuis 90 jours doit être vérifié à nouveau
var SECU_SEUIL_SUPPR = 10;      // suppressions en une fois (ou 20 dans l'heure) → alerte
var SECU_SEUIL_EXPORT = 50;     // fiches exportées en une fois → alerte
function secu_(db) { var s = (db.config && db.config.secu) || {}; return { verif: !!s.verif, pin: !!s.pin, alertes: s.alertes !== false }; }
// ── v3.93 — signature des e-mails envoyés au nom d'un utilisateur : photo de profil, coordonnées, liens, QR code ──
function sigSan_(s) {
  s = s || {}; var S = function (v, m) { return String(v || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, m); };
  return { id: S(s.id, 30) || 'principale', nom: S(s.nom, 60) || 'Ma signature', qual: S(s.qual, 120), tel: S(s.tel, 30), email: S(s.email, 80), photo: s.photo !== false, qr: s.qr !== false, qrUrl: /^https:\/\//.test(String(s.qrUrl || '')) ? S(s.qrUrl, 400) : '', qrLbl: S(s.qrLbl, 60),
    liens: (Array.isArray(s.liens) ? s.liens : []).filter(function (l) { return l && /^https:\/\//.test(String(l.u || '')); }).slice(0, 8).map(function (l) { return { l: S(l.l, 60), u: S(l.u, 500) }; }),
    mailOn: s.mailOn !== false, waOn: s.waOn !== false, waTxt: S(s.waTxt, 1500),
    // v3.86 — plusieurs téléphones / e-mails, slogan, n° de distributeur, autre photo
    tels: (Array.isArray(s.tels) ? s.tels : (s.tel ? [{ v: s.tel, wa: true }] : [])).slice(0, 6).map(function (x) { return { v: S(x && x.v, 30), l: S(x && x.l, 40), wa: !(x && x.wa === false) }; }).filter(function (x) { return x.v; }),
    emails: (Array.isArray(s.emails) ? s.emails : (s.email ? [{ v: s.email }] : [])).slice(0, 6).map(function (x) { return { v: S(x && x.v, 80), l: S(x && x.l, 40) }; }).filter(function (x) { return /@/.test(x.v); }),
    slogan: !!s.slogan, idOn: !!s.idOn, idNum: S(s.idNum, 20),
    photoMode: ['profil', 'autre', 'aucune'].indexOf(s.photoMode) >= 0 ? s.photoMode : (s.photo === false ? 'aucune' : 'profil'),
    photoAlt: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(s.photoAlt || '')) && String(s.photoAlt).length < 140000 ? String(s.photoAlt) : '' };
}
// v3.86 — copies : liste d'adresses valides (5 au plus), sans le destinataire principal
function ccSan_(cc, to) { var t = String(to || '').toLowerCase(), o = []; (Array.isArray(cc) ? cc : []).forEach(function (e) { e = String(e || '').trim().toLowerCase(); if (/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(e) && e !== t && o.indexOf(e) < 0 && o.length < 5) o.push(e); }); return o.join(','); }
function sigBlob_(d, nom) { var m = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+\/=]+)$/.exec(String(d || '')); if (!m) return null; try { return Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nom); } catch (e) { return null; } }
// Renvoie { html, inline } ; html vide si l'utilisateur a désactivé sa signature e-mail
function sigMail_(db, u) {
  if (!u) return { html: '', inline: {} };
  if (u.id === 'root') { var rp = (db.config && db.config.rootProfile) || {}; u = { id: 'root', nom: u.nom, photo: rp.photo || u.photo, tel: rp.tel || u.tel, email: rp.email || u.email, sig: rp.sig || u.sig, sigQr: rp.sigQr || u.sigQr, digestEmail: u.digestEmail }; }
  var s = u.sig || {}; if (s.mailOn === false) return { html: '', inline: {} };
  var esc = function (v) { return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var pm = s.photoMode || (s.photo === false ? 'aucune' : 'profil');
  var inline = {}, ph = pm === 'aucune' ? null : sigBlob_(pm === 'autre' && s.photoAlt ? s.photoAlt : u.photo, 'photo.jpg'), qr = s.qr !== false ? sigBlob_(u.sigQr, 'qr.png') : null;
  if (ph) inline.sigph = ph; if (qr) inline.sigqr = qr;
  var tels = Array.isArray(s.tels) ? s.tels : [{ v: s.tel || u.tel || '', l: '', wa: true }], mails = Array.isArray(s.emails) ? s.emails : [{ v: s.email || userMail_(u), l: '' }];
  var lab = function (l) { return l ? ' <span style="color:#888">(' + esc(l) + ')</span>' : ''; };
  var coord = tels.filter(function (x) { return x && x.v; }).map(function (x) { var w = String(x.v).replace(/\D/g, ''); return '<div style="margin-top:2px">📞 <a href="tel:' + esc(x.v) + '" style="color:#1E2A22;text-decoration:none">' + esc(x.v) + '</a>' + lab(x.l) + (x.wa !== false && w.length > 7 ? ' &nbsp;·&nbsp; <a href="https://wa.me/' + w + '" style="color:#128C7E;text-decoration:none;font-weight:bold">WhatsApp</a>' : '') + '</div>'; }).join('')
    + mails.filter(function (x) { return x && x.v; }).map(function (x) { return '<div style="margin-top:2px">✉️ <a href="mailto:' + esc(x.v) + '" style="color:#1E2A22;text-decoration:none">' + esc(x.v) + '</a>' + lab(x.l) + '</div>'; }).join('')
    + (s.idOn && s.idNum ? '<div style="margin-top:2px">🆔 N° distributeur OlyLife : <b>' + esc(s.idNum) + '</b></div>' : '');
  var liens = (s.liens || []).map(function (l) { return '<a href="' + esc(l.u) + '" style="color:#126A3C;text-decoration:none;font-weight:bold">' + esc(l.l) + '</a>'; }).join(' &nbsp;·&nbsp; ');
  var html = '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px;border-top:2px solid #C9A84C;padding-top:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#1E2A22"><tr>'
    + (ph ? '<td valign="middle" align="center" style="padding:12px 16px 0 0;vertical-align:middle"><img src="cid:sigph" width="80" height="80" alt="" style="display:block;margin:0 auto;width:80px;height:80px;border-radius:40px;border:2px solid #C9A84C"></td>' : '')
    + '<td valign="middle" style="padding-top:12px;vertical-align:middle"><div style="font-size:15px;font-weight:bold;color:#0F3B22">' + esc(u.nom) + '</div>'
    + '<div style="color:#8C6D1F">' + esc(s.qual || 'Membre de l\'association Water Life High Tech') + '</div>'
    + (s.slogan ? '<div style="color:#126A3C;font-style:italic;font-size:12px">Groupe d\'Entraide et de Partage pour une Énergie de Vie Augmentée</div>' : '')
    + '<div style="margin-top:4px">' + coord + '</div>'
    + (liens ? '<div style="margin-top:6px;font-size:12.5px">' + liens + '</div>' : '')
    + '<div style="margin-top:6px;font-size:11px;color:#888">Water Life High Tech — association loi 1901, indépendante de la société OlyLife</div></td>'
    + (qr ? '<td valign="middle" align="center" style="padding:12px 0 0 16px;vertical-align:middle"><img src="cid:sigqr" width="88" height="88" alt="QR code" style="display:block;width:88px;height:88px"><div style="font-size:10px;color:#666;margin-top:2px">' + esc(s.qrLbl || 'Scannez-moi') + '</div></td>' : '')
    + '</tr></table>';
  return { html: html, inline: inline };
}
function sigJoin_(a, b) { var o = {}; Object.keys(a || {}).forEach(function (k) { o[k] = a[k]; }); Object.keys(b || {}).forEach(function (k) { o[k] = b[k]; }); return o; }
function userMail_(u) { return String((u && (u.id === 'root' ? (u.digestEmail || MON_EMAIL) : (u.email || u.digestEmail))) || '').trim(); }
function maskMail_(m) { m = String(m || ''); var p = m.split('@'); if (p.length < 2) return ''; return p[0].slice(0, 2) + '•••@' + p[1]; }
function appareils_(db) {
  if (!db.appareils) {   // première exécution : les appareils qui ont déjà une session ouverte sont reconnus d'office (personne n'est dérangé)
    db.appareils = [];
    (db.sessions || []).forEach(function (s) { if (s && s.device && s.device.id && !appConnu_(db, s.userId, s.device.id)) db.appareils.push({ userId: s.userId, id: s.device.id, label: s.device.label || 'Appareil', depuis: s.created || now_(), vu: s.last || now_() }); });
  }
  var lim = Date.now() - APPAREIL_JOURS * 86400000;
  db.appareils = db.appareils.filter(function (a) { return a && a.id && new Date(a.vu || a.depuis).getTime() > lim; });
  return db.appareils;
}
function appConnu_(db, userId, devId) { if (!devId) return null; var l = db.appareils || []; for (var i = 0; i < l.length; i++) if (l[i].userId === userId && l[i].id === devId) return l[i]; return null; }
function code6_() { var n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 1000000; return ('000000' + n).slice(-6); }
function secuHtml_(titre, lignes, pied) {
  return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e3e3e3;border-radius:12px;overflow:hidden"><div style="background:#0F3B22;color:#fff;padding:14px 18px;font-size:17px;font-weight:bold">' + titre + '</div><div style="padding:16px 18px;font-size:14px;line-height:1.6;color:#222">' + lignes + '</div><div style="padding:10px 18px;background:#f6f6f6;font-size:12px;color:#666">' + (pied || 'CRM OlyLife — Water Life High Tech · message automatique de sécurité') + '</div></div>';
}
function h_(v) { return String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
// Alerte au super-admin (dédoublonnée : une même alerte ne repart pas avant `ttl` secondes)
function secuAlert_(db, cle, sujet, lignes, ttl, toujours) {
  try {
    if (db && !toujours) adminLog_(db, 'sécurité', 'alerte', sujet);
    if (db && !toujours && !secu_(db).alertes) return;
    var c = CacheService.getScriptCache(), k = 'secu_al_' + cle;
    if (c.get(k)) return; c.put(k, '1', ttl || 1800);
    try { if (db) pushSend_(db, [{ id: 'root' }], '🛡 Alerte de sécurité', sujet.charAt(0).toUpperCase() + sujet.slice(1), ''); } catch (pe) {}   // notification sur le téléphone du super-admin, en plus de l'e-mail
    MailApp.sendEmail({ to: MON_EMAIL, subject: '🛡 CRM OlyLife — ' + sujet, htmlBody: secuHtml_('🛡 Alerte de sécurité', lignes + '<p style="margin-top:14px">Dans le CRM : <b>Équipe → 🛡 Sécurité</b> pour voir les appareils et couper un accès, <b>📜 Journal d\'administration</b> pour le détail.</p>'), name: 'CRM OlyLife — Sécurité' });
  } catch (e) { Logger.log('secuAlert : ' + e); }
}
// Surveillance horaire (appelée par envoyerDigests, déjà déclenché chaque heure) : chute brutale du nombre de contacts
function surveillanceBase_(db) {
  try {
    var props = PropertiesService.getScriptProperties(), n = (db.contacts || []).length, prev = parseInt(props.getProperty('secu_n') || '0', 10) || 0;
    if (prev && n < prev && (prev - n) >= Math.max(SECU_SEUIL_SUPPR, Math.round(prev * 0.1))) {
      secuAlert_(db, 'chute', 'le nombre de contacts a chuté : ' + prev + ' → ' + n, '<p>Le CRM comptait <b>' + prev + '</b> contacts il y a une heure et n\'en compte plus que <b>' + n + '</b> (−' + (prev - n) + ').</p><p>Si ce n\'est pas un nettoyage voulu : <b>Équipe → 💾 Sauvegardes / restauration</b>, la sauvegarde de cette nuit est intacte. Ne faites rien d\'autre dans le CRM avant d\'avoir vérifié.</p>', 3600, true);
    }
    if (n !== prev) props.setProperty('secu_n', String(n));
  } catch (e) { Logger.log('surveillance : ' + e); }
}
// Vue « Sécurité » (admins) : réglages, accès, appareils reconnus, dernière activité
function secuOut_(db) {
  var app = appareils_(db); purgeSessions_(db);
  var vuDe = function (id) { var t = ''; app.forEach(function (a) { if (a.userId === id && String(a.vu || '') > t) t = a.vu; }); (db.sessions || []).forEach(function (s) { if (s.userId === id && String(s.last || '') > t) t = s.last; }); return t; };
  var rootU = rootUser_(db), liste = [{ id: 'root', nom: ADMIN_NOM, role: 'admin', superAdmin: true, actif: true, email: maskMail_(userMail_(rootU || { id: 'root' })), vu: vuDe('root'), appareils: app.filter(function (a) { return a.userId === 'root'; }).length, sessions: (db.sessions || []).filter(function (s) { return s.userId === 'root'; }).length }];
  (db.users || []).forEach(function (u) {
    if (!u || u.pending) return;
    liste.push({ id: u.id, nom: u.nom, role: u.role, actif: u.actif !== false, email: maskMail_(userMail_(u)), vu: vuDe(u.id), appareils: app.filter(function (a) { return a.userId === u.id; }).length, sessions: (db.sessions || []).filter(function (s) { return s.userId === u.id; }).length, autorise: !!(db.secuBypass && db.secuBypass[u.id] > Date.now()) });
  });
  return { ok: true, secu: secu_(db), acces: liste, sansEmail: liste.filter(function (x) { return x.actif && !x.email; }).map(function (x) { return x.nom; }), appareilJours: APPAREIL_JOURS, sessionJours: SESSION_JOURS, mailReste: (function () { try { return MailApp.getRemainingDailyQuota(); } catch (e) { return -1; } })() };
}
function purgeSessions_(db) {
  var now = Date.now();
  db.sessions = (db.sessions || []).filter(function (s) { return s && s.exp > now; });
}
function sessionUser_(db, token) {
  if (!token) return null;
  purgeSessions_(db);
  for (var i = 0; i < db.sessions.length; i++) {
    var s = db.sessions[i];
    if (s.token !== token) continue;
    var user = s.userId === 'root' ? rootUser_(db) : (db.users || []).find(function (u) { return u.id === s.userId && u.actif !== false && !u.pending; });
    if (!user) { db.sessions.splice(i, 1); return null; }
    s.last = now_(); s.exp = Date.now() + SESSION_JOURS * 86400000;   // session glissante
    return user;
  }
  return null;
}
function now_() { return new Date().toISOString(); }
function authUser_(db, req) {
  if (req.token) return sessionUser_(db, req.token);
  if (req.code && LOGIN_CODE_GET && !secu_(db).verif) return findUser_(db, req.code);   // v3.66 — vérification des appareils active : le code seul ne suffit plus, il faut une session
  return null;
}
// Frein anti-force brute : compteur global d'échecs sur 10 min (cache), alerte e-mail à partir de 10 échecs
function loginFail_() {
  var c = CacheService.getScriptCache();
  var n = (parseInt(c.get('login_fail') || '0', 10) || 0) + 1;
  c.put('login_fail', String(n), 600);
  if (n >= 10 && !c.get('login_alert')) {
    c.put('login_alert', '1', 3600);
    try { MailApp.sendEmail({ to: MON_EMAIL, subject: '🚨 CRM OlyLife — tentatives de connexion répétées', htmlBody: '<p>' + n + ' codes d\'accès refusés en moins de 10 minutes. Si ce n\'est pas un membre de l\'équipe qui se trompe, pensez à régénérer les codes exposés (Équipe) et à vérifier le journal d\'administration.</p>' }); } catch (e) {}
  }
  Utilities.sleep(Math.min(5000, 800 * n));   // chaque échec ralentit un peu plus le suivant
  return n;
}
function loginBlocked_() { var n = parseInt(CacheService.getScriptCache().get('login_fail') || '0', 10) || 0; return n >= 15; }
function deviceLabel_(d) { d = d || {}; return { id: String(d.id || '').slice(0, 40), label: String(d.label || 'Appareil').slice(0, 80) }; }
// Journal d'administration (500 dernières entrées)
function adminLog_(db, par, action, detail) {
  db.adminLog = db.adminLog || [];
  db.adminLog.unshift({ ts: now_(), par: par || '—', action: action, detail: String(detail || '').slice(0, 300) });
  if (db.adminLog.length > 500) db.adminLog.length = 500;
}
function sessionsOut_(db, userId) {
  purgeSessions_(db);
  return db.sessions.filter(function (s) { return !userId || s.userId === userId; }).map(function (s) { return { id: s.id, userId: s.userId, nom: s.nom, device: s.device, created: s.created, last: s.last, exp: new Date(s.exp).toISOString() }; });
}

// ── POST : écriture par opérations (upsert / delete / users / config)
function doPost(e) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (le) { return out_({ ok: false, error: 'busy' }); }
  try {
    var raw = '';
    if (e && e.parameter && e.parameter.data) raw = e.parameter.data;
    else if (e && e.postData && e.postData.contents) raw = e.postData.contents;
    // ── v3.15 — webhook Systeme.io (…/exec?hook=sio&k=<secret>) : pas de jeton CRM, corps JSON libre ──
    if (e && e.parameter && e.parameter.hook === 'sio') {
      var hs = PropertiesService.getScriptProperties().getProperty('SIO_HOOK_SECRET') || '';
      if (!hs || e.parameter.k !== hs) return out_({ ok: false, error: 'secret' });
      var hdb = getDB_(); var hr = sioHook_(hdb, raw); saveDB_(hdb); return out_(hr);
    }
    var req = JSON.parse(raw);

    var db = getDB_();
    CUR_DB_ = db; SCOPE_CACHE_ = {};
    var op = req.op || 'upsert';

    // ── Formulaire public d'inscription via QR code (v3.9) — sans code d'accès ──
    if (op === 'leadInfo') {
      var lo = ownerFromReq_(db, req);   // v3.77
      if (!lo) return out_({ ok: false, error: 'lien' });
      var pl = (db.config.params && db.config.params.liens) || {};
      var evI = req.e ? (db.config.evenements || []).filter(function (x) { return x.id === String(req.e); })[0] : null;   // v3.64 — lien d'inscription à un événement
      var pfC = req.c ? (db.contacts || []).filter(function (x) { return x.id === String(req.c); })[0] : null, prefill = null;   // v3.64 — pré-remplissage depuis la fiche (coordonnées seulement, jamais la pièce d'identité)
      if (!pfC && req.t) { var pt71 = evtTok_(db, req.t); if (pt71) pfC = pt71.c; }   // v3.71 — lien personnel envoyé après un événement (code du billet)
      if (pfC) prefill = { nom: pfC.nom || '', prenom: pfC.prenom || '', tel: pfC.tel || '', email: pfC.email || '', adresse: pfC.adresse || '', cp: pfC.cp || '', ville: pfC.ville || '', pays: pfC.pays || '' };
      return out_({ ok: true, nom: lo.nom, role: lo.role, tel: lo.tel || '', support: { tel: pl.waSupportTel || '33651001085', nom: pl.waSupportNom || ADMIN_NOM }, evt: evI ? { id: evI.id, nom: evI.nom, date: evI.date || '', heure: evI.heure || '', lieu: evI.lieu || '', affiche: (evI.affiche && evI.affiche.id) ? 'https://drive.google.com/thumbnail?id=' + evI.affiche.id + '&sz=w1200' : '' } : null, prefill: prefill });
    }
    if (op === 'lead') { if (req.t && !req.cid) { var lt71 = evtTok_(db, req.t); if (lt71) req.cid = lt71.c.id; } return handleLead_(db, req); }   // v3.71 — ?t=<billet> : la demande se rattache à la fiche de l'invité
    // ── v3.72 — depuis son billet, l'invité demande à venir accompagné : la demande va à la personne qui l'a invité ──
    if (op === 'billetAccomp') {
      var ba = evtTok_(db, req.t); if (!ba || !ba.e || ba.e.annule) return out_({ ok: false, error: 'billet' });
      var SA = function (v, m) { return String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, m); };
      var aPr = SA(req.prenom, 60), aNom = SA(req.nom, 60), aTel = SA(req.tel, 30), aEm = SA(req.email, 120);
      if (!aPr || (!aTel && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(aEm))) return out_({ ok: false, error: 'champs' });
      // v3.73 — l'invitation de l'ami(e) est créée tout de suite : fiche, billet personnel, e-mail ; l'organisateur est prévenu
      ba.p.accomp = ba.p.accomp || [];
      if (ba.p.accomp.filter(function (x) { return x.statut !== 'refuse'; }).length >= 5) return out_({ ok: false, error: 'trop' });
      var baCache = CacheService.getScriptCache(), baCk = 'acc_' + ba.p.qr, baN = parseInt(baCache.get(baCk) || '0', 10) + 1; baCache.put(baCk, String(baN), 3600);
      if (baN > 8) return out_({ ok: false, error: 'trop' });
      var baNom = ((ba.c.prenom || '') + ' ' + (ba.c.nom || '')).trim(), baPr = String(ba.c.prenom || '').split(/[\s,]+/)[0] || baNom;
      if (baPr && baPr === baPr.toUpperCase()) baPr = baPr.charAt(0) + baPr.slice(1).toLowerCase();
      var baQui = (ba.p.env && ba.p.env.invitation && ba.p.env.invitation.par) || ba.p.par || ba.e.creePar || ADMIN_NOM;
      var aT9 = telDigits_(aTel), aEmL = aEm.toLowerCase(), c2 = null, dejaC = false;
      var aP1 = norm_(aPr).split(' ')[0];   // même numéro mais autre prénom (téléphone partagé, essai) : on ne confond pas les personnes
      (db.contacts || []).some(function (x) { if (((aT9.length >= 9 && telDigits_(x.tel) === aT9) || (!aT9 && aEmL && String(x.email || '').toLowerCase() === aEmL)) && (!x.prenom || norm_(x.prenom).split(' ')[0] === aP1)) { c2 = x; return true; } return false; });
      if (c2 && c2.id === ba.c.id) return out_({ ok: false, error: 'soi' });
      var nowI = now_();
      if (c2) { dejaC = true; if (aEm && !c2.email) c2.email = aEm; if (aTel && !c2.tel) c2.tel = aTel; }
      else {
        c2 = { id: 'c_acc_' + Date.now() + '_' + Math.floor(Math.random() * 1e5), nom: aNom.toUpperCase() || '?', prenom: aPr, tel: aTel, email: aEm, pays: ba.c.pays || '', ville: '', etape: 'Prospect', qualification: 'Tiède', statut: 'encours', canal: 'Salon / événement', registre: ba.c.registre || 'pro',
          refere: ba.c.refere || '', ctags: (ba.c.ctags || []).slice(0, 3), referentId: ba.c.referentId || '', referentNom: ba.c.referentNom || '', suiviPar: ba.c.suiviPar || '', suivis: (ba.c.suivis || []).slice(0, 3),
          createdAt: nowI.slice(0, 10), createdBy: 'billet de ' + baNom, actions: {}, produits: [], interets: [], notes: 'Invité(e) par ' + baNom + ' (depuis son billet) à « ' + ba.e.nom + ' ».', journal: [] };
        c2.journal.push({ id: 'j_' + Date.now() + '_c', ts: nowI, auteur: 'système', role: 'systeme', type: 'systeme', texte: '📥 Fiche créée : invité(e) par ' + baNom + ' depuis son billet (« ' + ba.e.nom + ' »)' });
        db.contacts.unshift(c2);
      }
      c2.evenements = c2.evenements || [];
      var p2 = c2.evenements.filter(function (x) { return x && x.id === ba.e.id; })[0];
      if (!p2) { p2 = { id: ba.e.id, statut: 'invite', par: baQui, le: nowI, profil: ba.p.profil || '', canal: aEm ? 'mail' : 'wa', ton: ba.p.ton || '', accompDe: ba.c.id, env: {} }; c2.evenements.push(p2); }
      if (!p2.qr) p2.qr = evtQrNew_();
      if (!p2.accompDe) p2.accompDe = ba.c.id;
      var acc = { id: 'ac_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), prenom: aPr, nom: aNom.toUpperCase(), tel: aTel, email: aEm, le: nowI, statut: 'ajoute', cid: c2.id, par: 'billet' };
      ba.p.accomp.push(acc);
      var billetUrl = APP_PUBLIC_URL + 'billet.html?t=' + p2.qr;
      ba.c.journal = ba.c.journal || []; ba.c.journal.push({ id: 'j_' + Date.now() + '_a', ts: nowI, auteur: 'système', role: 'systeme', type: 'systeme', texte: '👥 A invité ' + (aPr + ' ' + aNom).trim() + ' à « ' + ba.e.nom + ' » depuis son billet' });
      c2.journal = c2.journal || []; c2.journal.push({ id: 'j_' + Date.now() + '_b', ts: nowI, auteur: 'système', role: 'systeme', type: 'systeme', texte: '🎟 Billet personnel créé (« ' + ba.e.nom + ' ») — vient avec ' + baNom });
      // E-mail d'invitation à l'ami(e)
      var mailOk = false, tu2 = ba.p.ton === 'tu' || (ba.p.ton !== 'vous' && ba.e.ton === 'tu');
      var V2 = function (a, b) { return tu2 ? b : a; };
      var TH2 = { vert: ['#0F3B22', '#E8F3EC'], dore: ['#7A5A1E', '#FBF3E2'], nuit: ['#141B2D', '#EEF1F8'], aube: ['#B5651D', '#FBEFE6'] }[evtPour_(ba.e, evtInvUid_(db, ba.e, ba.p)).theme2 || 'vert'] || ['#0F3B22', '#E8F3EC'];
      var quand2 = ''; try { if (/^\d{4}-\d{2}-\d{2}$/.test(ba.e.date || '')) quand2 = Utilities.formatDate(new Date(ba.e.date + 'T12:00:00'), FUSEAU, 'dd/MM/yyyy') + (ba.e.heure ? ' à ' + String(ba.e.heure).replace(':', ' h ') : ''); } catch (qe) {}
      var titre2 = ba.e.titrePublic || ba.e.nom;
      if (aEm && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(aEm)) {
        try {
          var inl2 = {}, img2 = '';
          var baE = evtPour_(ba.e, evtInvUid_(db, ba.e, ba.p)), im2 = (baE.carte && baE.carte.id) ? baE.carte : (baE.affiche && baE.affiche.id) ? baE.affiche : null;   // v3.89 — carte de l'organisateur
          if (im2) { try { inl2.affiche = DriveApp.getFileById(im2.id).getBlob().setName('invitation.jpg'); img2 = '<p style="margin:0 0 18px"><img src="cid:affiche" alt="" style="max-width:100%;width:520px;height:auto;border-radius:12px;display:block"></p>'; } catch (ie3) {} }
          var corps2 = img2 + '<p>Bonjour ' + h_(aPr) + ' 🙂</p><p><b>' + h_(baPr) + '</b> ' + V2('souhaite venir avec vous et vous invite', 'souhaite venir avec toi et t\'invite') + ' :</p>'
            + '<p style="font-size:17px;margin:14px 0"><b>' + h_(titre2) + '</b>' + (quand2 ? '<br>📅 ' + h_(quand2) : '') + (ba.e.format !== 'zoom' && ba.e.lieu ? '<br>📍 ' + h_(ba.e.lieu) : '') + '</p>'
            + '<p>' + V2('Voici votre billet personnel : montrez son QR code à l\'accueil, votre arrivée est enregistrée en un instant.', 'Voici ton billet personnel : montre son QR code à l\'accueil, ton arrivée est enregistrée en un instant.') + '</p>'
            + '<p style="text-align:center;margin:22px 0"><a href="' + billetUrl + '" style="background:' + TH2[0] + ';color:#fff;text-decoration:none;padding:14px 24px;border-radius:12px;font-weight:bold;display:inline-block">🎟 ' + V2('Voir mon billet', 'Voir mon billet') + '</a></p>'
            + '<p style="font-size:13px;color:#555">Entrée libre, sans engagement. ' + V2('Une question ? Répondez simplement à cet e-mail.', 'Une question ? Réponds simplement à cet e-mail.') + '</p>';
          var html2 = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + TH2[1] + '"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;border-top:6px solid ' + TH2[0] + '"><tr><td style="padding:22px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222">' + corps2 + '</td></tr></table></td></tr></table>';
          var orgU = usersByNoms_(db, [baQui])[0], orgM = orgU ? (orgU.id === 'root' ? MON_EMAIL : userMail_(orgU)) : MON_EMAIL;
          MailApp.sendEmail({ to: aEm, replyTo: orgM || MON_EMAIL, name: baPr + ' via Water Life High Tech', subject: '🎟 ' + baPr + ' ' + V2('vous invite', 't\'invite') + ' — ' + titre2, htmlBody: html2, inlineImages: inl2,
            body: 'Bonjour ' + aPr + ',\n\n' + baPr + ' ' + V2('vous invite', 't\'invite') + ' : ' + titre2 + (quand2 ? ' — ' + quand2 : '') + '\n' + V2('Votre billet : ', 'Ton billet : ') + billetUrl });
          mailOk = true; p2.env = p2.env || {}; if (!p2.env.invitation) p2.env.invitation = { le: nowI, par: 'billet de ' + baNom, canal: 'mail' };
          c2.journal.push({ id: 'j_' + Date.now() + '_e', ts: nowI, auteur: 'système', role: 'systeme', type: 'systeme', texte: '✉️ Invitation et billet envoyés par e-mail automatiquement' });
        } catch (me2) { Logger.log('invitation ami : ' + me2); }
      }
      saveDB_(db);
      // L'organisateur (et la personne qui a invité) : notification + e-mail avec un message WhatsApp prêt à envoyer
      try {
        var noms2 = {}; noms2[baQui] = 1; if (ba.e.creePar) noms2[ba.e.creePar] = 1;
        var baDest = usersByNoms_(db, Object.keys(noms2)); if (!baDest.length) baDest = [{ id: 'root' }];
        var invUrl = APP_PUBLIC_URL + '?inv=' + encodeURIComponent(ba.e.id);
        pushSend_(db, baDest, '🎉 ' + baPr + ' invite ' + aPr, aPr + ' ' + (aNom ? aNom + ' ' : '') + 'vient avec ' + baNom + ' à « ' + titre2 + ' »' + (mailOk ? ' — billet envoyé par e-mail' : ' — billet à lui envoyer'), invUrl);
        var waNum = String(aTel || '').replace(/\D/g, ''); if (waNum.length === 10 && waNum.charAt(0) === '0') waNum = '33' + waNum.slice(1);
        var waTxt = 'Bonjour ' + aPr + ' 🙂 Ravi(e) que ' + V2('vous veniez', 'tu viennes') + ' avec ' + baPr + ' à « ' + titre2 + ' »' + (quand2 ? ' le ' + quand2 : '') + ' ! ' + V2('Votre billet personnel : ', 'Ton billet personnel : ') + billetUrl;
        var baM = baDest.map(function (u) { return u.id === 'root' ? MON_EMAIL : userMail_((db.users || []).filter(function (x) { return x.id === u.id; })[0] || u); }).filter(Boolean);
        if (baM.length) MailApp.sendEmail({ to: baM.join(','), subject: '🎉 ' + baNom + ' invite ' + (aPr + ' ' + aNom).trim() + ' — ' + ba.e.nom, name: 'CRM OlyLife — WLHT',
          htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6"><p>🎉 <b>' + h_(baNom) + '</b> vient d\'inviter, depuis son billet :</p><p>👤 <b>' + h_((aPr + ' ' + aNom).trim()) + '</b>' + (aTel ? '<br>📱 ' + h_(aTel) : '') + (aEm ? '<br>✉️ ' + h_(aEm) : '') + '</p><p>Événement : <b>' + h_(ba.e.nom) + '</b>' + (dejaC ? '<br>(cette personne était déjà dans le CRM : sa fiche a été reprise)' : '<br>Sa fiche a été créée dans le CRM, suivie comme celle de ' + h_(baNom) + '.') + '</p>'
            + '<p>' + (mailOk ? '✅ Son invitation et son billet personnel lui ont été envoyés par e-mail. Vous serez prévenu(e) dès qu\'elle/il ouvrira son billet.' : '⚠️ Pas d\'e-mail : envoyez-lui son billet par WhatsApp ci-dessous.') + '</p>'
            + (waNum.length >= 9 ? '<p style="margin:18px 0"><a href="https://wa.me/' + waNum + '?text=' + encodeURIComponent(waTxt) + '" style="background:#25D366;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:bold">💬 Lui écrire sur WhatsApp (message prêt)</a></p>' : '')
            + '<p>Les rappels (J-3, veille, jour J) la/le concernant apparaîtront dans <a href="' + invUrl + '">Invitations &amp; événements</a>.</p></div>' });
      } catch (bae) { Logger.log('accompagnant : ' + bae); }
      return out_({ ok: true, qui: baQui, ami: { prenom: aPr, nom: aNom.toUpperCase(), tel: aTel, code: p2.qr, url: billetUrl, mail: mailOk, deja: dejaC }, invitant: baPr, titre: titre2, quand: quand2, lieu: ba.e.format === 'zoom' ? '' : (ba.e.lieu || ''), tu: tu2 });
    }
    // ── v3.73.3 — vidéo d'un événement lue directement dans le rond (billet.html, video.html) : le fichier est servi ici,
    //    uniquement s'il s'agit bien de la vidéo d'un événement (par son billet t, ou par l'identifiant v d'une vidéo d'événement)
    if (op === 'evtVideoPub') {
      var vpId = '';
      if (req.t) { var vpB = evtTok_(db, req.t), vpE = vpB && vpB.e ? evtPour_(vpB.e, evtInvUid_(db, vpB.e, vpB.p)) : null; if (vpE && vpE.video && vpE.video.id) vpId = vpE.video.id; }   // v3.89 — vidéo de l'organisateur qui a invité
      if (!vpId && req.v) { var vv = String(req.v).replace(/[^\w-]/g, ''); if ((db.config.evenements || []).some(function (x) { return x && ((x.video && x.video.id === vv) || Object.keys(x.po || {}).some(function (u) { var q = x.po[u]; return q && q.video && q.video.id === vv; })); })) vpId = vv; }
      if (!vpId) return out_({ ok: false, error: 'video' });
      var vpC = CacheService.getScriptCache(), vpK = 'vp_' + (req.t || req.v), vpN = parseInt(vpC.get(vpK) || '0', 10) + 1; vpC.put(vpK, String(vpN), 3600);
      if (vpN > 40) return out_({ ok: false, error: 'trop' });
      try {
        var vpF = DriveApp.getFileById(vpId); if (vpF.getSize() > 15 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd' });
        var vpBl = vpF.getBlob(); return out_({ ok: true, mime: vpBl.getContentType() || 'video/mp4', data: Utilities.base64Encode(vpBl.getBytes()) });
      } catch (vpe) { return out_({ ok: false, error: 'lecture' }); }
    }
    // ── v3.76 — recueil de témoignage : page publique recueil.html?k=<lien personnel> (écrit, vocal ou vidéo) ──
    if (op === 'temRecueilInfo') {
      var ri = temDemande_(db, req.k); if (!ri) return out_({ ok: false, error: 'lien' });
      if (!ri.d.ouvertLe) { ri.d.ouvertLe = now_(); saveDB_(db); }
      var riPr = String(ri.c.prenom || '').split(/[\s,]+/)[0]; if (riPr && riPr === riPr.toUpperCase()) riPr = riPr.charAt(0) + riPr.slice(1).toLowerCase();
      var riApp = (ri.c.produits || []).map(function (p) { return String(p).split('(')[0].replace(/^OlyLife\s+/i, '').trim(); }).filter(Boolean);
      (ri.c.comptes || []).forEach(function (k) { (k.produits || []).forEach(function (p) { var n = String(p).split('(')[0].replace(/^OlyLife\s+/i, '').trim(); if (n && riApp.indexOf(n) < 0) riApp.push(n); }); });
      if (ri.d.appareil && riApp.indexOf(ri.d.appareil) < 0) riApp.unshift(ri.d.appareil);
      var riU = usersByNoms_(db, [ri.d.par])[0];
      return out_({ ok: true, prenom: riPr, tu: !!ri.d.tu, appareils: riApp.slice(0, 8), catalogue: TEM_APPS_, par: ri.d.via ? String(ri.d.via).split(' ')[0].toLowerCase().replace(/(^|-)(.)/g, function (m, a, b) { return a + b.toUpperCase(); }) : String(ri.d.par || ADMIN_NOM).split(' ')[0], parPhoto: (!ri.d.via && riU && riU.photo && String(riU.photo).length < 200000) ? riU.photo : '', deja: !!ri.d.recuLe, essai: !!ri.d.essai });
    }
    // ── v3.77 — lien « relais » : une personne de la fiche (ex. une cliente) envoie elle-même un lien de témoignage à quelqu'un qu'elle accompagne ──
    if (op === 'temRelaisInfo') {
      var rl = temRelais_(db, req.k); if (!rl) return out_({ ok: false, error: 'lien' });
      var rlPr = String(rl.c.prenom || '').split(/[\s,]+/)[0]; if (rlPr && rlPr === rlPr.toUpperCase()) rlPr = rlPr.charAt(0) + rlPr.slice(1).toLowerCase();
      var rlT = String(rl.c.tel || '').replace(/[^\d+]/g, ''), rlInd = /^(\+|00)225/.test(rlT) ? '225' : /^(\+|00)33/.test(rlT) ? '33' : /^(\+|00)(\d{2,3})/.test(rlT) ? rlT.replace(/^(\+|00)/, '').slice(0, 3) : (/c[oô]te|ivoir/i.test(rl.c.pays || '') ? '225' : '33');
      return out_({ ok: true, prenom: rlPr, tu: !!rl.r.tu, catalogue: TEM_APPS_, ind: rlInd, par: String(rl.r.par || ADMIN_NOM).split(' ')[0], nb: rl.r.nb || 0 });
    }
    if (op === 'temRelaisCreer') {
      var rc = temRelais_(db, req.k); if (!rc) return out_({ ok: false, error: 'lien' });
      var rcCa = CacheService.getScriptCache(), rcKy = 'trl_' + rc.r.k, rcN = parseInt(rcCa.get(rcKy) || '0', 10) + 1; rcCa.put(rcKy, String(rcN), 21600); if (rcN > 25) return out_({ ok: false, error: 'trop' });
      var RS = function (v, m) { return String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, m); };
      var rcPr = RS(req.prenom, 60), rcNo = RS(req.nom, 60), rcTel = RS(req.tel, 30), rcApp = RS(req.appareil, 60), rcT9 = telDigits_(rcTel);
      if (!rcPr || rcT9.length < 8) return out_({ ok: false, error: 'champs' });
      var rcP1 = norm_(rcPr).split(' ')[0], rcNow = now_(), rcRel = ((rc.c.prenom || '') + ' ' + (rc.c.nom || '')).trim(), rcC = null, rcDeja = false;
      (db.contacts || []).some(function (x) { if (telDigits_(x.tel) === rcT9 && (!x.prenom || norm_(x.prenom).split(' ')[0] === rcP1)) { rcC = x; return true; } return false; });
      if (rcC && rcC.id === rc.c.id) return out_({ ok: false, error: 'soi' });
      if (rcC) rcDeja = true;
      else {
        rcC = { id: 'c_tem_' + Date.now() + '_' + Math.floor(Math.random() * 1e5), nom: rcNo.toUpperCase() || '?', prenom: rcPr, tel: rcTel, email: '', pays: rc.c.pays || '', ville: '', etape: 'Prospect', qualification: 'Tiède', statut: 'encours', canal: 'Recommandation', registre: req.tu ? 'chaleureux' : 'pro',
          refere: rc.c.refere || '', ctags: (rc.c.ctags || []).slice(0, 3), referentId: rc.c.referentId || '', referentNom: rc.c.referentNom || '', suiviPar: rc.c.suiviPar || '', suivis: (rc.c.suivis || []).slice(0, 3),
          recommandePar: rcRel, recommandeParId: rc.c.id, recommandeLe: rcNow.slice(0, 10), createdAt: rcNow.slice(0, 10), createdBy: 'lien relais de ' + rcRel, actions: {}, produits: [], interets: rcApp ? [rcApp] : [],
          notes: 'Fiche créée par ' + rcRel + ' (lien relais de témoignage)' + (rcApp ? ' — appareil indiqué : ' + rcApp : '') + '.', journal: [] };
        rcC.journal.push({ id: 'j_' + Date.now() + '_rc', ts: rcNow, auteur: 'système', role: 'systeme', type: 'systeme', texte: '📥 Fiche créée par ' + rcRel + ' (lien relais) pour recueillir son témoignage' + (rcApp ? ' — ' + rcApp : '') });
        db.contacts.unshift(rcC);
      }
      rcC.temDemandes = rcC.temDemandes || [];
      var rcD = rcC.temDemandes.filter(function (x) { return x && !x.recuLe && x.viaId === rc.c.id; })[0];
      if (!rcD) { rcD = { k: temCle_(), le: rcNow, par: rc.r.par || ADMIN_NOM, tu: !!req.tu, via: rcRel, viaId: rc.c.id, appareil: rcApp }; rcC.temDemandes.push(rcD); }
      rc.r.nb = (rc.r.nb || 0) + 1; rc.r.dernierLe = rcNow;
      rc.c.journal = rc.c.journal || []; rc.c.journal.push({ id: 'j_' + Date.now() + '_rl', ts: rcNow, auteur: 'système', role: 'systeme', type: 'systeme', texte: '🤝 A envoyé un lien de témoignage à ' + (rcPr + ' ' + rcNo).trim() + (rcApp ? ' (' + rcApp + ')' : '') + ' via son lien relais' });
      rcC.lastActivity = rcNow; saveDB_(db);
      try { var rcDest = usersByNoms_(db, [rc.r.par]); if (!rcDest.length) rcDest = [{ id: 'root' }]; pushSend_(db, rcDest, '🤝 ' + rcRel + ' recueille un témoignage', 'Lien envoyé à ' + rcPr + (rcApp ? ' (' + rcApp + ')' : '') + (rcDeja ? ' — déjà dans le CRM' : ' — fiche créée'), APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(rcC.id)); } catch (rce) {}
      return out_({ ok: true, k: rcD.k, prenom: rcPr });
    }
    if (op === 'temRecueilPart') {
      var rp = temDemande_(db, req.k); if (!rp) return out_({ ok: false, error: 'lien' });
      lock.releaseLock();
      try {
        var rpN = parseInt(req.n, 10) || 0, rpI = parseInt(req.i, 10) || 0, rpU = String(req.uid || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
        // Envoi « reprenable » directement dans Google Drive (morceaux de 512 Ko, dans l'ordre) : rien n'est recollé en mémoire côté serveur
        var RP_PART = 524288, rpSize = parseInt(req.size, 10) || 0;
        if (!rpU || rpN < 1 || rpN > 60 || rpI < 0 || rpI >= rpN || rpSize < 1) return out_({ ok: false, error: 'morceau' });
        if (rpSize > 25 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd' });
        var rpB = Utilities.base64Decode(req.data || ''), rpDeb = rpI * RP_PART, rpFin = rpDeb + rpB.length - 1;
        if (!rpB.length || (rpI < rpN - 1 && rpB.length !== RP_PART) || rpFin >= rpSize || (rpI === rpN - 1 && rpFin !== rpSize - 1)) return out_({ ok: false, error: 'morceau' });
        var rpC = CacheService.getScriptCache(), rpCk = 'trp_' + rp.d.k + '_' + rpU, rpSess = rpC.get(rpCk), rpTok = ScriptApp.getOAuthToken();
        var rpMime = String(req.mime || 'video/webm').replace(/[^\w\/.+-]/g, '').slice(0, 60) || 'video/webm';
        if (rpI === 0 || !rpSess) {
          if (rpI !== 0) return out_({ ok: false, error: 'session' });
          var tIt = DriveApp.getFoldersByName('CRM OlyLife — Témoignages'), tF = tIt.hasNext() ? tIt.next() : DriveApp.createFolder('CRM OlyLife — Témoignages');
          var rpNom = ((rp.c.prenom || '') + '_' + (rp.c.nom || '')).replace(/[^\w-]+/g, '_').slice(0, 40);
          var rpExt = /video\/mp4/.test(rpMime) ? '.mp4' : /quicktime/.test(rpMime) ? '.mov' : /mpeg/.test(rpMime) ? '.mp3' : /mp4|m4a|aac/.test(rpMime) ? '.m4a' : /wav/.test(rpMime) ? '.wav' : /ogg/.test(rpMime) ? '.ogg' : '.webm';
          var rpInit = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true', { method: 'post', contentType: 'application/json; charset=UTF-8', muteHttpExceptions: true,
            headers: { Authorization: 'Bearer ' + rpTok, 'X-Upload-Content-Type': rpMime, 'X-Upload-Content-Length': String(rpSize) },
            payload: JSON.stringify({ name: 'temoignage_' + rpNom + '_' + Date.now() + rpExt, parents: [tF.getId()], mimeType: rpMime }) });
          var rpH = rpInit.getAllHeaders(); rpSess = rpH.Location || rpH.location;
          if (!rpSess) { Logger.log('recueil init ' + rpInit.getResponseCode() + ' ' + rpInit.getContentText().slice(0, 300)); return out_({ ok: false, error: 'envoi' }); }
          rpC.put(rpCk, rpSess, 21600);
        }
        var rpR = UrlFetchApp.fetch(rpSess, { method: 'put', contentType: rpMime, payload: rpB, muteHttpExceptions: true, followRedirects: false,
          headers: { Authorization: 'Bearer ' + rpTok, 'Content-Range': 'bytes ' + rpDeb + '-' + rpFin + '/' + rpSize } });
        var rpCode = rpR.getResponseCode();
        if (rpCode === 308) return out_({ ok: true, recu: rpI + 1 });
        if (rpCode !== 200 && rpCode !== 201) { Logger.log('recueil morceau ' + rpI + ' : ' + rpCode + ' ' + rpR.getContentText().slice(0, 300)); return out_({ ok: false, error: 'envoi' }); }
        var rpId = (JSON.parse(rpR.getContentText() || '{}').id) || ''; rpC.remove(rpCk);
        if (!rpId) return out_({ ok: false, error: 'envoi' });
        try { DriveApp.getFileById(rpId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (se9) {}
        return out_({ ok: true, id: rpId, url: 'https://drive.google.com/file/d/' + rpId + '/preview' });
      } catch (rpe) { return out_({ ok: false, error: 'envoi' }); }
    }
    if (op === 'temRecueilSend') {
      var rs = temDemande_(db, req.k); if (!rs) return out_({ ok: false, error: 'lien' });
      var rsC = CacheService.getScriptCache(), rsK = 'trs_' + rs.d.k, rsN = parseInt(rsC.get(rsK) || '0', 10) + 1; rsC.put(rsK, String(rsN), 3600); if (rsN > 6) return out_({ ok: false, error: 'trop' });
      var rsType = ['ecrit', 'audio', 'video'].indexOf(req.type) >= 0 ? req.type : 'ecrit', rsTxt = String(req.texte || '').trim().slice(0, 5000);
      var rsMedia = String(req.mediaId || '').replace(/[^\w-]/g, '');
      if (rsType === 'ecrit' && rsTxt.length < 10) return out_({ ok: false, error: 'texte' });
      if (rsType !== 'ecrit' && !rsMedia) return out_({ ok: false, error: 'media' });
      if (!req.consent) return out_({ ok: false, error: 'consent' });
      var rsApp = (Array.isArray(req.appareils) ? req.appareils : []).map(function (x) { return String(x).slice(0, 60); }).slice(0, 8);
      var rsNow = now_(), t = { id: 'tm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), source: 'lien', creePar: 'lien personnel (' + (rs.d.par || '') + ')', type: rsType, appareil: rsApp[0] || '', appareils: rsApp, theme: '', date: rsNow.slice(0, 10), texte: rsTxt,
        url: rsMedia ? 'https://drive.google.com/file/d/' + rsMedia + '/preview' : '', media: rsMedia ? 'drive' : '', consent: true, consentDate: rsNow.slice(0, 10), consentMode: 'lien', affich: ['prenom', 'initiales', 'anonyme'].indexOf(req.affich) >= 0 ? req.affich : 'prenom', visage: !!req.visage, statut: 'avalider', photos: [], besoins: [], depuis: String(req.depuis || '').slice(0, 60), recueilLe: rsNow, majLe: rsNow.slice(0, 10), majPar: 'la personne (lien)' };
      // v3.77 — niveau de diffusion choisi par la personne, appareils non référencés, essai, lien relais
      t.diffusion = ['public', 'interne', 'accord'].indexOf(req.diffusion) >= 0 ? req.diffusion : 'public';
      var rsAut = String(req.autre || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 80); if (rsAut) { t.appareilAutre = rsAut; if (!t.appareil) t.appareil = rsAut; }
      if (rs.d.essai) { t.essai = true; t.creePar = 'essai (' + (rs.d.par || '') + ')'; }
      if (rs.d.via) { t.via = rs.d.via; t.viaId = rs.d.viaId || ''; t.creePar = 'lien relais de ' + rs.d.via; }
      rs.c.temoignages = rs.c.temoignages || []; rs.c.temoignages.push(t); rs.d.recuLe = rsNow;
      var rsNom = ((rs.c.prenom || '') + ' ' + (rs.c.nom || '')).trim(), rsIc = rsType === 'audio' ? '🎙' : rsType === 'video' ? '🎬' : '✍️';
      if (rs.d.viaId) { var rsV = (db.contacts || []).filter(function (x) { return x.id === rs.d.viaId; })[0]; if (rsV) { rsV.journal = rsV.journal || []; rsV.journal.push({ id: 'j_' + Date.now() + '_tv', ts: rsNow, auteur: 'système', role: 'systeme', type: 'systeme', texte: '💚 Témoignage de ' + rsNom + ' reçu grâce à son lien relais' }); } }
      if (rs.d.essai) {
        rs.c.journal = rs.c.journal || []; rs.c.journal.push({ id: 'j_' + Date.now() + '_te', ts: rsNow, auteur: 'système', role: 'systeme', type: 'systeme', texte: '🧪 Essai du lien de témoignage — témoignage d\'essai à supprimer depuis la fiche' });
        rs.c.lastActivity = rsNow; saveDB_(db); return out_({ ok: true });
      }
      rs.c.journal = rs.c.journal || []; rs.c.journal.push({ id: 'j_' + Date.now() + '_t', ts: rsNow, auteur: 'système', role: 'systeme', type: 'systeme', texte: rsIc + ' Témoignage ' + (rsType === 'ecrit' ? 'écrit' : rsType === 'audio' ? 'vocal' : 'vidéo') + ' déposé par ' + rsNom + ' via son lien — à valider avant publication' });
      rs.c.lastActivity = rsNow; saveDB_(db);
      try {
        var rsDest = usersByNoms_(db, [rs.d.par]); if (!rsDest.length) rsDest = [{ id: 'root' }];
        var rsUrl = APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(rs.c.id);
        pushSend_(db, rsDest, rsIc + ' Nouveau témoignage de ' + rsNom, 'Déposé via son lien — à relire et valider avant publication.', rsUrl);
        var rsM = rsDest.map(function (u) { return u.id === 'root' ? MON_EMAIL : userMail_((db.users || []).filter(function (x) { return x.id === u.id; })[0] || u); }).filter(Boolean);
        if (rsM.length) MailApp.sendEmail({ to: rsM.join(','), subject: rsIc + ' Nouveau témoignage de ' + rsNom + ' — à valider', name: 'CRM OlyLife — WLHT',
          htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6"><p>' + rsIc + ' <b>' + h_(rsNom) + '</b> vient de déposer son témoignage ' + (rsType === 'ecrit' ? 'écrit' : rsType === 'audio' ? '<b>vocal</b>' : '<b>vidéo</b>') + ' via son lien personnel' + (rsApp.length ? ' (' + h_(rsApp.join(', ')) + ')' : '') + '.</p>'
            + (rsTxt ? '<blockquote style="border-left:3px solid #C9A84C;margin:10px 0;padding:6px 12px;background:#FFFBEF">' + h_(rsTxt).replace(/\n/g, '<br>') + '</blockquote>' : '') + (t.url ? '<p><a href="' + t.url.replace('/preview', '/view') + '">▶ Écouter / regarder</a></p>' : '')
            + (t.via ? '<p>🤝 Recueilli grâce au lien relais de <b>' + h_(t.via) + '</b>.</p>' : '')
            + '<p>Diffusion choisie : <b>' + (t.diffusion === 'interne' ? '🔒 interne à la Team uniquement (aucun réseau social ni site)' : t.diffusion === 'accord' ? '✋ avec son accord préalable à chaque partage' : '🌍 partage ouvert') + '</b>.</p>'
            + '<p>Affichage souhaité : ' + (t.affich === 'anonyme' ? 'anonyme' : t.affich === 'initiales' ? 'initiales' : 'prénom') + ' · accord de diffusion donné' + (rsType !== 'ecrit' ? ' · ' + (t.visage ? 'accepte que son visage / sa voix soient diffusés' : 'visage / voix : NON — usage interne ou à flouter') : '') + '.</p><p>Il est enregistré « à valider » : relisez-le avant de le publier (pas d\'allégation de santé). <a href="' + rsUrl + '">Ouvrir sa fiche</a></p></div>' });
      } catch (rse) { Logger.log('témoignage reçu : ' + rse); }
      return out_({ ok: true });
    }
    // ── v3.71 — billet d'entrée public : billet.html?t=<code> (rien de confidentiel : prénom, événement) ──
    if (op === 'billet') {
      var bt = evtTok_(db, req.t); if (!bt || !bt.e) return out_({ ok: false, error: 'billet' });
      var be = evtPour_(bt.e, evtInvUid_(db, bt.e, bt.p));   // v3.89 — carte et vidéo de la personne qui a invité
      // v3.73 — première ouverture du billet par l'invité : noté sur sa fiche, la personne qui l'a invité(e) est prévenue
      if (req.vu && !bt.p.ouvertLe && !req.apercu) {
        bt.p.ouvertLe = now_(); var btNom = ((bt.c.prenom || '') + ' ' + (bt.c.nom || '')).trim();
        bt.c.journal = bt.c.journal || []; bt.c.journal.push({ id: 'j_' + Date.now() + '_o', ts: bt.p.ouvertLe, auteur: 'système', role: 'systeme', type: 'systeme', texte: '👁 A ouvert son billet (« ' + be.nom + ' »)' });
        saveDB_(db);
        try {
          var btQui = (bt.p.env && bt.p.env.invitation && bt.p.env.invitation.par) || bt.p.par || be.creePar || ADMIN_NOM;
          if (/^billet de /.test(btQui)) btQui = bt.p.par || be.creePar || ADMIN_NOM;
          var btN = {}; btN[btQui] = 1; if (bt.p.accompDe && be.creePar) btN[be.creePar] = 1;
          var btD = usersByNoms_(db, Object.keys(btN)); if (!btD.length) btD = [{ id: 'root' }];
          var btPush = pushSend_(db, btD, '👁 ' + btNom + ' a ouvert son billet', '« ' + (be.titrePublic || be.nom) + ' » — l\'invitation est bien arrivée.', APP_PUBLIC_URL + '?inv=' + encodeURIComponent(be.id));
          if (bt.p.accompDe && !btPush) {   // invité(e) par un(e) autre invité(e) : e-mail si la notification n'a pas pu partir
            var btM = btD.map(function (u) { return u.id === 'root' ? MON_EMAIL : userMail_((db.users || []).filter(function (x) { return x.id === u.id; })[0] || u); }).filter(Boolean);
            if (btM.length) MailApp.sendEmail({ to: btM.join(','), subject: '👁 ' + btNom + ' a ouvert son billet — ' + be.nom, name: 'CRM OlyLife — WLHT', htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6"><p>👁 <b>' + h_(btNom) + '</b> vient d\'ouvrir son billet pour « ' + h_(be.nom) + ' » : son invitation est bien arrivée.</p></div>' });
          }
        } catch (bo) { Logger.log('billet ouvert : ' + bo); }
      }
      return out_({ ok: true, code: bt.p.qr, ouvert: bt.p.ouvertLe || '', nom: String(bt.c.nom || ''), accomp: (bt.p.accomp || []).filter(function (x) { return x.statut !== 'refuse'; }).map(function (x) { return { prenom: x.prenom, statut: x.statut }; }), prenom: String(bt.c.prenom || '').split(/[\s,]+/)[0], titre: be.titrePublic || '', type: be.type || '', date: be.date || '', heure: be.heure || '', lieu: be.format === 'zoom' ? '' : (be.lieu || ''), format: be.format || 'presentiel', annule: !!be.annule, present: bt.p.statut === 'present', image: (be.carte && be.carte.id) ? 'https://drive.google.com/thumbnail?id=' + be.carte.id + '&sz=w800' : (be.affiche && be.affiche.id) ? 'https://drive.google.com/thumbnail?id=' + be.affiche.id + '&sz=w800' : '', video: (be.video && be.video.id) ? { id: be.video.id, src: 'https://drive.google.com/uc?export=download&id=' + be.video.id, poster: (be.vidPoster && be.vidPoster.id) ? 'https://drive.google.com/thumbnail?id=' + be.vidPoster.id + '&sz=w600' : '', rond: be.vidRond !== false } : null, videoLien: be.videoLien || '', orga: be.creePar || '', orgas: [be.creePar].concat((be.orgas || []).map(function (o) { return o && o.nom; })).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).slice(0, 13) });
    }
    if (op === 'consentInfo' || op === 'consent') return handleConsent_(db, req, op);   // v3.20
    if (op === 'offreInfo' || op === 'offreAct') return handleOffre_(db, req, op);   // v3.29
    if (op === 'temInfo') return handleTemInfo_(db, req);   // v3.33 — page publique d'un témoignage
    if (op === 'contratInfo' || op === 'contratSign') return handleContrat_(db, req, op);   // v3.59 — contrat d'échéancier (page publique contrat.html)
    if (op === 'essaiInfo' || op === 'essaiSign') return handleEssai_(db, req, op);
    if (op === 'voeuxInfo' || op === 'voeuxSet') return handleVoeuxPublic_(db, req, op);   // v3.89 — le contact choisit les fêtes pour lesquelles il souhaite recevoir des vœux (voeux.html)   // v3.88 — questionnaire de précautions avant un essai (page publique essai.html)

    // ── Connexion (v3.7) : code → session par appareil, jeton renvoyé à l'app ──
    if (op === 'login') {
      if (loginBlocked_()) return out_({ ok: false, error: 'tentatives', attente: 10 });
      var lu = findUser_(db, req.code);
      if (!lu) { var nf = loginFail_(); return out_({ ok: false, error: 'auth', echecs: nf }); }
      purgeSessions_(db);
      var dev = deviceLabel_(req.device);
      // ── v3.66 — appareil inconnu : code à 6 chiffres envoyé par e-mail avant d'ouvrir la session ──
      var sc66 = secu_(db), app66 = appareils_(db), connu = appConnu_(db, lu.id, dev.id), nouvelApp = !connu, verifie = false;
      if (sc66.verif && !connu) {
        var byp = db.secuBypass && db.secuBypass[lu.id] > Date.now();
        var mail66 = userMail_(lu);
        if (byp) { delete db.secuBypass[lu.id]; adminLog_(db, lu.nom, 'nouvel appareil autorisé par un administrateur', dev.label); }
        else if (!dev.id) return out_({ ok: false, error: req.cv ? 'verif_app' : 'Mettez l\'application à jour : fermez-la complètement puis rouvrez-la.' });
        else if (!mail66) {
          secuAlert_(db, 'sansmail_' + lu.id, lu.nom + ' ne peut pas se connecter : aucun e-mail sur son accès', '<p><b>' + h_(lu.nom) + '</b> a tenté de se connecter depuis un nouvel appareil (' + h_(dev.label) + '), mais son accès n\'a pas d\'adresse e-mail : impossible de lui envoyer le code de vérification.</p><p>Ajoutez son e-mail dans <b>Équipe → Modifier</b>, ou autorisez son prochain appareil depuis <b>Équipe → 🛡 Sécurité</b>.</p>', 900);
          saveDB_(db); return out_({ ok: false, error: req.cv ? 'verif_email' : 'Votre accès n\'a pas d\'adresse e-mail : contactez votre administrateur.' });
        } else {
          var vc = CacheService.getScriptCache(), vk = 'verif_' + lu.id + '_' + dev.id, vst = null;
          try { vst = JSON.parse(vc.get(vk) || 'null'); } catch (ve) {}
          var saisi = String(req.verif || '').replace(/\D/g, '');
          if (saisi) {
            if (!vst || vst.n >= 5) { vc.remove(vk); return out_({ ok: false, error: 'verif_exp' }); }
            if (saisi !== vst.c) {
              vst.n++; vc.put(vk, JSON.stringify(vst), 600);
              if (vst.n >= 5) secuAlert_(db, 'verifko_' + lu.id, '5 codes de vérification refusés pour ' + lu.nom, '<p>Quelqu\'un connaît le code d\'accès de <b>' + h_(lu.nom) + '</b> et a saisi 5 codes de vérification erronés depuis un appareil inconnu (' + h_(dev.label) + ').</p><p>Si ce n\'est pas ' + h_(lu.nom) + ' : régénérez son code d\'accès dans <b>Équipe → Modifier</b>.</p>', 900);
              saveDB_(db); return out_({ ok: false, error: 'verif_ko', reste: Math.max(0, 5 - vst.n) });
            }
            vc.remove(vk); verifie = true;
          } else {
            if (!vst || (req.renvoi && Date.now() - vst.t > 60000)) {
              vst = { c: code6_(), n: 0, t: Date.now() };
              vc.put(vk, JSON.stringify(vst), 600);
              try { MailApp.sendEmail({ to: mail66, subject: vst.c + ' — votre code de vérification CRM OlyLife', htmlBody: secuHtml_('🔐 Vérification de votre appareil', '<p>Bonjour ' + h_(lu.nom) + ',</p><p>Vous vous connectez au CRM OlyLife depuis un appareil que nous ne connaissons pas encore (<b>' + h_(dev.label) + '</b>). Saisissez ce code dans l\'application :</p><p style="font-size:34px;letter-spacing:8px;font-weight:bold;text-align:center;margin:18px 0;color:#0F3B22">' + vst.c + '</p><p>Il est valable <b>10 minutes</b>. Cet appareil ne vous le redemandera plus ensuite.</p><p style="color:#B03030"><b>Ce n\'est pas vous ?</b> Ne communiquez ce code à personne et prévenez votre administrateur : quelqu\'un connaît votre code d\'accès.</p>'), name: 'CRM OlyLife — Sécurité' }); }
              catch (me66) { vc.remove(vk); return out_({ ok: false, error: req.cv ? 'verif_mail' : 'Envoi du code de vérification impossible — réessayez plus tard.' }); }
              adminLog_(db, lu.nom, 'code de vérification envoyé', dev.label + ' → ' + maskMail_(mail66)); saveDB_(db);
            }
            // une ancienne version de l'application affiche le texte de l'erreur tel quel : on lui donne une phrase utile
            return out_({ ok: false, error: req.cv ? 'verif' : 'Mettez l\'application à jour (fermez-la complètement puis rouvrez-la) : un code de vérification vient de vous être envoyé par e-mail.', email: maskMail_(mail66) });
          }
        }
      }
      if (connu) { connu.vu = now_(); connu.label = dev.label || connu.label; }
      else if (dev.id) app66.push({ userId: lu.id, id: dev.id, label: dev.label, depuis: now_(), vu: now_(), verifie: verifie });
      var cc66 = CacheService.getScriptCache(), ck66 = 'conn_' + lu.id + '_' + (dev.id || 'x');   // au plus un e-mail par heure pour un même appareil (navigation privée : identifiant d'appareil absent ou changeant)
      if (nouvelApp && sc66.alertes && !cc66.get(dev.id ? ck66 : 'conn_' + lu.id + '_x')) {
        cc66.put(dev.id ? ck66 : 'conn_' + lu.id + '_x', '1', 3600);
        try {
          var quand66 = Utilities.formatDate(new Date(), FUSEAU, 'dd/MM/yyyy à HH:mm'), dst66 = {}, um66 = userMail_(lu);
          if (um66) dst66[um66.toLowerCase()] = 1; dst66[String(MON_EMAIL).toLowerCase()] = 1;
          MailApp.sendEmail({ to: Object.keys(dst66).join(','), subject: '🔔 CRM OlyLife — nouvelle connexion de ' + lu.nom + ' (' + dev.label + ')', htmlBody: secuHtml_('🔔 Nouvelle connexion', '<p><b>' + h_(lu.nom) + '</b> vient de se connecter au CRM OlyLife depuis un nouvel appareil.</p><p>📱 Appareil : <b>' + h_(dev.label) + '</b><br>🕒 Le ' + quand66 + (verifie ? '<br>✅ Appareil vérifié par code e-mail' : '') + '</p><p><b>C\'est bien vous ?</b> Rien à faire.</p><p style="color:#B03030"><b>Ce n\'est pas vous ?</b> Ouvrez le CRM → Mon profil → Appareils connectés → « Déconnecter », puis demandez un nouveau code d\'accès à votre administrateur.</p>'), name: 'CRM OlyLife — Sécurité' });
        } catch (ne66) { Logger.log('notif connexion : ' + ne66); }
        try { pushSend_(db, lu.id === 'root' ? [{ id: 'root' }] : [lu, { id: 'root' }], '🔔 Nouvelle connexion au CRM', lu.nom + ' — ' + dev.label + '. Ce n\'est pas vous ? Mon profil → Appareils → Déconnecter.', ''); } catch (pe66) {}   // … et sur les téléphones déjà abonnés (la personne + le super-admin)
      }
      // un même appareil ne garde qu'une session
      // v3.58 — plusieurs onglets / fenêtres du même navigateur restent connectés : on garde les 8 sessions les plus récentes de cet accès
      // (avant : une seule session par appareil, donc une connexion dans un autre onglet déconnectait le premier)
      var mySess = db.sessions.filter(function (s) { return s.userId === lu.id; }).sort(function (a, b) { return String(b.created) > String(a.created) ? 1 : -1; });
      db.sessions = db.sessions.filter(function (s) { return s.userId !== lu.id; }).concat(mySess.slice(0, 7));
      var sess = { id: 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), token: token_(), userId: lu.id, nom: lu.nom, device: dev, created: now_(), last: now_(), exp: Date.now() + SESSION_JOURS * 86400000 };
      db.sessions.push(sess);
      adminLog_(db, lu.nom, 'connexion', dev.label);
      var pl = payload_(db, lu); pl.token = sess.token; pl.sessionId = sess.id;
      saveDB_(db);
      return out_(pl);
    }

    var user = authUser_(db, req);
    if (!user) return out_({ ok: false, error: req.token ? 'session' : 'auth' });

    if (op === 'pull') { var pl = payload_(db, user); saveDB_(db); return out_(pl); }   // v3.17 : payload_ avant saveDB_ pour persister les pubTokens
    // ── Demandes reçues (QR) ──
    if (op === 'leads') { purgeLeads_(db); saveDB_(db); return out_({ ok: true, leads: leadsFor_(db, user) }); }
    if (op === 'leadDone') {
      var ld = (db.leads || []).find(function (l) { return l.id === req.id; });
      if (!ld) return out_({ ok: false, error: 'introuvable' });
      if (!(user.role === 'admin' || user.role === 'gestionnaire' || ld.userId === user.id)) return out_({ ok: false, error: 'forbidden' });
      if (req.action === 'supprime' && user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });   // v3.12 : seul l'admin supprime (après vérification)
      if (req.action === 'supprime') db.leads = db.leads.filter(function (l) { return l.id !== req.id; });
      else {
        ld.statut = 'traite'; ld.traitePar = user.nom; ld.traiteLe = now_(); if (req.ficheId) ld.ficheId = String(req.ficheId).slice(0, 60); if (req.suiviPar) ld.suiviPar = String(req.suiviPar).slice(0, 120);
        // v3.13 — le mot de passe choisi par le client suit la fiche (coffre), il n'est plus perdu à l'intégration
        if (ld.mdp && req.ficheId) {
          secrets_(db)[secKey_(req.ficheId, 'main')] = { mdp: String(ld.mdp), le: now_(), par: user.nom, src: 'demande QR' };
          var fc = contactById_(db, req.ficheId); if (fc) fc.mdpSet = mdpFlags_(db, fc.id);
        }
        if (req.ficheId && ld.pieceId) { var fcp = contactById_(db, req.ficheId); if (fcp && !fcp.pieceId) { fcp.pieceId = ld.pieceId; if (ld.pieceType && !fcp.pieceType) fcp.pieceType = ld.pieceType; } }   // v3.21 — la pièce suit la fiche
        delete ld.mdp; delete ld.pieceId;
      }
      adminLog_(db, user.nom, req.action === 'supprime' ? 'demande QR supprimée' : 'demande QR intégrée', (ld.prenom || '') + ' ' + (ld.nom || ''));
      saveDB_(db); return out_({ ok: true });
    }
    if (op === 'leadMdp') {
      // v3.55 — admin + gestionnaire uniquement : le référent émetteur n'a pas accès au mot de passe ni au n° de pièce d'identité
      var lm = (db.leads || []).find(function (l) { return l.id === req.id; });
      if (!lm) return out_({ ok: false, error: 'introuvable' });
      if (!(user.role === 'admin' || user.role === 'gestionnaire' || peutInscrire_(db, user, lm.ficheId ? contactById_(db, lm.ficheId) : null, lm))) return out_({ ok: false, error: 'forbidden' });   // v3.80 — + le référent dont c'est la demande
      adminLog_(db, user.nom, 'mot de passe QR consulté', (lm.prenom || '') + ' ' + (lm.nom || ''));
      saveDB_(db); return out_({ ok: true, mdp: lm.mdp || '', pieceId: lm.pieceId || '' });
    }
    if (op === 'myQr') { var tk = pubTokenOf_(db, user); saveDB_(db); return out_({ ok: true, token: tk, url: APP_PUBLIC_URL + 'inscription.html?r=' + tk, urlDecouverte: APP_PUBLIC_URL + 'decouverte.html?r=' + tk }); }
    if (op === 'userQr') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var uq = req.userId === 'root' ? rootUser_(db) : (db.users || []).find(function (u) { return u.id === req.userId; });
      if (!uq) return out_({ ok: false, error: 'introuvable' });
      var tk2 = pubTokenOf_(db, uq); saveDB_(db); return out_({ ok: true, token: tk2, url: APP_PUBLIC_URL + 'inscription.html?r=' + tk2, urlDecouverte: APP_PUBLIC_URL + 'decouverte.html?r=' + tk2 });
    }
    // ── Suppression d'un média Drive (témoignage audio remplacé ou supprimé) (v3.10) ──
    if (op === 'deleteMedia') {
      var mid = (String(req.url || '').match(/\/d\/([A-Za-z0-9_-]{10,})/) || [])[1] || String(req.id || '');
      if (!mid) return out_({ ok: false, error: 'id' });
      try { var mf = DriveApp.getFileById(mid); var pf = mf.getParents(); var okFolder = false; while (pf.hasNext()) { if (pf.next().getName() === 'CRM OlyLife — Témoignages') okFolder = true; }
        if (!okFolder) return out_({ ok: false, error: 'hors_dossier' });
        mf.setTrashed(true); adminLog_(db, user.nom, 'audio témoignage supprimé', mf.getName()); saveDB_(db); return out_({ ok: true });
      } catch (de) { return out_({ ok: false, error: String(de && de.message ? de.message : de) }); }
    }
    // ── E-mail HTML envoyé par le CRM (v3.10) ──
    if (op === 'sendMail') {
      lock.releaseLock();
      var to = String(req.to || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return out_({ ok: false, error: 'email' });
      var ck2 = 'mail_' + user.id, cache2 = CacheService.getScriptCache(), nm = parseInt(cache2.get(ck2) || '0', 10) + 1;
      cache2.put(ck2, String(nm), 86400);
      if (nm > 60) return out_({ ok: false, error: 'quota' });
      try {
        var sgS = req.sansSig ? { html: '', inline: {} } : sigMail_(db, user);   // v3.93 — signature (photo, liens, QR)
        MailApp.sendEmail({ to: to, subject: String(req.subject || 'OlyLife — Water Life High Tech').slice(0, 200), htmlBody: String(req.html || '') + sgS.html, inlineImages: sgS.inline, cc: ccSan_(req.cc, to), body: String(req.text || ''), name: String(req.fromName || user.nom || 'Water Life High Tech').slice(0, 80), replyTo: (user.email || user.digestEmail || MON_EMAIL) });
        return out_({ ok: true, reste: MailApp.getRemainingDailyQuota() });
      } catch (me) { return out_({ ok: false, error: 'mail: ' + String(me && me.message ? me.message : me) }); }
    }
    // ── OCR d'une capture d'écran (v3.9) — Drive API, fichier temporaire supprimé aussitôt ──
    if (op === 'ocr') {
      lock.releaseLock();
      return out_(ocrImage_(req));
    }
    if (op === 'logout') { db.sessions = (db.sessions || []).filter(function (s) { return s.token !== req.token; }); saveDB_(db); return out_({ ok: true }); }
    if (op === 'sessions') { return out_({ ok: true, sessions: sessionsOut_(db, user.role === 'admin' ? (req.userId || '') : user.id) }); }
    if (op === 'revokeSession') {
      var before = (db.sessions || []).length;
      var admIds66 = { root: 1 }; (db.users || []).forEach(function (u) { if (u.role === 'admin') admIds66[u.id] = 1; });   // v3.66 — seul le super-admin déconnecte un autre administrateur
      db.sessions = (db.sessions || []).filter(function (s) { return !(s.id === req.id && (s.userId === user.id || user.id === 'root' || (user.role === 'admin' && !admIds66[s.userId]))); });
      if (db.sessions.length < before) adminLog_(db, user.nom, 'session révoquée', req.id);
      saveDB_(db); return out_({ ok: true });
    }
    // ── v3.66 — SÉCURITÉ : réglages, appareils reconnus, départs, données sensibles ──
    if (op === 'secuGet') { if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' }); var so = secuOut_(db); saveDB_(db); return out_(so); }
    if (op === 'secuSet') {
      if (user.id !== 'root') return out_({ ok: false, error: 'super_admin' });
      var os66 = secu_(db), ns66 = req.secu || {}, nv66 = { verif: !!ns66.verif, pin: !!ns66.pin, alertes: ns66.alertes !== false }, ch66 = [];
      if (nv66.verif !== os66.verif) ch66.push('vérification des nouveaux appareils ' + (nv66.verif ? 'ACTIVÉE' : 'désactivée'));
      if (nv66.pin !== os66.pin) ch66.push('verrou obligatoire (gestionnaires / admins) ' + (nv66.pin ? 'ACTIVÉ' : 'désactivé'));
      if (nv66.alertes !== os66.alertes) ch66.push('alertes e-mail ' + (nv66.alertes ? 'ACTIVÉES' : 'désactivées'));
      db.config.secu = nv66;
      if (nv66.verif && !os66.verif) {   // à l'activation, tous les appareils actuellement connectés restent reconnus : personne n'est déconnecté
        var ap66 = appareils_(db); purgeSessions_(db);
        db.sessions.forEach(function (s) { if (s.device && s.device.id && !appConnu_(db, s.userId, s.device.id)) ap66.push({ userId: s.userId, id: s.device.id, label: s.device.label || 'Appareil', depuis: s.created || now_(), vu: s.last || now_() }); });
      }
      if (ch66.length) adminLog_(db, user.nom, 'sécurité', ch66.join(' · '));
      var so2 = secuOut_(db); saveDB_(db); return out_(so2);
    }
    if (op === 'appareils') {
      var auid = user.role === 'admin' ? (req.userId || user.id) : user.id, cur66 = null;
      (db.sessions || []).forEach(function (s) { if (s.token === req.token) cur66 = s; });
      return out_({ ok: true, ici: cur66 && cur66.device ? cur66.device.id : '', appareils: appareils_(db).filter(function (a) { return a.userId === auid; }).map(function (a) { return { id: a.id, label: a.label, depuis: a.depuis, vu: a.vu, connecte: (db.sessions || []).some(function (s) { return s.userId === auid && s.device && s.device.id === a.id; }) }; }), sessions: sessionsOut_(db, auid) });
    }
    if (op === 'appareilOublier' || op === 'userDeconnecter' || op === 'userAutoriser' || op === 'userDepart') {
      var tid = String(req.userId || user.id), soi = tid === user.id;
      var tu = tid === 'root' ? rootUser_(db) : (db.users || []).filter(function (u) { return u.id === tid; })[0];
      if (!tu) return out_({ ok: false, error: 'introuvable' });
      if (!soi && user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      if (!soi && (tid === 'root' || tu.role === 'admin') && user.id !== 'root') return out_({ ok: false, error: 'super_admin' });   // un administrateur ne touche pas aux accès des autres administrateurs
      if (op === 'appareilOublier') {
        var did = String(req.devId || '');
        db.appareils = appareils_(db).filter(function (a) { return !(a.userId === tid && a.id === did); });
        db.sessions = (db.sessions || []).filter(function (s) { return !(s.userId === tid && s.device && s.device.id === did); });
        adminLog_(db, user.nom, 'appareil oublié', tu.nom + ' — ' + String(req.label || did).slice(0, 80));
        saveDB_(db); return out_({ ok: true });
      }
      if (op === 'userDeconnecter') {
        var ns0 = (db.sessions || []).length;
        db.sessions = (db.sessions || []).filter(function (s) { return s.userId !== tid || (soi && s.token === req.token); });   // « partout » = tous les appareils, sauf celui d'où je le demande pour moi-même
        db.appareils = appareils_(db).filter(function (a) { if (a.userId !== tid) return true; return soi && (db.sessions || []).some(function (s) { return s.token === req.token && s.device && s.device.id === a.id; }); });
        adminLog_(db, user.nom, 'déconnexion de tous les appareils', tu.nom + ' (' + (ns0 - db.sessions.length) + ' session(s))');
        saveDB_(db); return out_({ ok: true, n: ns0 - db.sessions.length });
      }
      if (soi || tid === 'root') return out_({ ok: false, error: 'forbidden' });
      if (op === 'userAutoriser') {
        db.secuBypass = db.secuBypass || {};
        if (req.annuler) delete db.secuBypass[tid]; else db.secuBypass[tid] = Date.now() + 24 * 3600000;
        adminLog_(db, user.nom, req.annuler ? 'autorisation de nouvel appareil annulée' : 'prochain nouvel appareil autorisé sans e-mail (24 h)', tu.nom);
        saveDB_(db); return out_({ ok: true });
      }
      // userDepart : l'accès est coupé partout et les fiches suivies passent à un autre gestionnaire
      var vers = String(req.vers || '').trim(), nb66 = 0;
      if (vers && suiveurs_(db).indexOf(vers) < 0) return out_({ ok: false, error: 'gestionnaire' });
      if (vers === tu.nom) return out_({ ok: false, error: 'gestionnaire' });
      tu.actif = false;
      db.sessions = (db.sessions || []).filter(function (s) { return s.userId !== tid; });
      db.appareils = appareils_(db).filter(function (a) { return a.userId !== tid; });
      if (db.secuBypass) delete db.secuBypass[tid];
      if (vers) (db.contacts || []).forEach(function (c) {
        var sv = suivis_(c); if (sv.indexOf(tu.nom) < 0) return;
        var nl = []; sv.forEach(function (n) { var x = n === tu.nom ? vers : n; if (nl.indexOf(x) < 0) nl.push(x); });
        if (c.suivis && c.suivis.length) c.suivis = nl; c.suiviPar = nl.join(', ');
        c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_' + Math.floor(Math.random() * 100000), ts: now_(), auteur: user.nom, role: user.role, type: 'systeme', texte: '👥 Gestionnaires : ' + sv.join(', ') + ' → ' + nl.join(', ') + ' (départ de ' + tu.nom + ')' });
        nb66++;
      });
      adminLog_(db, user.nom, 'départ de l\'équipe', tu.nom + ' — accès désactivé, appareils déconnectés' + (vers ? ', ' + nb66 + ' fiche(s) confiée(s) à ' + vers : ', fiches non réattribuées'));
      saveDB_(db); return out_({ ok: true, fiches: nb66 });
    }
    if (op === 'pieceGet') {
      var pc66 = contactById_(db, req.contactId);
      if (!pc66 || !isVisible_(pc66, user)) return out_({ ok: false, error: 'introuvable' });
      if (!(user.id === 'root' || (droit_(db, user.role, 'identifiants', user.role === 'admin') && canSecret_(pc66, user)) || (req.pour === 'inscription' && peutInscrire_(db, user, pc66, null)))) return out_({ ok: false, error: 'forbidden' });   // v3.80 — + création du compte OlyLife
      adminLog_(db, user.nom, 'pièce d\'identité consultée' + (req.pour === 'inscription' ? ' (création du compte OlyLife)' : ''), ((pc66.prenom || '') + ' ' + (pc66.nom || '')).trim());
      saveDB_(db); return out_({ ok: true, pieceId: pc66.pieceId || '', pieceType: pc66.pieceType || '' });
    }
    if (op === 'secuEvt') {   // l'application signale un export ou l'affichage d'une donnée sensible
      var n66 = parseInt(req.n, 10) || 0, t66 = String(req.type || '');
      if (t66 === 'export') {
        adminLog_(db, user.nom, 'export de ' + n66 + ' fiche(s)', String(req.detail || 'CSV').slice(0, 80));
        if (n66 >= SECU_SEUIL_EXPORT && user.id !== 'root') secuAlert_(db, 'export_' + user.id, user.nom + ' a exporté ' + n66 + ' fiches', '<p><b>' + h_(user.nom) + '</b> (' + h_(user.role) + ') vient d\'exporter <b>' + n66 + '</b> fiches contacts (' + h_(String(req.detail || 'fichier CSV').slice(0, 80)) + ').</p><p>Si cet export n\'était pas prévu, parlez-en avec la personne ; vous pouvez retirer le droit d\'export dans <b>Administration → Droits par rôle</b>.</p>', 900);
      } else if (t66 === 'wallet') {
        var wc66 = contactById_(db, req.contactId);
        adminLog_(db, user.nom, 'adresse wallet affichée', wc66 ? ((wc66.prenom || '') + ' ' + (wc66.nom || '')).trim() : String(req.contactId || ''));
      } else return out_({ ok: false, error: 'type' });
      saveDB_(db); return out_({ ok: true });
    }
    if (op === 'adminLog') { if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' }); return out_({ ok: true, log: (db.adminLog || []).slice(0, req.n || 200) }); }
    if (op === 'listBackups') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var bf = dossierSauvegardes_(), bl = [], bit = bf.getFiles();
      while (bit.hasNext()) { var f = bit.next(); if (f.getName().indexOf('CRM_OlyLife_') === 0) bl.push({ id: f.getId(), name: f.getName(), date: f.getDateCreated().toISOString(), size: f.getSize() }); }
      bl.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      return out_({ ok: true, backups: bl.slice(0, 90) });
    }
    if (op === 'restoreBackup') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var bfile = DriveApp.getFileById(req.id);
      var data = JSON.parse(bfile.getBlob().getDataAsString());
      if (!data || !data.contacts) return out_({ ok: false, error: 'sauvegarde_invalide' });
      // filet : on sauvegarde l'état courant avant d'écraser
      dossierSauvegardes_().createFile('CRM_OlyLife_avant-restauration_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd_HHmm') + '.json', JSON.stringify(db), 'application/json');
      data.sessions = db.sessions || [];            // on garde les sessions en cours
      data.adminLog = db.adminLog || [];
      data.leads = db.leads || [];                  // et les demandes reçues (QR)
      data.config = data.config || { referents: [] };
      data.appareils = db.appareils || []; data.secuBypass = db.secuBypass || {};   // v3.66 — appareils reconnus et réglages de sécurité : jamais ceux de la sauvegarde
      if (db.config && db.config.secu) data.config.secu = db.config.secu;
      adminLog_(data, user.nom, 'restauration', bfile.getName() + ' (' + data.contacts.length + ' contacts)');
      secuAlert_(data, 'restau', 'base restaurée par ' + user.nom, '<p><b>' + h_(user.nom) + '</b> vient de restaurer la sauvegarde <b>' + h_(bfile.getName()) + '</b> : la base passe de <b>' + (db.contacts || []).length + '</b> à <b>' + data.contacts.length + '</b> contacts.</p><p>Tout ce qui a été saisi depuis cette sauvegarde est remplacé (l\'état précédent est conservé dans une sauvegarde « avant-restauration »).</p>', 60);
      saveDB_(data);
      return out_({ ok: true, contacts: data.contacts.length, users: (data.users || []).length });
    }
    if (op === 'backupNow') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      sauvegardeQuotidienne(); adminLog_(db, user.nom, 'sauvegarde manuelle', ''); saveDB_(db); return out_({ ok: true });
    }

    // Compatibilité v1 : un POST {contacts:[...]} sans op, venant d'un
    // admin, est traité comme un upsert complet.
    if (!req.op && req.contacts && user.role !== 'admin') {
      return out_({ ok: false, error: 'forbidden' });
    }

    var campUpd = [];                                                       // v3.16 — inscriptions automatiques faites côté serveur, renvoyées à l'app
    var notifUpd = [];                                                      // v3.18 — e-mails d'annonce d'avances / dons envoyés par le serveur
    if (op === 'upsert') {
      var list = req.contacts || [];
      list.forEach(function (nc) {
        if (!nc) return;
        if (!nc.id) nc.id = 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1e6).toString(36);
        delete nc.mdp; delete nc.olyMdp;                     // v3.13 — un mot de passe ne transite jamais par la fiche
        nc.mdpSet = mdpFlags_(db, nc.id);                    // indicateur calculé par le serveur seul
        if (/^••••/.test(String(nc.pieceId || ''))) delete nc.pieceId;   // v3.7 — valeur masquée, on garde l'original (v3.66 : pour tous les rôles)
        // Un référent ne crée/modifie que des fiches portant son tag
        if (user.role === 'referent' || user.role === 'comite') {
          var myTag = (user.tags && user.tags[0]) || user.nom;
          if (!nc.refere) nc.refere = myTag;
          nc.ctags = nc.ctags || [];
          if (nc.ctags.indexOf(myTag) < 0) nc.ctags.push(myTag);
        }
        var idx = -1;
        for (var i = 0; i < db.contacts.length; i++) { if (db.contacts[i].id === nc.id) { idx = i; break; } }
        if (idx >= 0) {
          if (user.role !== 'admin' && !isVisible_(db.contacts[idx], user)) return; // pas le droit
          collabMerge_(db.contacts[idx], nc);   // v3.35 — journal, actions faites, précautions… : on additionne, on n'écrase plus (deux appareils, envois croisés)
          var merged = {};
          var k;
          for (k in db.contacts[idx]) merged[k] = db.contacts[idx][k];
          for (k in nc) merged[k] = nc[k];
          var oldSt = statutDe_(db.contacts[idx]);
          // v3.66 — une adresse de wallet déjà notée qui change = risque de détournement des commissions : tracé + alerte
          try { var wa0 = String(((db.contacts[idx].wallet || {}).adresse) || '').trim(), wa1 = String(((merged.wallet || {}).adresse) || '').trim();
            if (wa0 && wa1 !== wa0) { var qui66 = ((merged.prenom || '') + ' ' + (merged.nom || '')).trim();
              adminLog_(db, user.nom, 'adresse wallet modifiée', qui66 + ' : …' + wa0.slice(-6) + ' → ' + (wa1 ? '…' + wa1.slice(-6) : '(effacée)'));
              if (user.id !== 'root') secuAlert_(db, 'wallet_' + merged.id, 'adresse de wallet modifiée sur la fiche de ' + qui66, '<p><b>' + h_(user.nom) + '</b> a ' + (wa1 ? 'remplacé' : 'effacé') + ' l\'adresse de wallet USDT de <b>' + h_(qui66) + '</b>.</p><p>Ancienne : <code>' + h_(wa0) + '</code><br>Nouvelle : <code>' + h_(wa1 || '—') + '</code></p><p>Une adresse de wallet ne change presque jamais. Vérifiez auprès de la personne elle-même (par téléphone) avant toute demande de retrait.</p>', 600); }
          } catch (we) {}
          try { var oldAv = db.contacts[idx].avances || []; (merged.avances || []).forEach(function (a) { if (!a) return; for (var oi = 0; oi < oldAv.length; oi++) if (oldAv[oi].id === a.id) { if (oldAv[oi].notifLe) { a.notifLe = oldAv[oi].notifLe; a.notifA = oldAv[oi].notifA || []; a.notifier = false; } if (oldAv[oi].sent && !(a.sent && Object.keys(a.sent).length)) a.sent = oldAv[oi].sent; break; } }); } catch (pe) {}   // v3.18 — les marques d'envoi du serveur (annonce, rappels) ne sont jamais écrasées par une copie périmée de l'app
          try { temMergeServeur_(db.contacts[idx], merged); } catch (me76) {}   // v3.76 — témoignages reçus par le lien : jamais effacés par une copie périmée
          try { evtMergeServeur_(db.contacts[idx], merged); } catch (me71) {}   // v3.71 — présence scannée et remerciement automatique : jamais écrasés par une copie périmée
          db.contacts[idx] = merged;
          // v3.15 — bascule automatique de campagne quand le statut change (filet de sécurité, l'app le fait déjà)
          try { var newSt = statutDe_(merged), cp = merged.campagne || {};
            if (newSt !== oldSt && merged.emailConsent && merged.email) {
              if (newSt === 'reseau' && cp.parcours !== 'reseau') sioSet_(db, merged, 'reseau', user.nom, 'passage « Dans le réseau »');
              else if (newSt === 'abandon' && cp.parcours && cp.parcours !== 'stop') sioSet_(db, merged, 'stop', user.nom, 'passage « Abandon »');
            }
            var nj0 = (merged.journal || []).length;
            if (sioAuto_(db, merged, user.nom)) campUpd.push({ id: merged.id, campagne: merged.campagne, sioId: merged.sioId || '', sioEmail: merged.sioEmail || '', journal: (merged.journal || []).slice(nj0) });   // v3.16
          } catch (se) {}
          try { avNotifNouvelles_(db, merged, user, notifUpd); } catch (ne) { Logger.log('avNotif : ' + ne); }   // v3.18
        } else {
          if (!nc.createdAt) nc.createdAt = new Date().toISOString().split('T')[0];
          if (!nc.actions) nc.actions = {};
          if (!nc.produits) nc.produits = [];
          db.contacts.unshift(nc);
          try { var nj1 = (nc.journal || []).length; if (sioAuto_(db, nc, user.nom)) campUpd.push({ id: nc.id, campagne: nc.campagne, sioId: nc.sioId || '', sioEmail: nc.sioEmail || '', journal: (nc.journal || []).slice(nj1) }); } catch (se2) {}   // v3.16
          try { avNotifNouvelles_(db, nc, user, notifUpd); } catch (ne2) { Logger.log('avNotif : ' + ne2); }   // v3.18
        }
      });
    }
    else if (op === 'delete') {
      if (user.role === 'referent' || user.role === 'comite') return out_({ ok: false, error: 'forbidden' });
      var ids = req.ids || [], suppr66 = [];
      db.contacts = db.contacts.filter(function (c) {
        if (ids.indexOf(c.id) < 0) return true;           // pas concerné → on garde
        var garde = user.role === 'admin' ? false : !isVisible_(c, user);   // admin → suppression · gestionnaire → seulement les siens
        if (!garde) suppr66.push(((c.prenom || '') + ' ' + (c.nom || '')).trim() || c.id);
        return garde;
      });
      // v3.66 — suppressions tracées ; en masse (10 d'un coup, ou 20 dans l'heure pour un même accès) → alerte au super-admin
      if (suppr66.length) {
        adminLog_(db, user.nom, suppr66.length + ' fiche(s) supprimée(s)', suppr66.slice(0, 8).join(', ') + (suppr66.length > 8 ? '…' : ''));
        var dc66 = CacheService.getScriptCache(), dk66 = 'del_' + user.id, tot66 = (parseInt(dc66.get(dk66) || '0', 10) || 0) + suppr66.length; dc66.put(dk66, String(tot66), 3600);
        if (suppr66.length >= SECU_SEUIL_SUPPR || tot66 >= SECU_SEUIL_SUPPR * 2) secuAlert_(db, 'suppr_' + user.id, user.nom + ' a supprimé ' + tot66 + ' fiche(s) en moins d\'une heure', '<p><b>' + h_(user.nom) + '</b> (' + h_(user.role) + ') vient de supprimer <b>' + suppr66.length + '</b> fiche(s)' + (tot66 > suppr66.length ? ' — <b>' + tot66 + '</b> au total sur la dernière heure' : '') + '.</p><p>Dernières fiches : ' + h_(suppr66.slice(0, 15).join(', ')) + (suppr66.length > 15 ? '…' : '') + '</p><p>Il reste <b>' + db.contacts.length + '</b> contacts. Si ce n\'est pas voulu : <b>Équipe → 💾 Sauvegardes / restauration</b>.</p>', 900);
      }
    }
    else if (op === 'saveUsers') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var oldU = {}; (db.users || []).forEach(function (u) { oldU[u.id] = u; });
      if (user.id !== 'root') {                                                   // v3.19 — seuls le super-admin touche aux administrateurs
        var newMap = {}; (req.users || []).forEach(function (u) { if (u && u.id) newMap[u.id] = u; });
        var touche = (req.users || []).some(function (u) { if (!u) return false; var o = oldU[u.id]; if (u.role === 'admin' && (!o || o.role !== 'admin')) return true; if (o && o.role === 'admin' && JSON.stringify([o.nom, o.code, o.actif !== false, o.tel, o.email, o.role]) !== JSON.stringify([u.nom || '', u.code || '', u.actif !== false, u.tel || '', u.email || '', u.role || 'referent'])) return true; return false; })
          || Object.keys(oldU).some(function (id) { return oldU[id].role === 'admin' && !newMap[id]; });
        if (touche) { adminLog_(db, user.nom, 'tentative refusée', 'modification d\'un administrateur (réservé au super-admin)'); saveDB_(db); return out_({ ok: false, error: 'super_admin' }); }
      }
      db.users = (req.users || []).map(function (u) {
        return {
          id: u.id || ('u_' + Date.now() + '_' + Math.floor(Math.random() * 1e6).toString(36)),
          nom: u.nom || '', role: u.role || 'referent',
          tags: u.tags || [], code: u.code || '', actif: u.actif !== false,
          tel: u.tel || '', email: u.email || '', photo: u.photo || '', digestEmail: u.digestEmail || '', digestHeure: u.digestHeure || '',
          pending: !!u.pending, proposePar: u.proposePar || '', proposeLe: u.proposeLe || '', calendlyUrl: u.calendlyUrl || '', scope: u.scope === 'tout' ? 'tout' : 'equipes',
          comite: !!u.comite, voitComite: !!u.voitComite, gests: (u.gests || []).filter(Boolean),
          nomPublic: u.nomPublic === undefined ? (u.role !== 'comite') : !!u.nomPublic,   // v3.38 — son nom peut-il apparaître sur les propositions et pages publiques ?
          gestDefaut: (u.gests || []).indexOf(u.gestDefaut) >= 0 ? u.gestDefaut : '',     // gestionnaire mis en avant quand il y en a plusieurs
          push: (oldU[u.id] && oldU[u.id].push !== undefined) ? oldU[u.id].push : (u.push !== false),   // v3.20 — préférence push conservée côté serveur
          zoomUrl: u.zoomUrl === undefined ? ((oldU[u.id] && oldU[u.id].zoomUrl) || '') : (/^https:\/\/([a-z0-9-]+\.)?zoom\.(us|com)\//i.test(String(u.zoomUrl || '')) ? u.zoomUrl : ''),   // v3.23 (v3.90 : conservé s'il n'est pas transmis)
          meetUrl: u.meetUrl === undefined ? ((oldU[u.id] && oldU[u.id].meetUrl) || '') : (/^https:\/\/meet\.google\.com\/[a-z0-9-]+/i.test(String(u.meetUrl || '')) ? String(u.meetUrl).slice(0, 120) : ''),   // v3.90 — lien Google Meet personnel
          tz: /^[A-Za-z]+\/[A-Za-z_\-+0-9\/]+$/.test(String(u.tz || '')) ? String(u.tz).slice(0, 48) : '',   // v3.54 — fuseau horaire (heure locale dans les invitations)
          alias: ((oldU[u.id] && oldU[u.id].alias) || []).concat(Array.isArray(u.alias) ? u.alias : []).filter(function (a, i, t) { return a && t.indexOf(a) === i; }).slice(-8)   // v3.79 — anciens noms
        };
      });
      // v3.79 — un accès renommé (ex. Isabelle PERROT → Isabelle DAVID) : l'ancien nom est gardé, et les référents qui lui étaient rattachés le restent
      db.users.forEach(function (u) {
        var o = oldU[u.id]; if (!o || !o.nom || o.nom === u.nom) return;
        if (u.alias.indexOf(o.nom) < 0) u.alias.push(o.nom);
        db.users.forEach(function (x) {
          if (x.gests && x.gests.length) x.gests = x.gests.map(function (gn) { return gn === o.nom ? u.nom : gn; }).filter(function (a, i, t) { return t.indexOf(a) === i; });
          if (x.gestDefaut === o.nom) x.gestDefaut = u.nom;
          if (x.proposePar === o.nom) x.proposePar = u.nom;
        });
        adminLog_(db, user.nom, 'accès renommé', o.nom + ' → ' + u.nom);
      });
      // v3.79 — rattachements écrits avec une autre orthographe ou un ancien nom : remis au nom exact du gestionnaire
      var gsAct = db.users.filter(function (g) { return g.role === 'gestionnaire'; });
      db.users.forEach(function (x) {
        if (!x.gests || !x.gests.length) return;
        x.gests = x.gests.map(function (gn) { var g = gsAct.filter(function (y) { return gestEst_(y, gn); })[0]; return g ? g.nom : gn; }).filter(function (a, i, t) { return t.indexOf(a) === i; });
        if (x.gestDefaut) { var gd = gsAct.filter(function (y) { return gestEst_(y, x.gestDefaut); })[0]; if (gd) x.gestDefaut = gd.nom; }
      });
      // journal d'administration : créations, suppressions, désactivations, codes, rôles
      var newIds = {};
      db.users.forEach(function (u) {
        newIds[u.id] = 1; var o = oldU[u.id];
        if (!o) { adminLog_(db, user.nom, 'accès créé', u.nom + ' (' + u.role + ')'); return; }
        if (o.code !== u.code) adminLog_(db, user.nom, 'code modifié', u.nom);
        if (o.role !== u.role) adminLog_(db, user.nom, 'rôle modifié', u.nom + ' : ' + o.role + ' → ' + u.role);
        if ((o.actif !== false) !== u.actif) adminLog_(db, user.nom, u.actif ? 'accès réactivé' : 'accès désactivé', u.nom);
        if ((o.scope === 'tout' ? 'tout' : 'equipes') !== u.scope) adminLog_(db, user.nom, 'périmètre modifié', u.nom + ' : ' + u.scope);
        if (!!o.comite !== u.comite) adminLog_(db, user.nom, u.comite ? 'ajouté au comité scientifique' : 'retiré du comité scientifique', u.nom);
        if (JSON.stringify(o.gests || []) !== JSON.stringify(u.gests)) adminLog_(db, user.nom, 'rattachement modifié', u.nom + ' → ' + (u.gests.join(', ') || '—'));
      });
      Object.keys(oldU).forEach(function (id) { if (!newIds[id]) adminLog_(db, user.nom, 'accès supprimé', oldU[id].nom); });
      // un accès supprimé, désactivé ou dont le code a changé perd ses sessions
      var okIds = {}; db.users.forEach(function (u) { if (u.actif !== false && !u.pending && (!oldU[u.id] || oldU[u.id].code === u.code)) okIds[u.id] = 1; });
      db.sessions = (db.sessions || []).filter(function (s) { return s.userId === 'root' || okIds[s.userId]; });
      db.appareils = appareils_(db).filter(function (a) { return a.userId === 'root' || okIds[a.userId]; });   // v3.66 — … et ses appareils reconnus (nouveau code = nouvelle vérification)
    }
    else if (op === 'proposeUser') {
      // Un gestionnaire propose un référent ; l'admin approuvera (actif:false, pending:true, pas de code)
      if (user.role === 'referent') return out_({ ok: false, error: 'forbidden' });
      var pu = req.user || {};
      if (!pu.nom) return out_({ ok: false, error: 'nom' });
      var dup = (db.users || []).some(function (u) { return (u.nom || '').toLowerCase() === String(pu.nom).toLowerCase(); });
      if (!dup) {
        db.users.push({ id: pu.id || ('u_' + Date.now()), nom: pu.nom, role: 'referent', tags: pu.tags && pu.tags.length ? pu.tags : [pu.nom], code: '', tel: pu.tel || '', actif: false, pending: true, proposePar: user.nom, proposeLe: new Date().toISOString() });
        try { MailApp.sendEmail({ to: MON_EMAIL, subject: '👤 CRM OlyLife — nouveau référent proposé : ' + pu.nom, htmlBody: '<p><b>' + user.nom + '</b> propose un nouveau référent : <b>' + pu.nom + '</b>' + (pu.tel ? ' (' + pu.tel + ')' : '') + '.</p><p>Ouvrez le CRM → Équipe → « Approuver et générer le code ».</p>' }); } catch (e) {}
      }
    }
    else if (op === 'calendlyFetch') {
      // Détail d'un RDV juste réservé depuis le CRM (heure, lieu, lien visio)
      var evd = calendlyEventDetail_(req.eventUri);
      return out_(evd ? { ok: true, event: evd } : { ok: false, error: calendlyToken_() ? 'introuvable' : 'calendly_token' });
    }
    else if (op === 'syncCalendly') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      lock.releaseLock();
      var res = syncCalendly();
      return out_(res);
    }
    else if (op === 'zoomAgenda') {                                                     // v3.24
      var zr = { ok: false };
      try { zr = zoomAgenda_(db, user, req); } catch (e) { Logger.log('zoomAgenda : ' + e); zr = { ok: false, error: String(e) }; }
      saveDB_(db); return out_(zr);
    }
    else if (op === 'rappelAgenda') {
      // Événement Google Agenda (agenda du compte WLHT) + invitations aux personnes concernées
      try { rappelAgenda_(db, user, req); } catch (e) { Logger.log('Agenda : ' + e); }
    }
    else if (op === 'saveMyDigest') {
      // Chaque utilisateur peut régler son propre résumé quotidien
      if (user.id === 'root') {
        PropertiesService.getScriptProperties().setProperty('root_digest', JSON.stringify({ email: req.digestEmail || '', heure: req.digestHeure || '', cal: req.calendlyUrl || '' }));
      } else {
        for (var ui = 0; ui < db.users.length; ui++) {
          if (db.users[ui].id === user.id) { db.users[ui].digestEmail = req.digestEmail || ''; db.users[ui].digestHeure = req.digestHeure || ''; db.users[ui].calendlyUrl = req.calendlyUrl || ''; }
        }
      }
    }
    else if (op === 'offreMail') {
      // v3.31 — e-mail de l'offre au destinataire (lien personnel) + copie à l'émetteur, réponse adressée à l'émetteur
      var oc = contactById_(db, String(req.cid || '')); if (!oc) return out_({ ok: false, error: 'fiche' });
      if (user.role !== 'admin' && !isVisible_(oc, user)) return out_({ ok: false, error: 'droit' });
      var oo = (oc.offres || []).filter(function (x) { return x.id === req.oid; })[0]; if (!oo) return out_({ ok: false, error: 'offre' });
      var lien = APP_PUBLIC_URL + 'offre.html?t=' + encodeURIComponent(oo.tok);
      var tot = 0; (oo.lignes || []).forEach(function (l) { tot += (+l.usd || 0) * (+l.qte || 1); }); tot = tot + Math.round(tot * (+oo.frais || 0)) / 100;
      var lignesHtml = (oo.lignes || []).map(function (l) { return '<tr><td style="padding:6px 8px;border-bottom:1px solid #E1ECE4">' + (l.ic ? l.ic + ' ' : '') + String(l.nom).replace(/</g, '&lt;') + (l.qte > 1 ? ' × ' + l.qte : '') + '</td><td style="padding:6px 8px;border-bottom:1px solid #E1ECE4;text-align:right;white-space:nowrap">' + Math.round((+l.usd || 0) * (+l.qte || 1)) + ' USD</td></tr>'; }).join('');
      var moi = user.nom, monMail = user.email || user.digestEmail || emailDe_(db, user.nom) || MON_EMAIL;
      var affM = offreAff_(db, user, oc), copieComite = '';   // v3.37 — comité : l'e-mail part au nom du référent, la réponse lui arrive, le membre du comité garde sa copie
      if (affM !== user) { copieComite = user.email || user.digestEmail || ''; moi = affM.nom; monMail = affM.email || affM.digestEmail || emailDe_(db, affM.nom) || MON_EMAIL; }
      var corpsC = '<p>Bonjour ' + String(oc.prenom || '').replace(/</g, '&lt;') + ',</p><p>Voici votre proposition OlyLife n° <b>' + String(oo.num || '').replace(/</g, '&lt;') + '</b>, préparée par ' + moi.replace(/</g, '&lt;') + '.</p>'
        + '<table style="width:100%;border-collapse:collapse;font-size:14px">' + lignesHtml + '<tr><td style="padding:8px;font-weight:700">Total estimé, frais OlyLife compris</td><td style="padding:8px;text-align:right;font-weight:700">' + Math.round(tot) + ' USD</td></tr></table>'
        + (oo.paiement && oo.paiement.mode ? '<p><b>Mode de règlement souhaité :</b> ' + payTxt_(oo.paiement, tot) + '</p>' : '')
        + (oo.note ? '<p style="border-left:3px solid #C9A84C;padding:6px 12px;color:#5A4E2A">' + String(oo.note).replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</p>' : '')
        + '<p style="text-align:center;margin:22px 0"><a href="' + lien + '" style="background:#C9A84C;color:#1E2B10;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px;display:inline-block">Voir ma proposition, le détail des appareils et signer en ligne</a></p>'
        + '<p style="font-size:13px;color:#5A6E61">Sur cette page : un bouton « En savoir plus » pour chaque appareil, la version imprimable, et le bon pour accord à signer en ligne. Valable ' + (+oo.validite || 15) + ' jours. Pour toute question, répondez simplement à cet e-mail : il arrive directement chez ' + moi.replace(/</g, '&lt;') + '.</p>'
        + '<p style="font-size:12px;color:#7F9186">Vendeur : OlyLife — commande et règlement exclusivement sur le back-office OlyLife, en dollars US. Les produits OlyLife sont des appareils de bien-être, pas des dispositifs médicaux. Supports Team WLHT, distincts des communications officielles OlyLife.</p>';
      var sent = { client: false, copie: false };
      if (oc.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(oc.email) && req.auClient !== false) {
        var sgO = sigMail_(db, user);   // v3.93
        MailApp.sendEmail({ to: oc.email, subject: '💶 Votre proposition OlyLife n° ' + (oo.num || '') + ' — ' + moi, inlineImages: sgO.inline, htmlBody: avMailShell_('Votre proposition OlyLife', 'De la part de ' + moi.replace(/</g, '&lt;') + ' · Water Life High Tech', '#126A3C', corpsC + sgO.html), name: moi + ' · Water Life High Tech', replyTo: monMail, cc: ccSan_((req.cc || []).filter(function (e) { return String(e).toLowerCase() !== String(monMail).toLowerCase(); }), oc.email) }); sent.client = true;
      }
      if (monMail) {
        var corpsM = '<p>Copie de la proposition n° <b>' + (oo.num || '') + '</b> ' + (sent.client ? 'envoyée par e-mail à' : 'préparée pour') + ' <b>' + ((oc.prenom || '') + ' ' + (oc.nom || '')).replace(/</g, '&lt;') + '</b>' + (oc.email ? ' (' + oc.email + ')' : ' — <i>pas d\'adresse e-mail sur la fiche : elle n\'a pas reçu l\'e-mail, seulement le lien par son canal</i>') + '.</p>'
          + '<table style="width:100%;border-collapse:collapse;font-size:14px">' + lignesHtml + '<tr><td style="padding:8px;font-weight:700">Total estimé</td><td style="padding:8px;text-align:right;font-weight:700">' + Math.round(tot) + ' USD</td></tr></table>'
          + '<p style="text-align:center;margin:18px 0"><a href="' + lien + '" style="background:#126A3C;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px;display:inline-block">Ouvrir la proposition</a> &nbsp; <a href="' + lien + '&v=doc" style="background:#fff;color:#126A3C;border:1.5px solid #126A3C;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px;display:inline-block">Version document / PDF</a></p>'
          + '<p style="font-size:12px;color:#7F9186">Vous serez prévenu(e) par notification et par e-mail dès qu\'elle sera ouverte, acceptée ou signée.</p>';
        MailApp.sendEmail({ to: monMail, subject: '📋 Copie — proposition OlyLife n° ' + (oo.num || '') + ' pour ' + ((oc.prenom || '') + ' ' + (oc.nom || '')).trim(), htmlBody: avMailShell_('Copie de votre proposition', 'CRM OlyLife — Water Life High Tech', '#0F3B22', corpsM), name: 'CRM OlyLife WLHT' }); sent.copie = true;
        if (copieComite && copieComite.toLowerCase() !== String(monMail).toLowerCase()) { try { MailApp.sendEmail({ to: copieComite, subject: '📋 Copie — proposition OlyLife n° ' + (oo.num || '') + ' pour ' + ((oc.prenom || '') + ' ' + (oc.nom || '')).trim(), htmlBody: avMailShell_('Copie de la proposition', 'Transmise au nom de ' + moi.replace(/</g, '&lt;') + ' · CRM OlyLife', '#0F3B22', corpsM), name: 'CRM OlyLife WLHT' }); } catch (ce) {} }
      }
      oo.envois = oo.envois || []; oo.envois.push({ ts: now_(), canal: 'mail', par: user.nom, client: sent.client, copie: sent.copie }); if (oo.statut === 'brouillon') oo.statut = 'envoyee';
      oc.journal = oc.journal || []; oc.journal.push({ id: 'j_' + Date.now() + '_om', ts: now_(), auteur: user.nom, role: user.role, type: 'fait', texte: '✉️ Proposition n° ' + (oo.num || '') + (sent.client ? ' envoyée par e-mail à ' + oc.email : ' — pas d\'e-mail sur la fiche') + (sent.copie ? ' · copie à ' + monMail : '') });
      oc.lastActivity = now_();
      saveDB_(db);
      return out_({ ok: true, client: sent.client, copie: sent.copie });
    }
    else if (op === 'saveVoeux') {   // v3.89 — agenda des fêtes : fêtes suivies, envoi automatique des vœux par e-mail et heure
      var vx = voeuxPrefSan_(req.voeux);
      if (user.id === 'root') { db.config.rootProfile = db.config.rootProfile || {}; db.config.rootProfile.voeux = vx; }
      else { var vu = (db.users || []).filter(function (x) { return x.id === user.id; })[0]; if (!vu) return out_({ ok: false, error: 'user' }); vu.voeux = vx; }
      saveDB_(db); return out_({ ok: true, voeux: vx });
    }
    else if (op === 'saveSig') {   // v3.93 — signature e-mail / WhatsApp de l'utilisateur
      var sg = sigSan_(req.sig), sq = /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(String(req.sigQr || '')) && String(req.sigQr).length < 40000 ? String(req.sigQr) : '';
      // v3.87 — plusieurs signatures : la liste complète ; « sig » reste la signature par défaut (e-mails envoyés par le CRM)
      var sgs = Array.isArray(req.sigs) ? req.sigs.slice(0, 8).map(sigSan_) : null;
      if (user.id === 'root') { db.config.rootProfile = db.config.rootProfile || {}; db.config.rootProfile.sig = sg; db.config.rootProfile.sigQr = sq; if (sgs) db.config.rootProfile.sigs = sgs; }
      else { var su = (db.users || []).filter(function (x) { return x.id === user.id; })[0]; if (!su) return out_({ ok: false, error: 'user' }); su.sig = sg; su.sigQr = sq; if (sgs) su.sigs = sgs; }
      saveDB_(db); return out_({ ok: true, sig: sg, sigs: sgs || undefined });
    }
    else if (op === 'saveMyProfile') {
      // v3.5 — chaque utilisateur met à jour sa photo, son téléphone et son email
      var pf = { photo: String(req.photo || '').slice(0, 60000), tel: req.tel || '', email: req.email || '' };
      var calOk = /^https:\/\/(www\.)?calendly\.com\//i.test(String(req.calendlyUrl || ''));
      var zoomOk = /^https:\/\/([a-z0-9-]+\.)?zoom\.(us|com)\//i.test(String(req.zoomUrl || ''));   // v3.23
      var meetOk = /^https:\/\/meet\.google\.com\/[a-z0-9-]+/i.test(String(req.meetUrl || ''));   // v3.90 — Google Meet
      var eaOk = (String(req.memberId || '').toUpperCase().match(/^(EA|AF)\d{4,}$/) || [])[0] || '', rangOk = /^P[1-5] - /.test(String(req.rang || '')) ? String(req.rang).slice(0, 30) : '';   // v3.29
      var tzOk = /^[A-Za-z]+\/[A-Za-z_\-+0-9\/]+$/.test(String(req.tz || '')) ? String(req.tz).slice(0, 48) : '';   // v3.54 — fuseau horaire personnel
      if (req.push !== undefined && user.id !== 'root') { for (var pu2 = 0; pu2 < db.users.length; pu2++) if (db.users[pu2].id === user.id) db.users[pu2].push = !!req.push; }   // v3.20 — préférence notifications push
      if (user.id === 'root') {
        db.config.rootProfile = pf;
        if (req.calendlyUrl !== undefined) { var rdc = {}; try { rdc = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {} rdc.cal = calOk ? req.calendlyUrl : ''; PropertiesService.getScriptProperties().setProperty('root_digest', JSON.stringify(rdc)); }   // v3.19
        if (req.zoomUrl !== undefined) db.config.rootProfile.zoomUrl = zoomOk ? req.zoomUrl : '';   // v3.23
        if (req.meetUrl !== undefined) db.config.rootProfile.meetUrl = meetOk ? String(req.meetUrl).slice(0, 120) : '';   // v3.90
        if (req.memberId !== undefined) { db.config.rootProfile.memberId = eaOk; db.config.rootProfile.rang = rangOk; }   // v3.29
        if (req.tz !== undefined) db.config.rootProfile.tz = tzOk;   // v3.54
      } else {
        for (var pi = 0; pi < db.users.length; pi++) {
          if (db.users[pi].id === user.id) { db.users[pi].photo = pf.photo; db.users[pi].tel = pf.tel; db.users[pi].email = pf.email; if (pf.email && !db.users[pi].digestEmail) db.users[pi].digestEmail = pf.email; if (req.calendlyUrl !== undefined) db.users[pi].calendlyUrl = calOk ? req.calendlyUrl : ''; if (req.zoomUrl !== undefined) db.users[pi].zoomUrl = zoomOk ? req.zoomUrl : ''; if (req.meetUrl !== undefined) db.users[pi].meetUrl = meetOk ? String(req.meetUrl).slice(0, 120) : ''; if (req.memberId !== undefined) { db.users[pi].memberId = eaOk; db.users[pi].rang = rangOk; } if (req.tz !== undefined) db.users[pi].tz = tzOk; }   // v3.6 / v3.19 / v3.29 / v3.54 — e-mail → résumé quotidien ; lien Calendly personnel
        }
      }
    }
    else if (op === 'saveRessources') {
      // v3.6 — protocoles du comité scientifique + compléments aux fiches « précautions »
      if (user.role !== 'admin' && !estComite_(user)) return out_({ ok: false, error: 'forbidden' });
      adminLog_(db, user.nom, 'ressources modifiées', ((req.ressources || {}).protocoles || []).length + ' fiche(s) conseils');
      db.config.ressources = req.ressources || {};
    }
    else if (op === 'uploadMedia') {
      // v3.6 — témoignage audio enregistré dans l'app → dossier Drive « CRM OlyLife — Témoignages »
      lock.releaseLock();
      try {
        var fName = String(req.dossier || '') === 'evenements' ? 'CRM OlyLife — Événements' : 'CRM OlyLife — Témoignages';   // v3.64 — dossier cible (affiches / photos d'événements)
        var folder = null, it = DriveApp.getFoldersByName(fName);
        folder = it.hasNext() ? it.next() : DriveApp.createFolder(fName);
        if (fName === 'CRM OlyLife — Événements' && req.sousDossier) {                       // v3.64 — un sous-dossier par événement, partagé en lecture (lien ouvert par les gestionnaires)
          var sdName = String(req.sousDossier).replace(/[\/\\:*?"<>|]/g, ' ').trim().slice(0, 80) || 'Sans nom', sit = folder.getFoldersByName(sdName);
          folder = sit.hasNext() ? sit.next() : folder.createFolder(sdName);
          try { folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (se2) {}
        }
        var bytes = Utilities.base64Decode(req.data || '');
        if (!bytes.length) return out_({ ok: false, error: 'vide' });
        if (bytes.length > 15 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd' });
        var blob = Utilities.newBlob(bytes, req.mime || 'audio/webm', req.name || ('temoignage_' + Date.now() + '.webm'));
        var file = folder.createFile(blob);
        try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (se) {}
        return out_({ ok: true, id: file.getId(), url: 'https://drive.google.com/file/d/' + file.getId() + '/preview', dossierUrl: req.sousDossier ? 'https://drive.google.com/drive/folders/' + folder.getId() : '' });
      } catch (ue) { return out_({ ok: false, error: String(ue && ue.message ? ue.message : ue) }); }
    }
    // ── v3.71 — scan du billet à l'accueil : présence confirmée ──
    else if (op === 'evtScan') {
      var sc = evtTok_(db, req.t); if (!sc || !sc.e) return out_({ ok: false, error: 'billet' });
      var scNom = ((sc.c.prenom || '') + ' ' + (sc.c.nom || '')).trim();
      if (req.evtId && sc.e.id !== req.evtId) return out_({ ok: false, error: 'autre', evt: sc.e.titrePublic || sc.e.nom, nom: scNom });
      if (sc.e.annule) return out_({ ok: false, error: 'annule', nom: scNom });
      var deja = sc.p.statut === 'present';
      if (!deja) {
        sc.p.statut = 'present'; sc.p.scanLe = now_(); sc.p.scanPar = user.nom;
        sc.c.journal = sc.c.journal || []; sc.c.journal.push({ id: 'j_' + Date.now() + '_s', ts: now_(), auteur: user.nom, role: user.role, type: 'systeme', texte: '🎟 Présent(e) à « ' + sc.e.nom + ' » — billet scanné à l\'accueil par ' + user.nom });
        sc.c.lastActivity = now_(); saveDB_(db);
      }
      return out_({ ok: true, deja: deja, cid: sc.c.id, nom: scNom, evtId: sc.e.id, part: sc.p });
    }
    // ── v3.71 — remerciement automatique par e-mail (bilan validé dans l'app) ──
    else if (op === 'evtMerciAuto') {
      var maE = (db.config.evenements || []).filter(function (x) { return x.id === String(req.evtId || ''); })[0];   // v3.78 — l'auteur de l'événement (ex. un référent) peut faire son bilan
      if (user.role !== 'admin' && user.role !== 'gestionnaire' && !(maE && ((maE.creeParId && maE.creeParId === user.id) || maE.creePar === user.nom))) return out_({ ok: false, error: 'forbidden' });
      (Array.isArray(req.presents) ? req.presents : []).slice(0, 500).forEach(function (id) { var pc = contactById_(db, String(id)); if (!pc) return; var pp = (pc.evenements || []).filter(function (x) { return x && x.id === String(req.evtId); })[0]; if (pp) pp.statut = 'present'; });   // présences validées dans l'app (évite d'attendre la synchronisation)
      if (!String(req.evtId || '')) return out_({ ok: false, error: 'evt' });
      var nMa = evtMerciAuto_(db, String(req.evtId || ''));
      return out_({ ok: true, n: nMa.n, sansEmail: nMa.sansEmail, quota: nMa.quota });
    }
    // ── v3.69 — envoi d'un gros fichier (vidéo) par morceaux : chaque requête reste petite, le fichier est reconstitué au dernier morceau ──
    else if (op === 'uploadPart') {
      lock.releaseLock();
      try {
        var upId = String(req.uid || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 40), upI = parseInt(req.i, 10) || 0, upN = parseInt(req.n, 10) || 0;
        if (!upId || upN < 1 || upN > 80 || upI < 0 || upI >= upN) return out_({ ok: false, error: 'morceau' });
        var upCert = String(req.dossier || '') === 'certificats';   // v3.87 — certificats produits : administrateurs seulement, fichiers privés
        if (upCert && user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
        var tmpIt = DriveApp.getFoldersByName('CRM OlyLife — envois en cours'), tmpF = tmpIt.hasNext() ? tmpIt.next() : DriveApp.createFolder('CRM OlyLife — envois en cours');
        var pBytes = Utilities.base64Decode(req.data || ''); if (!pBytes.length) return out_({ ok: false, error: 'vide' });
        var pName = 'part_' + user.id + '_' + upId + '_' + ('00' + upI).slice(-3), old = tmpF.getFilesByName(pName); while (old.hasNext()) old.next().setTrashed(true);
        tmpF.createFile(Utilities.newBlob(pBytes, 'application/octet-stream', pName));
        if (upI < upN - 1) return out_({ ok: true, recu: upI + 1 });
        var tout = [], manque = -1, aJeter = [];
        for (var pk = 0; pk < upN && manque < 0; pk++) {
          var pf = tmpF.getFilesByName('part_' + user.id + '_' + upId + '_' + ('00' + pk).slice(-3));
          if (!pf.hasNext()) { manque = pk; break; }
          var pfile = pf.next(), pb = pfile.getBlob().getBytes(); aJeter.push(pfile);
          for (var pj = 0; pj < pb.length; pj++) tout.push(pb[pj]);
          if (tout.length > 12 * 1024 * 1024) { aJeter.forEach(function (x) { x.setTrashed(true); }); return out_({ ok: false, error: 'trop_lourd' }); }
        }
        if (manque >= 0) return out_({ ok: false, error: 'morceau_manquant', i: manque });
        if (upCert) {
          var ucIt = DriveApp.getFoldersByName('CRM OlyLife — Certificats produits'), ucF = ucIt.hasNext() ? ucIt.next() : DriveApp.createFolder('CRM OlyLife — Certificats produits');
          var ucFin = ucF.createFile(Utilities.newBlob(tout, 'application/pdf', String(req.name || ('certificat_' + Date.now() + '.pdf')).replace(/[\/\\:*?"<>|]/g, '_').slice(0, 120)));
          aJeter.forEach(function (x) { try { x.setTrashed(true); } catch (te) {} });
          return out_({ ok: true, id: ucFin.getId() });   // aucun partage : le fichier reste privé dans le Drive
        }
        var dName = String(req.dossier || '') === 'evenements' ? 'CRM OlyLife — Événements' : 'CRM OlyLife — Témoignages';
        var dIt = DriveApp.getFoldersByName(dName), dF = dIt.hasNext() ? dIt.next() : DriveApp.createFolder(dName);
        if (dName === 'CRM OlyLife — Événements' && req.sousDossier) {
          var sN = String(req.sousDossier).replace(/[\/\\:*?"<>|]/g, ' ').trim().slice(0, 80) || 'Sans nom', sI = dF.getFoldersByName(sN);
          dF = sI.hasNext() ? sI.next() : dF.createFolder(sN);
          try { dF.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (se3) {}
        }
        var fin = dF.createFile(Utilities.newBlob(tout, String(req.mime || 'video/webm').slice(0, 60), String(req.name || ('video_' + Date.now())).replace(/[\/\\:*?"<>|]/g, '_').slice(0, 120)));
        try { fin.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (se4) {}
        aJeter.forEach(function (x) { try { x.setTrashed(true); } catch (te) {} });
        return out_({ ok: true, id: fin.getId(), url: 'https://drive.google.com/file/d/' + fin.getId() + '/preview', dossierUrl: req.sousDossier ? 'https://drive.google.com/drive/folders/' + dF.getId() : '' });
      } catch (upe) { return out_({ ok: false, error: String(upe && upe.message ? upe.message : upe) }); }
    }
    // ── v3.73 — fond de carte dessiné par Claude (API Anthropic) d'après l'événement : un SVG abstrait, sans texte ──
    //    Clé à ranger dans Propriétés du script → ANTHROPIC_API_KEY (et, si besoin, ANTHROPIC_MODEL). Jamais dans l'application.
    else if (op === 'evtFondIA') {
      lock.releaseLock();
      var akey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY') || '';
      if (!akey) return out_({ ok: false, error: 'cle' });
      var fe = (db.config.evenements || []).filter(function (x) { return x.id === req.evtId; })[0]; if (!fe) return out_({ ok: false, error: 'introuvable' });
      var fCache = CacheService.getScriptCache(), fKey = 'ia_' + user.id + '_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd'), fNb = parseInt(fCache.get(fKey) || '0', 10) || 0;
      if (fNb >= 30) return out_({ ok: false, error: 'quota du jour atteint' });
      var HX = function (v, d) { v = String(v || ''); return /^#[0-9a-fA-F]{6}$/.test(v) ? v : d; }, fp = req.pal || {};
      var pal = { a: HX(fp.a, '#0F3B22'), b: HX(fp.b, '#2E7D4F'), acc: HX(fp.acc, '#E8C77A'), tx: HX(fp.tx, '#FFFFFF') };
      var themeTxt = { sante: 'bien-être, eau hydrogénée, vitalité, nature', affaires: 'opportunité d\'affaires, réussite, élan, réseau humain', mixte: 'bien-être et opportunité, eau, énergie, réseau' }[fe.theme || 'sante'] || 'bien-être';
      var prompt = 'Tu es directeur artistique. Dessine un FOND DÉCORATIF original pour une carte d\'invitation portrait de 1080 × 1350 px.\n'
        + 'Événement : « ' + String(fe.titrePublic || fe.nom).slice(0, 120) + ' » — type : ' + String(fe.type || 'Présentation') + ' — univers : ' + themeTxt + ' — format : ' + (fe.format === 'zoom' ? 'en ligne' : 'en présentiel') + '.\n'
        + 'Palette imposée : fond ' + pal.a + ' vers ' + pal.b + ', accent ' + pal.acc + '. Le texte sera posé par-dessus en ' + pal.tx + ' : garde un contraste suffisant, surtout au centre.\n'
        + 'Contraintes strictes : réponds UNIQUEMENT par un élément <svg> complet (xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"), abstrait et élégant (dégradés, formes organiques, vagues, bulles, lumière…), AUCUN texte, aucune lettre, aucun logo, aucune image externe, aucun script, pas de <foreignObject>, moins de 18 000 caractères. '
        + 'Juste avant la balise <svg>, écris une seule ligne de commentaire XML <!-- idée : … --> qui résume ton idée en moins de 12 mots, en français.' + (req.idee > 1 ? ' Propose une idée nettement différente de la précédente (variation n° ' + Math.min(9, parseInt(req.idee, 10) || 2) + ').' : '');
      try {
        var ar = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
          headers: { 'x-api-key': akey, 'anthropic-version': '2023-06-01' },
          payload: JSON.stringify({ model: PropertiesService.getScriptProperties().getProperty('ANTHROPIC_MODEL') || 'claude-sonnet-5-5', max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }) });
        if (ar.getResponseCode() !== 200) { Logger.log('Claude : ' + ar.getContentText().slice(0, 400)); return out_({ ok: false, error: ar.getResponseCode() === 401 ? 'clé refusée' : 'Claude indisponible (' + ar.getResponseCode() + ')' }); }
        var aj = JSON.parse(ar.getContentText()), atxt = ((aj.content || []).filter(function (x) { return x.type === 'text'; })[0] || {}).text || '';
        var idee = (atxt.match(/<!--\s*id[ée]e\s*:\s*([\s\S]{0,120}?)-->/i) || [])[1] || '';
        var sv = (atxt.match(/<svg[\s\S]*<\/svg>/i) || [])[0] || '';
        if (!sv) return out_({ ok: false, error: 'dessin vide' });
        sv = sv.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '').replace(/<image[^>]*>/gi, '').replace(/<text[\s\S]*?<\/text>/gi, '')
          .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/(xlink:)?href\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*')/gi, '');
        if (!/xmlns=/.test(sv.slice(0, 300))) sv = sv.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        if (sv.length > 60000) return out_({ ok: false, error: 'dessin trop lourd' });
        fCache.put(fKey, String(fNb + 1), 86400);
        return out_({ ok: true, svg: sv, idee: String(idee).trim().slice(0, 120) });
      } catch (fe2) { return out_({ ok: false, error: 'réseau' }); }
    }
    // ── v3.69 — affiche d'un événement renvoyée à l'application (pour la joindre à un partage WhatsApp) ──
    else if (op === 'evtAffiche') {
      lock.releaseLock();
      var ea = (db.config.evenements || []).filter(function (x) { return x.id === req.evtId; })[0];
      if (ea && req.po && (req.po === user.id || user.role === 'admin' || ea.creeParId === user.id)) ea = evtPour_(ea, String(req.po));   // v3.89 — images de l'espace d'un·e co-organisateur·rice
      var eaImg = ea ? (req.quoi === 'carte' ? ea.carte : req.quoi === 'logo' ? ea.logo : req.quoi === 'fond' ? ea.fond : req.quoi === 'photo' ? ea.photo : req.quoi === 'vignette' ? ea.vidPoster : req.quoi === 'video' ? ea.video : ea.affiche) : null;   // v3.73 — photo de profil, vignette vidéo   // v3.70 — carte, affiche · v3.72 — logo et fond de la carte
      if (!eaImg || !eaImg.id) return out_({ ok: false, error: 'affiche' });
      try { if (req.quoi === 'video' && DriveApp.getFileById(eaImg.id).getSize() > 12 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd' }); var ab = DriveApp.getFileById(eaImg.id).getBlob(); return out_({ ok: true, data: Utilities.base64Encode(ab.getBytes()), mime: ab.getContentType() || 'image/jpeg' }); }
      catch (ae) { return out_({ ok: false, error: 'affiche' }); }
    }
    // ── v3.69 — invitation par e-mail envoyée par le serveur : l'affiche est intégrée dans le message, la réponse revient au membre ──
    // ── v3.87 — lettre d'accompagnement + certificats : PDF fabriqué ici (texte verrouillé), e-mail au nom du signataire ──
    else if (op === 'certLettre') {
      var cd = certNorm(req.d || {});
      if (!cd.apps.length) return out_({ ok: false, error: 'appareil' });
      if (!cd.sig.nom) return out_({ ok: false, error: 'signataire' });
      var ccC = CacheService.getScriptCache(), ccK = 'cert_' + user.id + '_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd'), ccNb = parseInt(ccC.get(ccK) || '0', 10) || 0;
      if (ccNb >= 40) return out_({ ok: false, error: 'quota' });
      var ccNomF = 'Lettre accompagnement certificats OlyLife - ' + cd.sig.nom.replace(/[\/\\:*?"<>|]/g, ' ') + '.pdf', ccPdf;
      try { ccPdf = Utilities.newBlob(certLettre(cd), 'text/html', 'lettre.html').getAs('application/pdf').setName(ccNomF); } catch (cpe) { return out_({ ok: false, error: 'pdf' }); }
      if (req.mode !== 'mail') { ccC.put(ccK, String(ccNb + 1), 86400); return out_({ ok: true, pdf: Utilities.base64Encode(ccPdf.getBytes()), nom: ccNomF }); }
      if (!cd.docs.length) return out_({ ok: false, error: 'docs' });
      var ccRe = /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/, ccTo = String(req.to || '').trim().toLowerCase();
      if (!ccRe.test(ccTo)) return out_({ ok: false, error: 'email' });
      var ccSt = db.config.certificats || {}, ccAtt = [ccPdf], ccTot = ccPdf.getBytes().length, ccManq = [];
      cd.docs.forEach(function (k) {
        var e = ccSt[k]; if (!e || !e.fid) { ccManq.push(k); return; }
        try { var b = DriveApp.getFileById(e.fid).getBlob(); b.setName(e.nom || (k + '.pdf')); ccTot += b.getBytes().length; ccAtt.push(b); } catch (fe) { ccManq.push(k); }
      });
      if (ccManq.length) return out_({ ok: false, error: 'manquants', manquants: ccManq });
      if (ccTot > 23 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd', mo: Math.round(ccTot / 1048576) });
      var ccReste = 0; try { ccReste = MailApp.getRemainingDailyQuota(); } catch (qe) { ccReste = 0; }
      if (ccReste <= 15) return out_({ ok: false, error: 'quota' });
      var ccApps = CERT_CAT.apps.filter(function (a) { return cd.apps.indexOf(a.id) >= 0; }).map(function (a) { return a.nom.replace(/\s*\(.*\)$/, ''); });
      var ccMail = { to: ccTo, replyTo: ccRe.test(cd.sig.email) ? cd.sig.email : (userMail_(user) || MON_EMAIL), name: cd.sig.nom,
        subject: 'OlyLife ' + ccApps.join(' / ') + ' – Lettre d\'accompagnement et certificats – ' + cd.sig.nom, htmlBody: certMailHtml(cd), attachments: ccAtt };
      if (req.copie && ccRe.test(cd.sig.email) && cd.sig.email !== ccTo) ccMail.cc = cd.sig.email;
      if (cd.sig.nom === user.nom) { var sgC = sigMail_(db, user); if (sgC.html) { ccMail.htmlBody += sgC.html; ccMail.inlineImages = sgC.inline; } }   // v3.93
      try { MailApp.sendEmail(ccMail); } catch (cse) { return out_({ ok: false, error: 'envoi' }); }
      ccC.put(ccK, String(ccNb + 1), 86400);
      var ccNow = now_(), ccTxt = '📜 Lettre d\'accompagnement + ' + cd.docs.length + ' certificat(s) ' + ccApps.join(', ') + ' envoyés à ' + (cd.dest.nom ? cd.dest.nom + ' (' + maskMail_(ccTo) + ')' : maskMail_(ccTo)) + ' au nom de ' + cd.sig.nom + (cd.sig.nom !== user.nom ? ' — par ' + user.nom : '');
      [req.sigCid, req.destCid].filter(function (x, i, t) { return x && t.indexOf(x) === i; }).forEach(function (id) {
        var jc = contactById_(db, id); if (!jc || !isVisible_(jc, user)) return;
        jc.journal = jc.journal || []; jc.journal.push({ id: 'j_' + Date.now() + '_ct' + Math.floor(Math.random() * 1000), ts: ccNow, auteur: user.nom, role: user.role, type: 'note', texte: ccTxt }); jc.lastActivity = ccNow;
      });
      adminLog_(db, user.nom, 'certificats envoyés', ccApps.join(', ') + ' → ' + maskMail_(ccTo) + ' (signataire : ' + cd.sig.nom + ')');
      saveDB_(db);
      return out_({ ok: true, a: maskMail_(ccTo), n: cd.docs.length, mo: Math.round(ccTot / 104857.6) / 10, cc: ccMail.cc ? maskMail_(ccMail.cc) : '' });
    }
    else if (op === 'certSet') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var csId = String(req.id || ''); if (!CERT_CAT.docs[csId]) return out_({ ok: false, error: 'id' });
      db.config.certificats = db.config.certificats || {};
      var csOld = db.config.certificats[csId];
      if (req.suppr) {
        if (csOld && csOld.fid) { try { DriveApp.getFileById(csOld.fid).setTrashed(true); } catch (te1) {} }
        delete db.config.certificats[csId]; adminLog_(db, user.nom, 'certificat retiré', csId);
      } else {
        var csF; try { csF = DriveApp.getFileById(String(req.fid || '')); } catch (fe1) { return out_({ ok: false, error: 'fichier' }); }
        if (csOld && csOld.fid && csOld.fid !== csF.getId()) { try { DriveApp.getFileById(csOld.fid).setTrashed(true); } catch (te2) {} }
        db.config.certificats[csId] = { fid: csF.getId(), nom: String(req.nom || csF.getName()).replace(/[\/\\:*?"<>|]/g, '_').slice(0, 120), taille: csF.getSize(), le: now_(), par: user.nom };
        adminLog_(db, user.nom, 'certificat déposé', csId);
      }
      saveDB_(db);
      return out_({ ok: true, certificats: certPublic_(db, user) });
    }
    else if (op === 'evtMail') {
      var em = evtPour_((db.config.evenements || []).filter(function (x) { return x.id === req.evtId; })[0], user.id), mc = contactById_(db, req.contactId);   // v3.89 — la vidéo et la carte de celui ou celle qui envoie
      if (!em || !mc || !isVisible_(mc, user)) return out_({ ok: false, error: 'introuvable' });
      var mTo = String(mc.email || '').trim(), mTxt = String(req.texte || '').slice(0, 6000);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mTo)) return out_({ ok: false, error: 'email' });
      if (!mTxt.trim()) return out_({ ok: false, error: 'vide' });
      var mCache = CacheService.getScriptCache(), mKey = 'evtmail_' + user.id + '_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd'), mNb = parseInt(mCache.get(mKey) || '0', 10) || 0, mReste = 0;
      try { mReste = MailApp.getRemainingDailyQuota(); } catch (qe) { mReste = 0; }
      if (mNb >= 40 || mReste <= 15) return out_({ ok: false, error: 'quota' });   // on garde une réserve pour les codes de vérification et les alertes
      var mRep = userMail_(user) || MON_EMAIL, mInline = {}, mImg = '';
      var emImg = req.image === 'carte' ? em.carte : req.image === 'aucune' ? null : em.affiche;   // v3.70 — image jointe choisie
      var TH = { vert: ['#0F3B22', '#E8F3EC', '#1B6B3A'], dore: ['#7A5A1E', '#FBF3E2', '#8A6420'], nuit: ['#141B2D', '#EEF1F8', '#2C3E66'], aube: ['#B5651D', '#FBEFE6', '#9A5418'] }[String(req.theme || 'vert')] || ['#0F3B22', '#E8F3EC', '#1B6B3A'];
      if (req.affiche !== false && req.imgData && String(req.imgData).length < 800000) {   // v3.72 — carte personnelle de l'invité (nom + QR), générée par l'application
        try { mInline.affiche = Utilities.newBlob(Utilities.base64Decode(String(req.imgData)), 'image/jpeg', 'invitation.jpg'); mImg = '<p style="margin:0 0 18px"><img src="cid:affiche" alt="Invitation" style="max-width:100%;width:520px;height:auto;border-radius:12px;display:block"></p>'; emImg = null; } catch (ie2) {}
      }
      if (req.affiche !== false && emImg && emImg.id) { try { mInline.affiche = DriveApp.getFileById(emImg.id).getBlob().setName('invitation.jpg'); mImg = '<p style="margin:0 0 18px"><img src="cid:affiche" alt="' + h_(em.nom) + '" style="max-width:100%;width:520px;height:auto;border-radius:12px;display:block"></p>'; } catch (ie) {} }
      // v3.73 — message vidéo : vignette ronde ▶ intégrée au corps du mail (un clic → la vidéo démarre sur la page ronde)
      var mVid = '';
      if (req.video !== false && em.video && em.video.id) {
        var vUrl = APP_PUBLIC_URL + 'video.html?v=' + encodeURIComponent(em.video.id) + (req.t ? '&t=' + encodeURIComponent(String(req.t).slice(0, 12)) : '');
        if (em.vidPoster && em.vidPoster.id) { try { mInline.video = DriveApp.getFileById(em.vidPoster.id).getBlob().setName('video.jpg'); } catch (ve) {} }
        mVid = '<p style="text-align:center;margin:4px 0 18px"><a href="' + vUrl + '" style="text-decoration:none;color:' + TH[2] + '">'
          + (mInline.video ? '<img src="cid:video" alt="▶ Message vidéo" width="210" height="210" style="width:210px;height:210px;border-radius:50%;display:block;margin:0 auto 8px">' : '<span style="display:inline-block;width:120px;height:120px;line-height:120px;border-radius:50%;background:' + TH[0] + ';color:#fff;font-size:44px;margin-bottom:8px">▶</span><br>')
          + '<b>▶ Un petit message vidéo (à regarder en 1 clic)</b></a></p>';
      }
      mImg = mImg + mVid;
      var mHtml = h_(mTxt).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:' + TH[2] + '">$1</a>').replace(/\n/g, '<br>');
      // v3.70 — « trame de fond » : cadre coloré aux couleurs choisies (tableaux + couleurs pleines : rendu fiable dans Gmail, Outlook, Apple Mail)
      var mBody = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + TH[1] + ';padding:24px 0"><tr><td align="center" style="padding:24px 12px">'
        + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border-top:6px solid ' + TH[0] + '"><tr><td style="padding:22px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222">'
        + mImg + '<div>' + mHtml + '</div>' + sigMail_(db, user).html + '</td></tr></table>'
        + '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#888;margin-top:12px">Message envoyé par ' + h_(user.nom) + ' · répondez simplement à cet e-mail</div></td></tr></table>';
      try {
        MailApp.sendEmail({ to: mTo, replyTo: mRep, cc: ccSan_(req.cc, mTo), name: user.nom + ' — Water Life High Tech', subject: String(req.sujet || em.nom).slice(0, 140), body: mTxt,
          htmlBody: mBody, inlineImages: sigJoin_(mInline, sigMail_(db, user).inline) });
      } catch (se5) { return out_({ ok: false, error: 'envoi' }); }
      mCache.put(mKey, String(mNb + 1), 21600);
      return out_({ ok: true, a: maskMail_(mTo), reponse: maskMail_(mRep) });
    }
    // ── v3.34 — annonce du super-admin : notification push sur tous les téléphones + bandeau dans l'app ──
    else if (op === 'pushAll') {
      if (!(user.id === 'root' || user.superAdmin)) return out_({ ok: false, error: 'forbidden' });
      var pTitre = String(req.titre || '').trim().slice(0, 80), pCorps = String(req.corps || '').trim().slice(0, 400), pCible = String(req.cible || 'tous');
      if (!pTitre || !pCorps) return out_({ ok: false, error: 'vide' });
      var pDest = (db.users || []).filter(function (u) { return u.actif !== false && !u.pending && (pCible === 'tous' || u.role === pCible || (pCible === 'comite' && u.comite)); });
      if (pCible === 'tous' || pCible === 'admin') pDest.push({ id: 'root' });
      var pOk = pushSend_(db, pDest, pTitre, pCorps, String(req.url || '').slice(0, 300));
      db.config.annonce = { id: 'an_' + Date.now().toString(36), titre: pTitre, corps: pCorps, url: String(req.url || '').slice(0, 300), cible: pCible, par: user.nom, le: now_() };
      adminLog_(db, user.nom, 'annonce push', pTitre + ' → ' + pCible + ' (' + pDest.length + ' compte(s))' + (pOk ? '' : ' — push non configuré ou refusé, bandeau seul'));
      saveDB_(db);
      return out_({ ok: true, n: pDest.length, push: pOk, annonce: db.config.annonce });
    }
    else if (op === 'pushAllClear') {
      if (!(user.id === 'root' || user.superAdmin)) return out_({ ok: false, error: 'forbidden' });
      delete db.config.annonce;
    }
    // ── v3.33 — témoignages extérieurs au réseau (groupes WhatsApp, réseaux) : comité ≥ 2 avis + validation admin ──
    else if (op === 'temExt') {
      db.config.ressources = db.config.ressources || {}; var TX = db.config.ressources.temExt = db.config.ressources.temExt || [];
      var it = req.item || {}, ix = -1; for (var ti = 0; ti < TX.length; ti++) if (TX[ti].id === it.id) ix = ti;
      var cur = ix >= 0 ? TX[ix] : null, isAdmin = user.role === 'admin', isCom = estComite_(user);
      var nbOk_ = function (x) { var o = {}; (x.avis || []).forEach(function (a) { if (a.avis === 'ok') o[a.userId || a.par] = 1; }); return Object.keys(o).length; };
      if (req.action === 'save') {
        if (!it.id || !/^tx_/.test(it.id)) return out_({ ok: false, error: 'id' });
        if (cur && !(isAdmin || cur.creeParId === user.id)) return out_({ ok: false, error: 'forbidden' });
        var nx = JSON.parse(JSON.stringify(it)); nx.titre = String(nx.titre || '').slice(0, 160); nx.texte = String(nx.texte || '').slice(0, 4000);
        if (cur) { nx.avis = cur.avis || []; nx.envois = cur.envois || 0; nx.creePar = cur.creePar; nx.creeParId = cur.creeParId; nx.creeLe = cur.creeLe; if (!isAdmin) { nx.statut = cur.statut; nx.valideLe = cur.valideLe; nx.validePar = cur.validePar; } }
        else { nx.avis = []; nx.envois = 0; nx.creePar = user.nom; nx.creeParId = user.id; nx.creeLe = now_(); if (!isAdmin) nx.statut = 'avalider'; }
        if (nx.statut === 'diffusable' && nbOk_(nx) < 2) nx.statut = 'avalider';
        if (nx.statut !== 'diffusable' && nx.statut !== 'interne') nx.statut = 'avalider';
        if (cur) TX[ix] = nx; else TX.push(nx);
        adminLog_(db, user.nom, cur ? 'témoignage extérieur modifié' : 'témoignage extérieur ajouté', nx.titre);
      } else if (req.action === 'avis') {
        if (!cur) return out_({ ok: false, error: 'introuvable' });
        if (!(isAdmin || isCom)) return out_({ ok: false, error: 'forbidden' });
        var av = String(req.avis || ((it.avis || []).filter(function (a) { return (a.userId || a.par) === user.id; })[0] || {}).avis || '');
        if (av !== 'ok' && av !== 'non') return out_({ ok: false, error: 'avis' });
        cur.avis = (cur.avis || []).filter(function (a) { return (a.userId || a.par) !== user.id; });
        cur.avis.push({ userId: user.id, par: user.nom, avis: av, note: String(req.note || ((it.avis || []).filter(function (a) { return (a.userId || a.par) === user.id; })[0] || {}).note || '').slice(0, 200), le: now_() });
        if (av === 'non' && cur.statut === 'diffusable') cur.statut = 'interne';
        adminLog_(db, user.nom, 'avis comité témoignage', (av === 'ok' ? '👍 ' : '👎 ') + cur.titre);
      } else if (req.action === 'statut') {
        if (!cur) return out_({ ok: false, error: 'introuvable' });
        if (!isAdmin) return out_({ ok: false, error: 'forbidden' });
        var st = String(req.statut || ''); if (st === 'diffusable' && nbOk_(cur) < 2) return out_({ ok: false, error: 'comite' });
        if (['avalider', 'diffusable', 'interne'].indexOf(st) < 0) return out_({ ok: false, error: 'statut' });
        cur.statut = st; cur.valideLe = now_(); cur.validePar = user.nom; adminLog_(db, user.nom, 'statut témoignage extérieur', st + ' — ' + cur.titre);
      } else if (req.action === 'envoi') {
        if (!cur) return out_({ ok: false, error: 'introuvable' }); cur.envois = (cur.envois || 0) + 1;
      } else if (req.action === 'delete') {
        if (!cur) return out_({ ok: false, error: 'introuvable' });
        if (!(isAdmin || cur.creeParId === user.id)) return out_({ ok: false, error: 'forbidden' });
        TX.splice(ix, 1); adminLog_(db, user.nom, 'témoignage extérieur supprimé', cur.titre);
      } else return out_({ ok: false, error: 'action' });
    }
    // ── v3.13 — mot de passe du compte OlyLife (coffre) ──
    else if (op === 'mdpSet' || op === 'mdpGet' || op === 'mdpPurge') {
      var sc = contactById_(db, req.contactId);
      if (!canSecret_(sc, user) && !(op === 'mdpGet' && sc && isVisible_(sc, user) && peutInscrire_(db, user, sc, null))) return out_({ ok: false, error: 'forbidden' });   // v3.80 — lecture pour créer le compte OlyLife
      var sk = secKey_(req.contactId, req.key), who = sc ? ((sc.prenom || '') + ' ' + (sc.nom || '')) : req.contactId;
      if (op === 'mdpSet') {
        var v = String(req.mdp || '').slice(0, 80);
        if (!v) return out_({ ok: false, error: 'vide' });
        secrets_(db)[sk] = { mdp: v, le: now_(), par: user.nom, src: 'saisie' };
        adminLog_(db, user.nom, 'mot de passe OlyLife enregistré', who + ' (' + (req.key || 'main') + ')');
      } else if (op === 'mdpGet') {
        var sv = secrets_(db)[sk];
        if (!sv) return out_({ ok: false, error: 'absent' });
        adminLog_(db, user.nom, 'mot de passe OlyLife consulté', who + ' (' + (req.key || 'main') + ')');
        if (sc) sc.mdpSet = mdpFlags_(db, sc.id);
        saveDB_(db); return out_({ ok: true, mdp: sv.mdp, le: sv.le, par: sv.par });
      } else {
        delete secrets_(db)[sk];
        adminLog_(db, user.nom, 'mot de passe OlyLife effacé', who + ' (' + (req.key || 'main') + ')' + (req.raison ? ' — ' + String(req.raison).slice(0, 80) : ''));
      }
      if (sc) sc.mdpSet = mdpFlags_(db, sc.id);
      saveDB_(db); return out_({ ok: true, mdpSet: sc ? sc.mdpSet : {} });
    }
    // ── v3.13 — factures PDF → Drive « CRM OlyLife — Factures » ──
    else if (op === 'uploadFacture') {
      var fcx = contactById_(db, req.contactId);
      if (user.role === 'referent' || user.role === 'comite') return out_({ ok: false, error: 'forbidden' });
      if (fcx && user.role !== 'admin' && !isVisible_(fcx, user)) return out_({ ok: false, error: 'forbidden' });
      lock.releaseLock();
      try {
        var ff = null, fit = DriveApp.getFoldersByName('CRM OlyLife — Factures');
        ff = fit.hasNext() ? fit.next() : DriveApp.createFolder('CRM OlyLife — Factures');
        var fb = Utilities.base64Decode(req.data || '');
        if (!fb.length) return out_({ ok: false, error: 'vide' });
        if (fb.length > 10 * 1024 * 1024) return out_({ ok: false, error: 'trop_lourd' });
        var fname = String(req.name || ('facture_' + Date.now() + '.pdf')).replace(/[\\/:*?"<>|]/g, '_').slice(0, 120);
        var ffile = ff.createFile(Utilities.newBlob(fb, req.mime || 'application/pdf', fname));
        try { ffile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (fse) {}
        return out_({ ok: true, id: ffile.getId(), url: 'https://drive.google.com/file/d/' + ffile.getId() + '/view' });
      } catch (fe) { return out_({ ok: false, error: String(fe && fe.message ? fe.message : fe) }); }
    }
    else if (op === 'deleteFacture') {
      if (user.role !== 'admin' && user.role !== 'gestionnaire') return out_({ ok: false, error: 'forbidden' });
      var fid = (String(req.url || '').match(/\/d\/([A-Za-z0-9_-]{10,})/) || [])[1] || String(req.id || '');
      if (!fid) return out_({ ok: false, error: 'id' });
      try { var df = DriveApp.getFileById(fid), dp = df.getParents(), okF = false; while (dp.hasNext()) { if (dp.next().getName() === 'CRM OlyLife — Factures') okF = true; }
        if (!okF) return out_({ ok: false, error: 'hors_dossier' });
        df.setTrashed(true); adminLog_(db, user.nom, 'facture supprimée', df.getName()); saveDB_(db); return out_({ ok: true });
      } catch (dfe) { return out_({ ok: false, error: String(dfe && dfe.message ? dfe.message : dfe) }); }
    }
    // v3.13 — e-mail de test vers un accès (adresse du profil + adresse du résumé quotidien)
    else if (op === 'testMail') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var tu = null; (db.users || []).forEach(function (u) { if (u.id === req.userId) tu = u; });
      if (!tu) return out_({ ok: false, error: 'accès introuvable — enregistrez-le d\'abord' });
      var td = []; [tu.email, tu.digestEmail].forEach(function (em) { em = String(em || '').trim().toLowerCase(); if (em && td.indexOf(em) < 0) td.push(em); });
      if (!td.length) return out_({ ok: false, error: 'aucune adresse enregistrée sur le serveur pour ' + tu.nom });
      try { MailApp.sendEmail({ to: td.join(','), subject: '✅ CRM OlyLife — e-mail de test pour ' + tu.nom, htmlBody: '<p>Bonjour ' + tu.nom + ',</p><p>Ceci est un e-mail de test envoyé par ' + user.nom + ' depuis le CRM OlyLife WLHT. Si vous le lisez, les alertes « nouvelle demande », les invitations d\'agenda et le résumé quotidien vous arriveront bien à cette adresse.</p><p>Pensez à vérifier vos indésirables et à ajouter l\'expéditeur à vos contacts.</p>', name: 'CRM OlyLife — WLHT' }); }
      catch (te) { return out_({ ok: false, error: String(te && te.message ? te.message : te) }); }
      adminLog_(db, user.nom, 'e-mail de test envoyé', tu.nom + ' → ' + td.join(', '));
      saveDB_(db); return out_({ ok: true, dest: td, quota: MailApp.getRemainingDailyQuota() });
    }
    // ── v3.15 — campagnes e-mail Systeme.io ──
    else if (op === 'sioSync') {
      var scx = contactById_(db, req.contactId);
      if (!scx) return out_({ ok: false, error: 'introuvable' });
      if (user.role !== 'admin' && !isVisible_(scx, user)) return out_({ ok: false, error: 'forbidden' });
      if (user.role === 'referent') return out_({ ok: false, error: 'forbidden' });
      var sr = sioSet_(db, scx, String(req.parcours || ''), user.nom, String(req.raison || ''));
      saveDB_(db); return out_(sr);
    }
    else if (op === 'sioBulk') {                                            // v3.16 — rattrapage : inscrit tous les consentants non inscrits
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      if (!sioKey_()) return out_({ ok: false, error: 'SIO_API_KEY manquante' });
      var nb = 0, elig = 0, t0 = Date.now();
      for (var bi = 0; bi < db.contacts.length; bi++) {
        var bc = db.contacts[bi], bst = statutDe_(bc);
        if (!bc.email || !bc.emailConsent || bst === 'reseau' || bst === 'abandon' || (bc.campagne && bc.campagne.parcours)) continue;
        elig++;
        if (Date.now() - t0 > 240000) break;                                  // 4 min max par appel : relancer le bouton s'il reste des fiches
        if (sioAuto_(db, bc, user.nom, 'rattrapage — inscription des contacts consentants')) nb++;
      }
      saveDB_(db); return out_({ ok: true, inscrits: nb, eligibles: elig, reste: Math.max(0, elig - nb) });
    }
    else if (op === 'sioStatus') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      var key = PropertiesService.getScriptProperties().getProperty('SIO_API_KEY') || '';
      if (!key) return out_({ ok: true, configured: false, hook: !!PropertiesService.getScriptProperties().getProperty('SIO_HOOK_SECRET') });
      var tst = sioReq_('GET', '/api/tags?limit=100');
      var hookUrl = ScriptApp.getService().getUrl() + '?hook=sio&k=' + (PropertiesService.getScriptProperties().getProperty('SIO_HOOK_SECRET') || '(à définir)');
      if (!tst.ok) return out_({ ok: true, configured: true, api: false, error: tst.error, hookUrl: hookUrl });
      var names = (tst.data && tst.data.items ? tst.data.items : []).map(function (t) { return t.name; });
      return out_({ ok: true, configured: true, api: true, tags: names, hookUrl: hookUrl, quota: UrlFetchApp ? undefined : undefined });
    }
    else if (op === 'saveEssaisExt') {                                                 // v3.27 — proposition par tout membre, validation par l'admin
      db.config.params = db.config.params || {};
      var oldL = db.config.params.essaisExt || [], oldMap = {}; oldL.forEach(function (x) { if (x && x.id) oldMap[x.id] = x; });
      var lst = Array.isArray(req.essaisExt) ? req.essaisExt.slice(0, 500) : [];
      var isAdm = user.role === 'admin', nouveaux = [];
      var clean = lst.map(function (x) { x = x || {}; var o = oldMap[x.id];
        var e = { id: String(x.id || ('ex_' + Date.now())).slice(0, 40), prenom: String(x.prenom || '').slice(0, 80), nom: String(x.nom || '').slice(0, 80), tel: String(x.tel || '').slice(0, 30), ville: String(x.ville || '').slice(0, 80), cp: String(x.cp || '').slice(0, 12), pays: String(x.pays || '').slice(0, 60), adresse: String(x.adresse || '').slice(0, 200), produits: (x.produits || []).slice(0, 10), essaiMode: x.essaiMode === 'payant' ? 'payant' : 'gratuit', essaiMontant: +x.essaiMontant || 0, essaiDevise: String(x.essaiDevise || '€').slice(0, 6), lien: String(x.lien || '').slice(0, 20), via: String(x.via || '').slice(0, 80), notes: String(x.notes || '').slice(0, 500), geo: x.geo || null, ajoutePar: String((o && o.ajoutePar) || x.ajoutePar || user.nom).slice(0, 80), le: String((o && o.le) || x.le || now_()).slice(0, 30), statut: String(x.statut || 'propose'), validePar: String(x.validePar || '').slice(0, 80), valideLe: String(x.valideLe || '').slice(0, 30), motifRefus: String(x.motifRefus || '').slice(0, 200) };
        if (!isAdm) {                                                                    // un membre ne peut ni valider ni toucher aux points des autres
          if (o && o.ajoutePar !== user.nom) return o;
          e.statut = 'propose'; e.validePar = ''; e.valideLe = ''; e.motifRefus = '';
          if (!o) nouveaux.push(e);
        } else if (e.statut === 'valide' && !(o && o.statut === 'valide')) { e.validePar = user.nom; e.valideLe = now_(); }
        return e; });
      if (!isAdm) oldL.forEach(function (o) { if (o && o.ajoutePar !== user.nom && !clean.some(function (e) { return e.id === o.id; })) clean.push(o); });   // pas de suppression des points des autres
      db.config.params.essaisExt = clean;
      adminLog_(db, user.nom, 'points d\'essai hors réseau', clean.length + ' point(s)' + (nouveaux.length ? ' · ' + nouveaux.length + ' proposé(s)' : ''));
      if (nouveaux.length) {                                                             // alerte à l'admin : e-mail + push
        try { var rdx = {}; try { rdx = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e0) {}
          var adm = rdx.email || MON_EMAIL, lignes = nouveaux.map(function (e) { return '<li><b>' + e.prenom + ' ' + e.nom + '</b> — ' + [e.ville, e.pays].filter(Boolean).join(', ') + ' · ' + (e.produits || []).join(', ') + ' · ' + (e.essaiMode === 'payant' ? 'essai payant' : 'essai gratuit') + ' · ' + (e.lien || '') + (e.via ? ' · connu de ' + e.via : '') + '</li>'; }).join('');
          MailApp.sendEmail({ to: adm, subject: '🤝 CRM OlyLife — ' + nouveaux.length + ' point(s) d\'essai hors réseau à valider (' + user.nom + ')', htmlBody: avMailShell_('🤝 Point d\'essai à valider', 'proposé par ' + user.nom, '#126A3C', '<ul>' + lignes + '</ul><p>Validez ou refusez dans <b>Carte des essais → Points hors réseau</b> (ou Administration).</p>' + avBtn_('https://crm.team-waterlifehightech.com/?go=carte', 'Ouvrir la carte', '#126A3C'), 'CRM OlyLife — WLHT'), name: 'CRM OlyLife — WLHT' });
          pushSend_(db, [{ id: 'root' }], '🤝 Point d\'essai à valider', nouveaux.map(function (e) { return e.prenom + ' ' + e.nom + ' (' + e.ville + ')'; }).join(', ') + ' — proposé par ' + user.nom, '');
        } catch (ne) { Logger.log('essaisExt alerte : ' + ne); }
      }
      saveDB_(db); return out_({ ok: true, n: clean.length, essaisExt: clean });
    }
    else if (op === 'saveEvenements') {                                               // v3.64 — événements (présentations, Zoom, ateliers…) : admin + gestionnaire
      // v3.78 — chacun (admin, gestionnaire, référent) crée SES événements ; seul leur auteur les modifie, clôt ou supprime — sauf l'admin et le super-admin qui peuvent tout
      var evDr = ((db.config.params || {}).droits || {})[user.role] || {}, evAdm = user.role === 'admin';
      var evPeut = evAdm || (evDr.evenementsCreer !== undefined ? !!evDr.evenementsCreer : (user.role === 'gestionnaire' || user.role === 'referent'));
      if (!evPeut) return out_({ ok: false, error: 'forbidden' });
      var evAMoi = function (x) { return !!x && ((x.creeParId && x.creeParId === user.id) || (!!x.creePar && x.creePar === user.nom)); };
      var evIn = Array.isArray(req.evenements) ? req.evenements : [];
      var S9 = function (v, m) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, m || 120); };
      var evOld = db.config.evenements || [], evNew = [], evRefus = 0, evInRaw = evIn.slice();
      if (!evAdm) {   // les événements des autres restent tels quels (et ne peuvent pas être supprimés)
        evOld.forEach(function (x) { if (!evAMoi(x)) { var inc = evIn.filter(function (y) { return y && y.id === x.id; })[0]; if (!inc || ['nom', 'date', 'heure', 'lieu', 'lien', 'note'].some(function (f) { return String(inc[f] || '') !== String(x[f] || ''); }) || !!inc.clos !== !!x.clos || String(inc.annule || '') !== String(x.annule || '')) evRefus++; } });
        evIn = evIn.filter(function (e) { if (!e || !e.id) return false; var p = evOld.filter(function (x) { return x.id === e.id; })[0]; return !p || evAMoi(p); });
        evOld.forEach(function (x, i) { if (!evAMoi(x)) evIn.splice(Math.min(i, evIn.length), 0, x); });
      }
      evIn.forEach(function (e) {
        if (!e || !e.id || !S9(e.nom, 80)) return;
        var prev = evOld.filter(function (x) { return x.id === e.id; })[0] || {};
        if (!evAdm && prev.id && !evAMoi(prev)) {   // v3.78 — événement d'un autre : inchangé…
          if (evtEstOrga_(prev, user.id)) {          // v3.89 — …sauf l'espace personnel du co-organisateur (sa vidéo, sa carte, ses réglages)
            var cpI = evInRaw.filter(function (y) { return y && y.id === prev.id; })[0], cp = {}; Object.keys(prev).forEach(function (k) { cp[k] = prev[k]; });
            cp.po = evtPoMerge_(prev.po, cpI && cpI.po, user.id, prev.orgas); evNew.push(cp); return;
          }
          evNew.push(prev); return;
        }
        if (!prev.id) { e.creePar = user.nom; e.creeParId = user.id; }          // v3.78 — nouvel événement : l'auteur est celui qui l'enregistre
        evNew.push({ id: S9(e.id, 40), nom: S9(e.nom, 80), type: S9(e.type, 30), date: S9(e.date, 10), heure: S9(e.heure, 5), fin: S9(e.fin, 10), lieu: S9(e.lieu, 160), lien: S9(e.lien, 300), note: S9(e.note, 600), clos: !!e.clos, album: S9(e.album, 300), drive: S9(e.drive || prev.drive, 300),
          annule: S9(e.annule, 30), annuleMotif: S9(e.annuleMotif, 200), termine: S9(e.termine, 30),                          // v3.69 — événement annulé / terminé (bilan fait)
          format: S9(e.format, 12), theme: S9(e.theme, 12), videoLien: S9(e.videoLien, 300),                                   // v3.68 — invitations : présentiel / en ligne, thème, vidéo d'invitation
          video: (e.video && e.video.id) ? { id: S9(e.video.id, 80), url: S9(e.video.url, 200), name: S9(e.video.name, 120) } : null,
          duree: Math.max(15, Math.min(720, parseInt(e.duree, 10) || 120)), merciAuto: e.merciAuto !== false,   // v3.71 — durée (fin de l'événement) et remerciement automatique
          ton: S9(e.ton, 5), style: S9(e.style, 10), titrePublic: S9(e.titrePublic, 120), imgInv: S9(e.imgInv, 10), theme2: S9(e.theme2, 12),   // v3.70 — ton, accroche, titre public, image jointe, couleur
          logo: e.logo === 'wlht' ? 'wlht' : ((e.logo && e.logo.id) ? { id: S9(e.logo.id, 80), url: S9(e.logo.url, 200), name: 'logo' } : null),   // v3.72 — identité de la structure sur la carte
          fond: (e.fond && e.fond.id) ? { id: S9(e.fond.id, 80), url: S9(e.fond.url, 200), name: 'fond' } : null,
          photo: (e.photo && e.photo.id) ? { id: S9(e.photo.id, 80), url: S9(e.photo.url, 200), name: 'photo' } : null,   // v3.73 — photo de profil sur la carte
          vidPoster: (e.vidPoster && e.vidPoster.id) ? { id: S9(e.vidPoster.id, 80), url: S9(e.vidPoster.url, 200), name: 'vignette' } : null, vidRond: e.vidRond !== false,   // v3.73 — vignette ronde de la vidéo
          cd: (function (d) { if (!d || typeof d !== 'object') return null; var C = function (v) { v = String(v || ''); return /^#[0-9a-fA-F]{6}$/.test(v) ? v : ''; }, N = function (v, a, b, df) { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : df; };
            var im = d.img || {}, lg = d.lg || {}; return { c1: C(d.c1), c2: C(d.c2), tx: C(d.tx), ac: C(d.ac), gen: S9(d.gen, 12), seed: N(d.seed, 0, 99999, 1), soft: !!d.soft, img: { x: N(im.x, 0, 1, .84), y: N(im.y, 0, 1, .1), w: N(im.w, .06, .9, .2), forme: S9(im.forme, 8) }, lg: { x: N(lg.x, 0, 1, .5), y: N(lg.y, 0, 1, .1), w: N(lg.w, .06, .9, .36), forme: S9(lg.forme, 8) } }; })(e.cd),   // v3.73 — carte : palette, fond généré, image déplaçable
          carte: (e.carte && e.carte.id) ? { id: S9(e.carte.id, 80), url: S9(e.carte.url, 200), name: S9(e.carte.name, 120) } : null,
          affiche: (e.affiche && e.affiche.id) ? { id: S9(e.affiche.id, 80), url: S9(e.affiche.url, 200), name: S9(e.affiche.name, 120) } : null,
          photos: (Array.isArray(e.photos) ? e.photos : []).slice(0, 8).filter(function (ph) { return ph && ph.id; }).map(function (ph) { return { id: S9(ph.id, 80), url: S9(ph.url, 200), name: S9(ph.name, 120) }; }),
          orgas: evtOrgasSan_(e.orgas), po: evtPoMerge_(prev.po, e.po, user.id, evtOrgasSan_(e.orgas)),   // v3.89 — co-organisateurs et leurs espaces personnels
          creePar: prev.creePar || S9(e.creePar, 80) || user.nom, creeParId: prev.creeParId || S9(e.creeParId, 60) || (prev.id ? '' : user.id), creeLe: prev.creeLe || e.creeLe || now_(), modifPar: user.nom, modifLe: now_() });
      });
      var evDel = evOld.filter(function (x) { return !evNew.some(function (y) { return y.id === x.id; }); }).map(function (x) { return x.nom; });
      db.config.evenements = evNew;
      adminLog_(db, user.nom, 'événements modifiés', evNew.length + ' événement(s)' + (evDel.length ? ' — supprimé(s) : ' + evDel.join(', ') : ''));
      saveDB_(db); return out_({ ok: true, evenements: evNew, refus: evRefus });
    }
    else if (op === 'saveConfig') {
      if (user.role !== 'admin') return out_({ ok: false, error: 'forbidden' });
      if (req.config && req.config.stocks) adminLog_(db, user.nom, 'stock modifié', req.config.stocks.map(function (x) { return x.qte + '×' + x.produit.split('(')[0].trim() + '@' + x.qui; }).join(', '));
      if (req.config && req.config.referents) db.config.referents = req.config.referents;
      if (req.config && req.config.stocks) db.config.stocks = req.config.stocks;   // v3.4 — stock de machines
      if (req.config && req.config.params) {                                          // v3.8 — menu Administration
        var old = db.config.params || {}, chg = [];
        if (user.id !== 'root' && JSON.stringify(old.droits || null) !== JSON.stringify(req.config.params.droits || null)) {   // v3.19 — la matrice des droits n'est modifiable que par le super-admin
          if (old.droits) req.config.params.droits = old.droits; else delete req.config.params.droits;
        }
        Object.keys(req.config.params).forEach(function (k) { if (JSON.stringify(old[k]) !== JSON.stringify(req.config.params[k])) chg.push(k); });
        db.config.params = req.config.params;
        if (chg.length) adminLog_(db, user.nom, 'paramètres modifiés', chg.join(', '));
      }
    }
    else {
      return out_({ ok: false, error: 'op' });
    }

    saveDB_(db);
    var res = { ok: true }; if (campUpd.length) res.camp = campUpd; if (notifUpd.length) res.notif = notifUpd;   // v3.18
    return out_(res);
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

// ── UTILITAIRES DATES (email matinal) ───────────────────────────────
function addDays(dateStr, n) {
  var d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}
function diffDays(dateStr) {
  if (!dateStr) return null;
  var d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}

// ── EMAIL MATINAL AUTOMATIQUE (inchangé, lit la nouvelle base) ─────
function envoyerEmailMatinal() {
  var db = getDB_();
  var contacts = db.contacts || [];
  if (!contacts.length) return;

  var RELANCE_STEPS = [
    { k: 'j2',  d: 2,  l: 'J+2 — 1er rappel' },
    { k: 'j5',  d: 5,  l: 'J+5 — 2e rappel' },
    { k: 'j12', d: 12, l: 'J+12 — dernier rappel' }
  ];

  var items = [];

  contacts.forEach(function (c) {
    var actions = c.actions || {};
    var nomComplet = (c.nom || '') + ' ' + (c.prenom || '');
    var suivi = c.suiviPar ? ' · suivi : ' + c.suiviPar : '';

    if (c.etape === 'Prospect' || c.etape === 'Relance en cours') {
      RELANCE_STEPS.forEach(function (s) {
        var done = actions[s.k] && actions[s.k].done;
        if (done || !c.createdAt) return;
        var diff = diffDays(addDays(c.createdAt, s.d));
        if (diff !== null && diff <= 1) {
          items.push({ type: 'Relance', nom: nomComplet, label: s.l + suivi, diff: diff, tel: c.tel || '' });
        }
      });
    }
    if (c.numCommande && !c.tracking && c.dateCommande) {
      var doneL = actions.logistique && actions.logistique.done;
      if (!doneL) {
        var diffL = diffDays(addDays(c.dateCommande, SEUIL_LOGISTIQUE));
        if (diffL !== null && diffL <= 1) {
          items.push({ type: 'Logistique', nom: nomComplet, label: 'Sans tracking depuis la commande (n°' + c.numCommande + ')' + suivi, diff: diffL, tel: c.tel || '' });
        }
      }
    }
    if (c.tracking && !c.installConfirm) {
      var doneI = actions.installation && actions.installation.done;
      var base = c.dateLivraison || c.dateCommande;
      if (!doneI && base) {
        var diffI = diffDays(addDays(base, DELAI_INSTALL));
        if (diffI !== null && diffI <= 1) {
          items.push({ type: 'Installation', nom: nomComplet, label: 'Suivi installation & mise en route' + suivi, diff: diffI, tel: c.tel || '' });
        }
      }
    }
    if (c.installConfirm && !c.temoignageTexte) {
      var doneT = actions.temoignage && actions.temoignage.done;
      if (!doneT && c.dateInstall) {
        var diffT = diffDays(addDays(c.dateInstall, DELAI_TEMOIGNAGE));
        if (diffT !== null && diffT <= 1) {
          items.push({ type: 'Témoignage', nom: nomComplet, label: 'Demande de témoignage' + suivi, diff: diffT, tel: c.tel || '' });
        }
      }
    }
  });

  if (!items.length) return;

  items.sort(function (a, b) { return a.diff - b.diff; });

  var aujourd_hui = new Date();
  var date_fr = aujourd_hui.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var couleurType = { 'Relance': '#3FD8C6', 'Logistique': '#E8636B', 'Installation': '#C9A574', 'Témoignage': '#33C481' };

  function ligne(item) {
    var statut = item.diff < 0
      ? '<span style="color:#E8636B;font-weight:700">⚠ Retard ' + Math.abs(item.diff) + 'j</span>'
      : item.diff === 0
        ? '<span style="color:#C9A574;font-weight:700">✅ Aujourd\'hui</span>'
        : '<span style="color:#33C481;font-weight:700">Demain</span>';
    var num = (item.tel || '').replace(/\D/g, '');
    var waBtn = num
      ? '<a href="https://wa.me/' + num + '" style="background:#25D366;color:#fff;padding:5px 12px;border-radius:6px;text-decoration:none;font-size:12px;font-weight:600;margin-left:8px">WhatsApp →</a>'
      : '';
    var typeBadge = '<span style="background:' + (couleurType[item.type] || '#5E7086') + '22;color:' + (couleurType[item.type] || '#5E7086') + ';padding:3px 9px;border-radius:20px;font-size:10px;font-weight:700">' + item.type + '</span>';
    return '<tr style="border-bottom:1px solid #1C3450">'
      + '<td style="padding:10px 12px">' + typeBadge + '</td>'
      + '<td style="padding:10px 12px;font-weight:600;color:#EAF0F6">' + item.nom + '</td>'
      + '<td style="padding:10px 12px;color:#9FB0C3;font-size:12px">' + item.label + '</td>'
      + '<td style="padding:10px 12px">' + statut + waBtn + '</td>'
      + '</tr>';
  }

  var html = '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:720px;margin:0 auto;background:#040E1A;padding:20px">'
    + '<div style="background:linear-gradient(135deg,#081527,#12283F);border:1px solid #1C3450;border-radius:14px;padding:24px 28px;margin-bottom:20px">'
    + '<div style="font-size:22px;font-weight:700;color:#C9A574">CRM OlyLife — Rappels du jour</div>'
    + '<div style="font-size:13px;color:#9FB0C3;margin-top:4px">' + date_fr + '</div>'
    + '</div>'
    + '<div style="background:#E8636B22;border:1px solid #E8636B;border-radius:10px;padding:12px 16px;margin-bottom:20px;color:#E8636B;font-weight:600;font-size:14px">'
    + '🔔 ' + items.length + ' action' + (items.length > 1 ? 's' : '') + ' à traiter'
    + '</div>'
    + '<table style="width:100%;border-collapse:collapse;background:#0B1D31;border-radius:10px;overflow:hidden;border:1px solid #1C3450">'
    + '<thead><tr style="background:#12283F">'
    + '<th style="padding:8px 12px;text-align:left;font-size:11px;color:#C9A574;text-transform:uppercase">Type</th>'
    + '<th style="padding:8px 12px;text-align:left;font-size:11px;color:#C9A574;text-transform:uppercase">Contact</th>'
    + '<th style="padding:8px 12px;text-align:left;font-size:11px;color:#C9A574;text-transform:uppercase">Étape</th>'
    + '<th style="padding:8px 12px;text-align:left;font-size:11px;color:#C9A574;text-transform:uppercase">Action</th>'
    + '</tr></thead><tbody>'
    + items.map(ligne).join('')
    + '</tbody></table>'
    + '<div style="background:#12283F;border-radius:10px;padding:14px 18px;font-size:12px;color:#9FB0C3;text-align:center;margin-top:20px">'
    + 'Cet email est généré automatiquement par votre CRM OlyLife — WLHT.'
    + '</div></body></html>';

  var sujet = '🔔 CRM OlyLife — ' + items.length + ' rappel(s) pour aujourd\'hui';

  MailApp.sendEmail({ to: MON_EMAIL, subject: sujet, htmlBody: html });
  Logger.log('Email matinal envoyé : ' + items.length + ' action(s).');
}

// ── INSTALLER LE DÉCLENCHEUR AUTOMATIQUE (7h00 chaque matin) ───────
function installerDeclencheur() {
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'envoyerEmailMatinal') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('envoyerEmailMatinal')
    .timeBased()
    .atHour(7)
    .everyDays(1)
    .inTimezone('Africa/Abidjan')
    .create();
  Logger.log('Déclencheur installé ! Email matinal à 7h00 (heure Abidjan) chaque jour.');
}

// ── TESTER L'EMAIL MAINTENANT ───────────────────────────────────────
function testerEmail() {
  envoyerEmailMatinal();
  Logger.log('Email de test envoyé à ' + MON_EMAIL);
}

// ── VÉRIFIER LA MIGRATION (facultatif) ──────────────────────────────
// ▶ Exécuter → verifierMigration : affiche le nombre de contacts repris
function verifierMigration() {
  var db = getDB_();
  Logger.log('Contacts en base : ' + db.contacts.length);
  Logger.log('Utilisateurs : ' + db.users.length);
  Logger.log('Référents configurés : ' + (db.config.referents || []).join(', '));
}

// ═══════════════════════════════════════════════════════════════════
// v3 — RÉSUMÉ QUOTIDIEN PAR UTILISATEUR (à l'heure choisie dans l'app)
// ═══════════════════════════════════════════════════════════════════
var FUSEAU = 'Europe/Paris';   // fuseau de référence pour l'heure des résumés

function suivis_(c) {
  if (c.suivis && c.suivis.length) return c.suivis;
  return String(c.suiviPar || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
}
function emailDe_(db, nom) {
  if (!nom) return '';
  if (nom === ADMIN_NOM) { var rd = {}; try { rd = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {} return rd.email || MON_EMAIL; }
  for (var i = 0; i < db.users.length; i++) if (db.users[i].nom === nom) return db.users[i].email || db.users[i].digestEmail || '';   // v3.13 — e-mail du profil en priorité (invitations d'agenda)
  return '';
}
// ── AGENDA GOOGLE : un événement par rappel, invités = gestionnaires + référent ──
function rappelAgenda_(db, user, req) {
  var idx = -1;
  for (var i = 0; i < db.contacts.length; i++) if (db.contacts[i].id === req.contactId) { idx = i; break; }
  if (idx < 0) return;
  var c = db.contacts[idx];
  if (user.role !== 'admin' && !isVisible_(c, user)) return;
  var cal = CalendarApp.getDefaultCalendar();
  var oldId = req.eventId || (c.rappel && c.rappel.eventId) || (c._agendaEventId || '');
  if (oldId) { try { var ev0 = cal.getEventById(oldId); if (ev0) ev0.deleteEvent(); } catch (e) {} }
  if (req.action === 'delete' || !req.rappel || !req.rappel.date) { if (c.rappel) delete c.rappel.eventId; delete c._agendaEventId; return; }
  var r = req.rappel;
  var hm = String(r.heure || '10:00').split(':');
  var start = new Date(r.date + 'T00:00:00');
  start.setHours(parseInt(hm[0], 10) || 10, parseInt(hm[1], 10) || 0, 0, 0);
  var end = new Date(start.getTime() + 30 * 60000);
  var titre = '⏰ Rappel CRM : ' + (c.nom || '') + ' ' + (c.prenom || '');
  var desc = (r.texte ? r.texte + '\n' : '') + (c.tel ? 'Tél : ' + c.tel + '\n' : '') + (r.pour ? 'Pour : ' + r.pour + '\n' : '') + 'Créé par : ' + (r.par || user.nom) + '\nOuvrir le CRM : https://crm.team-waterlifehightech.com/';
  // invités : la personne attribuée, les gestionnaires du contact, le référent (tag)
  var noms = [r.pour].concat(suivis_(c));
  (c.ctags || []).forEach(function (t) { db.users.forEach(function (u) { if ((u.tags || []).indexOf(t) >= 0) noms.push(u.nom); }); });
  var guests = [];
  noms.forEach(function (nm) { var e = emailDe_(db, nm); if (e && guests.indexOf(e) < 0 && e !== Session.getEffectiveUser().getEmail()) guests.push(e); });
  var ev = cal.createEvent(titre, start, end, { description: desc, guests: guests.join(','), sendInvites: guests.length > 0 });
  ev.addPopupReminder(30);
  if (!c.rappel) c.rappel = r;
  c.rappel.eventId = ev.getId();
  c._agendaEventId = ev.getId();
}
// v3.24 — Visio Zoom planifiée depuis la fiche : événement dans l'agenda Google du compte WLHT,
// invitations au gestionnaire (celui qui envoie) + gestionnaires du contact + contact (s'il a un e-mail)
function zoomAgenda_(db, user, req) {
  var c = contactById_(db, String(req.contactId || '')); if (!c) return { ok: false, error: 'introuvable' };
  if (user.role !== 'admin' && !isVisible_(c, user)) return { ok: false, error: 'forbidden' };
  var url = String(req.url || ''); if (!/^https:\/\/([a-z0-9-]+\.)?zoom\.(us|com)\//i.test(url)) return { ok: false, error: 'lien' };
  var d = String(req.date || ''), hm = String(req.heure || '10:00').split(':');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { ok: false, error: 'date' };
  var start = new Date(d + 'T00:00:00'); start.setHours(parseInt(hm[0], 10) || 10, parseInt(hm[1], 10) || 0, 0, 0);
  var duree = Math.min(180, Math.max(15, parseInt(req.duree, 10) || 45));
  var end = new Date(start.getTime() + duree * 60000);
  var cal = CalendarApp.getDefaultCalendar();
  var nomC = ((c.prenom || '') + ' ' + (c.nom || '')).trim();
  var titre = '🎥 Visio Zoom — ' + nomC + ' (avec ' + user.nom + ')';
  var desc = 'Lien Zoom : ' + url + '\n' + (c.tel ? 'Tél : ' + c.tel + '\n' : '') + 'Organisé par : ' + user.nom + (user.tel ? ' · ' + user.tel : '') + '\nOuvrir la fiche : https://crm.team-waterlifehightech.com/';
  var guests = [], me = Session.getEffectiveUser().getEmail();
  var add = function (em) { em = String(em || '').trim().toLowerCase(); if (em && em !== me && guests.indexOf(em) < 0) guests.push(em); };
  add(user.email || user.digestEmail || emailDe_(db, user.nom));
  suivis_(c).forEach(function (nm) { add(emailDe_(db, nm)); });
  if (req.inviterContact !== false) add(c.email);
  // v3.36 — personnes ajoutées à la visio : membres de l'équipe (par leur nom) et autres contacts visibles (par leur id) — jamais une adresse libre
  var extra = [];
  (req.inviteNoms || []).slice(0, 8).forEach(function (nm) { nm = String(nm || ''); var em = emailDe_(db, nm); if (em) add(em); if (nm) extra.push(nm); });
  (req.inviteContacts || []).slice(0, 8).forEach(function (id) { var oc = contactById_(db, String(id || '')); if (!oc || (user.role !== 'admin' && !isVisible_(oc, user))) return; add(oc.email); extra.push(((oc.prenom || '') + ' ' + (oc.nom || '')).trim()); });
  if (extra.length) { titre += ' + ' + extra.join(', '); desc = 'Participants : ' + nomC + ', ' + extra.join(', ') + '\n' + desc; }
  var ev = cal.createEvent(titre, start, end, { description: desc, location: url, guests: guests.join(','), sendInvites: guests.length > 0 });
  try { ev.addPopupReminder(30); ev.addEmailReminder(60); } catch (e) {}
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_z', ts: now_(), auteur: user.nom, role: user.role, type: 'rdv', texte: '📆 Visio Zoom ajoutée à l\'agenda Google (' + Utilities.formatDate(start, FUSEAU, 'dd/MM HH:mm') + ', ' + duree + ' min)' + (guests.length ? ' — invitations : ' + guests.join(', ') : '') });
  c.rdvs = c.rdvs || [];
  var r = c.rdvs.filter(function (x) { return x.source === 'zoom' && x.start && x.start.indexOf(d) === 0; })[0];
  if (r) r.eventId = ev.getId();
  try { pushSend_(db, usersByNoms_(db, suivis_(c)).concat([user]), '📆 Visio Zoom planifiée', nomC + ' — ' + Utilities.formatDate(start, FUSEAU, 'EEE dd/MM HH:mm'), ''); } catch (e) {}
  return { ok: true, eventId: ev.getId(), guests: guests, journal: c.journal.slice(-1) };
}
// ═══════════════ v3.15 — SYSTEME.IO (API publique) ═══════════════
var SIO_BASE = 'https://api.systeme.io';
var SIO_TAGS = { decouverte: 'oly_decouverte', reseau: 'oly_reseau', stop: 'oly_stop', consent: 'oly_consent', encours: 'oly_encours' };
function sioKey_() { return PropertiesService.getScriptProperties().getProperty('SIO_API_KEY') || ''; }
function sioReq_(method, path, body) {
  var key = sioKey_(); if (!key) return { ok: false, error: 'SIO_API_KEY manquante (Propriétés du script)' };
  try {
    var opt = { method: method, headers: { 'X-API-Key': key, 'Accept': 'application/json' }, muteHttpExceptions: true };
    if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
    var r = UrlFetchApp.fetch(SIO_BASE + path, opt), code = r.getResponseCode(), txt = r.getContentText();
    var data = null; try { data = txt ? JSON.parse(txt) : null; } catch (pe) {}
    if (code >= 200 && code < 300) return { ok: true, data: data, code: code };
    return { ok: false, error: 'HTTP ' + code + (data && (data.detail || data.message) ? ' — ' + (data.detail || data.message) : ''), code: code };
  } catch (fe) { return { ok: false, error: String(fe && fe.message ? fe.message : fe) }; }
}
// Tags Systeme.io : cache { nom → id } dans db.config.sioTags, création à la volée
function sioTagId_(db, name) {
  db.config.sioTags = db.config.sioTags || {};
  if (db.config.sioTags[name]) return db.config.sioTags[name];
  var r = sioReq_('GET', '/api/tags?limit=100');
  if (r.ok && r.data && r.data.items) r.data.items.forEach(function (t) { db.config.sioTags[t.name] = t.id; });
  if (db.config.sioTags[name]) return db.config.sioTags[name];
  var c = sioReq_('POST', '/api/tags', { name: name });
  if (c.ok && c.data && c.data.id) { db.config.sioTags[name] = c.data.id; return c.data.id; }
  return null;
}
// Contact Systeme.io correspondant à une fiche (par e-mail) — créé s'il n'existe pas ; id mémorisé dans c.sioId
function sioContactId_(db, c) {
  var email = String(c.email || '').trim().toLowerCase(); if (!email) return { ok: false, error: 'pas d\'e-mail' };
  if (c.sioId && c.sioEmail === email) return { ok: true, id: c.sioId };
  var g = sioReq_('GET', '/api/contacts?email=' + encodeURIComponent(email) + '&limit=1');
  var found = g.ok && g.data && g.data.items && g.data.items.length ? g.data.items[0] : null;
  if (found) { c.sioId = found.id; c.sioEmail = email; return { ok: true, id: found.id }; }
  var fields = [];
  if (c.prenom) fields.push({ slug: 'first_name', value: String(c.prenom).split(' ')[0] });
  if (c.nom) fields.push({ slug: 'surname', value: String(c.nom) });
  if (c.tel) fields.push({ slug: 'phone_number', value: String(c.tel) });
  if (c.pays) fields.push({ slug: 'country', value: /france/i.test(c.pays) ? 'FR' : String(c.pays).slice(0, 2).toUpperCase() });
  var p = sioReq_('POST', '/api/contacts', { email: email, locale: 'fr', fields: fields });
  if (p.ok && p.data && p.data.id) { c.sioId = p.data.id; c.sioEmail = email; return { ok: true, id: p.data.id }; }
  return { ok: false, error: p.error || 'création impossible' };
}
function sioTagOn_(db, cid, name) { var id = sioTagId_(db, name); if (!id) return false; var r = sioReq_('POST', '/api/contacts/' + cid + '/tags', { tagId: id }); return r.ok || r.code === 409 || r.code === 422; }
function sioTagOff_(db, cid, name) { var id = sioTagId_(db, name); if (!id) return true; var r = sioReq_('DELETE', '/api/contacts/' + cid + '/tags/' + id); return r.ok || r.code === 404; }
// Bascule de parcours : 'decouverte' | 'reseau' | 'stop' | 'pause' | 'reprise'
function sioSet_(db, c, parcours, par, raison) {
  if (!sioKey_()) return { ok: false, error: 'SIO_API_KEY manquante' };
  var email = String(c.email || '').trim().toLowerCase();
  if (!email) return { ok: false, error: 'email' };
  if (!c.emailConsent && parcours !== 'stop') return { ok: false, error: 'consent' };
  var ci = sioContactId_(db, c); if (!ci.ok) return { ok: false, error: ci.error };
  var id = ci.id, cp = c.campagne || {}, want = {}, ok = true;
  if (parcours === 'pause') { cp.pause = now_(); cp.pausePar = par; want = { stop: 1 }; }
  else if (parcours === 'reprise') { delete cp.pause; delete cp.pausePar; parcours = cp.parcours || 'decouverte'; }
  if (parcours === 'decouverte') want = { decouverte: 1, reseau: 0, stop: 0 };
  else if (parcours === 'reseau') want = { decouverte: 0, reseau: 1, stop: 0 };
  else if (parcours === 'stop') want = { decouverte: 0, reseau: 0, stop: 1 };
  Object.keys(want).forEach(function (k) { var r = want[k] ? sioTagOn_(db, id, SIO_TAGS[k]) : sioTagOff_(db, id, SIO_TAGS[k]); if (!r) ok = false; });
  sioTagOn_(db, id, SIO_TAGS.consent);
  // v3.16 — oly_encours : segment « newsletter hebdomadaire Zoom » = contacts En cours (RDV pris / échange engagé), tant que le parcours tourne
  var stC = statutDe_(c), enc = stC === 'encours' && parcours !== 'stop' && parcours !== 'pause';
  if (enc) sioTagOn_(db, id, SIO_TAGS.encours); else sioTagOff_(db, id, SIO_TAGS.encours);
  cp.encours = enc;
  (c.ctags || []).forEach(function (t) { var tn = 'ref_' + String(t).replace(/[^\w-]+/g, '_').slice(0, 30); sioTagOn_(db, id, tn); });
  if (parcours !== 'pause') { cp.parcours = parcours === 'stop' ? 'stop' : parcours; cp.depuis = now_(); cp.par = par; }
  cp.events = (cp.events || []).slice(-30); cp.events.push({ ts: now_(), type: parcours, par: par, raison: raison || '' });
  c.campagne = cp;
  var lib = { decouverte: '📧 Inscrit à la campagne « Découverte »', reseau: '📧 Basculé sur la campagne « Membre du réseau » (Découverte arrêtée)', stop: '📧 Campagnes e-mail arrêtées', pause: '📧 Campagne mise en pause', reprise: '📧 Campagne reprise' }[parcours] || '📧 Campagne : ' + parcours;
  c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_' + Math.floor(Math.random() * 1000), ts: now_(), auteur: par || 'système', role: 'systeme', type: 'systeme', texte: lib + (raison ? ' — ' + raison : '') + (ok ? '' : ' (⚠️ synchronisation Systeme.io partielle)') });
  c.lastActivity = now_();
  adminLog_(db, par || 'système', 'campagne e-mail : ' + parcours, (c.prenom || '') + ' ' + (c.nom || '') + ' <' + email + '>');
  return { ok: ok, campagne: cp, sioId: id, warning: ok ? '' : 'Certains tags n\'ont pas pu être posés — vérifiez la clé API' };
}
// Webhook Systeme.io → journal de la fiche (e-mail retrouvé n'importe où dans le corps)
function sioHook_(db, raw) {
  var body = null; try { body = JSON.parse(raw || '{}'); } catch (pe) { return { ok: false, error: 'json' }; }
  var email = '', typ = String(body.type || body.event || (body.data && body.data.type) || 'event');
  (function find(o, d) { if (email || !o || d > 6) return; if (typeof o === 'string') { if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(o)) email = o.toLowerCase(); return; } if (typeof o === 'object') Object.keys(o).forEach(function (k) { if (!email && (k === 'email' && typeof o[k] === 'string')) email = String(o[k]).toLowerCase(); }); if (!email && typeof o === 'object') Object.keys(o).forEach(function (k) { find(o[k], d + 1); }); })(body, 0);
  if (!email) return { ok: true, ignored: 'no-email' };
  var c = null; for (var i = 0; i < db.contacts.length; i++) if (String(db.contacts[i].email || '').toLowerCase() === email) { c = db.contacts[i]; break; }
  if (!c) return { ok: true, ignored: 'unknown-contact' };
  var tag = (body.data && body.data.tag && body.data.tag.name) || (body.tag && body.tag.name) || '';
  // Seuls les tags posés par les règles Systeme.io intéressent le CRM : oly_desinscrit (désinscription) et oly_fin_* (campagne terminée).
  // Les tags que le CRM pose lui-même (oly_decouverte, oly_reseau, oly_stop, oly_consent, ref_*) sont ignorés pour éviter les doublons.
  if (tag && !/^oly_desinscrit$|^oly_fin_/i.test(tag)) return { ok: true, ignored: 'tag-crm' };
  if (!tag && !/unsubscri|desabonn|désabonn|bounce|complet|finish|termin/i.test(typ)) return { ok: true, ignored: 'event' };
  var lib = /^oly_fin_/i.test(tag) ? '📧 Campagne terminée (' + tag.replace(/^oly_fin_/i, '') + ')' : '📧 Systeme.io : ' + typ.replace(/[._]/g, ' ') + (tag ? ' — ' + tag : '');
  var cp = c.campagne || {}; cp.lastEvent = { ts: now_(), type: typ, tag: tag }; c.campagne = cp;
  if (/unsubscri|desabonn|désabonn|bounce/i.test(typ) || /^oly_desinscrit$/i.test(tag)) {
    cp.parcours = 'stop'; cp.depuis = now_(); c.emailConsent = false; c.emailConsentRetire = now_();
    lib = '📧 Désinscription des e-mails (Systeme.io) — consentement retiré, campagnes arrêtées';
  }
  c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_' + Math.floor(Math.random() * 1000), ts: now_(), auteur: 'Systeme.io', role: 'systeme', type: 'systeme', texte: lib });
  return { ok: true };
}
// v3.16 — inscription automatique : tout contact À contacter / En cours / Prêt avec e-mail + consentement entre dans « Découverte » ;
// le tag oly_encours suit le statut. Silencieux si la clé API manque. Retourne true si quelque chose a changé.
function sioAuto_(db, c, par, raison) {
  try {
    if (!sioKey_() || !c || !c.email || !c.emailConsent) return false;
    if (!droit_(db, 'client', 'campagnes', true)) return false;   // v3.19
    var st = statutDe_(c), cp = c.campagne || {};
    if (st === 'reseau' || st === 'abandon') return false;
    if (!cp.parcours) { sioSet_(db, c, 'decouverte', par || 'système', raison || 'inscription automatique (statut ' + ({ afaire: 'À contacter', encours: 'En cours', close: 'Prêt' }[st] || st) + ')'); return true; }
    if (cp.parcours === 'decouverte' && !cp.pause && c.sioId) {               // seul le tag oly_encours à ajuster
      var enc = st === 'encours', had = !!cp.encours;
      if (enc !== had) { if (enc) sioTagOn_(db, c.sioId, SIO_TAGS.encours); else sioTagOff_(db, c.sioId, SIO_TAGS.encours); cp.encours = enc; c.campagne = cp; return true; }
    }
  } catch (e) {}
  return false;
}
function statutDe_(c) {
  if (c.statut) return c.statut;
  if (c.estPartenaire || c.etape === 'Partenaire équipe') return 'reseau';
  if (c.journal && c.journal.length) return 'encours';
  return 'afaire';
}
function contactsDe_(db, u) {
  if (u.role === 'admin') return db.contacts;
  if (u.role === 'gestionnaire') return db.contacts.filter(function (c) { return suivis_(c).indexOf(u.nom) >= 0 || (c.rappel && c.rappel.pour === u.nom); });
  var tag = (u.tags || [])[0];
  return db.contacts.filter(function (c) { return tag && ((c.ctags && c.ctags.indexOf(tag) >= 0) || (c.refere || '').indexOf(tag) >= 0); });
}
function rappelPour_(c, u) {
  if (!c.rappel || !c.rappel.date) return false;
  if (u.role === 'admin') return true;
  if (u.role === 'gestionnaire') return c.rappel.pour === u.nom || !c.rappel.pour || suivis_(c).indexOf(u.nom) >= 0;
  var tag = (u.tags || [])[0];
  return !!(tag && c.ctags && c.ctags.indexOf(tag) >= 0);
}
function fmtDate_(s) { if (!s) return '—'; var d = new Date(s); return Utilities.formatDate(d, FUSEAU, 'dd/MM/yyyy'); }
function fmtDT_(s) { if (!s) return ''; return Utilities.formatDate(new Date(s), FUSEAU, 'dd/MM HH:mm'); }

function construireDigest_(db, u) {
  var mes = contactsDe_(db, u);
  var hier = new Date(); hier.setDate(hier.getDate() - 1); hier.setHours(0, 0, 0, 0);
  var aFaire = mes.filter(function (c) { return statutDe_(c) === 'afaire'; });
  var enCours = mes.filter(function (c) { return statutDe_(c) === 'encours'; });
  var prets = mes.filter(function (c) { return statutDe_(c) === 'close'; });
  var raps = db.contacts.filter(function (c) { return rappelPour_(c, u) && diffDays(c.rappel.date) <= 0; })
    .sort(function (a, b) { return (a.rappel.date + (a.rappel.heure || '')).localeCompare(b.rappel.date + (b.rappel.heure || '')); });
  var nouveautes = [];
  mes.forEach(function (c) {
    (c.journal || []).forEach(function (e) { if (e.auteur !== u.nom && new Date(e.ts) >= hier) nouveautes.push({ c: c, e: e }); });
  });
  nouveautes.sort(function (a, b) { return b.e.ts.localeCompare(a.e.ts); });
  if (!raps.length && !aFaire.length && !nouveautes.length && !prets.length) return null;

  var V = '#126A3C', R = '#C63E47', J = '#D9A400', G = '#4FB874';
  function nomC(c) { return (c.nom || '') + ' ' + (c.prenom || ''); }
  function wa(c) { var n = (c.tel || '').replace(/\D/g, ''); return n ? ' <a href="https://wa.me/' + n + '" style="background:#25D366;color:#fff;padding:3px 9px;border-radius:6px;text-decoration:none;font-size:11px;font-weight:700">WhatsApp</a>' : ''; }
  function bloc(titre, couleur, lignes) {
    if (!lignes.length) return '';
    return '<div style="margin:18px 0 6px;font-size:13px;font-weight:700;color:' + couleur + ';text-transform:uppercase;letter-spacing:.5px">' + titre + ' (' + lignes.length + ')</div>'
      + '<table style="width:100%;border-collapse:collapse">' + lignes.join('') + '</table>';
  }
  function li(c, extra) {
    return '<tr><td style="padding:8px 10px;border-bottom:1px solid #E3EDE6;font-size:13px"><b>' + nomC(c) + '</b>' + (c.tel ? ' · ' + c.tel : '') + wa(c)
      + (extra ? '<div style="color:#5A6B60;font-size:12px;margin-top:2px">' + extra + '</div>' : '') + '</td></tr>';
  }
  var html = '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;background:#F6FAF6;padding:18px;color:#1E2B23">'
    + '<div style="background:linear-gradient(135deg,#126A3C,#0B4A2A);border-radius:14px;padding:20px 22px;color:#fff">'
    + '<div style="font-size:20px;font-weight:700">Bonjour ' + u.nom + ' 👋</div>'
    + '<div style="font-size:13px;opacity:.9;margin-top:4px">Votre résumé CRM OlyLife — ' + frQuand_(new Date().toISOString()).split(' à ')[0] + '</div>'
    + '<div style="margin-top:12px;font-size:13px"><span style="background:' + R + ';padding:3px 9px;border-radius:20px;margin-right:6px">🔴 ' + aFaire.length + ' à contacter</span>'
    + '<span style="background:' + J + ';padding:3px 9px;border-radius:20px;margin-right:6px">🟡 ' + enCours.length + ' en cours</span>'
    + '<span style="background:' + G + ';padding:3px 9px;border-radius:20px">🟢 ' + prets.length + ' prêts</span></div></div>'
    + '<div style="background:#fff;border:1px solid #E3EDE6;border-radius:14px;padding:6px 14px 14px;margin-top:14px">'
    + bloc('⏰ Rappels du jour / en retard', J, raps.map(function (c) { var d = diffDays(c.rappel.date); return li(c, (d < 0 ? '<b style="color:' + R + '">Retard ' + Math.abs(d) + 'j</b>' : "<b>Aujourd'hui</b>") + ' · ' + fmtDate_(c.rappel.date) + (c.rappel.heure ? ' ' + c.rappel.heure : '') + (c.rappel.pour ? ' · pour ' + c.rappel.pour : '') + (c.rappel.texte ? ' — ' + c.rappel.texte : '')); }))
    + bloc('🔔 Nouveautés sur vos contacts (24h)', V, nouveautes.slice(0, 12).map(function (x) { return li(x.c, fmtDT_(x.e.ts) + ' · ' + x.e.auteur + ' : ' + x.e.texte); }))
    + bloc('🔴 À contacter', R, aFaire.slice(0, 15).map(function (c) { return li(c, c.notes ? String(c.notes).slice(0, 120) : ''); }))
    + bloc('🟢 Prêts à closer', G, prets.map(function (c) { return li(c, ''); }))
    + '</div>'
    + '<div style="text-align:center;font-size:11px;color:#7A8A80;margin-top:14px">Ouvrir le CRM : <a href="https://crm.team-waterlifehightech.com/" style="color:' + V + '">crm.team-waterlifehightech.com</a><br>Pour changer l\'heure ou l\'adresse de ce résumé : onglet Équipe → Mon résumé quotidien.</div>'
    + '</body></html>';
  return { html: html, sujet: '🌿 CRM OlyLife — ' + (raps.length ? raps.length + ' rappel(s) · ' : '') + aFaire.length + ' à contacter · ' + nouveautes.length + ' nouveauté(s)' };
}

// Exécutée toutes les heures : envoie le résumé aux personnes dont c'est l'heure
function envoyerDigests() {
  var db = getDB_();
  surveillanceBase_(db);   // v3.66 — contrôle horaire du nombre de contacts
  var heureNow = parseInt(Utilities.formatDate(new Date(), FUSEAU, 'H'), 10);
  var props = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd');
  var dest = [];
  // admin principal
  var rd = {}; try { rd = JSON.parse(props.getProperty('root_digest') || '{}'); } catch (e) {}
  dest.push({ id: 'root', nom: ADMIN_NOM, role: 'admin', tags: [], digestEmail: rd.email || MON_EMAIL, digestHeure: rd.heure || '07:00' });
  (db.users || []).forEach(function (u) { if (u.actif !== false && u.digestEmail && u.digestHeure) dest.push(u); });
  dest.forEach(function (u) {
    var h = parseInt(String(u.digestHeure).split(':')[0], 10);
    if (h !== heureNow) return;
    var key = 'digest_sent_' + u.id;
    if (props.getProperty(key) === today) return;          // déjà envoyé aujourd'hui
    var d = construireDigest_(db, u);
    if (d) {
      try { MailApp.sendEmail({ to: u.digestEmail, subject: d.sujet, htmlBody: d.html, name: 'CRM OlyLife — WLHT' }); } catch (e) { Logger.log('Échec envoi à ' + u.digestEmail + ' : ' + e); return; }
      Logger.log('Résumé envoyé à ' + u.nom + ' <' + u.digestEmail + '>');
    }
    props.setProperty(key, today);
  });
  try { pushUrgences_(db, heureNow, today, props); } catch (pe) { Logger.log('push urgences : ' + pe); }
  try { evtRappels_(db, heureNow, today, props); } catch (ee) { Logger.log('rappels événements : ' + ee); }
  try { evtMerciAuto_(db, ''); } catch (ma) { Logger.log('merci automatique : ' + ma); }   // v3.71
  try { voeuxAuto_(db); } catch (va) { Logger.log('vœux automatiques : ' + va); }   // v3.89
}
// ═══ v3.71 — BILLETS QR, SCAN À L'ACCUEIL, REMERCIEMENT AUTOMATIQUE ═══
// ── v3.89 — co-organisation : e.orgas (liste) et e.po[uid] (espace personnel d'un·e co-organisateur·rice : vidéo, carte, réglages) ──
var EVT_PERSO_ = ['video', 'vidPoster', 'vidRond', 'carte', 'cd', 'theme2', 'imgInv', 'logo', 'fond', 'photo', 'ton', 'style'], EVT_SANS_REPLI_ = { video: 1, vidPoster: 1, carte: 1, photo: 1 };
function evtEstOrga_(e, uid) { return !!(e && uid) && (e.orgas || []).some(function (o) { return o && o.type === 'user' && o.uid === uid; }); }
// Vue de l'événement telle que la voit l'invité d'un organisateur (sa vidéo, sa carte…)
function evtPour_(e, uid) {
  if (!e || !uid || uid === e.creeParId || !evtEstOrga_(e, uid)) return e;
  var po = (e.po && e.po[uid]) || {}, x = {}; Object.keys(e).forEach(function (k) { x[k] = e[k]; });
  EVT_PERSO_.forEach(function (k) { var v = po[k]; if (v !== undefined && v !== null && v !== '') x[k] = v; else if (EVT_SANS_REPLI_[k]) x[k] = null; });
  return x;
}
function evtS_(v, m) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, m || 120); }
function evtFic_(f, nom) { return (f && f.id) ? { id: evtS_(f.id, 80), url: evtS_(f.url, 200), name: nom || evtS_(f.name, 120) } : null; }
function evtCdSan_(d) {
  if (!d || typeof d !== 'object') return null; var C = function (v) { v = String(v || ''); return /^#[0-9a-fA-F]{6}$/.test(v) ? v : ''; }, N = function (v, a, b, df) { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : df; };
  var im = d.img || {}, lg = d.lg || {}; return { c1: C(d.c1), c2: C(d.c2), tx: C(d.tx), ac: C(d.ac), gen: evtS_(d.gen, 12), seed: N(d.seed, 0, 99999, 1), soft: !!d.soft, img: { x: N(im.x, 0, 1, .84), y: N(im.y, 0, 1, .1), w: N(im.w, .06, .9, .2), forme: evtS_(im.forme, 8) }, lg: { x: N(lg.x, 0, 1, .5), y: N(lg.y, 0, 1, .1), w: N(lg.w, .06, .9, .36), forme: evtS_(lg.forme, 8) } };
}
function evtPersoSan_(x) {
  x = x || {}; var o = {};
  if ('video' in x) o.video = evtFic_(x.video); if ('vidPoster' in x) o.vidPoster = evtFic_(x.vidPoster, 'vignette'); if ('carte' in x) o.carte = evtFic_(x.carte);
  if ('fond' in x) o.fond = evtFic_(x.fond, 'fond'); if ('photo' in x) o.photo = evtFic_(x.photo, 'photo'); if ('logo' in x) o.logo = x.logo === 'wlht' ? 'wlht' : evtFic_(x.logo, 'logo');
  if ('cd' in x) o.cd = evtCdSan_(x.cd); if ('vidRond' in x) o.vidRond = x.vidRond !== false;
  ['theme2', 'imgInv', 'ton', 'style'].forEach(function (k) { if (k in x) o[k] = evtS_(x[k], 12); });
  return o;
}
function evtOrgasSan_(l) {
  return (Array.isArray(l) ? l : []).slice(0, 12).filter(function (o) { return o && evtS_(o.nom, 80) && /^(user|contact|ext)$/.test(o.type); }).map(function (o) {
    return { k: evtS_(o.k, 40), type: o.type, uid: o.type === 'user' ? evtS_(o.uid, 60) : '', cid: o.type === 'contact' ? evtS_(o.cid, 60) : '', nom: evtS_(o.nom, 80), tel: evtS_(o.tel, 30), email: evtS_(o.email, 80) };
  });
}
// Espaces personnels : chacun ne remplace que le sien (les autres restent tels qu'enregistrés par leur titulaire)
function evtPoMerge_(prevPo, incPo, uid, orgas) {
  var r = {}, ok = {}; (orgas || []).forEach(function (o) { if (o.type === 'user' && o.uid) ok[o.uid] = 1; });
  Object.keys(prevPo || {}).forEach(function (u) { if (ok[u]) r[u] = prevPo[u]; });
  if (uid && ok[uid] && incPo && incPo[uid]) r[uid] = evtPersoSan_(incPo[uid]);
  return r;
}
// Qui a invité cette personne (identifiant de l'utilisateur)
function evtInvUid_(db, e, p) {
  if (p && p.parId) return p.parId;
  var n = p && ((p.env && p.env.invitation && p.env.invitation.par) || p.par); if (!n) return (e && e.creeParId) || '';
  var u = (db.users || []).filter(function (x) { return x.nom === n; })[0]; return u ? u.id : ((e && e.creeParId) || '');
}
function evtTok_(db, t) {
  t = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (t.length < 6) return null;
  var cs = db.contacts || [];
  for (var i = 0; i < cs.length; i++) { var l = cs[i].evenements || []; for (var j = 0; j < l.length; j++) if (l[j] && String(l[j].qr || '').toUpperCase() === t) return { c: cs[i], p: l[j], e: (db.config.evenements || []).filter(function (x) { return x.id === l[j].id; })[0] || null }; }
  return null;
}
function evtQrNew_() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', u = Utilities.getUuid().replace(/-/g, ''); for (var i = 0; i < 8; i++) s += a.charAt(parseInt(u.substr(i * 2, 2), 16) % a.length); return s; }
// Une copie de fiche envoyée par l'app ne doit pas effacer ce que le serveur a noté (scan, envoi automatique)
// v3.76 — témoignages déposés par la personne elle-même (lien personnel) : gardés si l'app envoie une copie qui ne les a pas encore
function temMergeServeur_(old, nw) {
  var ot = (old.temoignages || []).filter(function (t) { return t && t.source === 'lien'; }), sup = nw.temSuppr || [];
  if (ot.length) { nw.temoignages = Array.isArray(nw.temoignages) ? nw.temoignages : []; ot.forEach(function (t) { if (sup.indexOf(t.id) < 0 && !nw.temoignages.some(function (x) { return x && x.id === t.id; })) nw.temoignages.push(t); }); }
  var dsup = nw.temDemSuppr || [];   // v3.77 — liens supprimés depuis la fiche : ils restent désactivés
  var od = old.temDemandes || []; if (od.length) { nw.temDemandes = Array.isArray(nw.temDemandes) ? nw.temDemandes : []; od.forEach(function (d) { if (!d || dsup.indexOf(d.k) >= 0) return; var n = nw.temDemandes.filter(function (x) { return x && x.k === d.k; })[0]; if (!n) nw.temDemandes.push(d); else { if (d.recuLe && !n.recuLe) n.recuLe = d.recuLe; if (d.ouvertLe && !n.ouvertLe) n.ouvertLe = d.ouvertLe; } }); }
  if (Array.isArray(nw.temDemandes) && dsup.length) nw.temDemandes = nw.temDemandes.filter(function (x) { return x && dsup.indexOf(x.k) < 0; });
  var orl = old.temRelais || []; if (orl.length) { nw.temRelais = Array.isArray(nw.temRelais) ? nw.temRelais : []; orl.forEach(function (r) { if (!r || dsup.indexOf(r.k) >= 0) return; var n = nw.temRelais.filter(function (x) { return x && x.k === r.k; })[0]; if (!n) nw.temRelais.push(r); else { if ((r.nb || 0) > (n.nb || 0)) n.nb = r.nb; if (r.dernierLe && (!n.dernierLe || r.dernierLe > n.dernierLe)) n.dernierLe = r.dernierLe; } }); }
  if (Array.isArray(nw.temRelais) && dsup.length) nw.temRelais = nw.temRelais.filter(function (x) { return x && dsup.indexOf(x.k) < 0; });
}
// ═══ v3.87 — LETTRE D'ACCOMPAGNEMENT + CERTIFICATS (code partagé : identique dans l'application et dans le script serveur) ═══
// Le texte de la lettre est verrouillé : seuls le signataire, le destinataire, le lieu, la date et la référence varient.
// Les mentions reprennent uniquement ce qui figure sur les documents (fabricant, usine, organismes, dates, numéros lisibles).
var CERT_OLYMIDO = 'XIAMEN OLYMIDO IMPORT&EXPORT CO., LTD — 1602-A, 503, Gaolin Middle Road, Huli District, Xiamen, Fujian, Chine';
var CERT_CAT = {
  apps: [
    { id: 'p90', nom: 'THz Tera-P90', modele: 'P90', usine: 'GUANGDONG UBORUI TECHNOLOGY CO., LTD — HaiYi Road #1, LanHe Town, NanSha District, Guangzhou City, Guangdong, Chine',
      usineSrc: 'le certificat d\'essai CB Intertek du 11 septembre 2024 et le rapport d\'essai CTB du 23 mars 2023', docs: ['p90_cb', 'p90_set', 'p90_ctb'] },
    { id: 'p90p', nom: 'THz Tera-P90+', modele: 'P90+', docs: ['p90p_set'] },
    { id: 'vw', nom: 'Vitality Wand', modele: 'HF020', docs: ['vw_cb', 'vw_lvd', 'vw_cem', 'vw_set'] },
    { id: 'galaxy', nom: 'Galaxy G-One (masseur pour les yeux)', modele: 'GALAXY G-ONE', docs: ['galaxy_cem'] },
    { id: 'hbar', nom: 'H+ Bar (électrolyseur)', modele: 'YJ-2308', docs: ['hbar_cb'] },
    { id: 'a9', nom: 'A9 Smart Anion BamaAir (purificateur d\'air)', modele: 'ZMY-A9', docs: ['a9_cb', 'a9_lvd'] }
  ],
  // f : début du nom de fichier du « pack » (reconnaissance automatique au dépôt) · a : fichier allégé pour l'envoi par e-mail
  docs: {
    p90_cb: { f: 'P90_01', a: 1, t: 'Certificat d\'essai CB (IECEE) n° SG ITS-36760 — THz Tera-P90, modèle P90', o: 'Intertek Testing Services Singapore', d: '2024-09-11', n: 'IEC 60335-2-115:2021 ; IEC 60335-1:2010 + A1:2013 + A2:2016' },
    p90_set: { f: 'P90_02', t: 'Dossier de certificats P90 (10 pages) : vérifications de conformité Intertek n° 240401106GZU-VOC001 (sécurité électrique) et n° 240311126GZU-VOC001 (compatibilité électromagnétique), certificat CB, rapport d\'essai n° ZSJC2023042607, certificat d\'enregistrement KC (Corée du Sud)', o: 'Intertek ; Guangzhou Zhongyan Testing Technology ; National Radio Research Agency (Corée du Sud)', d: '', n: '' },
    p90_ctb: { f: 'P90_03', t: 'Rapport d\'essai n° CTB230313044S (131 pages) — THz Tera-P90, modèle P90', o: 'Shenzhen CTB Testing Technology Co., Ltd.', d: '2023-03-23', n: 'IEC 60335-1:2020' },
    p90p_set: { f: 'P90P_01', t: 'Dossier Tera-P90+ (3 pages) : attestation ECM n° 3N231124.XOSQ44 (procédure volontaire non notifiée, valable jusqu\'au 23 novembre 2028), déclaration de conformité FCC, certificat de brevet de modèle d\'utilité (Chine)', o: 'Ente Certificazione Macchine (Italie) ; BST Testing (Shenzhen)', d: '2023-11-24', n: 'EN 61326-1:2013 ; EN 61010-1:2010/A1:2019 ; EN IEC 61000-3-2 ; EN 61000-3-3' },
    vw_cb: { f: 'VW_01', a: 1, t: 'Certificat d\'essai CB (IECEE) n° SG ITS-36337 — Vitality Wand, modèle HF020', o: 'Intertek Testing Services Singapore', d: '2024-07-29', n: 'IEC 60335-2-23:2016 + A1:2019 ; IEC 60335-1:2010 + A1:2013 + A2:2016' },
    vw_lvd: { f: 'VW_02', a: 1, t: 'Vérification de conformité — sécurité électrique (directive basse tension 2014/35/UE)', o: 'Intertek Testing Services Shenzhen Ltd.', d: '2024-07-24', n: 'EN 60335-1 ; EN 60335-2-23 ; EN 62233' },
    vw_cem: { f: 'VW_03', a: 1, t: 'Vérification de conformité n° 240508039SZN-VOC001 — compatibilité électromagnétique', o: 'Intertek Testing Services Shenzhen Ltd.', d: '2024-07-31', n: 'EN IEC 55014-1:2021 ; EN IEC 61000-3-2 ; EN 61000-3-3 ; EN IEC 55014-2:2021' },
    vw_set: { f: 'VW_04', t: 'Dossier de certificats Vitality Wand (12 pages) : certificat CB, vérifications de conformité Intertek n° 240508039SZN-VOC001, n° 250718057SZN-VOC001 et n° 250909110SZN-VOC001 (Japon, marquage PSE), rapport d\'essai n° ZSJC2024011803', o: 'Intertek ; Guangzhou Zhongyan Testing Technology', d: '', n: '' },
    galaxy_cem: { f: 'GALAXY_01', a: 1, t: 'Vérification de conformité — compatibilité électromagnétique (2 pages) — modèle GALAXY G-ONE', o: 'Intertek Testing Services Shenzhen Ltd.', d: '2024-09-18', n: 'EN IEC 55014-1:2021 ; EN IEC 61000-3-2 ; EN 61000-3-3 ; EN IEC 55014-2:2021' },
    hbar_cb: { f: 'HBAR_01', a: 1, t: 'Certificat d\'essai CB (IECEE) — OlyLife H+ Bar, modèle YJ-2308', o: 'Intertek Testing Services Singapore', d: '2024-08-29', n: 'IEC 60335-2-108:2008 ; IEC 60335-1:2010 + A1:2013 + A2:2016' },
    a9_cb: { f: 'A9_01', a: 1, t: 'Certificat d\'essai CB (IECEE) — OlyLife A9 Smart Anion BamaAir, modèle ZMY-A9', o: 'Intertek Testing Services Singapore', d: '2024-07-24', n: 'IEC 60335-2-65:2002 + A1:2008 + A2:2015 ; IEC 60335-1:2010 + A1:2013 + A2:2016 ; IEC 62368-1:2014' },
    a9_lvd: { f: 'A9_02', a: 1, t: 'Vérification de conformité — sécurité électrique (directive basse tension 2014/35/UE) — modèle ZMY-A9', o: 'Intertek Testing Services Shenzhen Ltd.', d: '2024-07-11', n: 'EN 60335-1 ; EN 60335-2-65 ; EN 62233' }
  }
};
var CERT_QUAL = { dist: ['Distributeur indépendant OlyLife', 'Distributrice indépendante OlyLife'], client: ['Client OlyLife', 'Cliente OlyLife'], asso: ['Membre de l\'association Water Life High Tech', 'Membre de l\'association Water Life High Tech'] };
function certEsc(v) { return String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function certDateFr(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); if (!m) return String(s || '');
  var M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  return (+m[3] === 1 ? '1er' : String(+m[3])) + ' ' + M[+m[2] - 1] + ' ' + m[1];
}
function certTxt_(v, n) { return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 120); }
// Nettoie les données saisies (mêmes règles dans l'application et sur le serveur)
function certNorm(d) {
  d = d || {}; var s = d.sig || {}, de = d.dest || {};
  var apps = CERT_CAT.apps.filter(function (a) { return (d.apps || []).indexOf(a.id) >= 0; });
  var permis = {}; apps.forEach(function (a) { a.docs.forEach(function (k) { permis[k] = 1; }); });
  var docs = (d.docs || []).filter(function (k, i, t) { return permis[k] && t.indexOf(k) === i; });
  return {
    sig: { civ: s.civ === 'Mme' ? 'Mme' : s.civ === 'M' ? 'M' : '', nom: certTxt_(s.nom, 80), qual: CERT_QUAL[s.qual] ? s.qual : 'dist', ea: certTxt_(s.ea, 20).toUpperCase(),
      adresse: certTxt_(s.adresse, 140), ville: certTxt_(s.ville, 60), pays: certTxt_(s.pays, 40), tel: certTxt_(s.tel, 30), email: certTxt_(s.email, 80).toLowerCase() },
    dest: { nom: certTxt_(de.nom, 120), adresse: certTxt_(de.adresse, 160) },
    lieu: certTxt_(d.lieu, 60), date: /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || '')) ? d.date : '', ref: certTxt_(d.ref, 80),
    apps: apps.map(function (a) { return a.id; }), docs: docs
  };
}
function certObjet(d) {
  var apps = CERT_CAT.apps.filter(function (a) { return d.apps.indexOf(a.id) >= 0; }), usine = apps.some(function (a) { return !!a.usine; });
  return (apps.length > 1 ? 'Appareils' : 'Appareil') + ' OlyLife ' + apps.map(function (a) { return a.nom.replace(/\s*\(.*\)$/, ''); }).join(' / ')
    + ' – Identification du fabricant' + (usine ? ' et du site de production' : '') + ' – Transmission des certificats';
}
// Renvoie le HTML complet (A4) de la lettre — sert à l'aperçu dans l'application et au PDF fabriqué par le serveur
function certLettre(d) {
  d = certNorm(d);
  var s = d.sig, fem = s.civ === 'Mme', q = CERT_QUAL[s.qual][fem ? 1 : 0], ql = q.charAt(0).toLowerCase() + q.slice(1);
  var apps = CERT_CAT.apps.filter(function (a) { return d.apps.indexOf(a.id) >= 0; }), allege = false;
  var P = function (t, st) { return '<p style="margin:0 0 9px;text-align:justify;' + (st || '') + '">' + t + '</p>'; };
  var nomS = certEsc(s.nom || '……………………………');
  var h = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + certEsc('Lettre d\'accompagnement — ' + certObjet(d)) + '</title></head>'
    + '<body style="font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.42;color:#111;margin:0">'
    + '<div style="max-width:720px;margin:0 auto;padding:6px 4px">';
  // En-tête : expéditeur (le signataire)
  h += '<div style="font-size:13.5pt;font-weight:bold">' + nomS + '</div>'
    + '<div>' + certEsc(q) + (s.ea ? ' – ID membre ' + certEsc(s.ea) : '') + '</div>'
    + (s.adresse ? '<div>' + certEsc(s.adresse) + '</div>' : '')
    + ((s.ville || s.pays) ? '<div>' + certEsc([s.ville, s.pays].filter(Boolean).join(', ')) + '</div>' : '')
    + ((s.tel || s.email) ? '<div>' + [s.tel ? 'Tél. : ' + certEsc(s.tel) : '', s.email ? 'E-mail : ' + certEsc(s.email) : ''].filter(Boolean).join(' &nbsp;·&nbsp; ') + '</div>' : '');
  // Destinataire, lieu et date
  h += '<table style="width:100%;border-collapse:collapse;margin:20px 0 16px"><tr><td style="width:42%"></td><td style="text-align:left">'
    + '<div>À l\'attention de : <b>' + certEsc(d.dest.nom || '……………………………………') + '</b></div>'
    + (d.dest.adresse ? '<div>' + certEsc(d.dest.adresse) + '</div>' : '')
    + '<div style="margin-top:8px">' + certEsc(d.lieu || '……………') + ', le ' + certEsc(d.date ? certDateFr(d.date) : '…… / …… / 20……') + '</div></td></tr></table>';
  h += P('<b>Objet : ' + certEsc(certObjet(d)) + '</b>', 'text-align:left') + (d.ref ? P('Réf. : ' + certEsc(d.ref), 'text-align:left') : '');
  h += P('Madame, Monsieur,', 'margin-top:12px');
  h += P('Je soussigné' + (fem ? 'e' : '') + ' ' + nomS + ', ' + certEsc(ql) + (s.ea ? ' (ID membre ' + certEsc(s.ea) + ')' : '')
    + (s.ville ? ', établi' + (fem ? 'e' : '') + ' à ' + certEsc(s.ville) + (s.pays ? ' (' + certEsc(s.pays) + ')' : '') : '')
    + ', vous transmets ci-joint les certificats relatifs ' + (apps.length > 1 ? 'aux appareils OlyLife désignés ci-dessous' : 'à l\'appareil OlyLife désigné ci-dessous')
    + ' et vous communique les informations d\'identification qui y figurent.');
  apps.forEach(function (a) {
    var ds = a.docs.filter(function (k) { return d.docs.indexOf(k) >= 0; });
    var L = function (l, v) { return '<tr><td style="vertical-align:top;padding:3px 8px 3px 0;width:31%;color:#444">' + l + '</td><td style="vertical-align:top;padding:3px 0">' + v + '</td></tr>'; };
    h += '<div style="border:1px solid #bbb;border-left:4px solid #1B6B3A;padding:8px 12px;margin:10px 0 12px;page-break-inside:avoid">'
      + '<div style="font-weight:bold;font-size:11.5pt;margin-bottom:4px">' + certEsc(a.nom) + ' — modèle ' + certEsc(a.modele) + '</div>'
      + '<table style="width:100%;border-collapse:collapse;font-size:10pt">'
      + L('Fabricant (titulaire des certificats)', certEsc(CERT_OLYMIDO))
      + L('Site de production', a.usine ? '<b>' + certEsc(a.usine) + '</b><br><i>Source : ' + certEsc(a.usineSrc) + ', sur lesquels il figure en clair.</i>'
        : 'Non mentionné sur les copies dont je dispose. Je peux en faire la demande auprès de la société OlyLife.')
      + L('Documents joints', ds.length ? '<ul style="margin:0;padding-left:16px">' + ds.map(function (k) {
          var x = CERT_CAT.docs[k]; if (x.a) allege = true;
          return '<li style="margin:0 0 3px">' + certEsc(x.t) + ' — ' + certEsc(x.o) + (x.d ? ', ' + certEsc(certDateFr(x.d)) : '') + (x.n ? '<br><span style="color:#555">Normes : ' + certEsc(x.n) + '</span>' : '') + '</li>';
        }).join('') + '</ul>' : 'aucun document joint pour cet appareil')
      + '</table></div>';
  });
  h += P('Les certificats joints sont les documents que la société OlyLife met à la disposition de ses distributeurs ; je les transmets tels que reçus, sans aucune modification de leur contenu'
    + (allege ? ' (certains fichiers ont seulement été allégés pour permettre leur envoi par e-mail)' : '') + '. Certaines mentions (références, coordonnées du titulaire ou du site de production) y ont été masquées par la société elle-même avant diffusion.');
  h += P('La présente lettre est une déclaration établie sous ma seule responsabilité. Elle ne se substitue pas aux certificats originaux et n\'engage ni la société OlyLife ni les organismes qui ont délivré ces documents. Si votre procédure requiert des exemplaires complets non masqués, je vous remercie de me l\'indiquer : j\'en ferai la demande auprès de la société OlyLife.');
  h += P('Je reste à votre disposition pour tout complément d\'information.');
  h += P('Veuillez agréer, Madame, Monsieur, l\'expression de mes salutations distinguées.');
  h += '<table style="width:100%;border-collapse:collapse;margin-top:16px;page-break-inside:avoid"><tr><td style="width:50%"></td><td>'
    + '<div style="font-weight:bold">' + nomS + '</div><div>' + certEsc(q) + (s.ea ? ' – ID ' + certEsc(s.ea) : '') + '</div>'
    + '<div style="margin-top:10px;color:#555">Signature :</div><div style="height:58px"></div></td></tr></table>';
  h += '<div style="margin-top:14px;border-top:1px solid #ccc;padding-top:6px;font-size:8pt;color:#666">Lettre établie avec l\'outil de gestion de l\'association Water Life High Tech (association loi 1901 – RNA W751266386), indépendante de la société OlyLife.</div>';
  return h + '</div></body></html>';
}
// Message de l'e-mail d'envoi (texte verrouillé lui aussi)
function certMailHtml(d) {
  d = certNorm(d); var s = d.sig, fem = s.civ === 'Mme', q = CERT_QUAL[s.qual][fem ? 1 : 0];
  var apps = CERT_CAT.apps.filter(function (a) { return d.apps.indexOf(a.id) >= 0; });
  var P = function (t) { return '<p style="margin:0 0 12px">' + t + '</p>'; };
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#111;max-width:600px">'
    + P('Madame, Monsieur,')
    + P('Veuillez trouver ci-joint :')
    + '<ol style="margin:0 0 12px;padding-left:22px"><li>ma lettre d\'accompagnement, qui indique le nom et l\'adresse du fabricant' + (apps.some(function (a) { return a.usine; }) ? ' ainsi que ceux du site de production' : '') + ' ;</li>'
    + '<li>' + (d.docs.length > 1 ? 'les ' + d.docs.length + ' documents de certification' : 'le document de certification') + ' ' + (apps.length > 1 ? 'des appareils' : 'de l\'appareil') + ' OlyLife ' + certEsc(apps.map(function (a) { return a.nom.replace(/\s*\(.*\)$/, ''); }).join(', ')) + ', tels que la société OlyLife les fournit, sans modification de leur contenu.</li></ol>'
    + P('Sur certains de ces documents, des mentions apparaissent masquées ; ma lettre a pour objet de vous communiquer les informations correspondantes. Si votre procédure requiert des exemplaires non masqués, je vous remercie de me l\'indiquer : j\'en ferai la demande auprès de la société OlyLife.')
    + P('Je reste à votre disposition pour tout complément.')
    + P('Veuillez agréer, Madame, Monsieur, l\'expression de mes salutations distinguées.')
    + P('<b>' + certEsc(s.nom) + '</b><br>' + certEsc(q) + (s.ea ? ' – ID ' + certEsc(s.ea) : '') + (s.ville ? '<br>' + certEsc([s.ville, s.pays].filter(Boolean).join(', ')) : '') + (s.tel ? '<br>' + certEsc(s.tel) : '') + (s.email ? '<br>' + certEsc(s.email) : ''))
    + '<div style="font-size:11px;color:#888;border-top:1px solid #ddd;padding-top:8px;margin-top:16px">Envoyé pour le compte de ' + certEsc(s.nom) + ' depuis l\'outil de gestion de l\'association Water Life High Tech. Pour lui écrire, répondez simplement à cet e-mail.</div></div>';
}
// Liste des certificats déposés (l'identifiant Drive n'est transmis qu'aux administrateurs)
function certPublic_(db, user) {
  var o = {}, s = (db.config && db.config.certificats) || {};
  Object.keys(s).forEach(function (k) {
    if (!CERT_CAT.docs[k] || !s[k] || !s[k].fid) return;
    o[k] = { t: s[k].taille || 0, le: String(s[k].le || '').slice(0, 10), nom: s[k].nom || '' };
    if (user && user.role === 'admin') o[k].fid = s[k].fid;
  });
  return o;
}
var TEM_APPS_ = ['Tera-P90+', 'Tera-P90', 'Vitality Wand', 'Galaxy G1-MAX', 'Galaxy G-One', 'Shaken Massager', 'Frost Age', 'Revitaluxe', 'Bama Air', 'SkyLine', 'SpringWater'];
function temCle_() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', u = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''), s = ''; for (var i = 0; i < 16; i++) s += a.charAt(parseInt(u.substr(i * 2, 2), 16) % a.length); return s; }
function temRelais_(db, k) {
  k = String(k || '').replace(/[^A-Za-z0-9]/g, ''); if (k.length < 10) return null;
  for (var i = 0; i < (db.contacts || []).length; i++) { var c = db.contacts[i], r = (c.temRelais || []).filter(function (x) { return x && x.k === k && !x.off; })[0]; if (r) return { c: c, r: r }; }
  return null;
}
function temDemande_(db, k) {
  k = String(k || '').replace(/[^A-Za-z0-9]/g, ''); if (k.length < 10) return null;
  for (var i = 0; i < (db.contacts || []).length; i++) { var c = db.contacts[i], d = (c.temDemandes || []).filter(function (x) { return x && x.k === k; })[0]; if (d) return { c: c, d: d }; }
  return null;
}
function evtMergeServeur_(old, nw) {
  var ol = old.evenements || []; if (!ol.length || !Array.isArray(nw.evenements)) return;
  nw.evenements.forEach(function (p) {
    if (!p) return; var o = ol.filter(function (x) { return x && x.id === p.id; })[0]; if (!o) return;
    if (o.scanLe && !p.scanLe && (p.statut === 'invite' || p.statut === 'inscrit')) { p.statut = 'present'; p.scanLe = o.scanLe; p.scanPar = o.scanPar; }
    if (o.qr && !p.qr) p.qr = o.qr;
    if (o.env) { p.env = p.env || {}; for (var k in o.env) if (!p.env[k]) p.env[k] = o.env[k]; }
    if (o.accomp && o.accomp.length) { p.accomp = p.accomp || []; o.accomp.forEach(function (a) { var pa = p.accomp.filter(function (x) { return x.id === a.id; })[0]; if (!pa) p.accomp.push(a); else if (a.statut === 'ajoute' && pa.statut === 'demande') { pa.statut = 'ajoute'; pa.cid = a.cid; } }); }
    if (o.ouvertLe && !p.ouvertLe) p.ouvertLe = o.ouvertLe;   // v3.73 — billet ouvert par l'invité
    if (o.accompDe && !p.accompDe) p.accompDe = o.accompDe;   // v3.72 — demandes d'accompagnant reçues par le serveur
    if (o.parId && !p.parId) p.parId = o.parId;               // v3.89 — organisateur qui a invité (ne se perd pas)
  });
}
function evtFin_(e) {
  if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''))) return 0;
  var h = /^\d{1,2}:\d{2}$/.test(String(e.heure || '')) ? e.heure : '12:00', hm = h.split(':');
  var d = new Date(Number(e.date.slice(0, 4)), Number(e.date.slice(5, 7)) - 1, Number(e.date.slice(8, 10)), Number(hm[0]), Number(hm[1]));
  return d.getTime() + (parseInt(e.duree, 10) || 120) * 60000;
}
// Envoie le merci (avec le lien découverte personnel) aux présents qui ont un e-mail, à la fin de l'événement
function evtMerciAuto_(db, seulId) {
  var res = { n: 0, sansEmail: 0, quota: false }, reste = 0, now = Date.now();
  try { reste = MailApp.getRemainingDailyQuota(); } catch (q) { return res; }
  (db.config.evenements || []).forEach(function (e) {
    if (!e || e.annule || e.merciAuto === false) return;
    if (seulId) { if (e.id !== seulId) return; }
    else { var fin = evtFin_(e); if (!fin || now < fin || now - fin > 3 * 86400000) return; }
    (db.contacts || []).forEach(function (c) {
      var p = (c.evenements || []).filter(function (x) { return x && x.id === e.id; })[0];
      if (!p || p.statut !== 'present') return; p.env = p.env || {}; if (p.env.merci) return;
      var em = String(c.email || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { res.sansEmail++; return; }
      if (reste - res.n <= 15) { res.quota = true; return; }
      var inv = null; [(p.env.invitation && p.env.invitation.par), p.par, e.creePar].forEach(function (n) { if (inv || !n) return; if (n === ADMIN_NOM) { inv = rootUser_(db); return; } inv = (db.users || []).filter(function (u) { return u.nom === n && u.actif !== false && !u.pending; })[0] || null; });
      inv = inv || rootUser_(db); if (!inv) return;
      if (!p.qr) p.qr = evtQrNew_();
      var lien = APP_PUBLIC_URL + 'decouverte.html?r=' + pubTokenOf_(db, inv) + '&t=' + p.qr;
      var tu = p.ton === 'tu' || (p.ton !== 'vous' && (e.ton === 'tu' || (!e.ton && c.registre && c.registre !== 'pro')));
      var V = function (a, b) { return tu ? b : a; }, pr = String(c.prenom || '').split(/[\s,]+/)[0];
      if (pr && pr === pr.toUpperCase()) pr = pr.charAt(0) + pr.slice(1).toLowerCase();
      var TH = { vert: ['#0F3B22', '#E8F3EC'], dore: ['#7A5A1E', '#FBF3E2'], nuit: ['#141B2D', '#EEF1F8'], aube: ['#B5651D', '#FBEFE6'] }[evtPour_(e, inv.id).theme2 || 'vert'] || ['#0F3B22', '#E8F3EC'];
      var corps = '<p>Bonjour ' + h_(pr) + ' 🙏</p><p>Merci d\'être venu(e) ! J\'espère que ce moment ' + V('vous a plu', 't\'a plu') + '.</p>'
        + '<p>' + V('Pour aller plus loin, j\'ai préparé pour vous une page personnelle : choisissez ce qui vous intéresse, je vous envoie les informations qui vous correspondent.', 'Pour aller plus loin, je t\'ai préparé une page personnelle : choisis ce qui t\'intéresse, je t\'envoie les informations qui te correspondent.') + '</p>'
        + '<p style="text-align:center;margin:22px 0"><a href="' + lien + '" style="background:' + TH[0] + ';color:#fff;text-decoration:none;padding:13px 22px;border-radius:12px;font-weight:bold;display:inline-block">🌱 ' + V('Recevoir mes informations', 'Recevoir mes informations') + '</a></p>'
        + '<p>' + V('Une question ? Répondez simplement à cet e-mail.', 'Une question ? Réponds simplement à cet e-mail.') + '</p>';
      var sgM = sigMail_(db, inv); corps += sgM.html || ('<p>' + h_(inv.nom) + (inv.tel ? ' · ' + h_(inv.tel) : '') + '</p>');   // v3.93 — signature de l'invitant
      var html = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + TH[1] + '"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;border-top:6px solid ' + TH[0] + '"><tr><td style="padding:22px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222">' + corps + '</td></tr></table></td></tr></table>';
      try {
        MailApp.sendEmail({ to: em, replyTo: userMail_(inv) || MON_EMAIL, name: inv.nom + ' — Water Life High Tech', subject: 'Merci d\'être venu(e) 🙏', htmlBody: html, inlineImages: sgM.inline,
          body: 'Bonjour ' + pr + ',\n\nMerci d\'être venu(e) ! ' + V('Votre page personnelle : ', 'Ta page personnelle : ') + lien + '\n\n' + inv.nom });
      } catch (se) { Logger.log('merci auto : ' + se); return; }
      p.env.merci = { le: now_(), par: 'envoi automatique', canal: 'mail' };
      c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_m' + res.n, ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '🙏 Remerciement « ' + e.nom + ' » envoyé automatiquement par e-mail, avec le lien découverte personnel' });
      res.n++;
    });
  });
  if (res.n) saveDB_(db);
  return res;
}
// ═══ v3.68 — INVITATIONS AUX PRÉSENTATIONS : le jour où un rappel est à envoyer (J-3, veille, jour J, lendemain),
//     l'organisateur et les gestionnaires des invités sont prévenus (notification sur le téléphone, e-mail à défaut).
//     Les messages eux-mêmes partent depuis le CRM, un toucher par personne. ═══
var EVT_SEQ_SRV = [
  { k: 'confirm', off: -3, l: 'rappel J-3 (confirmation)', st: ['invite'] },
  { k: 'veille', off: -1, l: 'rappel de la veille', st: ['invite', 'inscrit'] },
  { k: 'jourj', off: 0, l: 'rappel du jour J', st: ['invite', 'inscrit'] },
  { k: 'merci', off: 1, l: 'message du lendemain (merci / rattrapage)', st: ['present', 'absent'] }
];
function evtRappels_(db, heureNow, today, props) {
  if (heureNow < 8 || heureNow > 20) return;
  var t0 = new Date(today + 'T12:00:00').getTime();
  (db.config.evenements || []).forEach(function (e) {
    if (!e || e.clos || e.annule || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''))) return;
    var diff = Math.round((t0 - new Date(e.date + 'T12:00:00').getTime()) / 86400000);
    var step = EVT_SEQ_SRV.filter(function (s) { return s.off === diff; })[0]; if (!step) return;
    var key = 'evt_rap_' + e.id + '_' + step.k; if (props.getProperty(key)) return;
    var noms = {}, n = 0;
    (db.contacts || []).forEach(function (c) {
      var p = (c.evenements || []).filter(function (x) { return x && x.id === e.id; })[0];
      if (!p || step.st.indexOf(p.statut) < 0) return;
      var env = p.env || {};
      if (step.k === 'merci' ? (env.merci || env.absent) : env[step.k]) return;
      if (step.k !== 'merci' && env.invitation && String(env.invitation.le || '').slice(0, 10) >= today) return;   // invité aujourd'hui même : pas de rappel en plus
      n++; suivis_(c).forEach(function (s) { noms[s] = 1; });
    });
    props.setProperty(key, today);
    if (!n) return;
    if (e.creePar) noms[e.creePar] = 1;
    var dest = usersByNoms_(db, Object.keys(noms)); if (!dest.length) dest = [{ id: 'root' }];
    var titre = '📨 ' + n + ' message' + (n > 1 ? 's' : '') + ' à envoyer — ' + e.nom, corps = 'Aujourd\'hui : ' + step.l + '. Ouvrez Invitations & événements, un toucher par personne.';
    var url = 'https://crm.team-waterlifehightech.com/?inv=' + encodeURIComponent(e.id);
    if (pushSend_(db, dest, titre, corps, url)) return;
    var mails = {}; dest.forEach(function (u) { var m = u.id === 'root' ? MON_EMAIL : (u.email || u.digestEmail || ''); if (!m && u.id) { var fu = (db.users || []).filter(function (x) { return x.id === u.id; })[0]; m = fu ? (fu.email || fu.digestEmail || '') : ''; } if (m) mails[String(m).toLowerCase()] = 1; });
    if (Object.keys(mails).length) try { MailApp.sendEmail({ to: Object.keys(mails).join(','), subject: titre, htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6"><p><b>' + h_(e.nom) + '</b> — ' + h_(e.date.slice(8, 10) + '/' + e.date.slice(5, 7)) + (e.heure ? ' à ' + h_(e.heure) : '') + '</p><p>' + h_(corps) + '</p><p><a href="' + url + '" style="background:#0F3B22;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none">Ouvrir les invitations</a></p></div>', name: 'CRM OlyLife — WLHT' }); } catch (me) { Logger.log('mail rappel événement : ' + me); }
  });
}
// ═══ v3.34 — Notification push quotidienne des URGENCES (une par jour et par personne, à l'heure de son résumé ou 8 h) ═══
function annonceActive_(db) { var a = db.config.annonce; if (!a || !a.le) return null; return (Date.now() - new Date(a.le).getTime()) < 7 * 86400000 ? a : null; }
function urgencesDe_(db, u) {
  var mes = contactsDe_(db, u), n = { rappels: 0, tracking: 0, sansSuivi: 0, factures: 0, offres: 0 };
  db.contacts.forEach(function (c) { if (rappelPour_(c, u) && diffDays(c.rappel.date) <= 0) n.rappels++; });
  mes.forEach(function (c) {
    var a = c.actions || {};
    if (c.tracking && /\d{5}/.test(String(c.tracking)) && !(a.trackingEnvoye && a.trackingEnvoye.done)) n.tracking++;
    if (c.numCommande && !c.tracking && c.dateCommande && !(a.logistique && a.logistique.done) && diffDays(c.dateCommande) <= -SEUIL_LOGISTIQUE) n.sansSuivi++;
    (c.factures || []).forEach(function (f) { if (!f.envoyeLe) n.factures++; });
    (c.offres || []).forEach(function (o) { if (o.statut === 'acceptee' && !(c.numCommande && c.dateCommande && String(c.dateCommande) >= String(o.le).slice(0, 10))) n.offres++; });
  });
  n.total = n.rappels + n.tracking + n.sansSuivi + n.factures + n.offres;
  return n;
}
function pushUrgences_(db, heureNow, today, props) {
  if (!pushKey_() || !pushAppId_(db)) return;
  var rd = {}; try { rd = JSON.parse(props.getProperty('root_digest') || '{}'); } catch (e) {}
  var dest = [{ id: 'root', nom: ADMIN_NOM, role: 'admin', tags: [], digestHeure: rd.heure || '07:00' }];
  (db.users || []).forEach(function (u) { if (u.actif !== false && !u.pending && u.push !== false && u.role !== 'referent') dest.push(u); });
  dest.forEach(function (u) {
    var h = parseInt(String(u.digestHeure || '08:00').split(':')[0], 10); if (isNaN(h)) h = 8;
    if (h !== heureNow) return;
    var key = 'pushurg_sent_' + u.id; if (props.getProperty(key) === today) return;
    var n = urgencesDe_(db, u);
    if (n.total) {
      var parts = [];
      if (n.rappels) parts.push(n.rappels + ' rappel' + (n.rappels > 1 ? 's' : ''));
      if (n.offres) parts.push(n.offres + ' offre' + (n.offres > 1 ? 's' : '') + ' acceptée' + (n.offres > 1 ? 's' : '') + ' à commander');
      if (n.tracking) parts.push(n.tracking + ' suivi' + (n.tracking > 1 ? 's' : '') + ' de colis à envoyer');
      if (n.sansSuivi) parts.push(n.sansSuivi + ' commande' + (n.sansSuivi > 1 ? 's' : '') + ' sans suivi');
      if (n.factures) parts.push(n.factures + ' facture' + (n.factures > 1 ? 's' : '') + ' à envoyer');
      pushSend_(db, [u], '🔴 ' + n.total + ' action' + (n.total > 1 ? 's' : '') + ' à faire aujourd\'hui', parts.join(' · '), 'https://crm.team-waterlifehightech.com/?go=actions');
    }
    props.setProperty(key, today);
  });
}
// ▶ Test : envoie tout de suite au super-admin sa notification d'urgences
function testerPushUrgences() { var db = getDB_(); var n = urgencesDe_(db, { id: 'root', nom: ADMIN_NOM, role: 'admin', tags: [] }); Logger.log(JSON.stringify(n)); Logger.log(pushSend_(db, [{ id: 'root' }], '🔴 ' + n.total + ' action(s) à faire aujourd\'hui', 'Test — rappels : ' + n.rappels + ' · suivis : ' + n.tracking + ' · factures : ' + n.factures, 'https://crm.team-waterlifehightech.com/?go=actions')); }
// ▶ Test : envoie immédiatement votre résumé admin à MON_EMAIL
function testerDigestAdmin() {
  var db = getDB_();
  var d = construireDigest_(db, { id: 'root', nom: ADMIN_NOM, role: 'admin', tags: [] });
  if (!d) { Logger.log('Rien à envoyer aujourd\'hui'); return; }
  MailApp.sendEmail({ to: MON_EMAIL, subject: '[TEST] ' + d.sujet, htmlBody: d.html, name: 'CRM OlyLife — WLHT' });
  Logger.log('Test envoyé à ' + MON_EMAIL);
}

// ═══════════════════════════════════════════════════════════════════
// v3 — SAUVEGARDE JOURNALIÈRE SUR DRIVE (dossier « CRM OlyLife — Sauvegardes »)
// ═══════════════════════════════════════════════════════════════════
var BACKUP_FOLDER = 'CRM OlyLife — Sauvegardes';
var BACKUP_KEEP   = 60;   // nombre de sauvegardes conservées (1 par jour)

function dossierSauvegardes_() {
  var it = DriveApp.getFoldersByName(BACKUP_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(BACKUP_FOLDER);
}
function sauvegardeQuotidienne() {
  var db = getDB_();
  var folder = dossierSauvegardes_();
  var nom = 'CRM_OlyLife_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd_HHmm') + '.json';
  folder.createFile(nom, JSON.stringify(db), 'application/json');
  // rotation : on garde les BACKUP_KEEP plus récentes
  var files = [], it = folder.getFiles();
  while (it.hasNext()) { var f = it.next(); if (f.getName().indexOf('CRM_OlyLife_') === 0) files.push(f); }
  files.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  files.slice(BACKUP_KEEP).forEach(function (f) { f.setTrashed(true); });
  Logger.log('Sauvegarde créée : ' + nom + ' (' + db.contacts.length + ' contacts, ' + db.users.length + ' accès) — ' + Math.min(files.length, BACKUP_KEEP) + ' conservée(s)');
}
// ▶ Restaurer une sauvegarde Drive : indiquer le nom exact du fichier
function restaurerSauvegarde(nomFichier) {
  if (!nomFichier) throw new Error('Indiquez le nom du fichier, ex : restaurerSauvegarde("CRM_OlyLife_2026-10-06_0300.json")');
  var it = dossierSauvegardes_().getFilesByName(nomFichier);
  if (!it.hasNext()) throw new Error('Fichier introuvable : ' + nomFichier);
  var db = JSON.parse(it.next().getBlob().getDataAsString());
  sauvegardeQuotidienne();   // sécurité : on sauvegarde l'état actuel avant d'écraser
  saveDB_(db);
  Logger.log('Base restaurée depuis ' + nomFichier + ' : ' + db.contacts.length + ' contacts');
}

// ═══════════════════════════════════════════════════════════════════
// ▶ À EXÉCUTER UNE FOIS : installe les 3 déclencheurs automatiques
//   • envoyerDigests        — toutes les heures (résumé à l'heure choisie par chacun)
//   • sauvegardeQuotidienne — chaque nuit vers 3h
//   • envoyerEmailMatinal   — 7h (ancien email de rappels, conservé)
// ═══════════════════════════════════════════════════════════════════
function installerDeclencheurs() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['envoyerDigests', 'sauvegardeQuotidienne', 'envoyerEmailMatinal', 'syncCalendly', 'rappelsAvances'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('envoyerDigests').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('sauvegardeQuotidienne').timeBased().atHour(3).everyDays(1).inTimezone(FUSEAU).create();
  ScriptApp.newTrigger('envoyerEmailMatinal').timeBased().atHour(7).everyDays(1).inTimezone(FUSEAU).create();
  ScriptApp.newTrigger('rappelsAvances').timeBased().atHour(8).everyDays(1).inTimezone(FUSEAU).create();
  if (PropertiesService.getScriptProperties().getProperty('CALENDLY_TOKEN')) ScriptApp.newTrigger('syncCalendly').timeBased().everyHours(1).create();
  sauvegardeQuotidienne();
  Logger.log('Déclencheurs installés : digests (chaque heure), sauvegarde (3h), email matinal (7h), rappels d\'avances (8h)' + (PropertiesService.getScriptProperties().getProperty('CALENDLY_TOKEN') ? ', synchro Calendly (chaque heure)' : ' — synchro Calendly NON installée (jeton CALENDLY_TOKEN absent)') + '. Première sauvegarde créée.');
}

// ═══════════════════════════════════════════════════════════════════
// v3.2 — CALENDLY : les réservations remontent dans le CRM
// ─────────────────────────────────────────────────────────────────
// ▶ Réglage (une seule fois) :
//   1. Calendly → Intégrations & applications → API et webhooks →
//      « Obtenir un jeton » (Personal Access Token) → copier.
//   2. Ici : Paramètres du projet (⚙️) → Propriétés du script →
//      Ajouter : CALENDLY_TOKEN = (le jeton collé).
//   3. Exécuter → installerDeclencheurs (ajoute la synchro toutes les heures).
// Fonctionnement :
//   • Chaque lien de RDV envoyé depuis le CRM porte l'identifiant de la
//     fiche (utm_content) → la réservation est rattachée au bon contact.
//   • Sinon, rapprochement par email puis par téléphone.
//   • Réservation inconnue → nouvelle fiche « En cours » créée (source Calendly).
//   • Annulation → notée dans le journal de la fiche.
// ═══════════════════════════════════════════════════════════════════
function calendlyToken_() { return PropertiesService.getScriptProperties().getProperty('CALENDLY_TOKEN') || ''; }
function calendlyGet_(url) {
  var tok = calendlyToken_();
  if (!tok) return null;
  var r = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) { Logger.log('Calendly ' + r.getResponseCode() + ' ' + url + ' → ' + r.getContentText().slice(0, 300)); return null; }
  return JSON.parse(r.getContentText());
}
function calLieu_(loc) {
  if (!loc) return { lieu: '', join: '' };
  var k = loc.type || loc.kind || '';
  var lib = { zoom: 'Zoom', zoom_conference: 'Zoom', google_conference: 'Google Meet', outbound_call: 'Appel téléphonique', inbound_call: 'Appel téléphonique', physical: 'Sur place', ask_invitee: '', custom: '' };
  var txt = (lib[k] !== undefined ? lib[k] : k) + (loc.location ? (lib[k] ? ' — ' : '') + loc.location : '');
  return { lieu: txt.trim(), join: loc.join_url || '' };
}
function calendlyEventDetail_(uri) {
  if (!uri) return null;
  var d = calendlyGet_(uri);
  if (!d || !d.resource) return null;
  var e = d.resource, L = calLieu_(e.location);
  return { start: e.start_time, end: e.end_time, nom: e.name, lieu: L.lieu, joinUrl: L.join, host: ((e.event_memberships || [])[0] || {}).user_name || '', statut: e.status === 'canceled' ? 'canceled' : 'active' };
}
function frQuand_(iso) {
  var d = new Date(iso);
  var j = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][parseInt(Utilities.formatDate(d, FUSEAU, 'u'), 10) % 7];
  return j + ' ' + Utilities.formatDate(d, FUSEAU, "dd/MM 'à' HH:mm");
}
function telDigits_(t) { return String(t || '').replace(/\D/g, '').slice(-9); }
function norm_(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }   // v3.16
function syncCalendly() {
  if (!calendlyToken_()) return { ok: false, error: 'calendly_token' };
  var me = calendlyGet_('https://api.calendly.com/users/me');
  if (!me || !me.resource) return { ok: false, error: 'jeton Calendly refusé' };
  var props = PropertiesService.getScriptProperties();
  var since = new Date(Date.now() - 3 * 864e5).toISOString();
  // tous les RDV de l'organisation (si droits admin Calendly), sinon ceux de l'utilisateur
  var base = 'https://api.calendly.com/scheduled_events?count=100&sort=start_time:asc&min_start_time=' + encodeURIComponent(since);
  var url = base + '&organization=' + encodeURIComponent(me.resource.current_organization);
  var page = calendlyGet_(url);
  if (!page) { url = base + '&user=' + encodeURIComponent(me.resource.uri); page = calendlyGet_(url); }
  if (!page) return { ok: false, error: 'lecture des RDV impossible' };
  var events = [];
  while (page) {
    events = events.concat(page.collection || []);
    var nx = page.pagination && page.pagination.next_page;
    page = nx ? calendlyGet_(nx) : null;
  }
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (le) { return { ok: false, error: 'busy' }; }
  var stats = { ok: true, added: 0, created: 0, canceled: 0, updated: 0 };
  try {
    var db = getDB_();
    events.forEach(function (ev) {
      var invs = calendlyGet_(ev.uri + '/invitees?count=50');
      if (!invs) return;
      var L = calLieu_(ev.location);
      var host = ((ev.event_memberships || [])[0] || {}).user_name || '';
      (invs.collection || []).forEach(function (inv) {
        var cid = (inv.tracking && inv.tracking.utm_content) || '';
        var email = String(inv.email || '').toLowerCase();
        var tel = inv.text_reminder_number || '';
        (inv.questions_and_answers || []).forEach(function (qa) { if (!tel && /t[ée]l|mobile|phone|portable/i.test(qa.question || '')) tel = qa.answer || ''; });
        var c = null, i;
        for (i = 0; i < db.contacts.length && !c; i++) if (cid && db.contacts[i].id === cid) c = db.contacts[i];
        for (i = 0; i < db.contacts.length && !c; i++) if (email && String(db.contacts[i].email || '').toLowerCase() === email) c = db.contacts[i];
        for (i = 0; i < db.contacts.length && !c; i++) if (telDigits_(tel).length >= 8 && telDigits_(db.contacts[i].tel) === telDigits_(tel)) c = db.contacts[i];
        var annule = inv.status === 'canceled' || ev.status === 'canceled';
        var nowIso = new Date().toISOString();
        var quand = frQuand_(ev.start_time);
        if (!c) {
          if (annule) return;
          var parts = String(inv.name || '').trim().split(/\s+/);
          var ln = inv.last_name || (parts.length > 1 ? parts.slice(1).join(' ') : parts[0] || 'CALENDLY');
          var fn = inv.first_name || (parts.length > 1 ? parts[0] : '');
          var notes = (inv.questions_and_answers || []).map(function (qa) { return qa.question + ' : ' + qa.answer; }).join('\n');
          c = { id: 'c_cal_' + Date.now() + '_' + Math.floor(Math.random() * 1e5), nom: String(ln).toUpperCase(), prenom: fn, tel: tel, email: inv.email || '',
                pays: '', ville: '', etape: 'Prospect', qualification: 'Chaud', statut: 'encours', refere: 'Calendly', ctags: [], suivis: host ? [host.trim()] : [], suiviPar: host ? host.trim() : '',
                createdAt: nowIso.slice(0, 10), createdBy: 'Calendly', actions: {}, produits: [], notes: notes, journal: [], rdvs: [] };
          c.journal.push({ id: 'j_' + Date.now(), ts: nowIso, auteur: 'Calendly', role: '', type: 'systeme', texte: 'Contact créé automatiquement par une réservation Calendly' });
          db.contacts.unshift(c); stats.created++;
        }
        c.rdvs = c.rdvs || []; c.journal = c.journal || [];
        var r = null;
        for (i = 0; i < c.rdvs.length; i++) if (c.rdvs[i].uri === ev.uri) r = c.rdvs[i];
        if (!r) {
          if (annule) return;
          r = { uri: ev.uri, invitee: inv.uri, source: 'calendly' };
          c.rdvs.push(r); stats.added++;
          try { pushSend_(db, usersByNoms_(db, (host ? [host.trim()] : []).concat(suivis_(c))).concat([{ id: 'root' }]), '📅 RDV réservé', ((c.prenom || '') + ' ' + (c.nom || '')).trim() + ' — ' + ev.name + ' — ' + quand, ''); } catch (pe) {}   // v3.20
          c.journal.push({ id: 'j_' + Date.now() + '_' + Math.floor(Math.random() * 1e4), ts: nowIso, auteur: 'Calendly', role: '', type: 'rdv', texte: 'RDV réservé : ' + ev.name + ' — ' + quand + (host ? ' avec ' + host.trim() : '') });
          if (!c.statut || c.statut === 'afaire') { c.journal.push({ id: 'j_' + Date.now() + '_s', ts: nowIso, auteur: 'Calendly', role: '', type: 'statut', texte: 'Statut : À contacter → En cours (RDV pris)' }); c.statut = 'encours'; }
          c.lastActivity = nowIso;
          sioAuto_(db, c, 'Calendly', 'RDV Calendly réservé');              // v3.16 — tag oly_encours (newsletter Zoom)
        }
        var avant = r.statut;
        r.start = ev.start_time; r.end = ev.end_time; r.nom = ev.name; r.lieu = L.lieu; r.joinUrl = L.join; r.host = host.trim();
        r.reschedule = inv.reschedule_url || ''; r.cancel = inv.cancel_url || '';
        r.statut = annule ? 'canceled' : 'active';
        if (annule && avant !== 'canceled') {
          stats.canceled++;
          c.journal.push({ id: 'j_' + Date.now() + '_c', ts: nowIso, auteur: 'Calendly', role: '', type: 'rdv', texte: 'RDV annulé : ' + ev.name + ' — ' + quand + ((inv.cancellation && inv.cancellation.reason) ? ' (motif : ' + inv.cancellation.reason + ')' : '') });
          c.lastActivity = nowIso;
        }
      });
    });
    saveDB_(db);
    props.setProperty('calendly_last_sync', new Date().toISOString());
  } finally { lock.releaseLock(); }
  Logger.log('Synchro Calendly : ' + JSON.stringify(stats));
  return stats;
}
// ▶ Test manuel : Exécuter → testerCalendly (affiche le résultat dans le journal d'exécution)
function testerCalendly() { Logger.log(JSON.stringify(syncCalendly())); }


// ═══════════════════════════════════════════════════════════════════
// v3.3 — AVANCES D'ARGENT : rappels automatiques J-3 · J-1 · Jour J · retard
// Chaque contact peut porter c.avances = [{id, montant, devise, date,
// echeance, motif, type:'avance'|'don', statut: 'encours'|'partiel'|'rembourse'|'don',
// par, parId, rembs:[{date,montant,complet}], sent:{...}}]
// Un email est envoyé aux gestionnaires du contact + à l'admin,
// avec le message WhatsApp prêt à envoyer en un clic.
// ═══════════════════════════════════════════════════════════════════
function avWaMsgSrv_(c, a) {
  return 'Bonjour ' + (c.prenom || '') + ', j\'espère que vous allez bien 🌿\n\nPetit rappel amical concernant l\'avance de ' + a.montant + ' ' + (a.devise || '€') + ' du ' + fmtDate_(a.date) + (a.motif ? ' pour votre ' + a.motif : '') + ' : le remboursement est prévu le ' + fmtDate_(a.echeance) + '.\n\nMerci de me confirmer que c\'est toujours bon pour vous. Belle journée !\nWater Life High Tech';
}
function rappelsAvances(force) {
  var db = getDB_(), changed = false;
  var props = PropertiesService.getScriptProperties();
  var rd = {}; try { rd = JSON.parse(props.getProperty('root_digest') || '{}'); } catch (e) {}
  var adminEmail = rd.email || MON_EMAIL;
  (db.contacts || []).forEach(function (c) {
    (c.avances || []).forEach(function (a) {
      if (!a || a.type === 'don' || a.statut === 'rembourse' || !a.echeance) return;   // v3.5 — les dons n'ont ni échéance ni rappel
      if (a.statut === 'demande' || a.statut === 'refusee' || (a.demande && a.demande.etat !== 'validee')) return;   // v3.62 — une demande non validée n'a pas de rappel
      var rendu = (a.rembs || []).reduce(function (t, r) { return t + (+r.montant || 0); }, 0), reste = Math.max(0, planTotal_(a) - rendu);
      if (a.plan) { var nx = planProchaine_(a); if (!nx) return; a.echeance = nx.date; }   // v3.59 — échéancier : le rappel porte sur le prochain versement non soldé
      var d = diffDays(a.echeance);
      var base = (d === 3 ? 'j3' : d === 1 ? 'j1' : d === 0 ? 'j0' : (d < 0 ? 'late' : ''));
      if (!base) return;
      var key = base + '_' + a.echeance;                                                   // v3.64 — la clé porte toujours la date : un report d'échéance ré-arme les rappels, et l'ancienne date ne peut plus être rappelée
      a.sent = a.sent || {};
      if (a.sent[base] && !a.sent[key] && !a.echeancePrec) { a.sent[key] = a.sent[base]; changed = true; }   // reprise des anciens drapeaux (sans date) pour la même échéance
      if (a.sent[key] && !force) return;
      var aOrig = a;
      if (a.plan && nx) { var pn = 'versement ' + nx.n + '/' + a.plan.nb + ' (' + nx.montant + ' ' + (a.devise || '€') + ')'; a = Object.assign({}, a, { motif: (a.motif ? a.motif + ' — ' : '') + pn }); }   // libellé du rappel : le versement concerné
      // destinataires : gestionnaires du contact (email connu) + admin
      var dest = {};
      dest[adminEmail] = true;
      suivis_(c).forEach(function (nom) { var em = emailDe_(db, nom); if (em) dest[em] = true; });
      // v3.5 — la personne qui a avancé l'argent reçoit aussi le rappel
      var payerEmail = a.parEmail || '';
      if (!payerEmail && a.parId) { for (var pi = 0; pi < db.contacts.length; pi++) if (db.contacts[pi].id === a.parId) { payerEmail = db.contacts[pi].email || ''; break; } }
      if (!payerEmail && a.par) { payerEmail = emailDe_(db, a.par); if (!payerEmail) for (var ui = 0; ui < db.users.length; ui++) if (db.users[ui].nom === a.par) { payerEmail = db.users[ui].email || db.users[ui].digestEmail || ''; break; } }
      if (payerEmail) dest[payerEmail] = true;
      var payerTel = (a.parTel || '').replace(/\D/g, '');
      var waPayer = payerTel ? 'https://wa.me/' + payerTel + '?text=' + encodeURIComponent('Bonjour ' + String(a.par || '').split(' ')[0] + ' 🌿\n\nPetit point sur l\'avance de ' + a.montant + ' ' + (a.devise || '€') + ' que vous avez faite le ' + fmtDate_(a.date) + ' à ' + (c.nom || '') + ' ' + (c.prenom || '') + (a.motif ? ' pour ' + a.motif : '') + ' : le remboursement est prévu le ' + fmtDate_(a.echeance) + (rendu ? ' (déjà rendu ' + rendu + ', reste ' + reste + ' ' + (a.devise || '€') + ')' : '') + '.\n\nJe vous tiens informé(e) dès que c\'est réglé. Merci pour votre confiance 🙏\nWater Life High Tech') : '';
      var quand = d === 3 ? 'dans 3 jours' : d === 1 ? 'DEMAIN' : d === 0 ? "AUJOURD'HUI" : 'EN RETARD de ' + Math.abs(d) + ' jour(s)';
      var coul = d <= 0 ? '#C63E47' : d === 1 ? '#D9A400' : '#126A3C';
      var wa = (c.tel || '').replace(/\D/g, '');
      var waUrl = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(avWaMsgSrv_(c, a)) : '';
      var html = '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#F6FAF6;padding:18px;color:#1E2B23">'
        + '<div style="background:' + coul + ';border-radius:14px;padding:18px 20px;color:#fff">'
        + '<div style="font-size:18px;font-weight:700">💶 Avance à récupérer — ' + quand + '</div>'
        + '<div style="font-size:13px;opacity:.92;margin-top:4px">' + (c.nom || '') + ' ' + (c.prenom || '') + (c.tel ? ' · ' + c.tel : '') + '</div></div>'
        + '<div style="background:#fff;border:1px solid #E3EDE6;border-radius:14px;padding:16px;margin-top:12px;font-size:14px;line-height:1.8">'
        + '<b>Montant :</b> ' + a.montant + ' ' + (a.devise || '€') + (rendu ? ' — déjà rendu ' + rendu + ', <b>reste ' + reste + ' ' + (a.devise || '€') + '</b>' : '') + '<br>'
        + '<b>Avancé le :</b> ' + fmtDate_(a.date) + (a.motif ? '<br><b>Motif :</b> ' + a.motif : '') + '<br>'
        + '<b>Échéance :</b> ' + fmtDate_(a.echeance) + (a.par ? '<br><b>Avance faite par :</b> ' + a.par : '')
        + (waUrl ? '<div style="margin-top:14px"><a href="' + waUrl + '" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700">💬 Rappel WhatsApp au bénéficiaire (message prêt)</a></div>' : '')
        + (waPayer ? '<div style="margin-top:10px"><a href="' + waPayer + '" style="background:#126A3C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700">📣 Informer ' + a.par + ' (message prêt)</a></div>' : '')
        + '</div>'
        + '<div style="text-align:center;font-size:11px;color:#7A8A80;margin-top:12px">CRM OlyLife — WLHT · fiche : ' + (c.nom || '') + ' ' + (c.prenom || '') + '</div>'
        + '</body></html>';
      var benefOk = (d >= 0 && a.notifier !== false && droit_(db, 'client', 'rappelsAvances', true)) ? avMailRappelBenef_(db, c, a, d, rendu, reste) : false;   // v3.18 — rappel courtois au bénéficiaire (J-3 · veille · J)
      if (benefOk) html = html.replace('</body>', '<div style="text-align:center;font-size:11px;color:#126A3C;margin-top:6px">✉️ Le bénéficiaire a reçu son rappel courtois par e-mail (' + c.email + ').</div></body>');
      if (c.email) delete dest[c.email];
      Object.keys(dest).forEach(function (em) {
        try { MailApp.sendEmail({ to: em, subject: '💶 Avance ' + a.montant + ' ' + (a.devise || '€') + ' — ' + (c.nom || '') + ' ' + (c.prenom || '') + ' — ' + quand, htmlBody: html, name: 'CRM OlyLife — WLHT' }); } catch (e) { Logger.log('Avance : échec email ' + em + ' : ' + e); }
      });
      aOrig.sent = aOrig.sent || {}; aOrig.sent[key] = Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd');
      try { pushSend_(db, usersByNoms_(db, suivis_(c)).concat([{ id: 'root' }]), '💶 Avance à récupérer — ' + quand, ((c.prenom || '') + ' ' + (c.nom || '')).trim() + ' · ' + a.montant + ' ' + (a.devise || '€') + (reste && reste !== a.montant ? ' (reste ' + reste + ')' : ''), ''); } catch (pe) {}   // v3.20
      changed = true;
      Logger.log('Rappel avance envoyé (' + key + ') : ' + (c.nom || '') + ' — ' + a.montant + ' ' + (a.devise || '€'));
    });
  });
  if (changed) saveDB_(db);
}

// ═══════════════════════════════════════════════════════════════════
// v3.18 — AVANCES & DONS : e-mails d'annonce automatiques à l'enregistrement
// Déclenché par l'op « upsert » : toute ligne c.avances[] portant notifier=true
// et sans notifLe est traitée UNE seule fois (notifLe posé ensuite, renvoyé à l'app).
//   • bénéficiaire  → e-mail d'annonce (avance : échéance + rappels à venir ; don : aucun remboursement)
//   • prêteur / donateur (gestionnaire, référent ou client) → confirmation + message WhatsApp prêt pour le bénéficiaire
//   • gestionnaires de la fiche + admin → notification interne avec les deux messages prêts
// ═══════════════════════════════════════════════════════════════════
function avNomC_(c) { return ((c.prenom || '') + ' ' + (c.nom || '')).trim(); }
function avPrenom_(c) { return (c.prenom || '').split(' ')[0] || (c.nom || ''); }
function avPayeurEmail_(db, a) {
  var em = a.parEmail || '';
  if (!em && a.parId) { for (var i = 0; i < db.contacts.length; i++) if (db.contacts[i].id === a.parId) { em = db.contacts[i].email || ''; break; } }
  if (!em && a.par) { em = emailDe_(db, a.par); if (!em) for (var u = 0; u < db.users.length; u++) if (db.users[u].nom === a.par) { em = db.users[u].email || db.users[u].digestEmail || ''; break; } }
  return em;
}
function avPayeurUser_(db, a) { var r = String(a.parRef || ''); if (r.indexOf('u:') !== 0) return null; var id = r.slice(2); for (var i = 0; i < db.users.length; i++) if (db.users[i].id === id) return db.users[i]; return null; }
function avMailShell_(titre, sousTitre, couleur, corps, pied) {
  return '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#F6FAF6;padding:18px;color:#1E2B23">'
    + '<div style="background:' + couleur + ';border-radius:14px;padding:18px 20px;color:#fff"><div style="font-size:18px;font-weight:700">' + titre + '</div>'
    + (sousTitre ? '<div style="font-size:13px;opacity:.92;margin-top:4px">' + sousTitre + '</div>' : '') + '</div>'
    + '<div style="background:#fff;border:1px solid #E3EDE6;border-radius:14px;padding:16px;margin-top:12px;font-size:14px;line-height:1.8">' + corps + '</div>'
    + '<div style="text-align:center;font-size:11px;color:#7A8A80;margin-top:12px">' + (pied || 'Association Water Life High Tech — groupe d\'entraide et de partage') + '</div></body></html>';
}
function avBtn_(url, lib, coul) { return url ? '<div style="margin-top:10px"><a href="' + url + '" style="background:' + coul + ';color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block">' + lib + '</a></div>' : ''; }
function avWaBenefAnnonce_(c, a, signataire) {
  var don = a.type === 'don', p = avPrenom_(c), payeur = String(a.par || '').split(' ')[0];
  var t = don
    ? 'Bonjour ' + p + ' 🌿\n\nBonne nouvelle : un don de ' + a.montant + ' ' + (a.devise || '€') + (a.motif ? ' pour votre ' + a.motif : '') + ' vous est fait le ' + fmtDate_(a.date) + (payeur ? ' par ' + payeur : '') + '.\n\nIl s\'agit d\'un don : aucun remboursement n\'est attendu 🎁\n\nBelle journée !\n'
    : 'Bonjour ' + p + ' 🌿\n\nC\'est confirmé : une avance de ' + a.montant + ' ' + (a.devise || '€') + (a.motif ? ' pour votre ' + a.motif : '') + ' vous est accordée le ' + fmtDate_(a.date) + (payeur ? ' par ' + payeur : '') + '.\n\nLe remboursement est prévu le ' + fmtDate_(a.echeance) + '. Vous recevrez un petit rappel par e-mail 3 jours avant et le jour J — rien à faire d\'ici là 🙂\n\nN\'hésitez pas si vous avez la moindre question.\n';
  return t + (signataire || 'L\'équipe') + ' — Water Life High Tech';
}
function avWaPayeurAnnonce_(c, a, signataire) {
  var don = a.type === 'don', payeur = String(a.par || '').split(' ')[0];
  var t = don
    ? 'Bonjour ' + payeur + ' 🌿\n\nMerci infiniment : votre don de ' + a.montant + ' ' + (a.devise || '€') + ' à ' + avNomC_(c) + (a.motif ? ' pour ' + a.motif : '') + ' est bien enregistré à la date du ' + fmtDate_(a.date) + '.\n\nIl est tracé sur sa fiche et sur la vôtre ; aucun remboursement n\'est attendu. Merci pour votre générosité 🙏\n'
    : 'Bonjour ' + payeur + ' 🌿\n\nPetit point sur l\'avance de ' + a.montant + ' ' + (a.devise || '€') + ' que vous avez faite le ' + fmtDate_(a.date) + ' à ' + avNomC_(c) + (a.motif ? ' pour ' + a.motif : '') + ' : le remboursement est prévu le ' + fmtDate_(a.echeance) + '.\n\nJe vous tiens informé(e) dès que c\'est réglé. Merci pour votre confiance 🙏\n';
  return t + (signataire || 'L\'équipe') + ' — Water Life High Tech';
}
function avNotifNouvelles_(db, c, user, notifUpd) {
  if (!c || !c.avances || !c.avances.length) return;
  try { avDemandesNotif_(db, c, user); } catch (e) { Logger.log('avDemandesNotif : ' + e); }   // v3.62
  var aFaire = c.avances.filter(function (a) { return a && a.notifier && !a.notifLe && a.statut !== 'demande' && a.statut !== 'refusee'; });
  if (!aFaire.length) return;
  var rd = {}; try { rd = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {}
  var adminEmail = rd.email || MON_EMAIL, qui = (user && user.nom) || 'système';
  var gestNom = qui, gestEmail = emailDe_(db, qui) || '', gestTel = (user && user.tel) || '';
  var nowY = Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd'), journal = [], resume = [];
  c.journal = c.journal || [];
  aFaire.forEach(function (a) {
    var don = a.type === 'don', dev = a.devise || '€', envoyes = [];
    var benefTel = String(c.tel || '').replace(/\D/g, ''), payeurTel = String(a.parTel || '').replace(/\D/g, '');
    var waBenef = benefTel ? 'https://wa.me/' + benefTel + '?text=' + encodeURIComponent(avWaBenefAnnonce_(c, a, gestNom)) : '';
    var waPayeur = payeurTel ? 'https://wa.me/' + payeurTel + '?text=' + encodeURIComponent(avWaPayeurAnnonce_(c, a, gestNom)) : '';
    var coul = don ? '#8E5BBE' : '#126A3C', lib = don ? '🎁 Don' : '💶 Avance';
    var recap = '<b>Montant :</b> ' + a.montant + ' ' + dev + '<br><b>' + (don ? 'Donné le' : 'Avancé le') + ' :</b> ' + fmtDate_(a.date)
      + (a.motif ? '<br><b>Motif :</b> ' + a.motif : '') + (a.par ? '<br><b>' + (don ? 'Donateur' : 'Avancé par') + ' :</b> ' + a.par : '')
      + (don ? '' : a.plan ? '<br><b>Échéancier :</b> ' + a.plan.nb + ' versements de ' + a.plan.mensualite + ' ' + dev + ' · frais : ' + planFraisTxt_(a.plan, dev) + ' · total dû ' + a.plan.total + ' ' + dev + (a.plan.anticipe ? '<br><b>Remboursement anticipé :</b> possible à tout moment, sans frais' : '') + '<br>' + planTable_(a) : '<br><b>Remboursement prévu le :</b> ' + fmtDate_(a.echeance));
    var lienContrat = (a.plan && a.plan.contrat && a.plan.contrat.tok) ? APP_PUBLIC_URL + 'contrat.html?t=' + a.plan.contrat.tok : '';
    if (a.plan) { lib = '📅 Échéancier'; coul = '#6B3FA0'; }
    // v3.64 — plusieurs personnes pour le même appareil + qui a saisi (gestionnaire / admin / super-admin)
    var coP = (c.avances || []).filter(function (x) { return x && x.id !== a.id && x.type === a.type && (x.motif || '') === (a.motif || '') && x.statut !== 'demande' && x.statut !== 'refusee' && x.statut !== 'annulee' && x.par && x.par !== a.par; }).map(function (x) { return x.par + ' (' + x.montant + ' ' + (x.devise || dev) + ')'; });
    if (coP.length) recap += '<br><b>' + (don ? 'Donnent aussi' : 'Participent aussi') + ' :</b> ' + coP.join(', ');
    var sNom = a.saisiPar || qui, sU = (db.users || []).filter(function (u) { return u && u.nom === sNom; })[0], sRole = sU ? ({ admin: 'admin', gestionnaire: 'gestionnaire', referent: 'référent', comite: 'comité' }[sU.role] || sU.role) : '';
    recap += '<br><b>Enregistré dans le CRM par :</b> ' + sNom + (sRole ? ' (' + sRole + ')' : '');
    // v3.60.2 — Tier Bonus reversé : placement en jambe faible par un partenaire ; la prime lui revient (seule condition)
    var T = a.tier || null, membreTxt = T ? ((T.nom ? T.nom + (T.b || T.a ? ' (' + (T.b || T.a) + ')' : '') : (T.b || T.a || 'un membre'))) : '';
    var REP = (a.notifType === 'report' && a.echeancePrec) ? a.echeancePrec : '';   // v3.62 — report d'échéance : même recap, texte adapté
    if (REP) { lib = '📅 Report d\'échéance'; coul = '#B07A1E'; recap += '<br><b>Ancienne échéance :</b> ' + fmtDate_(REP) + ' → <b>nouvelle : ' + fmtDate_(a.echeance) + '</b>'; }
    if (T) { lib = '💸 Tier Bonus à reverser'; coul = '#1B5E8A';
      recap = '<b>Tier Bonus touché le :</b> ' + fmtDate_(a.date) + '<br><b>Membre placé par ' + (a.par || 'le partenaire') + ' :</b> ' + membreTxt + '<br><b>Prime nette :</b> ' + (T.net || a.montant) + ' ' + dev + (T.brut ? ' (brut ' + T.brut + ' ' + dev + ')' : '') + '<br><b>À reverser :</b> ' + a.montant + ' ' + dev + ' en USDT, de wallet à wallet<br><b>Reversement prévu :</b> ' + fmtDate_(a.echeance) + ' (après le prochain retrait OlyLife)'; }
    // 1) bénéficiaire
    if (c.email && droit_(db, 'client', 'annonceAvances', true)) {
      var corpsB = 'Bonjour ' + avPrenom_(c) + ',<br><br>'
        + (REP ? 'Comme convenu, nous avons <b>décalé l\'échéance</b> de remboursement de l\'avance de <b>' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' pour votre ' + a.motif : '') + (a.par ? ' (avancée par <b>' + a.par + '</b>)' : '') + ' du ' + fmtDate_(a.date) + '.<br>📅 <b>Nouvelle date : ' + fmtDate_(a.echeance) + '</b> — au lieu du ' + fmtDate_(REP) + '. Les rappels suivront cette nouvelle date. Au moindre souci, dites-le simplement : on trouve une solution ensemble.'
               : T ? 'Pour mémoire : <b>' + (a.par || 'votre partenaire') + '</b> a placé <b>' + membreTxt + '</b> dans votre jambe la plus faible, et le <b>Tier Bonus</b> du ' + fmtDate_(a.date) + ' — <b>' + a.montant + ' ' + dev + ' net</b> — est tombé sur votre compte. Une aide précieuse pour équilibrer vos deux jambes.<br>Seule condition de ce coup de pouce : <b>reverser la prime à ' + (a.par || 'votre partenaire') + '</b>, en USDT de wallet à wallet, après votre prochain retrait OlyLife (prévu autour du <b>' + fmtDate_(a.echeance) + '</b>). Vous recevrez un rappel 3 jours avant, la veille et le jour J.'
               : don ? 'Bonne nouvelle : un <b>don de ' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' pour votre ' + a.motif : '') + ' vous est fait' + (a.par ? ' par <b>' + a.par + '</b>' : '') + '. Il s\'agit d\'un don : <b>aucun remboursement n\'est attendu</b> 🎁'
               : a.plan ? 'Voici votre <b>échéancier</b> pour le financement de <b>' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' (' + a.motif + ')' : '') + (a.par ? ', avancé par <b>' + a.par + '</b>' : '') + '. Vous recevrez un rappel par e-mail avant chaque versement (3 jours avant, la veille et le jour J).'
               : 'C\'est confirmé : une <b>avance de ' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' pour votre ' + a.motif : '') + ' vous est accordée' + (a.par ? ' par <b>' + a.par + '</b>' : '') + '.<br>Le remboursement est prévu le <b>' + fmtDate_(a.echeance) + '</b>. Vous recevrez un rappel par e-mail 3 jours avant, la veille et le jour J — rien à faire d\'ici là.')
        + '<br><br><div style="background:#F6FAF6;border-radius:10px;padding:10px 14px">' + recap + '</div>'
        + (lienContrat ? '<br>Pour que tout soit clair pour chacun, merci de lire et <b>signer le contrat en ligne</b> (reconnaissance de dette et échéancier, 2 minutes) :' + avBtn_(lienContrat, '✍️ Lire et signer le contrat', '#6B3FA0') : '') + '<br>'
        + 'Pour toute question : ' + gestNom + (gestTel ? ' · ' + gestTel : '') + (gestEmail ? ' · ' + gestEmail : '') + '<br><br>Bien à vous,<br>' + gestNom + ' — Water Life High Tech';
      try { MailApp.sendEmail({ to: c.email, subject: REP ? '📅 Nouvelle échéance : ' + fmtDate_(a.echeance) + ' — avance de ' + a.montant + ' ' + dev + ' — Water Life High Tech' : T ? '💸 Tier Bonus de ' + a.montant + ' ' + dev + ' à reverser à ' + (a.par || 'votre partenaire') + ' — Water Life High Tech' : (don ? '🎁 Un don de ' : a.plan ? '📅 Votre échéancier de ' : '💶 Votre avance de ') + a.montant + ' ' + dev + (don ? ' vous est fait' : a.plan ? ' en ' + a.plan.nb + ' versements' : ' est enregistrée') + ' — Water Life High Tech', htmlBody: avMailShell_(REP ? '📅 Échéance reportée' : T ? '💸 Tier Bonus à reverser' : don ? '🎁 Un don vous est fait' : a.plan ? '📅 Votre échéancier de remboursement' : '💶 Votre avance est enregistrée', 'Water Life High Tech', coul, corpsB), name: 'Water Life High Tech', replyTo: gestEmail || adminEmail }); envoyes.push('bénéficiaire'); } catch (e) { Logger.log('avNotif bénéficiaire : ' + e); }
    }
    // 2) prêteur / donateur
    var pEmail = avPayeurEmail_(db, a);
    if (pEmail && pEmail !== c.email) {
      var corpsP = 'Bonjour ' + String(a.par || '').split(' ')[0] + ',<br><br>'
        + (REP ? 'Pour information : l\'échéance de remboursement de votre avance de <b>' + a.montant + ' ' + dev + '</b> à <b>' + avNomC_(c) + '</b>' + (a.motif ? ' (' + a.motif + ')' : '') + ' du ' + fmtDate_(a.date) + ' est <b>reportée</b>.<br>📅 <b>Nouvelle date : ' + fmtDate_(a.echeance) + '</b> — au lieu du ' + fmtDate_(REP) + '. Vous recevrez les rappels à la nouvelle date, et chaque remboursement reçu vous sera confirmé.'
               : T ? 'Un grand merci : en plaçant <b>' + membreTxt + '</b> dans la jambe la plus faible de <b>' + avNomC_(c) + '</b>, vous lui avez permis de toucher le <b>Tier Bonus</b> du ' + fmtDate_(a.date) + ' — <b>' + a.montant + ' ' + dev + ' net</b>. Une vraie aide pour équilibrer ses deux jambes.<br>Comme convenu, cette prime vous revient intégralement : <b>' + avNomC_(c) + '</b> vous la reverse en USDT, de wallet à wallet, après son prochain retrait OlyLife — prévu autour du <b>' + fmtDate_(a.echeance) + '</b>. Vous serez prévenu(e) du virement.'
               : don ? 'Votre <b>don de ' + a.montant + ' ' + dev + '</b> à <b>' + avNomC_(c) + '</b>' + (a.motif ? ' pour ' + a.motif : '') + ' est bien enregistré. Il est tracé sur sa fiche et sur la vôtre ; aucun remboursement n\'est attendu. Merci pour votre générosité 🙏'
               : a.plan ? 'L\'<b>échéancier</b> de <b>' + avNomC_(c) + '</b> pour les <b>' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' (' + a.motif + ')' : '') + ' que vous avancez est enregistré. Vous serez prévenu(e), comme le bénéficiaire, avant chaque versement.'
               : 'Votre <b>avance de ' + a.montant + ' ' + dev + '</b> à <b>' + avNomC_(c) + '</b>' + (a.motif ? ' pour ' + a.motif : '') + ' est bien enregistrée.<br>Le remboursement est prévu le <b>' + fmtDate_(a.echeance) + '</b>. Vous recevrez, comme le bénéficiaire, un rappel par e-mail 3 jours avant, la veille et le jour J.')
        + '<br><br><div style="background:#F6FAF6;border-radius:10px;padding:10px 14px">' + recap + '</div>'
        + (lienContrat ? '<br>Le contrat est à signer en ligne par les deux parties — votre signature de prêteur :' + avBtn_(lienContrat, '✍️ Signer le contrat (prêteur)', '#6B3FA0') : '')
        + avBtn_(waBenef, '💬 Message prêt pour ' + avPrenom_(c), '#25D366')
        + '<br>Bien à vous,<br>' + gestNom + ' — Water Life High Tech';
      try { MailApp.sendEmail({ to: pEmail, subject: REP ? '📅 Échéance reportée au ' + fmtDate_(a.echeance) + ' — ' + avNomC_(c) + ' · ' + a.montant + ' ' + dev : T ? '💸 Merci ! Tier Bonus de ' + a.montant + ' ' + dev + ' — ' + avNomC_(c) + ' vous le reverse le ' + fmtDate_(a.echeance) : (don ? '🎁 Votre don de ' : a.plan ? '📅 Échéancier de ' : '💶 Votre avance de ') + a.montant + ' ' + dev + (a.plan ? ' — ' + avNomC_(c) + ' (' + a.plan.nb + ' versements)' : ' à ' + avNomC_(c) + ' est enregistré' + (don ? '' : 'e')), htmlBody: avMailShell_(REP ? '📅 Échéance reportée' : T ? '💸 Merci pour ce placement' : don ? '🎁 Don enregistré — merci' : a.plan ? '📅 Échéancier enregistré' : '💶 Avance enregistrée', avNomC_(c), coul, corpsP), name: 'Water Life High Tech', replyTo: gestEmail || adminEmail }); envoyes.push(don ? 'donateur' : 'prêteur'); } catch (e) { Logger.log('avNotif payeur : ' + e); }
    }
    // 3) gestionnaires de la fiche + admin (sans doublon avec les deux précédents)
    var dest = {}; dest[adminEmail] = true;
    suivis_(c).forEach(function (nom) { var em = emailDe_(db, nom); if (em) dest[em] = true; });
    if (gestEmail) dest[gestEmail] = true;
    if (c.email) delete dest[c.email]; if (pEmail) delete dest[pEmail];
    var corpsI = recap + '<br><b>Saisi par :</b> ' + qui + ' · ' + fmtDT_(new Date().toISOString())
      + '<br><b>E-mails d\'annonce envoyés :</b> ' + (envoyes.length ? envoyes.join(' + ') : 'aucun (pas d\'adresse e-mail connue)')
      + (don ? '' : '<br><b>Rappels :</b> J-3 · veille · jour J' + (a.plan ? ' avant chaque versement' : '') + ' (bénéficiaire, ' + (a.par || 'prêteur') + ', gestionnaires, admin)')
      + (lienContrat ? '<br><b>Contrat :</b> <a href="' + lienContrat + '">' + lienContrat + '</a> (signatures suivies sur la fiche)' : '')
      + avBtn_(waBenef, '💬 Annonce WhatsApp à ' + avPrenom_(c) + ' (message prêt)', '#25D366')
      + avBtn_(waPayeur, '📣 ' + (don ? 'Remercier ' : 'Informer ') + (a.par || 'la personne') + ' (message prêt)', '#126A3C');
    var nI = 0;
    Object.keys(dest).forEach(function (em) {
      try { MailApp.sendEmail({ to: em, subject: lib + ' ' + a.montant + ' ' + dev + ' — ' + avNomC_(c) + (a.par ? ' ← ' + a.par : ''), htmlBody: avMailShell_(lib + (don ? ' enregistré' : ' enregistrée') + ' — ' + avNomC_(c), c.tel || '', coul, corpsI, 'CRM OlyLife — WLHT · fiche : ' + avNomC_(c)), name: 'CRM OlyLife — WLHT' }); nI++; } catch (e) { Logger.log('avNotif interne ' + em + ' : ' + e); }
    });
    if (nI) envoyes.push(nI + ' gestionnaire' + (nI > 1 ? 's' : '') + '/admin');
    try { pushSend_(db, usersByNoms_(db, suivis_(c)).concat([{ id: 'root' }]), lib + ' ' + a.montant + ' ' + dev, avNomC_(c) + (a.par ? ' ← ' + a.par : '') + ' · saisi par ' + qui, ''); } catch (pe) {}   // v3.20
    a.notifLe = nowY; a.notifA = envoyes; a.notifier = false;
    var j = { id: 'j_' + Date.now() + '_av' + Math.floor(Math.random() * 1000), ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '✉️ ' + lib + ' ' + a.montant + ' ' + dev + ' — e-mails d\'annonce : ' + (envoyes.length ? envoyes.join(', ') : 'aucun destinataire avec e-mail') };
    c.journal.push(j); journal.push(j);
    resume.push(lib + ' ' + a.montant + ' ' + dev + ' : ' + (envoyes.length ? envoyes.join(', ') : 'aucun e-mail (adresses manquantes)'));
    Logger.log('avNotif ' + lib + ' ' + avNomC_(c) + ' → ' + envoyes.join(', '));
  });
  notifUpd.push({ id: c.id, avances: c.avances.map(function (a) { return { id: a.id, notifLe: a.notifLe || '', notifA: a.notifA || [] }; }), journal: journal, resume: resume.join(' · ') });
}
// Rappel courtois au bénéficiaire (J-3, veille, jour J) — jamais pour un retard, qui reste interne
function avMailRappelBenef_(db, c, a, d, rendu, reste) {
  if (!c.email) return false;
  var dev = a.devise || '€', quand = d === 3 ? 'dans 3 jours' : d === 1 ? 'demain' : 'aujourd\'hui';
  var gest = suivis_(c)[0] || ADMIN_NOM, gestEmail = emailDe_(db, gest) || '';
  var corps = 'Bonjour ' + avPrenom_(c) + ',<br><br>J\'espère que vous allez bien 🌿<br>Petit rappel amical : le remboursement de l\'avance de <b>' + a.montant + ' ' + dev + '</b>' + (a.motif ? ' pour votre ' + a.motif : '') + ' du ' + fmtDate_(a.date) + ' est prévu <b>' + quand + '</b> (le ' + fmtDate_(a.echeance) + ')'
    + (rendu ? ' — déjà rendu ' + rendu + ' ' + dev + ', <b>reste ' + reste + ' ' + dev + '</b>' : '') + '.<br><br>'
    + 'Merci de nous confirmer que c\'est toujours bon pour vous ; en cas de difficulté, dites-le simplement, on trouve une solution ensemble.<br><br>Belle journée,<br>' + gest + ' — Water Life High Tech';
  try { MailApp.sendEmail({ to: c.email, subject: '💶 Rappel : remboursement prévu ' + quand + ' — Water Life High Tech', htmlBody: avMailShell_('💶 Remboursement prévu ' + quand, 'Water Life High Tech', d === 0 ? '#D9A400' : '#126A3C', corps), name: 'Water Life High Tech', replyTo: gestEmail || MON_EMAIL }); return true; }
  catch (e) { Logger.log('Rappel bénéficiaire : échec ' + c.email + ' : ' + e); return false; }
}
// ▶ Test : force l'envoi des rappels d'avances éligibles maintenant
function testerRappelsAvances() { rappelsAvances(true); }

// ═══════════════════════════════════════════════════════════════════
// v3.59 — ÉCHÉANCIER DE FINANCEMENT + CONTRAT SIGNÉ EN LIGNE
// a.plan = { nb, per, premiere, frais:{mode,montant}, fraisTot, total, mensualite, anticipe,
//            ech:[{n,date,montant,cumul}], proposePar, contrat:{tok, creeLe, benef:{nom,le,sig}, preteur:{nom,le,sig}, signeLe} }
// Page publique contrat.html?t=<tok> : ops « contratInfo » (lecture) et « contratSign » (signature d'une partie).
// Quand les deux parties ont signé, le contrat PDF est envoyé aux deux + gestionnaire + admin, et archivé sur Drive.
// ═══════════════════════════════════════════════════════════════════
// v3.62 — DEMANDES d'avance / don : push + e-mail au gestionnaire destinataire (nouvelle demande, relance), puis au demandeur (réponse)
function avDemandesNotif_(db, c, user) {
  (c.avances || []).forEach(function (a) {
    var d = a && a.demande; if (!d) return;
    var dev = a.devise || '€', lib = (a.type === 'don' ? 'Don' : a.plan ? 'Échéancier' : 'Avance') + ' de ' + a.montant + ' ' + dev + ' pour ' + avNomC_(c) + (a.par ? ' (prêteur : ' + a.par + ')' : '');
    var lien = APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(c.id);
    if (d.etat === 'attente' && !d.notifLe) {
      var dests = usersByNoms_(db, [d.gest]).concat([{ id: 'root' }]);
      try { pushSend_(db, dests, (d.relances ? '🔔 Relance — ' : '📨 ') + 'Demande à valider : ' + (a.type === 'don' ? 'don' : 'avance'), lib + ' — demandé par ' + (d.par || '?'), lien); } catch (e) {}
      var em = emailDe_(db, d.gest);
      if (em) { try { MailApp.sendEmail({ to: em, subject: (d.relances ? '🔔 Relance — ' : '📨 ') + 'Demande à valider : ' + lib, htmlBody: avMailShell_('📨 Demande à valider', 'de ' + (d.par || '?'), '#B07A1E', 'Bonjour ' + String(d.gest || '').split(' ')[0] + ',<br><br><b>' + (d.par || '?') + '</b> sollicite votre validation :<br><br><div style="background:#F6FAF6;border-radius:10px;padding:10px 14px"><b>' + lib + '</b>' + (a.motif ? '<br>Motif : ' + a.motif : '') + (a.echeance ? '<br>Remboursement prévu le ' + fmtDate_(a.echeance) : '') + (d.note ? '<br><br>💬 ' + d.note : '') + '</div><br>Ouvrez la fiche dans le CRM (section Avances / dons) : les boutons <b>Valider</b> / <b>Refuser</b> y sont.' + avBtn_(lien, '➡️ Ouvrir la fiche dans le CRM', '#126A3C') + '<br>Water Life High Tech'), name: 'Water Life High Tech' }); } catch (e) { Logger.log('demande mail : ' + e); } }
      d.notifLe = now_();
    }
    if ((d.etat === 'validee' || d.etat === 'refusee') && !d.repNotifLe) {
      var ok = d.etat === 'validee', dem = usersByNoms_(db, [d.par]);
      try { pushSend_(db, dem, ok ? '✅ Demande validée' : '❌ Demande refusée', lib + (ok ? ' — par ' + (d.repPar || '') : (d.motifRefus ? ' — ' + d.motifRefus : '')), lien); } catch (e) {}
      var em2 = emailDe_(db, d.par);
      if (em2) { try { MailApp.sendEmail({ to: em2, subject: (ok ? '✅ Validée : ' : '❌ Refusée : ') + lib, htmlBody: avMailShell_(ok ? '✅ Demande validée' : '❌ Demande refusée', 'par ' + (d.repPar || ''), ok ? '#126A3C' : '#8E2A31', 'Bonjour ' + String(d.par || '').split(' ')[0] + ',<br><br>Votre demande — <b>' + lib + '</b> — a été <b>' + (ok ? 'validée' : 'refusée') + '</b> par ' + (d.repPar || '') + ' le ' + fmtDate_(String(d.repLe || '').slice(0, 10)) + '.' + (ok ? '<br>Elle est enregistrée sur la fiche avec les e-mails d\'annonce et les rappels habituels.' : (d.motifRefus ? '<br>Motif : ' + d.motifRefus : '')) + avBtn_(lien, '➡️ Voir la fiche', '#126A3C') + '<br>Water Life High Tech'), name: 'Water Life High Tech' }); } catch (e) { Logger.log('demande rep mail : ' + e); } }
      d.repNotifLe = now_();
    }
  });
}
function planTotal_(a) { return (a && a.plan && a.plan.total) ? +a.plan.total : (+(a && a.montant) || 0); }
function planFraisTxt_(p, dev) { var f = (p && p.frais) || {}; return f.mode === 'mensuel' ? f.montant + ' ' + dev + ' par versement (' + p.fraisTot + ' ' + dev + ' au total)' : f.mode === 'global' ? p.fraisTot + ' ' + dev + ' au total (répartis sur les versements)' : 'aucuns frais'; }
function planEtat_(a) {
  if (!a.plan || !a.plan.ech) return [];
  var rd = (a.rembs || []).reduce(function (t, r) { return t + (+r.montant || 0); }, 0), today = Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd');
  return a.plan.ech.map(function (e) { var paye = rd >= e.cumul - 0.004, part = !paye && rd > e.cumul - e.montant + 0.004; return { n: e.n, date: e.date, montant: e.montant, cumul: e.cumul, etat: paye ? 'paye' : e.date < today ? 'retard' : part ? 'partiel' : 'avenir' }; });
}
function planProchaine_(a) { var l = planEtat_(a).filter(function (e) { return e.etat !== 'paye'; }); return l.length ? l[0] : null; }
function planTable_(a) {
  var dev = a.devise || '€', ET = { paye: '✅ réglé', partiel: '💰 en partie', retard: '🚨 en retard', avenir: '' };
  return '<table style="border-collapse:collapse;font-size:13px;margin-top:6px"><tr style="color:#7A8A80;font-size:11px;text-transform:uppercase"><th style="text-align:left;padding:3px 8px">#</th><th style="text-align:left;padding:3px 8px">Date</th><th style="text-align:right;padding:3px 8px">Versement</th><th style="text-align:right;padding:3px 8px">Cumul</th><th style="padding:3px 8px"></th></tr>'
    + planEtat_(a).map(function (e) { return '<tr><td style="padding:3px 8px;color:#7A8A80">' + e.n + '</td><td style="padding:3px 8px">' + fmtDate_(e.date) + '</td><td style="padding:3px 8px;text-align:right"><b>' + e.montant + ' ' + dev + '</b></td><td style="padding:3px 8px;text-align:right;color:#7A8A80">' + e.cumul + '</td><td style="padding:3px 8px">' + (ET[e.etat] || '') + '</td></tr>'; }).join('') + '</table>';
}
function contratByTok_(db, tok) {
  tok = String(tok || '').trim(); if (!tok || tok.length < 12) return null;
  for (var i = 0; i < db.contacts.length; i++) { var L = db.contacts[i].avances || []; for (var j = 0; j < L.length; j++) if (L[j].plan && L[j].plan.contrat && L[j].plan.contrat.tok === tok) return { c: db.contacts[i], a: L[j] }; }
  return null;
}
function contratPayload_(db, c, a) {
  var p = a.plan, k = p.contrat || {}, pEmail = avPayeurEmail_(db, a);
  var gest = suivis_(c)[0] || ADMIN_NOM;
  return { ok: true, benef: { prenom: c.prenom || '', nom: c.nom || '', ville: c.ville || '', pays: c.pays || '', tel: c.tel || '', email: c.email || '' },
    preteur: { nom: a.par || '', tel: a.parTel || '', email: pEmail || '' },
    montant: a.montant, devise: a.devise || '€', date: a.date, motif: a.motif || '',
    plan: { nb: p.nb, per: p.per, premiere: p.premiere, frais: p.frais, fraisTot: p.fraisTot, total: p.total, mensualite: p.mensualite, anticipe: p.anticipe !== false, ech: p.ech },
    proposePar: p.proposePar || gest, gest: gest, gestTel: (usersByNoms_(db, [gest])[0] || {}).tel || '',
    sig: { benef: k.benef ? { nom: k.benef.nom, le: k.benef.le } : null, preteur: k.preteur ? { nom: k.preteur.nom, le: k.preteur.le } : null, signeLe: k.signeLe || '' },
    rendu: (a.rembs || []).reduce(function (t, r) { return t + (+r.montant || 0); }, 0) };
}
function handleContrat_(db, req, op) {
  var f = contratByTok_(db, req.t);
  if (!f) return out_({ ok: false, error: 'lien' });
  var c = f.c, a = f.a, k = a.plan.contrat;
  var cache = CacheService.getScriptCache(), ck = 'ctr_' + String(req.t).slice(0, 24), n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 60) return out_({ ok: false, error: 'trop' });
  if (op === 'contratInfo') return out_(contratPayload_(db, c, a));
  // ── signature d'une partie ──
  var qui = req.qui === 'preteur' ? 'preteur' : 'benef';
  var nom = String(req.nom || '').trim().slice(0, 80), sig = String(req.sig || '');
  if (!req.ok) return out_({ ok: false, error: 'case' });
  if (nom.length < 3) return out_({ ok: false, error: 'nom' });
  if (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(sig) || sig.length < 400 || sig.length > 120000) return out_({ ok: false, error: 'signature' });
  if (k[qui] && k[qui].le) return out_({ ok: false, error: 'deja' });
  k[qui] = { nom: nom, le: now_(), sig: sig, lieu: String(req.lieu || '').slice(0, 80), ua: String(req.ua || '').slice(0, 160) };
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_ct', ts: now_(), auteur: nom, role: '', type: 'systeme', texte: '✍️ Contrat d\'échéancier signé par ' + (qui === 'benef' ? 'le bénéficiaire' : 'le prêteur') + ' (' + nom + ') — ' + a.montant + ' ' + (a.devise || '€') + ' en ' + a.plan.nb + ' versements' });
  c.lastActivity = now_();
  var complet = !!(k.benef && k.benef.le && k.preteur && k.preteur.le);
  if (complet && !k.signeLe) { k.signeLe = now_(); try { contratEnvoiPdf_(db, c, a); } catch (e) { Logger.log('contrat PDF : ' + e); } }
  saveDB_(db);
  try { pushSend_(db, usersByNoms_(db, suivis_(c)).concat([{ id: 'root' }]), '✍️ Contrat ' + (complet ? 'signé par les deux parties' : 'signé (' + (qui === 'benef' ? 'bénéficiaire' : 'prêteur') + ')'), avNomC_(c) + ' · ' + a.montant + ' ' + (a.devise || '€') + ' en ' + a.plan.nb + ' versements', ''); } catch (e) {}
  return out_({ ok: true, complet: complet, sig: contratPayload_(db, c, a).sig });
}
// HTML du contrat (même texte que la page publique) → PDF envoyé aux deux parties + gestionnaire + admin, archivé dans le dossier des sauvegardes
function contratHtml_(db, c, a) {
  var p = a.plan, k = p.contrat || {}, dev = a.devise || '€', pl = contratPayload_(db, c, a);
  var per = { mois: 'mensuels', quinzaine: 'toutes les deux semaines', semaine: 'hebdomadaires' }[p.per] || 'mensuels';
  var sigBlock = function (t, s) { return '<td style="width:50%;vertical-align:top;padding:10px;border:1px solid #D7E6DB"><b>' + t + '</b><br>' + (s ? s.nom + '<br><span style="color:#7A8A80;font-size:11px">signé le ' + fmtDT_(s.le) + (s.lieu ? ' à ' + s.lieu : '') + '</span><br><img src="' + s.sig + '" style="max-width:220px;max-height:90px;margin-top:6px">' : '<span style="color:#7A8A80">en attente</span>') + '</td>'; };
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#1E2B23;font-size:13px;line-height:1.55;max-width:680px;margin:0 auto;padding:24px}h1{font-size:20px;color:#126A3C;margin:0 0 2px}h2{font-size:14px;color:#126A3C;margin:18px 0 6px}p{margin:6px 0}table{width:100%;border-collapse:collapse}td,th{font-size:12px}.box{background:#F6FAF6;border:1px solid #D7E6DB;border-radius:10px;padding:10px 14px;margin:8px 0}.foot{font-size:10.5px;color:#7A8A80;margin-top:18px;border-top:1px solid #D7E6DB;padding-top:8px}</style></head><body>'
    + '<h1>Reconnaissance de dette et échéancier de remboursement</h1><p style="color:#7A8A80;margin:0 0 12px">Établi le ' + fmtDate_(a.date) + ' · référence ' + (k.tok || '').slice(-8).toUpperCase() + ' · Association Water Life High Tech (mise en relation et suivi)</p>'
    + '<h2>1. Les parties</h2><div class="box"><b>Le prêteur :</b> ' + (a.par || '—') + (pl.preteur.tel ? ' · ' + pl.preteur.tel : '') + (pl.preteur.email ? ' · ' + pl.preteur.email : '') + '<br><b>L\'emprunteur :</b> ' + avNomC_(c) + (c.ville || c.pays ? ' · ' + [c.ville, c.pays].filter(Boolean).join(', ') : '') + (c.tel ? ' · ' + c.tel : '') + (c.email ? ' · ' + c.email : '') + '</div>'
    + '<h2>2. Objet</h2><p>Le prêteur a avancé (ou avance) à l\'emprunteur la somme de <b>' + a.montant + ' ' + dev + '</b>' + (a.motif ? ', destinée à : <b>' + a.motif + '</b>' : '') + '. L\'emprunteur reconnaît devoir cette somme et s\'engage à la rembourser selon l\'échéancier ci-dessous.</p>'
    + '<h2>3. Frais</h2><p>' + (p.frais && p.frais.mode !== 'gratuit' ? 'Les parties conviennent de frais de <b>' + planFraisTxt_(p, dev) + '</b>. Le total à rembourser est donc de <b>' + p.total + ' ' + dev + '</b>.' : 'Aucun intérêt ni frais : le total à rembourser est de <b>' + p.total + ' ' + dev + '</b>, soit exactement la somme avancée.') + '</p>'
    + '<h2>4. Échéancier</h2><p><b>' + p.nb + ' versements ' + per + ' de ' + p.mensualite + ' ' + dev + '</b>, du ' + fmtDate_(p.premiere) + ' au ' + fmtDate_(p.ech[p.ech.length - 1].date) + '.</p>' + planTable_(a)
    + '<h2>5. Remboursement anticipé</h2><p>' + (p.anticipe !== false ? 'L\'emprunteur peut rembourser tout ou partie du solde <b>à tout moment, par anticipation, sans frais supplémentaires</b>. Tout versement anticipé vient en déduction des dernières échéances.' : 'Le remboursement anticipé n\'est pas prévu par les parties ; il reste possible d\'un commun accord écrit.') + '</p>'
    + '<h2>6. Retard et difficulté</h2><p>En cas de difficulté, l\'emprunteur prévient le prêteur <b>avant</b> l\'échéance ; les parties conviennent alors de bonne foi d\'un report ou d\'un aménagement, consigné par écrit (e-mail ou message). Un rappel courtois est envoyé automatiquement 3 jours avant, la veille et le jour de chaque versement.</p>'
    + '<h2>7. Signatures</h2><p>Chaque partie signe électroniquement sur la page sécurisée du contrat ; la date, le nom saisi et le tracé de la signature sont conservés. Un exemplaire PDF est envoyé par e-mail aux deux parties dès la seconde signature.</p><table><tr>' + sigBlock('Le prêteur', k.preteur) + sigBlock('L\'emprunteur', k.benef) + '</tr></table>'
    + '<div class="foot">Modèle établi par l\'association Water Life High Tech pour faciliter les prêts entre ses membres ; l\'association n\'est ni prêteur ni emprunteur et ne perçoit aucune somme. Selon le pays des parties, un prêt entre particuliers peut devoir être déclaré ou enregistré (en France, par exemple, déclaration à l\'administration fiscale au-delà d\'un certain montant). Les parties restent libres de faire relire ce document avant de le signer.</div>'
    + '</body></html>';
}
function contratEnvoiPdf_(db, c, a) {
  var html = contratHtml_(db, c, a), dev = a.devise || '€';
  var pdf = Utilities.newBlob(html, 'text/html', 'contrat.html').getAs('application/pdf').setName('Contrat_echeancier_' + (c.nom || '').replace(/[^A-Za-z0-9]/g, '') + '_' + Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd') + '.pdf');
  try { dossierSauvegardes_().createFile(pdf); } catch (e) { Logger.log('archive contrat : ' + e); }
  var rd = {}; try { rd = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {}
  var dest = {}; if (c.email) dest[c.email] = 1; var pe = avPayeurEmail_(db, a); if (pe) dest[pe] = 1;
  suivis_(c).forEach(function (nom) { var em = emailDe_(db, nom); if (em) dest[em] = 1; }); dest[rd.email || MON_EMAIL] = 1;
  var corps = 'Bonjour,<br><br>Le contrat d\'échéancier entre <b>' + (a.par || 'le prêteur') + '</b> et <b>' + avNomC_(c) + '</b> (' + a.montant + ' ' + dev + ' en ' + a.plan.nb + ' versements, total ' + a.plan.total + ' ' + dev + ') est <b>signé par les deux parties</b>. Vous trouverez l\'exemplaire PDF en pièce jointe.<br><br>Prochain versement : <b>' + fmtDate_(a.plan.premiere) + '</b> — ' + a.plan.mensualite + ' ' + dev + '. Des rappels par e-mail précèdent chaque versement.<br><br>Bien à vous,<br>Water Life High Tech';
  Object.keys(dest).forEach(function (em) { try { MailApp.sendEmail({ to: em, subject: '✍️ Contrat d\'échéancier signé — ' + avNomC_(c) + ' · ' + a.montant + ' ' + dev, htmlBody: avMailShell_('✍️ Contrat signé par les deux parties', avNomC_(c) + ' ← ' + (a.par || ''), '#6B3FA0', corps), attachments: [pdf], name: 'Water Life High Tech' }); } catch (e) { Logger.log('contrat mail ' + em + ' : ' + e); } });
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_cp', ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '📄 Contrat d\'échéancier signé par les deux parties — PDF envoyé à ' + Object.keys(dest).length + ' destinataire(s) et archivé' });
}
// ═══════════════════════════════════════════════════════════════════
// v3.88 — QUESTIONNAIRE DE PRÉCAUTIONS AVANT UN ESSAI (page publique essai.html?t=<tok>)
// Le CRM crée l'entrée c.essaisCI[] = { tok, creeLe, par, parId, hote, sig (signature demandée), apps:[{k, nom, ci:[], av:[], src}] }
// La liste affichée est figée au moment de l'envoi : c'est exactement celle que la personne a lue.
// Réponse : « aucune » (cases cochées + nom, signature si demandée) ou « doute » (on ne demande jamais laquelle : aucune donnée de santé enregistrée).
// Après une réponse « aucune », chaque nouvelle séance se reconfirme d'un geste (reconf[]).
// ═══════════════════════════════════════════════════════════════════
var ESSAI_CASES = ['lu', 'majeur', 'arret', 'nonMedical', 'resp'];
function essaiByTok_(db, tok) {
  tok = String(tok || '').trim(); if (!tok || tok.length < 12) return null;
  for (var i = 0; i < db.contacts.length; i++) { var L = db.contacts[i].essaisCI || []; for (var j = 0; j < L.length; j++) if (L[j] && L[j].tok === tok) return { c: db.contacts[i], e: L[j] }; }
  return null;
}
function essaiTxt_(v, n) { return String(v == null ? '' : v).slice(0, n || 300); }
function essaiApps_(e) {
  return (e.apps || []).slice(0, 8).map(function (a) { return { k: essaiTxt_(a.k, 20), nom: essaiTxt_(a.nom, 80), ci: (a.ci || []).slice(0, 30).map(function (x) { return essaiTxt_(x, 400); }), av: (a.av || []).slice(0, 20).map(function (x) { return essaiTxt_(x, 400); }), src: essaiTxt_(a.src, 200) }; });
}
function essaiPayload_(db, c, e) {
  var u = usersByNoms_(db, [e.par])[0] || {}, s = e.signe || null, rc = (e.reconf || []).slice(-1)[0] || null;
  var ex = essaiExp_(db, e);   // v3.90 — coordonnées de la personne qui a envoyé le questionnaire (super-admin compris)
  return { ok: true, prenom: c.prenom || '', nom: c.nom || '', registre: c.registre || '', apps: essaiApps_(e), sig: !!e.sig, par: e.par || '', parTel: ex.tel || u.tel || '', parWa: String(ex.tel || u.tel || '').replace(/\D/g, ''), parMail: ex.mail, parPrenom: String(e.par || '').replace(/^Dr\.?\s+/i, '').split(/\s+/)[0], hote: e.hote || '', creeLe: e.creeLe || '',
    // v3.90 — signature renvoyée pour l'attestation imprimable (seul le détenteur du lien la voit)
    signe: s ? { le: s.le, nom: s.nom, reponse: s.reponse, avecSig: !!s.sig, sigImg: s.sig || '', cases: s.cases || null } : null, reconf: rc ? { le: rc.le, reponse: rc.reponse } : null, nbReconf: (e.reconf || []).length };
}
function essaiNoms_(e) { return (e.apps || []).map(function (a) { return a.nom; }).join(', '); }
function essaiExp_(db, e) {
  var rp = (db.config && db.config.rootProfile) || {}, u;
  if (e.parId === 'root' || e.par === ADMIN_NOM) return { tel: rp.tel || '', mail: voeuxUsers_(db)[0].email };
  u = (db.users || []).filter(function (x) { return x.id === e.parId || x.nom === e.par; })[0] || {};
  return { tel: u.tel || '', mail: u.email || emailDe_(db, e.par) || '' };
}
function essaiNotif_(db, c, e, titre, txt) {
  try { pushSend_(db, usersByNoms_(db, [e.par].concat(suivis_(c))).concat([{ id: 'root' }]), titre, txt, APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(c.id)); } catch (x) {}
  // v3.90 — une alerte (doute, situation changée) part aussi tout de suite par e-mail : une notification peut ne pas arriver sur le téléphone
  if (String(titre).indexOf('⚠️') !== 0) return;
  try {
    var ex = essaiExp_(db, e), qui = ((c.prenom || '') + ' ' + (c.nom || '')).trim(), num = String(c.tel || '').replace(/\D/g, ''), dest = [ex.mail];
    suivis_(c).forEach(function (n) { var m = emailDe_(db, n); if (m) dest.push(m); });
    dest = dest.filter(function (m, i) { return m && /@/.test(m) && dest.indexOf(m) === i; });
    if (!dest.length) return;
    var corps = '<p><b>' + h_(qui) + '</b> — ' + h_(txt) + '</p><p>Aucun détail de santé n\'est demandé ni enregistré : prenez simplement de ses nouvelles et proposez de reporter l\'essai après l\'avis de son médecin.</p>'
      + (num ? '<p><a href="https://wa.me/' + num + '" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:bold">💬 Lui répondre sur WhatsApp</a> &nbsp; <a href="tel:+' + num + '" style="color:#126A3C">📞 +' + num + '</a></p>' : '')
      + '<p><a href="' + APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(c.id) + '" style="color:#126A3C">Ouvrir sa fiche dans le CRM</a></p>';
    MailApp.sendEmail({ to: dest.join(','), subject: titre, htmlBody: avMailShell_(titre, essaiNoms_(e), '#B7791F', corps), name: 'CRM OlyLife · Water Life High Tech' });
  } catch (x) { Logger.log('alerte essai : ' + x); }
}
function essaiJrn_(c, texte) {
  c.journal = c.journal || [];
  c.journal.push({ id: 'j_' + Date.now() + '_es' + Math.floor(Math.random() * 1000), ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: texte });
  c.lastActivity = now_();
}
function essaiCopie_(db, c, e) {
  if (!c.email) return;
  var s = e.signe, apps = essaiApps_(e);
  var ul = function (l) { return l.length ? '<ul style="margin:4px 0 8px;padding-left:18px">' + l.map(function (x) { return '<li>' + h_(x) + '</li>'; }).join('') + '</ul>' : ''; };
  var corps = 'Bonjour ' + h_(c.prenom || '') + ',<br><br>Merci d\'avoir pris le temps de lire les précautions avant votre essai. Voici votre exemplaire.'
    + apps.map(function (a) { return '<p style="margin:14px 0 2px"><b>' + h_(a.nom) + '</b></p>' + (a.ci.length ? '<div style="font-size:13px;color:#5A6E61">Situations dans lesquelles l\'appareil ne convient pas :</div>' + ul(a.ci) : '') + (a.av.length ? '<div style="font-size:13px;color:#5A6E61">Situations qui demandent un avis médical avant usage :</div>' + ul(a.av) : '') + (a.src ? '<div style="font-size:11px;color:#7F9186">Source : ' + h_(a.src) + '</div>' : ''); }).join('')
    + '<p style="margin-top:14px">Vous avez déclaré, le <b>' + fmtDT_(s.le) + '</b>, sous le nom <b>' + h_(s.nom) + '</b> :</p><ul style="padding-left:18px"><li>avoir lu ces informations ;</li><li>qu\'aucune de ces situations ne vous concerne ;</li><li>être majeur(e) ;</li><li>vous engager à arrêter immédiatement et à prévenir la personne qui vous accueille en cas de sensation inhabituelle ;</li><li>savoir que les produits OlyLife ne sont pas des dispositifs médicaux et que cet essai ne remplace pas un avis médical ;</li><li>faire cet essai librement, sous votre responsabilité, et prévenir si votre situation change.</li></ul>'
    + (s.sig ? '<p>Votre signature :</p><img src="cid:essaisig" style="max-width:260px;border:1px solid #D7E6DB;border-radius:8px">' : '')
    + '<p style="margin-top:14px">Avant chaque nouvelle séance, il vous suffira de reconfirmer d\'un geste sur la même page : <a href="' + APP_PUBLIC_URL + 'essai.html?t=' + encodeURIComponent(e.tok) + '">votre questionnaire</a>.</p>'
    + '<p style="font-size:12px;color:#7F9186">Informations de bien-être issues des manuels du fabricant ; elles ne remplacent pas un avis médical. Les produits OlyLife ne sont pas des dispositifs médicaux. Water Life High Tech est une association indépendante de la société OlyLife.</p>';
  var opt = { to: c.email, subject: 'Votre questionnaire avant l\'essai — ' + essaiNoms_(e), htmlBody: avMailShell_('🌿 Votre essai en toute sérénité', essaiNoms_(e), '#126A3C', corps), name: (e.par || 'Water Life High Tech') + ' · Water Life High Tech' };
  var pe = emailDe_(db, e.par); if (pe) opt.replyTo = pe;
  if (s.sig) { try { opt.inlineImages = { essaisig: Utilities.newBlob(Utilities.base64Decode(s.sig.split(',')[1]), 'image/png', 'signature.png') }; } catch (x) { opt.htmlBody = opt.htmlBody.replace(/<img src="cid:essaisig"[^>]*>/, ''); } }
  try { MailApp.sendEmail(opt); } catch (x) { Logger.log('essai copie : ' + x); }
}
function handleEssai_(db, req, op) {
  var f = essaiByTok_(db, req.t);
  if (!f) return out_({ ok: false, error: 'lien' });
  var c = f.c, e = f.e;
  var cache = CacheService.getScriptCache(), ck = 'ess_' + String(req.t).slice(0, 24), n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 60) return out_({ ok: false, error: 'trop' });
  if (op === 'essaiInfo') { if (!e.ouvertLe) { e.ouvertLe = now_(); saveDB_(db); } return out_(essaiPayload_(db, c, e)); }
  var rep = req.reponse === 'doute' ? 'doute' : req.reponse === 'aucune' ? 'aucune' : '';
  if (!rep) return out_({ ok: false, error: 'reponse' });
  var ua = essaiTxt_(req.ua, 160), qui = ((c.prenom || '') + ' ' + (c.nom || '')).trim();
  // ── déjà validé : reconfirmation avant une nouvelle séance ──
  if (e.signe && e.signe.reponse === 'aucune' && req.reconf) {
    e.reconf = e.reconf || []; e.reconf.push({ le: now_(), reponse: rep, ua: ua });
    if (rep === 'aucune') essaiJrn_(c, '🔁 Précautions reconfirmées avant une nouvelle séance d\'essai (' + essaiNoms_(e) + ') — rien n\'a changé');
    else { essaiJrn_(c, '⚠️ ' + qui + ' signale que sa situation a changé avant une nouvelle séance (' + essaiNoms_(e) + ') : essai à suspendre, avis médical conseillé.'); essaiNotif_(db, c, e, '⚠️ Essai à suspendre — ' + qui, 'Sa situation a changé depuis le questionnaire (' + essaiNoms_(e) + ')'); }
    saveDB_(db); return out_(essaiPayload_(db, c, e));
  }
  if (e.signe && e.signe.reponse === 'aucune') return out_({ ok: false, error: 'deja' });
  var nom = essaiTxt_(req.nom, 80).trim();
  if (rep === 'doute') {
    if (e.signe) { e.hist = e.hist || []; e.hist.push(e.signe); }
    e.signe = { le: now_(), nom: nom || qui, reponse: 'doute', ua: ua };
    essaiJrn_(c, '⚠️ ' + qui + ' a indiqué qu\'une des situations listées pourrait la concerner, ou a un doute (' + essaiNoms_(e) + ') : essai à reporter, avis médical conseillé. Aucun détail n\'est demandé ni enregistré.');
    saveDB_(db);
    essaiNotif_(db, c, e, '⚠️ Essai à reporter — ' + qui, 'Une situation pourrait la concerner (' + essaiNoms_(e) + '). Avis médical conseillé avant l\'essai.');
    return out_(essaiPayload_(db, c, e));
  }
  var cs = req.cases || {}, cases = {};
  for (var i = 0; i < ESSAI_CASES.length; i++) { if (cs[ESSAI_CASES[i]] !== true) return out_({ ok: false, error: 'cases' }); cases[ESSAI_CASES[i]] = true; }
  if (nom.length < 3) return out_({ ok: false, error: 'nom' });
  var sig = String(req.sig || '');
  if (e.sig && (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(sig) || sig.length < 400 || sig.length > 120000)) return out_({ ok: false, error: 'signature' });
  if (!e.sig) sig = '';
  if (e.signe) { e.hist = e.hist || []; e.hist.push(e.signe); }
  e.signe = { le: now_(), nom: nom, reponse: 'aucune', cases: cases, sig: sig, ua: ua };
  essaiJrn_(c, '✅ Questionnaire de précautions validé avant l\'essai (' + essaiNoms_(e) + ') par ' + nom + (sig ? ', avec signature' : ', cases cochées') + (c.email ? ' — copie envoyée par e-mail' : ''));
  saveDB_(db);
  essaiCopie_(db, c, e);
  essaiNotif_(db, c, e, '✅ Questionnaire d\'essai validé — ' + qui, essaiNoms_(e) + (sig ? ' · signé' : ' · cases cochées'));
  return out_(essaiPayload_(db, c, e));
}
// ═══ FETES-COMMUN-DEBUT — v4.02 / serveur 3.89 — agenda des fêtes (même code dans l'app et dans le serveur) ═══
// Dates : Pâques et Pâques orthodoxe calculées ; fêtes musulmanes (calendrier Umm al-Qura), juives (calendrier hébraïque) et Nouvel an lunaire
// calculées avec les calendriers ICU puis vérifiées ; Diwali, Holi et Vesak relevées dans des calendriers publiés. Un administrateur peut corriger une date
// (config.params.fetesDates = { '2027': { aid_fitr: '2027-03-10' } }), par exemple quand l'Aïd est annoncé un jour plus tard.
// Les fêtes juives commencent la veille au soir : les vœux partent la veille (envoiVeille).
var FETES_TRADS = [
  { k: 'tous', l: 'Pour tous' }, { k: 'chretienne', l: 'Chrétiennes' }, { k: 'orthodoxe', l: 'Orthodoxes' },
  { k: 'musulmane', l: 'Musulmanes' }, { k: 'juive', l: 'Juives' }, { k: 'autres', l: 'Hindoues, bouddhistes, asiatiques' }
];
var FETES = [
  { k: 'nouvelan', trad: 'tous', em: '🥂', l: 'Nouvel an', titre: 'Bonne année', deco: 'feux', c: ['#0F3B22', '#1E6B3A', '#C9A84C', '#F6DE9A'], motif: '✨ 🥂 ✨' },
  { k: 'epiphanie', trad: 'chretienne', em: '👑', l: 'Épiphanie', titre: 'Belle Épiphanie', deco: 'feux', c: ['#1A2A5E', '#2F4A8A', '#E8C77A', '#FFF3D0'], motif: '⭐ 👑 ⭐' },
  { k: 'rameaux', trad: 'chretienne', em: '🌿', l: 'Rameaux', titre: 'Joyeux dimanche des Rameaux', deco: 'feuilles', c: ['#2E5E2A', '#4E8A3E', '#C9A84C', '#EEF6E8'], motif: '🌿 🌿 🌿' },
  { k: 'vendredi_saint', trad: 'chretienne', em: '✝️', l: 'Vendredi saint', titre: 'Vendredi saint', respect: 1, noAuto: 1, deco: 'neige', c: ['#3B3F4A', '#5A6070', '#C9C3B0', '#F2F0EA'], motif: '🕊' },
  { k: 'paques', trad: 'chretienne', em: '🐣', l: 'Pâques', titre: 'Joyeuses Pâques', deco: 'paques', c: ['#7A3E7E', '#B5679B', '#F6DE9A', '#FDF2F7'], motif: '🌸 🐣 🌸' },
  { k: 'ascension', trad: 'chretienne', em: '🕊', l: 'Ascension', titre: 'Belle fête de l\'Ascension', deco: 'soleil', c: ['#1F5C8A', '#4A90C2', '#F6DE9A', '#EEF6FC'], motif: '🕊 ☀️ 🕊' },
  { k: 'pentecote', trad: 'chretienne', em: '🔥', l: 'Pentecôte', titre: 'Belle fête de Pentecôte', deco: 'soleil', c: ['#8A2E1F', '#C2552E', '#F6DE9A', '#FFF4EC'], motif: '🕊 🔥 🕊' },
  { k: 'assomption', trad: 'chretienne', em: '💐', l: 'Assomption', titre: 'Belle fête de l\'Assomption', deco: 'fleurs', c: ['#24548A', '#5B8BC4', '#F6DE9A', '#F1F6FC'], motif: '💐 ✨ 💐' },
  { k: 'toussaint', trad: 'chretienne', em: '🕯', l: 'Toussaint', titre: 'Toussaint', respect: 1, deco: 'feuilles', c: ['#5A3E2B', '#8A6243', '#E8C77A', '#FAF4EC'], motif: '🍂 🕯 🍂' },
  { k: 'noel', trad: 'chretienne', em: '🎄', l: 'Noël', titre: 'Joyeux Noël', deco: 'noel', c: ['#8E1B1B', '#1E6B3A', '#E8C77A', '#FFF8EC'], motif: '🎄 ✨ 🎁 ✨ 🎄' },
  { k: 'noel_orth', trad: 'orthodoxe', em: '🎄', l: 'Noël orthodoxe', titre: 'Joyeux Noël', deco: 'noel', c: ['#7A1F2B', '#1E5B6B', '#E8C77A', '#FFF8EC'], motif: '🎄 ✨ 🎄' },
  { k: 'paques_orth', trad: 'orthodoxe', em: '🥚', l: 'Pâques orthodoxe', titre: 'Joyeuses Pâques', deco: 'paques', c: ['#8A1F2E', '#C2455A', '#F6DE9A', '#FDF2F3'], motif: '🌸 🥚 🌸' },
  { k: 'ramadan', trad: 'musulmane', em: '🌙', l: 'Début du Ramadan', titre: 'Ramadan Moubarak', deco: 'croissant', c: ['#0E3A4A', '#1F6B7A', '#E8C77A', '#EEF7F6'], motif: '🌙 ✨ 🌙' },
  { k: 'laylat', trad: 'musulmane', em: '✨', l: 'Laylat al-Qadr', titre: 'Laylat al-Qadr', respect: 1, deco: 'croissant', c: ['#14213D', '#2C3E6B', '#E8C77A', '#F1F3F9'], motif: '✨ 🌙 ✨' },
  { k: 'aid_fitr', trad: 'musulmane', em: '🌙', l: 'Aïd el-Fitr', titre: 'Aïd Moubarak', deco: 'croissant', c: ['#0E4A3A', '#1F7A5E', '#E8C77A', '#EEF8F3'], motif: '🌙 ⭐ 🌙' },
  { k: 'aid_adha', trad: 'musulmane', em: '🌙', l: 'Aïd al-Adha (Tabaski)', titre: 'Aïd Moubarak', deco: 'croissant', c: ['#0E4A3A', '#2E7A4E', '#E8C77A', '#EEF8F3'], motif: '🌙 ⭐ 🌙' },
  { k: 'hegire', trad: 'musulmane', em: '🌙', l: 'Nouvel an hégirien', titre: 'Bonne année hégirienne', deco: 'croissant', c: ['#0E3A4A', '#1F6B7A', '#E8C77A', '#EEF7F6'], motif: '🌙 ✨ 🌙' },
  { k: 'mawlid', trad: 'musulmane', em: '✨', l: 'Mawlid', titre: 'Mawlid Moubarak', deco: 'croissant', c: ['#1E4A3A', '#2E6B54', '#E8C77A', '#EEF8F3'], motif: '✨ 🌙 ✨' },
  { k: 'pourim', trad: 'juive', em: '🎭', l: 'Pourim', titre: 'Pourim Saméa\'h', veille: 1, deco: 'feux', c: ['#5B2A86', '#8A4FBF', '#F6DE9A', '#F6F0FC'], motif: '🎭 ✨ 🎭' },
  { k: 'pessah', trad: 'juive', em: '🍷', l: 'Pessa\'h', titre: '\'Hag Pessa\'h Saméa\'h', veille: 1, deco: 'fleurs', c: ['#1F3A6B', '#3D5E9A', '#E8C77A', '#F1F5FB'], motif: '🌿 🍷 🌿' },
  { k: 'chavouot', trad: 'juive', em: '🌾', l: 'Chavouot', titre: 'Chavouot Saméa\'h', veille: 1, deco: 'fleurs', c: ['#2E5E2A', '#5E8A3E', '#E8C77A', '#F3F8EC'], motif: '🌾 🌸 🌾' },
  { k: 'roch', trad: 'juive', em: '🍎', l: 'Roch Hachana', titre: 'Chana Tova', veille: 1, deco: 'fleurs', c: ['#7A1F1F', '#B5452E', '#E8C77A', '#FFF6EC'], motif: '🍎 🍯 🍎' },
  { k: 'kippour', trad: 'juive', em: '🕊', l: 'Yom Kippour', titre: 'Gmar \'Hatima Tova', respect: 1, veille: 1, deco: 'neige', c: ['#2B3A55', '#4A5E80', '#E8E2CF', '#F4F6FA'], motif: '🕊' },
  { k: 'souccot', trad: 'juive', em: '🌿', l: 'Souccot', titre: '\'Hag Souccot Saméa\'h', veille: 1, deco: 'feuilles', c: ['#3E5E1F', '#6B8A2E', '#E8C77A', '#F5F8EC'], motif: '🌿 🍋 🌿' },
  { k: 'hanoucca', trad: 'juive', em: '🕎', l: 'Hanoucca', titre: '\'Hag Hanoucca Saméa\'h', veille: 1, deco: 'bougies', c: ['#1F3A7A', '#3D63B5', '#E8C77A', '#EEF3FC'], motif: '🕎 ✨ 🕎' },
  { k: 'diwali', trad: 'autres', em: '🪔', l: 'Diwali', titre: 'Joyeux Diwali', deco: 'diyas', c: ['#7A2E0E', '#C2551F', '#FFD54F', '#FFF6E6'], motif: '🪔 ✨ 🪔' },
  { k: 'holi', trad: 'autres', em: '🎨', l: 'Holi', titre: 'Joyeux Holi', deco: 'fleurs', c: ['#8A1F6B', '#E0458A', '#FFD54F', '#FFF0F7'], motif: '🎨 🌸 🎨' },
  { k: 'vesak', trad: 'autres', em: '🪷', l: 'Vesak', titre: 'Joyeux Vesak', deco: 'lanternes', c: ['#6B4A0E', '#A87A1F', '#F6DE9A', '#FFF8EA'], motif: '🪷 🏮 🪷' },
  { k: 'lunaire', trad: 'autres', em: '🏮', l: 'Nouvel an lunaire', titre: 'Bonne année lunaire', deco: 'lanternes', c: ['#8E1B1B', '#C62828', '#F6DE9A', '#FFF3EC'], motif: '🏮 ✨ 🏮' }
];
var FETES_TABLE = {
  '2026': { ramadan: '2026-02-18', laylat: '2026-03-16', aid_fitr: '2026-03-20', aid_adha: '2026-05-27', hegire: '2026-06-16', mawlid: '2026-08-25', roch: '2026-09-12', kippour: '2026-09-21', souccot: '2026-09-26', hanoucca: '2026-12-05', pessah: '2026-04-02', chavouot: '2026-05-22', pourim: '2026-03-03', lunaire: '2026-02-17', diwali: '2026-11-08' },
  '2027': { ramadan: '2027-02-08', laylat: '2027-03-06', aid_fitr: '2027-03-09', aid_adha: '2027-05-16', hegire: '2027-06-06', mawlid: '2027-08-14', roch: '2027-10-02', kippour: '2027-10-11', souccot: '2027-10-16', hanoucca: '2027-12-25', pessah: '2027-04-22', chavouot: '2027-06-11', pourim: '2027-03-23', lunaire: '2027-02-06', diwali: '2027-10-29', holi: '2027-03-22', vesak: '2027-05-20' },
  '2028': { ramadan: '2028-01-28', laylat: '2028-02-23', aid_fitr: '2028-02-26', aid_adha: '2028-05-05', hegire: '2028-05-25', mawlid: '2028-08-03', roch: '2028-09-21', kippour: '2028-09-30', souccot: '2028-10-05', hanoucca: '2028-12-13', pessah: '2028-04-11', chavouot: '2028-05-31', pourim: '2028-03-12', lunaire: '2028-01-26', diwali: '2028-10-17', holi: '2028-03-11' },
  '2029': { ramadan: '2029-01-16', laylat: '2029-02-11', aid_fitr: '2029-02-14', aid_adha: '2029-04-24', hegire: '2029-05-14', mawlid: '2029-07-24', roch: '2029-09-10', kippour: '2029-09-19', souccot: '2029-09-24', hanoucca: '2029-12-02', pessah: '2029-03-31', chavouot: '2029-05-20', pourim: '2029-03-01', lunaire: '2029-02-13', diwali: '2029-11-05', holi: '2029-03-01' },
  '2030': { ramadan: '2030-01-05', ramadan2: '2030-12-26', laylat: '2030-01-31', aid_fitr: '2030-02-04', aid_adha: '2030-04-13', hegire: '2030-05-04', mawlid: '2030-07-13', roch: '2030-09-28', kippour: '2030-10-07', souccot: '2030-10-12', hanoucca: '2030-12-21', pessah: '2030-04-18', chavouot: '2030-06-07', pourim: '2030-03-19', lunaire: '2030-02-03', diwali: '2030-10-26', holi: '2030-03-20' },
  '2031': { ramadan: '2031-12-16', laylat: '2031-01-21', aid_fitr: '2031-01-24', aid_adha: '2031-04-02', hegire: '2031-04-23', mawlid: '2031-07-02', roch: '2031-09-18', kippour: '2031-09-27', souccot: '2031-10-02', hanoucca: '2031-12-10', pessah: '2031-04-08', chavouot: '2031-05-28', pourim: '2031-03-09', lunaire: '2031-01-23', diwali: '2031-11-14', holi: '2031-03-09' },
  '2032': { ramadan: '2032-12-04', laylat: '2032-01-11', laylat2: '2032-12-30', aid_fitr: '2032-01-14', aid_adha: '2032-03-22', hegire: '2032-04-11', mawlid: '2032-06-20', roch: '2032-09-06', kippour: '2032-09-15', souccot: '2032-09-20', hanoucca: '2032-11-28', pessah: '2032-03-27', chavouot: '2032-05-16', pourim: '2032-02-26', lunaire: '2032-02-11', diwali: '2032-11-02' }
};
function feteDef(k) { for (var i = 0; i < FETES.length; i++) if (FETES[i].k === k) return FETES[i]; return null; }
function fetePad_(n) { return (n < 10 ? '0' : '') + n; }
function feteYmd_(d) { return d.getUTCFullYear() + '-' + fetePad_(d.getUTCMonth() + 1) + '-' + fetePad_(d.getUTCDate()); }
function fetePaques(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), j = ((h + l - 7 * m + 114) % 31) + 1; return new Date(Date.UTC(y, mo - 1, j)); }
function fetePaquesOrth(y) { var a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, mo = Math.floor((d + e + 114) / 31), j = ((d + e + 114) % 31) + 1; return new Date(Date.UTC(y, mo - 1, j + 13)); }   // calendrier julien + 13 jours (1900-2099)
function feteDecal_(d, n) { return feteYmd_(new Date(d.getTime() + n * 864e5)); }
// Toutes les dates d'une fête dans l'année y (le Ramadan peut commencer deux fois la même année)
function feteDates(k, y, over) {
  y = +y; var o = over && over[String(y)] && over[String(y)][k]; if (o) return [o];
  var fx = { nouvelan: '01-01', epiphanie: '01-06', noel_orth: '01-07', assomption: '08-15', toussaint: '11-01', noel: '12-25' };
  if (fx[k]) return [y + '-' + fx[k]];
  var p = fetePaques(y), pm = { rameaux: -7, vendredi_saint: -2, paques: 0, ascension: 39, pentecote: 49 };
  if (pm[k] !== undefined) return [feteDecal_(p, pm[k])];
  if (k === 'paques_orth') return [feteYmd_(fetePaquesOrth(y))];
  var t = FETES_TABLE[String(y)] || {}, out = [];
  if (t[k]) out.push(t[k]); if (t[k + '2']) out.push(t[k + '2']);
  return out;
}
// Jour d'envoi des vœux (la veille pour les fêtes juives, qui commencent le soir)
function feteEnvoi(k, date) { var f = feteDef(k); if (!f || !f.veille) return date; var d = new Date(date + 'T12:00:00Z'); return feteYmd_(new Date(d.getTime() - 864e5)); }
// Fêtes entre deux dates (incluses) : [{ k, date, envoi, f }]
function fetesEntre(d1, d2, over) {
  var out = [], y1 = +String(d1).slice(0, 4), y2 = +String(d2).slice(0, 4);
  for (var y = y1; y <= y2; y++) FETES.forEach(function (f) { feteDates(f.k, y, over).forEach(function (d) { if (d >= d1 && d <= d2) out.push({ k: f.k, date: d, envoi: feteEnvoi(f.k, d), f: f }); }); });
  return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
}
// Texte des vœux. o = { prenom, tu, en, de, annee }
function feteTexte(k, o) {
  o = o || {}; var f = feteDef(k); if (!f) return { titre: '', corps: '', msg: '' };
  var tu = !!o.tu, v = function (a, b) { return tu ? b : a; }, an = o.annee || '';
  var FR = {
    nouvelan: 'Je ' + v('vous', 'te') + ' souhaite une très belle année ' + an + ' : la santé, la sérénité et beaucoup de beaux moments avec ' + v('vos', 'tes') + ' proches.',
    epiphanie: 'Je ' + v('vous', 'te') + ' souhaite une belle fête de l\'Épiphanie. Que cette nouvelle année ' + v('vous', 'te') + ' apporte douceur et lumière.',
    rameaux: 'En ce dimanche des Rameaux, je ' + v('vous', 'te') + ' adresse mes pensées les plus chaleureuses, à ' + v('vous', 'toi') + ' et à ' + v('vos', 'tes') + ' proches.',
    vendredi_saint: 'En ce Vendredi saint, une pensée amicale et respectueuse pour ' + v('vous', 'toi') + ' et ' + v('les vôtres', 'les tiens') + '.',
    paques: 'Je ' + v('vous', 'te') + ' souhaite de très joyeuses fêtes de Pâques, pleines de joie et de renouveau, entouré(e) de ceux que ' + v('vous aimez', 'tu aimes') + '.',
    ascension: 'Belle fête de l\'Ascension ! Je ' + v('vous', 'te') + ' souhaite une journée lumineuse et paisible.',
    pentecote: 'Belle fête de Pentecôte ! Que cette journée ' + v('vous', 't\'') + (tu ? '' : ' ') + 'apporte paix et élan.',
    assomption: 'Je ' + v('vous', 'te') + ' souhaite une belle fête de l\'Assomption, en toute sérénité.',
    toussaint: 'En ce jour de Toussaint, une pensée affectueuse pour ' + v('vous', 'toi') + ' et pour tous ceux qui ' + v('vous', 'te') + ' sont chers.',
    noel: 'Je ' + v('vous', 'te') + ' souhaite un très joyeux Noël, plein de chaleur et de douceur, entouré(e) de ceux que ' + v('vous aimez', 'tu aimes') + '.',
    noel_orth: 'Je ' + v('vous', 'te') + ' souhaite un très joyeux Noël, dans la paix et la joie, avec ' + v('vos', 'tes') + ' proches.',
    paques_orth: 'Christ est ressuscité ! Je ' + v('vous', 'te') + ' souhaite de très belles fêtes de Pâques, dans la joie et la lumière.',
    ramadan: 'Je ' + v('vous', 'te') + ' souhaite un excellent mois de Ramadan, plein de sérénité, de partage et de belles soirées en famille. Ramadan Moubarak !',
    laylat: 'En cette Nuit du Destin, je ' + v('vous', 'te') + ' adresse mes pensées les plus chaleureuses, à ' + v('vous', 'toi') + ' et à ' + v('vos', 'tes') + ' proches.',
    aid_fitr: 'Aïd el-Fitr Moubarak ! Je ' + v('vous', 'te') + ' souhaite une très belle fête, dans la joie et le partage, avec ceux que ' + v('vous aimez', 'tu aimes') + '.',
    aid_adha: 'Aïd Moubarak ! Je ' + v('vous', 'te') + ' souhaite une très belle fête de l\'Aïd al-Adha, entouré(e) de ' + v('votre', 'ta') + ' famille et de ' + v('vos', 'tes') + ' proches.',
    hegire: 'Bonne et heureuse année hégirienne ! Qu\'elle ' + v('vous', 't\'') + (tu ? '' : ' ') + 'apporte paix, santé et sérénité.',
    mawlid: 'Mawlid Moubarak ! Je ' + v('vous', 'te') + ' souhaite une belle fête, dans la paix et la joie.',
    pourim: 'Pourim Saméa\'h ! Je ' + v('vous', 'te') + ' souhaite une fête joyeuse et pleine de rires.',
    pessah: '\'Hag Pessa\'h Saméa\'h ! Je ' + v('vous', 'te') + ' souhaite une très belle fête de Pessa\'h, entouré(e) de ' + v('vos', 'tes') + ' proches.',
    chavouot: 'Chavouot Saméa\'h ! Je ' + v('vous', 'te') + ' souhaite une belle fête, douce et lumineuse.',
    roch: 'Chana Tova ! Je ' + v('vous', 'te') + ' souhaite une année douce comme le miel, pleine de santé et de joie.',
    kippour: 'À l\'approche de Yom Kippour, je ' + v('vous', 'te') + ' souhaite un jeûne facile. Gmar \'Hatima Tova.',
    souccot: '\'Hag Souccot Saméa\'h ! Je ' + v('vous', 'te') + ' souhaite une très belle fête de Souccot.',
    hanoucca: '\'Hag Hanoucca Saméa\'h ! Que la lumière de Hanoucca illumine ' + v('votre foyer', 'ton foyer') + ' et ' + v('votre', 'ton') + ' cœur.',
    diwali: 'Joyeux Diwali ! Que cette fête des lumières ' + v('vous', 't\'') + (tu ? '' : ' ') + 'apporte joie, prospérité et sérénité.',
    holi: 'Joyeux Holi ! Je ' + v('vous', 'te') + ' souhaite une fête pleine de couleurs et de joie.',
    vesak: 'Joyeux Vesak ! Je ' + v('vous', 'te') + ' souhaite une journée de paix et de sérénité.',
    lunaire: 'Bonne année lunaire ! Je ' + v('vous', 'te') + ' souhaite santé, bonheur et prospérité pour cette nouvelle année.'
  };
  var EN = {
    nouvelan: 'Wishing you a wonderful ' + an + ': good health, peace of mind and many happy moments with your loved ones.',
    epiphanie: 'Wishing you a happy Epiphany and a bright new year.', rameaux: 'Warm thoughts to you and your loved ones on this Palm Sunday.',
    vendredi_saint: 'On this Good Friday, warm and respectful thoughts to you and yours.', paques: 'Wishing you a very happy Easter, full of joy and renewal.',
    ascension: 'Wishing you a bright and peaceful Ascension Day.', pentecote: 'Wishing you a peaceful and inspiring Pentecost.', assomption: 'Wishing you a serene Feast of the Assumption.',
    toussaint: 'On this All Saints\' Day, warm thoughts for you and all those dear to you.', noel: 'Wishing you a very merry Christmas, full of warmth, surrounded by the people you love.',
    noel_orth: 'Wishing you a very merry Christmas, in peace and joy with your loved ones.', paques_orth: 'Christ is risen! Wishing you a joyful and bright Easter.',
    ramadan: 'Wishing you a blessed month of Ramadan, full of peace and sharing. Ramadan Mubarak!', laylat: 'On this Night of Power, my warmest thoughts to you and your loved ones.',
    aid_fitr: 'Eid Mubarak! Wishing you a beautiful Eid al-Fitr with the people you love.', aid_adha: 'Eid Mubarak! Wishing you a beautiful Eid al-Adha with your family and friends.',
    hegire: 'Happy Islamic New Year! May it bring you peace, health and serenity.', mawlid: 'Mawlid Mubarak! Wishing you a peaceful and joyful celebration.',
    pourim: 'Purim Sameach! Wishing you a joyful celebration.', pessah: 'Chag Pesach Sameach! Wishing you a wonderful Passover with your loved ones.',
    chavouot: 'Chag Shavuot Sameach! Wishing you a sweet and bright celebration.', roch: 'Shana Tova! Wishing you a year as sweet as honey, full of health and joy.',
    kippour: 'As Yom Kippur approaches, I wish you an easy fast. G\'mar Chatima Tova.', souccot: 'Chag Sukkot Sameach! Wishing you a wonderful Sukkot.',
    hanoucca: 'Happy Hanukkah! May its light brighten your home and your heart.', diwali: 'Happy Diwali! May the festival of lights bring you joy, prosperity and peace.',
    holi: 'Happy Holi! Wishing you a celebration full of colour and joy.', vesak: 'Happy Vesak! Wishing you a day of peace and serenity.', lunaire: 'Happy Lunar New Year! Wishing you health, happiness and prosperity.'
  };
  var titre = f.titre + (k === 'nouvelan' && an ? ' ' + an : ''), corps = (o.en ? EN : FR)[k] || '';
  var bonj = o.en ? 'Dear ' + (o.prenom || 'friend') + ',' : 'Bonjour' + (o.prenom ? ' ' + o.prenom : '') + ' 🌿';
  var fin = o.en ? 'With my warmest wishes,' : (tu ? 'Je t\'embrasse,' : 'Bien chaleureusement,');
  if (f.respect) fin = o.en ? 'Warm regards,' : (tu ? 'Amitiés,' : 'Bien amicalement,');
  return { titre: titre, corps: corps, bonjour: bonj, fin: fin, msg: f.em + ' ' + titre + '\n\n' + bonj + '\n\n' + corps + '\n\n' + fin + '\n' + (o.de || '') };
}
// Fêtes suivies : réglages { mode: 'toutes' | 'choix', keys: [] }
function fetesSuivies(pref) { if (!pref || pref.mode !== 'choix') return FETES.map(function (f) { return f.k; }); return (pref.keys || []).filter(function (k) { return !!feteDef(k); }); }
// ═══ FETES-COMMUN-FIN ═══

// ═══════════════════════════════════════════════════════════════════
// v3.89 — VŒUX DE FÊTES : réglages par utilisateur, choix du contact (voeux.html), envoi automatique d'un e-mail HTML aux couleurs de la fête
// c.voeux = { fetes:[k], accord:{le, src:'membre'|'contact', par}, stop, majLe, tok, envoyes:{ 'k|date': {le, par, canal} } }
// user.voeux = { mode:'toutes'|'choix', keys:[k], auto:bool, heure:0-23 }
// ═══════════════════════════════════════════════════════════════════
function voeuxPrefSan_(v) {
  v = v || {}; var h = parseInt(v.heure, 10);
  return { mode: v.mode === 'choix' ? 'choix' : 'toutes', keys: (Array.isArray(v.keys) ? v.keys : []).filter(function (k) { return !!feteDef(k); }).slice(0, 60), auto: !!v.auto, heure: isNaN(h) || h < 0 || h > 23 ? 9 : h };
}
function voeuxOver_(db) { return (db.config && db.config.params && db.config.params.fetesDates) || {}; }
function voeuxSuit_(u, k) { var v = u && u.voeux; return !!v && fetesSuivies(v).indexOf(k) >= 0; }
function voeuxUsers_(db) {
  var rp = (db.config && db.config.rootProfile) || {}, rd = {}; try { rd = JSON.parse(PropertiesService.getScriptProperties().getProperty('root_digest') || '{}'); } catch (e) {}
  var L = [{ id: 'root', nom: ADMIN_NOM, role: 'admin', tags: [], email: rp.email || rd.email || MON_EMAIL, tel: rp.tel || '', photo: rp.photo || '', tz: rp.tz || '', voeux: rp.voeux || null, sig: rp.sig || null, sigQr: rp.sigQr || '' }];
  (db.users || []).forEach(function (u) { if (u && u.actif !== false && !u.pending) L.push(u); });
  return L;
}
// Qui envoie les vœux de la fête k à c : le premier, dans l'ordre gestionnaire(s) → parrain → super-admin, qui a activé l'envoi automatique et suit cette fête
function voeuxExpediteur_(c, k, users) {
  var noms = suivis_(c).slice(), ref = String(c.refere || '');
  if (ref) users.forEach(function (u) { if ((u.nom === ref || (u.tags || []).indexOf(ref) >= 0) && noms.indexOf(u.nom) < 0) noms.push(u.nom); });
  if (noms.indexOf(ADMIN_NOM) < 0) noms.push(ADMIN_NOM);
  for (var i = 0; i < noms.length; i++) { var u = users.filter(function (x) { return x.nom === noms[i]; })[0]; if (u && u.voeux && u.voeux.auto && voeuxSuit_(u, k)) return u; }
  return null;
}
function voeuxTok_(c) { c.voeux = c.voeux || {}; if (!c.voeux.tok) c.voeux.tok = 'v' + Utilities.getUuid().replace(/-/g, '').slice(0, 22); return c.voeux.tok; }
function voeuxTu_(c) { return !!(c.registre && c.registre !== 'pro'); }
function voeuxMailHtml_(db, u, c, k, date) {
  var f = feteDef(k), an = String(date).slice(0, 4), tx = feteTexte(k, { prenom: String(c.prenom || '').split(/\s+/)[0], tu: voeuxTu_(c), annee: an, de: u.nom });
  var c0 = f.c[0], c1 = f.c[1], or = f.c[2], fond = f.c[3], sg = sigMail_(db, u), lien = APP_PUBLIC_URL + 'voeux.html?t=' + encodeURIComponent(voeuxTok_(c));
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:' + fond + '">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + fond + ';padding:24px 10px"><tr><td align="center">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.08)">'
    + '<tr><td align="center" bgcolor="' + c0 + '" style="background:' + c0 + ';background-image:linear-gradient(135deg,' + c0 + ',' + c1 + ');padding:34px 24px 30px">'
    + '<div style="font-size:30px;line-height:1.2;letter-spacing:6px">' + f.motif + '</div>'
    + '<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:38px;line-height:1.15;color:' + or + ';margin:14px 0 6px;font-weight:bold">' + h_(tx.titre) + '</div>'
    + '<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:rgba(255,255,255,.85);letter-spacing:1px;text-transform:uppercase">' + h_(f.l) + ' · de la part de ' + h_(u.nom) + '</div>'
    + '</td></tr>'
    + '<tr><td align="center" style="padding:0"><div style="height:4px;background:' + or + ';background-image:linear-gradient(90deg,' + c1 + ',' + or + ',' + c1 + ')"></div></td></tr>'
    + '<tr><td style="padding:30px 34px 8px;font-family:Arial,Helvetica,sans-serif;color:#24312A;font-size:17px;line-height:1.7">'
    + '<p style="margin:0 0 14px;font-weight:bold;font-size:18px">' + h_(tx.bonjour) + '</p>'
    + '<p style="margin:0 0 18px">' + h_(tx.corps) + '</p>'
    + '<p style="margin:0 0 4px">' + h_(tx.fin) + '</p>'
    + '<p style="margin:0 0 6px;font-weight:bold;color:' + c0 + '">' + h_(u.nom) + '</p>'
    + '</td></tr>'
    + '<tr><td align="center" style="padding:6px 0 18px;font-size:22px;letter-spacing:10px;color:' + or + '">✦ ✦ ✦</td></tr>'
    + (sg.html ? '<tr><td style="padding:0 34px 24px">' + sg.html + '</td></tr>' : '')
    + '<tr><td style="background:' + fond + ';padding:16px 26px;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.6;color:#7A857E;text-align:center">'
    + 'Vous recevez ces vœux parce que vous avez souhaité les recevoir de Water Life High Tech.<br><a href="' + lien + '" style="color:' + c0 + '">Choisir mes fêtes ou ne plus recevoir de vœux</a><br>Water Life High Tech — association indépendante de la société OlyLife.'
    + '</td></tr></table></td></tr></table></body></html>';
  return { html: html, inline: sg.inline || {}, sujet: f.em + ' ' + tx.titre + ' — ' + u.nom, texte: tx.bonjour + '\n\n' + tx.corps + '\n\n' + tx.fin + '\n' + u.nom + '\n\n' + 'Choisir mes fêtes ou ne plus recevoir de vœux : ' + lien };
}
function voeuxEnvoyer_(db, u, c, k, date) {
  var m = voeuxMailHtml_(db, u, c, k, date), rep = u.id === 'root' ? (u.email || MON_EMAIL) : (emailDe_(db, u.nom) || u.email || '');
  var opt = { to: c.email, subject: m.sujet, htmlBody: m.html, body: m.texte, name: u.nom + ' · Water Life High Tech' };
  if (rep) opt.replyTo = rep; if (m.inline && Object.keys(m.inline).length) opt.inlineImages = m.inline;
  MailApp.sendEmail(opt);
  c.voeux.envoyes = c.voeux.envoyes || {}; c.voeux.envoyes[k + '|' + date] = { le: now_(), par: u.nom, canal: 'email-auto' };
  c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_vx' + Math.floor(Math.random() * 1000), ts: now_(), auteur: 'système', role: 'systeme', type: 'systeme', texte: '🎉 Vœux envoyés automatiquement par e-mail (' + feteDef(k).l + ') au nom de ' + u.nom });
}
// Appelé chaque heure par envoyerDigests : chaque utilisateur envoie, à son heure et dans son fuseau, les vœux des fêtes du jour à ses contacts
function voeuxAuto_(db) {
  var users = voeuxUsers_(db), over = voeuxOver_(db), n = 0;
  users.forEach(function (u) {
    if (!u.voeux || !u.voeux.auto) return;
    var tz = u.tz || FUSEAU, now = new Date(), heure = parseInt(Utilities.formatDate(now, tz, 'H'), 10), jour = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
    if (heure !== (u.voeux.heure === undefined ? 9 : u.voeux.heure)) return;
    var y = +jour.slice(0, 4), fetes = [];
    [y, y + 1].forEach(function (yy) { FETES.forEach(function (f) { if (f.noAuto || !voeuxSuit_(u, f.k)) return; feteDates(f.k, yy, over).forEach(function (d) { if (feteEnvoi(f.k, d) === jour) fetes.push({ k: f.k, date: d }); }); }); });
    if (!fetes.length) return;
    (db.contacts || []).forEach(function (c) {
      var v = c && c.voeux; if (!v || v.stop || !v.accord || !c.email || !/@/.test(c.email)) return;
      fetes.forEach(function (fx) {
        if ((v.fetes || []).indexOf(fx.k) < 0 || (v.envoyes && v.envoyes[fx.k + '|' + fx.date])) return;
        var ex = voeuxExpediteur_(c, fx.k, users); if (!ex || ex.id !== u.id) return;
        try { if (MailApp.getRemainingDailyQuota() < 5) return; } catch (q) {}
        try { voeuxEnvoyer_(db, u, c, fx.k, fx.date); n++; } catch (e) { Logger.log('vœux ' + fx.k + ' : ' + e); }
      });
    });
  });
  if (n) { saveDB_(db); Logger.log('🎉 vœux envoyés automatiquement : ' + n); }
  return n;
}
// ▶ À exécuter depuis l'éditeur pour recevoir un exemple de chaque e-mail de vœux (sur l'adresse du super-admin)
function testerVoeux() {
  var db = getDB_(), u = voeuxUsers_(db)[0], c = { prenom: 'Paul', registre: 'pro', voeux: { tok: 'vEXEMPLE0000000000000' }, email: u.email };
  ['noel', 'aid_fitr', 'roch', 'diwali', 'toussaint'].forEach(function (k) { var m = voeuxMailHtml_(db, u, c, k, '2027-01-01'); MailApp.sendEmail({ to: u.email, subject: '[Exemple] ' + m.sujet, htmlBody: m.html, inlineImages: m.inline, name: u.nom + ' · Water Life High Tech' }); });
  Logger.log('5 exemples envoyés à ' + u.email);
}
function voeuxByTok_(db, tok) { tok = String(tok || '').trim(); if (tok.length < 12) return null; for (var i = 0; i < db.contacts.length; i++) { var c = db.contacts[i]; if (c.voeux && c.voeux.tok === tok) return c; } return null; }
function handleVoeuxPublic_(db, req, op) {
  var c = voeuxByTok_(db, req.t); if (!c) return out_({ ok: false, error: 'lien' });
  var cache = CacheService.getScriptCache(), ck = 'vx_' + String(req.t).slice(0, 24), n = parseInt(cache.get(ck) || '0', 10) + 1; cache.put(ck, String(n), 3600);
  if (n > 60) return out_({ ok: false, error: 'trop' });
  var v = c.voeux, info = function () { return { ok: true, prenom: String(c.prenom || '').split(/\s+/)[0], par: v.demandePar || '', trads: FETES_TRADS, fetes: FETES.map(function (f) { return { k: f.k, l: f.l, em: f.em, trad: f.trad }; }), choisies: v.accord && !v.stop ? (v.fetes || []) : [], accordLe: v.accord && !v.stop ? v.accord.le : '', stop: !!v.stop }; };
  if (op === 'voeuxInfo') return out_(info());
  var keys = (Array.isArray(req.keys) ? req.keys : []).filter(function (k) { return !!feteDef(k); }), qui = ((c.prenom || '') + ' ' + (c.nom || '')).trim();
  if (keys.length && req.accord !== true) return out_({ ok: false, error: 'accord' });
  v.majLe = now_();
  if (keys.length) { v.fetes = keys; v.accord = { le: now_(), src: 'contact', par: qui }; v.stop = false; }
  else { v.fetes = []; v.accord = null; v.stop = true; }
  c.journal = c.journal || []; c.journal.push({ id: 'j_' + Date.now() + '_vc', ts: now_(), auteur: qui || 'contact', role: '', type: 'systeme', texte: keys.length ? '🎉 ' + qui + ' a choisi de recevoir des vœux pour : ' + keys.map(function (k) { return feteDef(k).l; }).join(', ') : '🎉 ' + qui + ' ne souhaite plus recevoir de vœux de fêtes' });
  c.lastActivity = now_(); saveDB_(db);
  try { pushSend_(db, usersByNoms_(db, suivis_(c)), '🎉 Vœux de fêtes — ' + qui, keys.length ? keys.length + ' fête(s) choisie(s)' : 'ne souhaite plus recevoir de vœux', APP_PUBLIC_URL + '?go=c:' + encodeURIComponent(c.id)); } catch (e) {}
  return out_(info());
}
// ═══════════════════════════════════════════════════════════════════
// OUTILS DE DIAGNOSTIC ET DE RÉCUPÉRATION DE LA BASE (intégrés en v3.63)
//   diagnostic()            → où est la base, combien de contacts, autres fichiers, sauvegardes (ne modifie rien)
//   reparerBase(id)         → repointe le CRM sur le bon fichier
//   versionsBase()          → versions du fichier gardées par Drive · restaurerVersion(rev) → remet une version
//   verifierBase()          → contrôle de santé · listerAcces() → accès, codes, journal admin
// ═══════════════════════════════════════════════════════════════════
function diagnostic() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('owlht_db_file_id');
  Logger.log('════ DIAGNOSTIC CRM OlyLife ════');
  Logger.log('Projet : ' + ScriptApp.getScriptId());
  Logger.log('');
  Logger.log('1) Où le script croit-il que la base se trouve ?');
  Logger.log('   owlht_db_file_id = ' + (id || '(VIDE — le script ne sait plus où est la base)'));
  if (id) {
    try {
      var f = DriveApp.getFileById(id);
      var db = JSON.parse(f.getBlob().getDataAsString());
      Logger.log('   fichier : ' + f.getName() + ' · modifié le ' + f.getLastUpdated() + ' · corbeille : ' + f.isTrashed());
      Logger.log('   >>> ' + (db.contacts || []).length + ' contacts, ' + (db.users || []).length + ' accès');
    } catch (e) { Logger.log('   fichier INACCESSIBLE : ' + e.message); }
  }

  Logger.log('');
  Logger.log('2) Tous les fichiers CRM_OlyLife_WLHT_DB.json du Drive');
  var it = DriveApp.getFilesByName('CRM_OlyLife_WLHT_DB.json'), n = 0;
  while (it.hasNext()) {
    var g = it.next(), c = '?', u = '?';
    try { var d = JSON.parse(g.getBlob().getDataAsString()); c = (d.contacts || []).length; u = (d.users || []).length; } catch (e) {}
    n++;
    Logger.log('   ' + n + ') ' + c + ' contacts · ' + u + ' accès · modifié ' + g.getLastUpdated() + (g.isTrashed() ? ' · DANS LA CORBEILLE' : '') + '\n      ID = ' + g.getId());
  }
  if (!n) Logger.log('   (aucun fichier de ce nom)');

  Logger.log('');
  Logger.log('3) Les 12 dernières sauvegardes automatiques');
  var fo = DriveApp.getFoldersByName('CRM OlyLife — Sauvegardes');
  if (!fo.hasNext()) Logger.log('   (dossier de sauvegardes introuvable)');
  else {
    var fl = [], i2 = fo.next().getFiles();
    while (i2.hasNext()) { var b = i2.next(); if (b.getName().indexOf('CRM_OlyLife_') === 0) fl.push(b); }
    fl.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
    if (!fl.length) Logger.log('   (dossier vide)');
    fl.slice(0, 12).forEach(function (b) {
      var c = '?', u = '?';
      try { var d = JSON.parse(b.getBlob().getDataAsString()); c = (d.contacts || []).length; u = (d.users || []).length; } catch (e) {}
      Logger.log('   ' + b.getName() + '  →  ' + c + ' contacts · ' + u + ' accès');
    });
  }

  Logger.log('');
  Logger.log('4) Code d\'accès super-admin');
  Logger.log('   propriété ADMIN_CODE = ' + (p.getProperty('ADMIN_CODE') ? '(renseignée)' : '(vide → c\'est celui écrit dans le fichier qui sert)'));
  Logger.log('════ FIN ════');
}

// ▶ Repointer le CRM sur le BON fichier de base.
//   Copier l'ID affiché au point 2) du diagnostic, entre les guillemets.
function reparerBase(fileId) {
  if (!fileId) throw new Error('Indiquez l\'ID affiché par diagnostic(), ex : reparerBase("1AbC...")');
  var f = DriveApp.getFileById(fileId);
  if (f.isTrashed()) f.setTrashed(false);
  var db = JSON.parse(f.getBlob().getDataAsString());
  if (!db.contacts) throw new Error('Ce fichier n\'est pas une base CRM valide.');
  PropertiesService.getScriptProperties().setProperty('owlht_db_file_id', fileId);
  Logger.log('✅ Base repointée sur ' + f.getName() + ' : ' + db.contacts.length + ' contacts, ' + (db.users || []).length + ' accès.');
  Logger.log('Rechargez le CRM dans le navigateur.');
}

function versionsBase_fid_() {
  var id = PropertiesService.getScriptProperties().getProperty('owlht_db_file_id');
  if (!id) throw new Error('Base introuvable (propriété owlht_db_file_id vide)');
  return id;
}
function versionsBase_api_(url) {
  var r = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Drive a répondu ' + r.getResponseCode() + ' : ' + r.getContentText().slice(0, 300));
  return r;
}

// ▶ Liste les versions du fichier de base conservées par Google Drive
function versionsBase() {
  var fid = versionsBase_fid_();
  var j = JSON.parse(versionsBase_api_('https://www.googleapis.com/drive/v3/files/' + fid +
    '/revisions?pageSize=200&fields=revisions(id,modifiedTime,size)').getContentText());
  var revs = (j.revisions || []).reverse();   // la plus récente d'abord
  Logger.log('════ VERSIONS DU FICHIER DE BASE ════');
  if (!revs.length) { Logger.log('Aucune version conservée.'); return; }
  revs.slice(0, 15).forEach(function (rv) {
    var c = '?', u = '?';
    try {
      var d = JSON.parse(versionsBase_api_('https://www.googleapis.com/drive/v3/files/' + fid +
        '/revisions/' + rv.id + '?alt=media').getContentText());
      c = (d.contacts || []).length; u = (d.users || []).length;
    } catch (e) { c = 'illisible'; }
    Logger.log(c + ' contacts · ' + u + ' accès   ·   ' + rv.modifiedTime + '   ·   version ' + rv.id);
  });
  Logger.log('Choisissez la version la plus récente qui a vos contacts,');
  Logger.log('puis : restaurerVersion("le numéro de version")');
  Logger.log('════ FIN ════');
}

// ▶ Remet la version choisie (une sauvegarde de sécurité est faite avant)
function restaurerVersion(revId) {
  if (!revId) throw new Error('Indiquez le numéro de version affiché par versionsBase()');
  var fid = versionsBase_fid_();
  var txt = versionsBase_api_('https://www.googleapis.com/drive/v3/files/' + fid + '/revisions/' + revId + '?alt=media').getContentText();
  var db = JSON.parse(txt);
  if (!db || !db.contacts || !db.contacts.length) throw new Error('Cette version ne contient aucun contact — choisissez-en une autre.');
  dossierSauvegardes_().createFile('CRM_OlyLife_avant-restauration_' +
    Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd_HHmm') + '.json',
    DriveApp.getFileById(fid).getBlob().getDataAsString(), 'application/json');
  DriveApp.getFileById(fid).setContent(txt);
  Logger.log('✅ Base restaurée : ' + db.contacts.length + ' contacts, ' + (db.users || []).length + ' accès.');
  Logger.log('Rechargez le CRM dans le navigateur.');
}

// ▶ Contrôle de santé — à lancer quand on veut, ne modifie rien
function verifierBase() {
  var db = getDB_();
  Logger.log('✅ Base lisible : ' + db.contacts.length + ' contacts · ' + db.users.length + ' accès · ' +
             (db.leads || []).length + ' demandes.');
  var fid = PropertiesService.getScriptProperties().getProperty(DB_FILE_KEY);
  var f = DriveApp.getFileById(fid);
  Logger.log('Fichier : ' + f.getName() + ' · ' + Math.round(f.getSize() / 1024) + ' Ko · modifié le ' + f.getLastUpdated());
}
// ▶ Liste les accès (nom, rôle, code, jeton) et les 15 dernières lignes du journal d'administration
function listerAcces() {
  var db = getDB_();
  Logger.log('Base : ' + db.contacts.length + ' contacts · ' + db.users.length + ' accès');
  db.users.forEach(function (u) {
    Logger.log((u.actif === false ? '⛔ ' : u.pending ? '⏳ ' : '✅ ') + u.nom + ' · ' + u.role + ' · code ' + u.code + ' · jeton ' + (u.pubToken ? 'oui' : 'non'));
  });
  Logger.log('Dernières entrées du journal admin :');
  (db.adminLog || []).slice(0, 15).forEach(function (l) { Logger.log(l.ts + ' · ' + l.par + ' · ' + l.action + ' · ' + l.detail); });
}
