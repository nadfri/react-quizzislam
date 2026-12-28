import './Quizz.scss';
import { useState, useEffect, useRef } from 'react';
import { db } from '../../../firebase';

import Loader from '../../../Components/Loader/Loader';
import Notes from '../../../Components/Notes/Notes';
import Speaker from '../../../Components/Speaker/Speaker';
import FormError from '../../../Components/FormError/FormError';

import backHist from '../../../Backgrounds/background2.webp';
import backMoh from '../../../Backgrounds/background3.webp';
import backComp from '../../../Backgrounds/background5.webp';
import backCult from '../../../Backgrounds/background7.webp';
import backJuri from '../../../Backgrounds/background8.webp';
import backProph from '../../../Backgrounds/background9.webp';
import backCoran from '../../../Backgrounds/background10.webp';
import backText from '../../../Backgrounds/background11.webp';

import correctURL from '../../../Sounds/correct.mp3';
import incorrectURL from '../../../Sounds/incorrect.mp3';
import { DB_ID, DATABASE } from '../../../utils/constants';
import { randomize } from '../../../utils/randomize';
import { hasCorrectAnswer } from '../../../utils/hasCorrectAnswer';

function Quizz(props) {
  const interfaceRef = useRef(null);
  const skewRef = useRef(null);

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

  /*DATAS*/
  const theme = props.match.params.theme;
  const niveau = props.match.params.niveau > 4 ? '4' : props.match.params.niveau;
  const background = {
    coran: backCoran,
    prophete: backMoh,
    lesProphetes: backProph,
    compagnons: backComp,
    histoire: backHist,
    textes: backText,
    culture: backCult,
    jurisprudence: backJuri,
  };
  const conversion = {
    1: 'Débutant',
    2: 'Intermédiaire',
    3: 'Expert',
    prophete: 'Muhammad ﷺ ',
    coran: 'Coran',
    histoire: 'Histoire',
    lesProphetes: 'Prophètes',
    jurisprudence: 'Jurisprudence',
    textes: 'Textes',
    compagnons: 'Compagnons',
    culture: 'Culture',
  };

  /***STATE HOOKS***/
  const [state, setState] = useState([]);
  const [countQuestion, setcountQuestion] = useState(0);
  const [maxQuestions, setMaxQuestions] = useState(20);
  const [score, setScore] = useState(0);
  const [erreurs, setErreurs] = useState([]);
  const [choice, setChoice] = useState(null);
  const [loader, setLoader] = useState(false);
  const [diplayBtnValider, setdiplayBtnValider] = useState(false);
  const [diplayBtnSuivant, setdiplayBtnSuivant] = useState(false);
  const [displayQuizz, setDisplayQuizz] = useState(true);
  const [displayNotes, setDisplayNote] = useState(false);
  const [displayFormError, setDisplayFormError] = useState(false);
  const [skewText, setSkewText] = useState('');
  const [mute, setMute] = useState(
    () => JSON.parse(localStorage.getItem('mute')) || false,
  );
  const reponses = useRef();

  /***USE EFFECT***/
  const resetQuizz = () => {
    setState([]);
    setcountQuestion(0);
    setScore(0);
    setErreurs([]);
    setChoice(null);
    setdiplayBtnValider(false);
    setdiplayBtnSuivant(false);
    setDisplayQuizz(true);
    setDisplayNote(false);
    setDisplayFormError(false);
    setSkewText('');
  };

  useEffect(() => {
    resetQuizz(); // Réinitialise le quizz lorsque le niveau change
    setLoader(true);
    db.collection(DATABASE)
      .doc(DB_ID)
      .get()
      .then((doc) => {
        const questionsDuNiveau = doc.data().questions.filter(
          (question) =>
            question.theme === theme &&
            (niveau === '4' || question.niveau === niveau) &&
            !question.private,
        );
        const questions = randomize(questionsDuNiveau.filter(hasCorrectAnswer));
        const questionsEcartees = questionsDuNiveau.length - questions.length;
        if (questionsEcartees > 0) {
          console.warn(`Entraînement (${theme}/${niveau}) : ${questionsEcartees} question(s) sans bonne réponse écartée(s).`);
        }

        reponses.current = questions;
        const questionsSansRep = questions.map(({ reponse, ...rest }) => rest);

        setState(questionsSansRep); //questions sans les réponses

        setMaxQuestions(
          niveau === '4' ? questions.length : Math.min(questions.length, 20),
        );
        setLoader(false);
      })
      .catch((err) => console.log(err));
  }, [theme, niveau]);

  /***GESTION DES CHOIX DES REPONSES***/
  const handleChoice = (index) => {
    setChoice(index);
    setdiplayBtnValider(true);
  };

  const questionCourante = state[countQuestion];
  const choixVisibles = (questionCourante?.choix ?? [])
    .map((texte, index) => ({ texte, index }))
    .filter(({ texte }) => texte !== '');
  const displayChoice = choixVisibles.map(({ texte, index }) => (
    <button key={index} onClick={() => handleChoice(index)} className='choice'>
      {texte}
    </button>
  ));

  /***VALIDATION DES REPONSES***/
  const valider = () => {
    const bonneReponse = Number(reponses.current[countQuestion].reponse) - 1;
    const btns = interfaceRef.current.querySelectorAll('.choice');
    const boutonChoisi = btns[choixVisibles.findIndex(({ index }) => index === choice)];
    const boutonCorrect = btns[choixVisibles.findIndex(({ index }) => index === bonneReponse)];
    const skew = skewRef.current;
    skew.classList.add('slideSkew');
    if (choice === bonneReponse) {
      setScore((prev) => ++prev);
      boutonCorrect.classList.add('right');
      setSkewText('EXACT!');
      skew.classList.add('green');
      correct.currentTime = 0;
      correct.play();
    } else {
      setErreurs((precedentes) => [
        ...precedentes,
        {
          numero: countQuestion + 1,
          question: questionCourante.question,
          reponseDonnee: questionCourante.choix[choice],
          bonneReponse: questionCourante.choix[bonneReponse],
          info: questionCourante.info,
        },
      ]);
      boutonChoisi.classList.add('wrong');
      boutonCorrect.classList.add('right');
      setSkewText('FAUX!');
      skew.classList.add('red');
      incorrect.currentTime = 0;
      incorrect.play();
    }

    for (let btn of btns) {
      btn.classList.add('disabled', 'dezoom');
    }

    setTimeout(() => {
      for (const btn of btns) {
        if (btn === boutonChoisi || btn === boutonCorrect) {
          btn.classList.replace('dezoom', 'zoom');
        } else {
          btn.style.display = 'none';
        }
      }
      setdiplayBtnSuivant(true);
    }, 200);
    setdiplayBtnValider(false);
  };

  /***QUESTION SUIVANTE***/
  const suivant = () => {
    if (countQuestion + 1 === maxQuestions) {
      setDisplayQuizz(false);
      setDisplayNote(true);
    } else {
      skewRef.current.className = 'skew';
      setcountQuestion((count) => count + 1);
      setdiplayBtnSuivant(false);

      const interfaceDiv = interfaceRef.current;
      interfaceDiv.querySelectorAll('.choice').forEach((btn) => {
        btn.className = 'choice';
        btn.style.display = '';
      });

      interfaceDiv.classList.replace('slideIn', 'slideOut');

      setTimeout(() => {
        interfaceDiv.classList.replace('slideOut', 'slideIn');
      }, 300);
    }
  };

  /***GESTION DE L'AUDIO***/
  for (let audio of audios) audio.muted = mute;
  const toggleMute = () => {
    localStorage.setItem('mute', !mute);
    setMute(!mute);
    for (let audio of audios) audio.muted = mute;
  };

  const speaker = <Speaker toggleMute={toggleMute} mute={mute} />;

  /***RENDU JSX***/
  return (
    <div className='Quizz' style={{ backgroundImage: `url(${background[theme]})` }}>
      {loader && <Loader />}
      {displayNotes && (
        <Notes
          score={score}
          maxQuestions={maxQuestions}
          erreurs={erreurs}
          themeLabel={conversion[theme]}
          params={props.match.params}
        >
          {speaker}
        </Notes>
      )}

      {!loader && maxQuestions === 0 && (
        <p role='status'>Aucune question disponible pour ce niveau.</p>
      )}
      {!loader && displayQuizz && questionCourante && (
        <>
          <div className='etat'>
            <div>
              <div className='score'>
                {score}/{maxQuestions}
              </div>
              <div className='skew' ref={skewRef}>{skewText}</div>
            </div>

            <div className='skews'>
              <div>{conversion[theme]}</div>
              <div>{conversion[niveau] || 'TOUT'}</div>
            </div>
          </div>

          <div className='interfaceDiv slideIn' ref={interfaceRef}>
            <fieldset>
              <legend>
                Question {countQuestion + 1}/{maxQuestions}
              </legend>
              <p>{state[countQuestion].question}</p>
            </fieldset>
            <div className='container-choix'>{displayChoice}</div>
          </div>
          {diplayBtnValider && (
            <button className='tomato' onClick={valider}>
              Valider
            </button>
          )}
          {diplayBtnSuivant && (
            <>
              {state[countQuestion].info !== '' && (
                <div className='info'>{state[countQuestion].info}</div>
              )}

              <button onClick={suivant} className='blue'>
                Suivant
              </button>
            </>
          )}
          <div
            className='erreur'
            onClick={() => setDisplayFormError(true)}
            role='button'
            tabIndex='0'>
            Signaler une erreur?
          </div>
          {/* <div className='erreur'>
						<a
							href={`mailto: nadfri@gmail.com?subject=QuizzIslam/Erreur/${state[countQuestion].question}`}>
							Signaler une erreur?
						</a>
					</div> */}
        </>
      )}
      {!displayNotes && speaker}
      {displayFormError && (
        <FormError
          question={state[countQuestion]}
          closeForm={() => setDisplayFormError(false)}
        />
      )}
    </div>
  );
}

export default Quizz;
