# Bookmark Steward — Browser Edition
**v1.0.0-beta.1 · Public beta / Bêta publique**  
Hillier Information Protection Solutions Inc. (Hillier IPS)  
*Engineer First. Assure Always.*

[English](#english) · [Français](#français) · [Releases](https://github.com/pjhillier/Bookmark-Steward/releases)

## English
Bookmark Steward is a free, local bookmark manager and intelligent maintenance utility. Organize bookmarks and folders, remove redundant copies, review age and usage, assess URL privacy, and recover eligible deleted entries. It operates directly on the active browser's bookmark tree. No accounts, advertising, telemetry, external service, desktop application, or pairing codes.

**Status:** public testing preview, not a production security approval. Chrome and Edge are the initial targets; the English Alpha.5.1 baseline was functionally accepted by the publisher in both. Beta.1 adds English/Canadian French UI and Help; actual bilingual browser acceptance and independent security review are outstanding. Other browsers are not claimed supported.

### Install or update
1. Download the **extension ZIP** from [Releases](https://github.com/pjhillier/Bookmark-Steward/releases), not GitHub's automatically generated source archive.
2. Extract the ZIP to a permanent directory. Use a disposable signed-out browser profile and retain an independent bookmark export.
3. In Chrome visit `chrome://extensions`; in Edge visit `edge://extensions`. Enable Developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
4. Click the Bookmark Steward extension icon (use the puzzle-piece menu and pin if necessary). It opens a full tab and scans the current profile. Select **EN / FR** in the header to change language; the view reloads and rescans. No separate application is required.
5. Existing users: complete or safely stop operations, export important recovery snapshots, replace files in the **same extension directory**, and use **Reload** instead of uninstalling. Uninstalling or changing extension identity can remove access to recovery history.

### Main workspaces
- **Overview:** inventory, actionable statistics and recommended maintenance.
- **Bookmarks:** search, folder search, alphabetical display, create, edit, move, protect, organize and delete.
- **Clean Up:** preview, select and remove duplicates; review age/usage and privacy; find empty or exact replicated sibling folder trees. Verified backups precede mutations.
- **Recovery:** inspect receipts, download JSON snapshots, restore eligible acknowledged deletions, remove obsolete finalized recovery points.
- **Help:** searchable guide and F1. See [English guide](docs/USER-GUIDE-EN.md) and [Guide français](docs/GUIDE-FR.md).

### Important safety notes
Account-associated changes may synchronize to other devices. Use a disposable profile for initial tests; do not edit elsewhere during maintenance. Recovery is not exact rollback: IDs, order and dates may change, and interrupted/unconfirmed changes and merges require manual review. Local and exported snapshots contain sensitive plaintext data; keep them private. SHA-256 detects corruption, not malicious modification of both content and hash. No live link availability checking is included. Do not bypass browser or organizational security restrictions.

See [security policy](SECURITY.md), [privacy notice](PRIVACY.md), [QA](docs/QA-BETA.1.md), and [native acceptance protocol](docs/NATIVE-ACCEPTANCE.md). Browser-store distribution has not yet been approved.

## Français
Bookmark Steward est un gestionnaire de favoris gratuit et local doté d’outils d’entretien intelligent. Organisez les favoris et dossiers, supprimez les copies redondantes, examinez l’ancienneté et l’utilisation, évaluez la confidentialité des URL et récupérez les entrées supprimées admissibles. L’extension utilise directement l’arborescence du profil actif. Aucun compte, publicité, télémétrie, service externe, logiciel de bureau ni code de jumelage.

**État :** version bêta pour essais publics, sans approbation de sécurité pour la production. Chrome et Edge sont les premières cibles. La base anglaise Alpha.5.1 a été acceptée fonctionnellement par l’éditeur dans les deux navigateurs. Beta.1 ajoute l’interface et l’aide en anglais et en français canadien. L’acceptation bilingue en navigateur réel et l’évaluation indépendante de sécurité restent à compléter. Aucun autre navigateur n’est déclaré compatible.

### Installation ou mise à jour
1. Téléchargez le **ZIP de l’extension** dans [Releases](https://github.com/pjhillier/Bookmark-Steward/releases), plutôt que l’archive de code source générée automatiquement par GitHub.
2. Extrayez le ZIP dans un dossier permanent. Utilisez un profil d’essai jetable sans connexion au compte; conservez un export indépendant des favoris.
3. Ouvrez `chrome://extensions` dans Chrome ou `edge://extensions` dans Edge. Activez le mode développeur et chargez le dossier décompressé contenant `manifest.json`.
4. Cliquez sur l’icône Bookmark Steward (menu des extensions, puis épinglez-la au besoin). Un onglet complet s’ouvre et analyse le profil actuel. Choisissez **EN / FR** dans l’en-tête; la vue se recharge et relance l’analyse.
5. Pour une mise à jour, terminez ou arrêtez les opérations en toute sécurité, exportez les instantanés importants, remplacez les fichiers dans le **même dossier d’extension**, puis actualisez l’extension. La désinstallation ou le changement d’identifiant peut rendre l’historique de récupération inaccessible.

### Utilisation
- **Vue d’ensemble :** inventaire, statistiques interactives et activités recommandées.
- **Favoris :** recherche des favoris et dossiers, tri d’affichage alphabétique, création, modification, déplacement, protection, organisation et suppression.
- **Nettoyage :** aperçu, sélection et suppression des doublons, examen de l’ancienneté et de l’utilisation, confidentialité, arborescences vides ou sœurs strictement identiques. Sauvegarde vérifiée avant modification.
- **Récupération :** relevés, instantanés JSON, restauration des suppressions confirmées admissibles et retrait des points finalisés obsolètes.
- **Aide :** guide interrogeable et F1. Voir le [guide français](docs/GUIDE-FR.md).

### Précautions
Les changements associés au compte peuvent se synchroniser sur d’autres appareils. Utilisez un profil d’essai jetable; ne modifiez pas les favoris ailleurs pendant une opération. La récupération ne constitue pas une restauration exacte : les identifiants, l’ordre et les dates peuvent changer. Les opérations interrompues ou non confirmées et les fusions exigent un examen manuel. Les sauvegardes sont en clair et peuvent contenir des renseignements sensibles. SHA-256 détecte la corruption, pas la modification malveillante du contenu et du condensat. La vérification de disponibilité des liens n’est pas incluse. Ne contournez pas les restrictions de sécurité du navigateur ou de votre organisation.

Consultez la [politique de sécurité](SECURITY.md), l’[avis de confidentialité](PRIVACY.md) et le [rapport d’essais](docs/QA-BETA.1.md). La distribution par les boutiques n’est pas encore approuvée.

## Source and licensing / Code source et licence
Bookmark Steward is released under the [MIT License](LICENSE). Copyright © 2026 Hillier Information Protection Solutions Inc. The licence permits use, modification and redistribution, including commercial use, subject to retaining the copyright and licence notices. / Bookmark Steward est distribué sous la [licence MIT](LICENSE). © 2026 Hillier Information Protection Solutions Inc. La licence autorise l’utilisation, la modification et la redistribution, y compris à des fins commerciales, sous réserve de conserver les avis de droit d’auteur et de licence.
