import React from 'react';
import loading from './loading.svg';
import './Loader.scss';

function Loader({ withBackdrop = true }) {
	return (
		<div className={withBackdrop ? 'Loader' : 'Loader Loader--transparent'}>
			<img src={loading} alt='loader' />
		</div>
	);
}

export default Loader;
