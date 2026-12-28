import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import ListClassement from '../../Components/ListClassement/ListClassement';
import Loader from '../../Components/Loader/Loader';
import ScrollTop from '../../Components/ScrollTop/ScrollTop';
import { CLASSEMENT, CLASSEMENT_ID, TOP } from '../../utils/constants';
import './Classement.scss';

function Classement() {
  const [classement, setClassement] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    db.collection(CLASSEMENT)
      .doc(CLASSEMENT_ID)
      .get()
      .then((doc) => {
        const entries = doc.data()?.classement;
        if (!Array.isArray(entries)) {
          throw new Error('Données de classement manquantes ou invalides.');
        }
        setClassement(entries);
      })
      .catch((err) => {
        console.error('Impossible de charger le classement :', err);
        setLoadError(true);
      });
  }, []);

  return (
    <>
      <ScrollTop />
      {loadError ? (
        <p role='alert'>Impossible de charger le classement. Réessaie plus tard.</p>
      ) : classement === null ? (
        <Loader withBackdrop={false} />
      ) : (
        <div className='Classement'>
          <h1>TOP {TOP}</h1>
          <ListClassement classement={classement} />

          {classement.length === 0 && (
            <p className='classement-zero'>Le classement a été remis à zéro</p>
          )}
        </div>
      )}
    </>
  );
}

export default Classement;
