import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

jest.mock('../firebase', () => ({
  __esModule: true,
  default: { auth: () => ({ onAuthStateChanged: () => () => {} }) },
}));

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

test('ouvre le choix du thème depuis l’accueil', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: 'Apprentissage' }));

  expect(within(screen.getByRole('main')).getByRole('link', { name: 'Coran' })).toBeVisible();
});
