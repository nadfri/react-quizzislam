import './Competition.scss';
import { useState, useEffect, useRef } from 'react';
import { db } from '../../firebase';
import Loader from '../../Components/Loader/Loader';
import correctURL from '../../Sounds/correct.mp3';
import incorrectURL from '../../Sounds/incorrect.mp3';
import Speaker from '../../Components/Speaker/Speaker';
import Pseudo from './Pseudo/Pseudo';
import ProgressBar from '../../Components/ProgressBar/ProgressBar';
import ScoreFinal from '../../Components/ScoreFinal/ScoreFinal';
import { randomize } from '../../utils/randomize';
import { DB_ID, BONUS, DATABASE, MALUS, MIN_POINT } from '../../utils/constants';

function Competition() {
  const interfaceDivRef = useRef(null);
  const scoreRef = useRef(null);
  const transitionRef = useRef(null);

  /*AUDIO*/
  // Créés une seule fois par montage (sinon une requête mp3 à chaque rendu)
  const audiosRef = useRef(null);
  if (audiosRef.current === null) {
    audiosRef.current = {
      correct: new Audio(correctURL),
      incorrect: new Audio(incorrectURL),
    };
  }
  const { correct, incorrect } = audiosRef.current;
  const audios = [correct, incorrect];

  /***STATE HOOKS***/
  // Cette ligne initialise l'état qui contiendra les questions du quiz
  const [state, setState] = useState([]);
  const [originalQuestions, setOriginalQuestions] = useState(null);
  const [countQuestion, setcountQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [chargementQuestions, setChargementQuestions] = useState('pending');
  const [displayQuizz, setDisplayQuizz] = useState(true);
  const [displayPseudo, setDisplayPseudo] = useState(true);
  const [pseudo, setPseudo] = useState('');
  const [skewText, setSkewText] = useState('');
  const [mute, setMute] = useState(
    () => JSON.parse(localStorage.getItem('mute')) || false,
  );
  const [minuteur, setMinuteur] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [point, setPoint] = useState(null);
  const [goodReponse, setGoodreponse] = useState(0);
  const [erreurs, setErreurs] = useState([]);

  /***Chargement des bases de données***/
  useEffect(() => {
    if (chargementQuestions !== 'pending') return;

    let active = true;
    db.collection(DATABASE)
      .doc(DB_ID)
      .get()
      .then((doc) => {
        if (!active) return;
        const questions = doc.data()?.questions;
        if (!Array.isArray(questions) || questions.length === 0) {
          throw new Error('Aucune question disponible en compétition.');
        }
        setOriginalQuestions(questions);
        setState(randomize([...questions]));
        setStartTime(Date.now());
        setChargementQuestions('ready');
      })
      .catch((err) => {
        if (!active) return;
        console.error('Erreur de chargement des questions de compétition :', err);
        setChargementQuestions('error');
      });

    return () => { active = false; };
  }, [chargementQuestions]);

  useEffect(() => () => clearTimeout(transitionRef.current), []);

  // Fonction pour réinitialiser la partie
  const restartGame = () => {
    setcountQuestion(0);
    setScore(0);
    setGoodreponse(0);
    setErreurs([]);
    setSkewText('');
    setPoint(null);
    setMinuteur('start');
    setStartTime(Date.now());

    setState(randomize([...originalQuestions]));
  };

  /***GESTION DES CHOIX DES REPONSES***/
  /*Affichage des choix*/
  const questionCourante = state[countQuestion];
  const displayChoice = questionCourante?.choix
    .map((texte, index) => ({ texte, index }))
    .filter(({ texte }) => texte !== '')
    .map(({ texte, index }) => (
      <button key={index} onClick={(event) => handleChoice(index, event.currentTarget)} className='choice'>
        {texte}
      </button>
    ));

  /*Validation du choix*/
  const handleChoice = (index, boutonChoisi) => {
    if (boutonChoisi.classList.contains('disabled')) return;
    const interfaceDiv = interfaceDivRef.current;
    const btns = interfaceDiv.querySelectorAll('.choice');
    btns.forEach((btn) => btn.classList.add('disabled'));

    const doublePoint = questionCourante.private ? 2 : 1;

    const endTime = Date.now();
    const bonneReponse = Number(questionCourante.reponse) - 1;

    const skews = scoreRef.current.querySelectorAll('.skew');
    skews[0].classList.add('slideSkew');
    skews[1].classList.add('slideSkew');

    if (index === bonneReponse) {
      setGoodreponse((prev) => ++prev);
      boutonChoisi.classList.add('right');
      skews[0].classList.add('green');
      skews[1].classList.add('green');

      let newScore = Math.floor(BONUS + 100 - (endTime - startTime) / 10) * doublePoint;
      newScore = newScore < MIN_POINT * doublePoint ? MIN_POINT * doublePoint : newScore;
      //console.log('Score', newScore);
      setPoint('+' + newScore);
      setScore((prev) => prev + newScore);
      setSkewText('EXACT!');
      correct.currentTime = 0;
      correct.play();
    } else {
      const correction = questionCourante.choix[bonneReponse];
      setErreurs((precedentes) => [
        ...precedentes,
        {
          numero: countQuestion + 1,
          question: questionCourante.question,
          reponseDonnee: questionCourante.choix[index],
          bonneReponse: correction?.trim() ? correction : 'Non renseignée',
          info: questionCourante.info,
        },
      ]);
      boutonChoisi.classList.add('wrong');
      skews[0].classList.add('red');
      skews[1].classList.add('red');

      setPoint(-MALUS);
      setScore((prev) => prev - MALUS);
      setSkewText('FAUX!');
      incorrect.currentTime = 0;
      incorrect.play();
    }

    transitionRef.current = setTimeout(() => {
      interfaceDiv.classList.replace('slideIn', 'slideOut');

      transitionRef.current = setTimeout(() => {
        setcountQuestion((count) => count + 1);
        btns.forEach((btn) => (btn.className = 'choice'));
        interfaceDiv.classList.replace('slideOut', 'slideIn');
        setStartTime(Date.now());
        skews[0].className = 'skew';
        skews[1].className = 'skew point';
      }, 300);
    }, 800);
  };

  const terminerPartie = () => {
    clearTimeout(transitionRef.current);
    setMinuteur('end');
  };

  /***GESTION DE L'AUDIO***/
  for (let audio of audios) audio.muted = mute;
  const toggleMute = () => {
    localStorage.setItem('mute', !mute);
    setMute(!mute);
    for (let audio of audios) audio.muted = mute;
  };

  const startGame = (pseudo) => {
    setMinuteur('start');
    setStartTime(Date.now());
    setDisplayPseudo(false);
    setDisplayQuizz(true);
    setPseudo(pseudo);
  };

  const Double = () => <span className='double'>X2</span>;

  /***RENDU JSX***/
  return (
    <div className='Competition'>
      {displayPseudo && <Pseudo startGame={startGame} />}

      {minuteur === 'start' && chargementQuestions === 'pending' && <Loader />}
      {minuteur === 'start' && chargementQuestions === 'error' && (
        <div className='question-load-error'>
          <p role='alert'>Impossible de charger les questions.</p>
          <button type='button' onClick={() => setChargementQuestions('pending')}>Réessayer</button>
        </div>
      )}
      {displayQuizz && minuteur === 'start' && chargementQuestions === 'ready' && (
        <>
          <div className='etat'>
            <div className='score-container' ref={scoreRef}>
              <div className='score'>{score}</div>
              <div className='skew'>{skewText}</div>
              <div className='skew point'>{point}</div>
            </div>

            <ProgressBar over={terminerPartie} mute={mute} />
          </div>

          <div className='interfaceDiv slideIn' ref={interfaceDivRef}>
            <fieldset>
              <legend>
                Question {countQuestion + 1} {questionCourante?.private && <Double />}
              </legend>
              <p>{questionCourante?.question}</p>
            </fieldset>
            <div className='container-choix'>{displayChoice}</div>
          </div>
          <Speaker toggleMute={toggleMute} mute={mute} />
        </>
      )}

      {minuteur === 'end' && (
        <ScoreFinal
          pseudo={pseudo}
          score={score}
          maxQuestions={goodReponse + erreurs.length}
          goodReponse={goodReponse}
          erreurs={erreurs}
          mute={mute}
          onRestart={restartGame}
        />
      )}
    </div>
  );
}

export default Competition;
