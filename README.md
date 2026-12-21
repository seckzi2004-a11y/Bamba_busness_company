# Bamba Business Company — site vitrine

Site statique (HTML, CSS, JavaScript), sans installation ni compilation. Thème noir et or.

## Ouvrir dans Visual Studio Code

1. Installez [Visual Studio Code](https://code.visualstudio.com/).
2. Menu **Fichier > Ouvrir le dossier**, choisissez ce dossier.
3. Acceptez d'installer l'extension recommandée **Live Server**.
4. Clic droit sur `index.html`, puis **Open with Live Server**. Le site s'ouvre sur `http://127.0.0.1:5500` et se rafraîchit à chaque sauvegarde.

> Ouvrir `index.html` en double-cliquant ne charge pas le catalogue (le navigateur bloque la lecture de `data/catalogue.json`). Utilisez Live Server.

## Où modifier quoi

| Je veux changer…                            | Fichier                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| Les textes, le titre, les trois atouts      | `index.html`                                                                        |
| Les couleurs, polices, espacements          | `css/style.css` (variables en haut du fichier)                                      |
| Le comportement du catalogue                | `js/app.js`                                                                         |
| Les articles, prix, catégories, coordonnées | `data/catalogue.json`                                                               |
| Le logo                                     | `assets/logo.png` (complet), `assets/logo-mark.png` (en-tête), `assets/favicon.png` |
| Les photos des articles                     | `images/products/`                                                                  |

## Ajouter ou modifier des articles

### Méthode simple : la page de gestion

1. Avec Live Server, ouvrez `http://127.0.0.1:5500/admin.html` (cette page n'est liée nulle part sur le site).
2. Ajoutez vos articles (nom, catégorie, prix en FCFA, photo) et vos coordonnées, dont le numéro WhatsApp avec l'indicatif, par exemple `221765817386`.
3. Cliquez sur **Exporter** : le navigateur télécharge `catalogue.json` et les nouvelles photos.
4. Remplacez `data/catalogue.json` et mettez les photos dans `images/products/`.

### Méthode manuelle

Ajoutez un bloc dans `data/catalogue.json` :

```json
{
  "id": "tv-55",
  "name": "Téléviseur 55 pouces",
  "cat": "Téléviseurs",
  "price": 250000,
  "desc": "4K, Smart TV.",
  "img": "images/products/tv-55.jpg",
  "available": true
}
```

La catégorie doit exister dans la liste `categories` du même fichier. Mettez `"available": false` pour afficher « Rupture de stock ».

### Les articles d'exemple

Les 3 articles marqués `"example": true` ne s'affichent qu'en local, jamais sur le site en ligne. Supprimez-les quand vous avez vos vrais articles.

## Mettre le site en ligne avec GitHub Pages

1. Créez un compte sur [github.com](https://github.com) puis un nouveau dépôt, par exemple `bamba-business-company`.
2. Dans VS Code : onglet **Source Control**, **Initialize Repository**, saisissez un message (« Premier envoi »), **Commit**, puis **Publish Branch** vers votre dépôt GitHub.
3. Sur GitHub : **Settings > Pages**. Sous _Build and deployment_, choisissez **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
4. Après 1 à 2 minutes, le site est disponible sur `https://VOTRE-NOM.github.io/bamba-business-company/`.

Pour chaque mise à jour : modifiez, **Commit**, **Push**. Le site se met à jour tout seul.

### Nom de domaine personnalisé (facultatif)

Dans **Settings > Pages > Custom domain**, saisissez votre domaine, puis ajoutez chez votre registrar l'enregistrement DNS indiqué par GitHub.

## À savoir

- La page `admin.html` est accessible à qui connaît son adresse, mais elle ne peut rien modifier en ligne : elle ne fait que fabriquer des fichiers sur l'ordinateur de la personne qui l'utilise. Vous pouvez aussi ne pas la mettre sur GitHub (ajoutez `admin.html` et `js/admin.js` à `.gitignore`).
- Les commandes se font par WhatsApp : il n'y a pas de paiement en ligne sur ce site.
