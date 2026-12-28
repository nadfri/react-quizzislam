import React, { useEffect, useRef } from 'react';
import './RecapErreurs.scss';

function RecapErreurs({ erreurs, maxQuestions, onRetour }) {
	const boutonRetour = useRef(null);

	useEffect(() => {
		window.scrollTo({ top: 0, behavior: 'instant' });
		boutonRetour.current.focus({ preventScroll: true });
	}, []);

	return (
		<section className='RecapErreurs' aria-label='Mes erreurs'>
			<div className='recap-controls'>
				<button type='button' className='recap-back' ref={boutonRetour} onClick={onRetour}>
					Retour au résultat
				</button>
			</div>
			<div className='recap-list'>
				<h2>Mes erreurs ({erreurs.length} sur {maxQuestions})</h2>
				{erreurs.map(({ numero, question, reponseDonnee, bonneReponse, info }, index) => (
					<details key={numero} open={index === 0}>
						<summary>Q{numero} · {question}</summary>
						<div className='recap-answer'>
							<p>Ta réponse : <strong>{reponseDonnee}</strong></p>
							<p className='recap-correct'>Bonne réponse : <strong>{bonneReponse}</strong></p>
							{info?.trim() && <p className='recap-info'>{info}</p>}
						</div>
					</details>
				))}
			</div>
		</section>
	);
}

export default RecapErreurs;
