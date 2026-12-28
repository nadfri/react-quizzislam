# 🕌 Quizz Éducatif sur l'Islam

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)

Une application interactive de quiz éducatif sur l'Islam développée avec React et Firebase.

## 🌐 Application en ligne

**[https://quizzislam.netlify.app/](https://quizzislam.netlify.app/)**

<div align="center">
  <img src="https://quizzislam.netlify.app/images/screenshots/card.webp" alt="Screenshot" width="600">
</div>

## 📝 Description

Cette application de quiz éducatif sur l'Islam permet aux utilisateurs d'approfondir leurs connaissances sur cette religion à travers des questions interactives variées et pédagogiques. Le quiz couvre différents aspects de l'Islam, notamment l'histoire, les pratiques religieuses, les personnages importants et les textes sacrés.

## ✨ Fonctionnalités principales

- 🎯 **Différents niveaux de difficulté** : Débutant, Intermédiaire, Expert
- 📚 **Catégories variées** : Coran, Histoire, Muhammad ﷺ, Les Prophètes, Jurisprudence, Textes en Islam, Les Compagnons, Culture Générale
- 🧠 **Base de connaissances riche** : Environ 1000 questions avec explications détaillées pour chaque réponse
- **Récapitulatif en entraînement et en compétition** : après le quiz, retrouve tes réponses incorrectes, les bonnes réponses et les explications disponibles. En compétition, seules les réponses données avant la fin du chrono sont prises en compte. Le bouton de retour reste accessible même quand le menu du bas se masque.
- 🏆 **Tableau des meilleurs scores** : le score de compétition s’affiche dès la fin du quiz, puis le classement apparaît une fois chargé.
- ⏱️ **Chrono de compétition** : il démarre une fois les questions chargées. Si le chargement échoue, il est possible de réessayer sans relancer la partie.

## 🛠️ Technologies utilisées

- **Frontend** : React.js, React Router, Context API
- **Backend** : Firebase (Authentication, Firestore, Storage)
- **Styling** : SCSS
- **Déploiement** : Netlify

Le [layout partagé](src/App/App.scss) définit les tailles de l’en-tête et du menu. Les pages occupent la hauteur disponible et réservent automatiquement la place du menu ; leur fond peut ainsi se prolonger jusqu’en bas de l’écran.

## 🚀 Installation et démarrage

```bash
# Cloner le dépôt
git clone https://github.com/nadfri/react-quizzislam.git

# Naviguer dans le répertoire
cd react-quizzislam

# Installer les dépendances
npm install

# Configurer les variables d'environnement
# Créez un fichier .env à la racine et ajoutez vos clés Firebase
# Exemple:
# REACT_APP_FIREBASE_API_KEY=votre_api_key
# REACT_APP_FIREBASE_AUTH_DOMAIN=votre_auth_domain
# ...etc

# Démarrer l'application en mode développement
npm start
```

## 📸 Captures d'écran

<div align="center">
  <img src="https://quizzislam.netlify.app/images/screenshots/home.webp" alt="Screenshot" width="250">
  <img src="https://quizzislam.netlify.app/images/screenshots/menu.webp" alt="Screenshot" width="250">
  <img src="https://quizzislam.netlify.app/images/screenshots/settings.webp" alt="Screenshot" width="250">
</div>

<div align="center">
  <img src="https://quizzislam.netlify.app/images/screenshots/training.webp" alt="Screenshot" width="250">
  <img src="https://quizzislam.netlify.app/images/screenshots/competition.webp" alt="Screenshot" width="250">
  <img src="https://quizzislam.netlify.app/images/screenshots/ranking.webp" alt="Screenshot" width="250">
</div>

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 📞 Contact

Pour toute question ou suggestion, n'hésitez pas à me contacter :

- Email: nadfri@gmail.com
- LinkedIn: [Nader FRIGUI](https://www.linkedin.com/in/nader-frigui-23509025/)
