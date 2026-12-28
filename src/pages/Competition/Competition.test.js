import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { db } from '../../firebase';
import Competition from './Competition';

jest.mock('../../firebase', () => ({
  db: { collection: jest.fn(), runTransaction: jest.fn() },
}));

jest.mock('react-countdown-circle-timer', () => ({
  CountdownCircleTimer: ({ onComplete }) => (
    <button type='button' onClick={() => onComplete()}>Fin du chrono</button>
  ),
}));

test('révise la dernière erreur après le chrono sans republier le score ni la reporter au replay', async () => {
  const questions = [
    { question: 'Première question', choix: ['A', 'B', '', 'Bonne réponse'], reponse: '4' },
    { question: 'Deuxième question', choix: ['Mauvaise réponse', 'Correction'], reponse: '2', info: 'Une explication' },
    { question: 'Question non jouée', choix: ['A', 'B'], reponse: '1' },
  ];
  db.collection.mockReturnValue({
    doc: () => ({ get: async () => ({ data: () => ({ questions }) }) }),
  });
  const publier = jest.fn();
  let chargerClassement;
  const classement = new Promise((resolve) => {
    chargerClassement = resolve;
  });
  db.runTransaction.mockImplementation((transaction) => transaction({
    get: () => classement,
    update: publier,
  }));
  jest.useFakeTimers();
  const random = jest.spyOn(Math, 'random').mockReturnValue(0.99);
  const play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const enLigne = jest.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(true);

  try {
    await act(async () => {
      render(<Competition />);
    });
    fireEvent.change(screen.getByPlaceholderText('Choisis ton Pseudo...'), { target: { value: 'Amine' } });
    fireEvent.click(screen.getByRole('button'));

    fireEvent.click(await screen.findByRole('button', { name: 'Bonne réponse' }));
    act(() => jest.advanceTimersByTime(1100));
    fireEvent.click(screen.getByRole('button', { name: 'Mauvaise réponse' }));
    expect(screen.queryByRole('button', { name: 'Revoir mes erreurs' })).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Fin du chrono' }));
    });

    const revoir = screen.getByRole('button', { name: 'Revoir mes erreurs' });
    expect(screen.getByText('1', { exact: true })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Voir Ton Classement' })).not.toBeInTheDocument();
    fireEvent.click(revoir);

    const recap = screen.getByRole('region', { name: 'Mes erreurs' });
    expect(within(recap).getByRole('heading', { name: 'Mes erreurs (1 sur 2)' })).toBeVisible();
    expect(within(recap).getByText(/Q2 · Deuxième question/)).toBeVisible();
    expect(within(recap).getByText('Correction')).toBeVisible();
    expect(within(recap).getByText('Une explication')).toBeVisible();
    await act(async () => {
      chargerClassement({ exists: true, data: () => ({ classement: [] }) });
    });
    expect(screen.queryByRole('link', { name: 'Voir Ton Classement' })).not.toBeInTheDocument();

    fireEvent.click(within(recap).getByRole('button', { name: 'Retour au résultat' }));
    expect(revoir).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Voir Ton Classement' })).toBeVisible();
    expect(publier).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }));
    act(() => jest.advanceTimersByTime(1100));
    enLigne.mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Bonne réponse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fin du chrono' }));
    expect(screen.getByRole('button', { name: 'Rejouer' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Revoir mes erreurs' })).not.toBeInTheDocument();
    expect(screen.getByText('Tu es hors ligne, le classement ne sera pas mis à jour.')).toBeVisible();
    expect(publier).toHaveBeenCalledTimes(1);
  } finally {
    localStorage.removeItem('pseudo');
    enLigne.mockRestore();
    scrollTo.mockRestore();
    play.mockRestore();
    random.mockRestore();
    jest.useRealTimers();
  }
});

test('attend les questions, permet de relancer après un échec et affiche un résultat sans réponse', async () => {
  let refuserQuestions;
  const attente = new Promise((resolve, reject) => {
    refuserQuestions = reject;
  });
  const questions = [{ question: 'Première question', choix: ['A', 'B'], reponse: '1' }];
  const get = jest.fn()
    .mockReturnValueOnce(attente)
    .mockResolvedValueOnce({ data: () => ({ questions }) });
  db.collection.mockReturnValue({ doc: () => ({ get }) });
  const journal = jest.spyOn(console, 'error').mockImplementation(() => {});

  try {
    render(<Competition />);
    fireEvent.change(screen.getByPlaceholderText('Choisis ton Pseudo...'), { target: { value: 'Amine' } });
    fireEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('button', { name: 'Fin du chrono' })).not.toBeInTheDocument();

    await act(async () => refuserQuestions(new Error('Réseau indisponible')));
    expect(screen.getByRole('alert')).toHaveTextContent('Impossible de charger les questions');
    expect(screen.queryByRole('button', { name: 'Fin du chrono' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));

    expect(await screen.findByText('Première question')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Fin du chrono' }));
    expect(screen.getByText('Aucune réponse donnée')).toBeVisible();
  } finally {
    localStorage.removeItem('pseudo');
    journal.mockRestore();
  }
});
