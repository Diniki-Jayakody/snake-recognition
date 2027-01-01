import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const identified = {
  snake_type: 'Cobra', venom_potency: 485.15, status: 'identified', uncertain_reason: null, confidence: 0.97,
};

function answer(body, ok = true, status = 200) {
  return vi.fn().mockResolvedValue({ ok, status, json: async () => body });
}

function upload() {
  render(<App />);
  const file = new File(['x'], 'snake.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText(/upload image/i), { target: { files: [file] } });
  fireEvent.click(screen.getByText('GENERATE RESULT'));
}

beforeEach(() => {
  // jsdom does not provide these two functions.
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('the hospital warning and first aid are available before any upload', () => {
  render(<App />);
  expect(screen.getByRole('note').textContent).toMatch(/hospital immediately/);
  expect(screen.getByText('GENERATE RESULT').disabled).toBe(true);
  fireEvent.click(screen.getByText('FIRST AID'));
  expect(screen.getByRole('dialog').textContent).toMatch(/tourniquet/);
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('uses the real prediction route, not the stub', async () => {
  const fetch = answer(identified);
  vi.stubGlobal('fetch', fetch);
  upload();
  expect(screen.getByText('ANALYSING...').disabled).toBe(true);
  expect(await screen.findByText('Cobra')).toBeTruthy();
  expect(screen.getByText(/97%/)).toBeTruthy();
  expect(fetch.mock.calls[0][0]).toMatch(/\/v1\/prediction$/);
});

test('an uncertain answer names no species and no yield', async () => {
  vi.stubGlobal('fetch', answer({
    snake_type: 'Uncertain', venom_potency: null, status: 'uncertain', uncertain_reason: 'low_confidence', confidence: 0.5,
  }));
  upload();
  expect(await screen.findByText('Uncertain')).toBeTruthy();
  expect(screen.getByText(/does not mean that the snake is harmless/)).toBeTruthy();
  expect(screen.queryByText('VENOM POTENCY')).toBeNull();
});

test('shows the error of the API, and a message when it is offline', async () => {
  vi.stubGlobal('fetch', answer({ error: 'the uploaded file is not a readable image' }, false, 400));
  upload();
  expect((await screen.findByRole('alert')).textContent).toMatch(/not a readable image/);
  cleanup();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  upload();
  expect((await screen.findByRole('alert')).textContent).toMatch(/cannot be reached/);
});

test('shows a preview of the chosen photo and drops the old one when it is replaced', () => {
  render(<App />);
  const choose = (name) => fireEvent.change(document.getElementById('imageUpload'), {
    target: { files: [new File(['x'], name, { type: 'image/jpeg' })] },
  });
  choose('first.jpg');
  expect(screen.getByAltText('Selected photo: first.jpg').getAttribute('src')).toBe('blob:preview');
  choose('second.jpg');
  expect(screen.getByAltText('Selected photo: second.jpg')).toBeTruthy();
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
});
