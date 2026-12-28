import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { db } from '../../../firebase';
import App from '../../../App/App';

jest.mock('../../../firebase', () => ({
  __esModule: true,
  default: { auth: () => ({ onAuthStateChanged: () => () => {} }) },
  db: { collection: jest.fn() },
}));

test('révise les erreurs du quiz terminé, sans les reporter au niveau suivant', async () => {
  const questions = [
    ...Array.from({ length: 20 }, (_, index) => {
      const numero = index + 1;
      return {
        theme: 'jurisprudence',
        niveau: '1',
        question: `Question du quiz ${numero}`,
        choix: [`Mauvaise réponse ${numero}`, `Autre réponse ${numero}`, '', `Réponse correcte ${numero}`],
        reponse: '4',
        info: numero === 1 ? 'Explication de la première question' : '',
      };
    }),
    ...[21, 22].map((numero) => ({
      theme: 'jurisprudence',
      niveau: '2',
      question: `Question du quiz ${numero}`,
      choix: [`Mauvaise réponse ${numero}`, numero === 21 ? '' : `Réponse correcte ${numero}`],
      reponse: '2',
      info: '',
    })),
  ];
  db.collection.mockReturnValue({
    doc: () => ({ get: async () => ({ data: () => ({ questions }) }) }),
  });
  jest.useFakeTimers();
  const random = jest.spyOn(Math, 'random').mockReturnValue(0.99);
  const play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});

  function repondre(choix) {
    fireEvent.click(screen.getByRole('button', { name: choix }));
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    act(() => jest.advanceTimersByTime(200));
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    act(() => jest.advanceTimersByTime(300));
  }

  try {
    window.history.replaceState(null, '', '/entrainement/quizz/jurisprudence/1');
    render(<App />);
    await screen.findByText('Question du quiz 1');
    const bonnesReponses = [4, 8, 12, 16, 19];
    for (let numero = 1; numero <= 20; numero++) {
      repondre(bonnesReponses.includes(numero)
        ? `Réponse correcte ${numero}`
        : `Mauvaise réponse ${numero}`);
    }

    const revoir = screen.getByRole('button', { name: 'Revoir mes 15 erreurs' });
    expect(screen.getByText('5', { exact: true })).toBeVisible();
    expect(screen.getByText('Jurisprudence', { exact: true })).toBeVisible();
    fireEvent.click(revoir);
    const recap = screen.getByRole('region', { name: 'Mes erreurs' });
    expect(within(recap).getByRole('heading', { name: 'Mes erreurs (15 sur 20)' })).toBeVisible();
    expect(within(recap).getByText('Mauvaise réponse 1')).toBeVisible();
    expect(within(recap).getByText('Réponse correcte 1')).toBeVisible();
    expect(within(recap).getByText('Explication de la première question')).toBeVisible();
    expect(within(recap).queryByText(/Question du quiz 19$/)).not.toBeInTheDocument();
    expect(within(recap).getByText(/Q20 · Question du quiz 20/)).toBeVisible();

    const retour = within(recap).getByRole('button', { name: 'Retour au résultat' });
    expect(retour).toHaveFocus();
    fireEvent.click(retour);
    expect(recap).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Revoir mes 15 erreurs' })).toHaveFocus();
    fireEvent.click(screen.getByRole('link', { name: 'Niveau Suivant' }));
    await screen.findByText('Question du quiz 22');
    expect(screen.getByText('Question 1/1')).toBeVisible();
    repondre('Réponse correcte 22');
    expect(screen.getByRole('link', { name: 'Compétition' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /revoir/i })).not.toBeInTheDocument();
  } finally {
    window.history.replaceState(null, '', '/');
    play.mockRestore();
    random.mockRestore();
    scrollTo.mockRestore();
    jest.useRealTimers();
  }
});
